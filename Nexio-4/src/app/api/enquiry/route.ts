import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { enquiryForm } from "@/data/enquiryForm";
import { sanitise, validateAll, type SubmitResponse } from "@/lib/formSchema";
import { buildEnquiryWorkbook } from "@/lib/excel";
import { enquiryEmail, MailError, mailConfig, sendMail } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/* ------------------------------------------------------------------ limits */
const MAX_BODY = 32_000;
const RESERVED = new Set(["website", "startedAt", "idempotencyKey"]);
const MAX_EXTRA_KEYS = 25;

/* -------------------------------------------- per-instance in-memory state */
// NOTE: this memory is per server process (lost on restart, not shared between processes).
// It is a best-effort guard; the Resend Idempotency-Key header is the cross-process guard.
// See README → "Duplicate-submission protection".
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const hits = new Map<string, number[]>();
const KEY_TTL = 24 * 60 * 60 * 1000;
const keys = new Map<string, { state: "pending" | "sent"; id: string; at: number }>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}
function sweep() {
  const now = Date.now();
  for (const [k, v] of keys) if (now - v.at > KEY_TTL) keys.delete(k);
}

/** Stable enquiry reference derived from the idempotency key: retries get the same ID. */
const enquiryIdFor = (key: string) => `NX-${createHash("sha256").update(key).digest("hex").slice(0, 8).toUpperCase()}`;

/** Keep unknown submitted keys (future schema fields) in a safe, bounded, printable form. */
function extraFields(raw: Record<string, unknown>) {
  const known = new Set(enquiryForm.fields.map((f) => f.id));
  const out: Record<string, unknown> = {};
  let n = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (RESERVED.has(k) || known.has(k) || n >= MAX_EXTRA_KEYS) continue;
    if (!/^[A-Za-z][A-Za-z0-9_-]{0,40}$/.test(k)) continue;
    const clip = (x: unknown): unknown =>
      typeof x === "string" ? x.trim().slice(0, 1000) : typeof x === "number" || typeof x === "boolean" ? x : Array.isArray(x) ? x.slice(0, 20).map(clip) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).slice(0, 20).map(([a, b]) => [a.slice(0, 40), clip(b)])) : undefined;
    const c = clip(v);
    if (c === undefined || c === "") continue;
    out[k] = c;
    n++;
  }
  return out;
}

const json = (body: SubmitResponse, status: number) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return json({ ok: false, code: "BAD_REQUEST" }, 413);
  let raw: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return json({ ok: false, code: "BAD_REQUEST" }, 413);
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    raw = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, code: "BAD_REQUEST" }, 400);
  }

  // Anti-spam: hidden honeypot must stay empty; people take more than ~3s to fill the form.
  const startedAt = Number(raw.startedAt);
  if ((typeof raw.website === "string" && raw.website) || !Number.isFinite(startedAt) || Date.now() - startedAt < 3000)
    return json({ ok: false, code: "BAD_REQUEST" }, 400);

  const key = typeof raw.idempotencyKey === "string" && /^[A-Za-z0-9-]{16,64}$/.test(raw.idempotencyKey) ? raw.idempotencyKey : null;
  if (!key) return json({ ok: false, code: "BAD_REQUEST" }, 400);

  sweep();
  const seen = keys.get(key);
  if (seen?.state === "sent") return json({ ok: true, id: seen.id, duplicate: true }, 200);
  if (seen?.state === "pending") return json({ ok: false, code: "IN_PROGRESS" }, 409);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return json({ ok: false, code: "RATE_LIMITED" }, 429);

  // Server-side validation against the same schema the browser uses (never trust the client).
  const values = sanitise(enquiryForm, raw);
  const errors = validateAll(enquiryForm, values);
  if (Object.keys(errors).length) return json({ ok: false, code: "VALIDATION", errors }, 422);
  const extras = extraFields(raw);

  if (!mailConfig()) return json({ ok: false, code: "EMAIL_NOT_CONFIGURED" }, 503);

  const id = enquiryIdFor(key);
  keys.set(key, { state: "pending", id, at: Date.now() });
  try {
    const { buffer, filename, when } = await buildEnquiryWorkbook(enquiryForm, values, extras, { id, receivedAt: new Date() });
    const mail = enquiryEmail(id, when.display);
    const result = await sendMail({
      ...mail,
      replyTo: typeof values.email === "string" ? values.email : undefined,
      attachment: { filename, content: buffer },
      idempotencyKey: key,
    });
    keys.set(key, { state: "sent", id, at: Date.now() });
    // Log only non-personal metadata.
    console.info(`[enquiry ${id}] accepted by ${result.provider} (${result.messageId}); ${buffer.length} byte workbook`);
    return json({ ok: true, id }, 200);
  } catch (error) {
    keys.delete(key); // allow a safe retry with the same key
    if (error instanceof MailError) {
      console.error(`[enquiry ${id}] email not accepted: ${error.message}`);
      if (error.kind === "in-progress") return json({ ok: false, code: "IN_PROGRESS" }, 409);
      // Same enquiry key was already used with Resend: it was NOT sent again (no duplicate email).
      if (error.kind === "duplicate") return json({ ok: false, code: "ALREADY_SUBMITTED", id }, 409);
      return json({ ok: false, code: "SEND_FAILED" }, 502);
    }
    console.error(`[enquiry ${id}] processing failed: ${error instanceof Error ? error.name : "error"}`);
    return json({ ok: false, code: "SEND_FAILED" }, 500);
  }
}
