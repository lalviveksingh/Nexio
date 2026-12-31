import { after, NextResponse } from "next/server";
import { enquiryForm } from "@/data/enquiryForm";
import { sanitise, validateAll, type SubmitResponse, type Values } from "@/lib/formSchema";
import { dbConfigured, dbErrorCode } from "@/lib/db";
import { saveEnquiry, setEmailStatus, type EmailStatus } from "@/lib/enquiryStore";
import { buildEnquiryWorkbook } from "@/lib/excel";
import { enquiryEmail, MailError, mailConfig, sendMail } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ------------------------------------------------------------------ limits */
const MAX_BODY = 32_000;
const RESERVED = new Set(["website", "startedAt", "idempotencyKey"]);
const MAX_EXTRA_KEYS = 25;

/* -------------------------------------------------------------- rate limit */
// In memory: enough for the single Node.js process this site runs as; resets on restart.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW_MS) hits.delete(k);
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent.slice(-MAX_PER_WINDOW - 1));
  return recent.length > MAX_PER_WINDOW;
}

/**
 * Visitor address. Each proxy APPENDS to X-Forwarded-For, so entries on the left can be forged by
 * the sender; only the one added by our own proxy is trusted. TRUSTED_PROXIES = proxies in front of
 * the app (default 1: the hosting panel's reverse proxy; 2 if a CDN such as Cloudflare is added).
 */
function clientIp(request: Request) {
  const chain = (request.headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXIES) || 1);
  return chain[Math.max(0, chain.length - hops)] ?? "unknown";
}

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

/** Runs after the customer has been answered: the enquiry is already saved, so a mail problem never loses it. */
async function notify(ref: string, key: string, values: Values, extras: Record<string, unknown>, receivedAt: Date) {
  let status: EmailStatus = "not_configured";
  if (mailConfig()) {
    try {
      const { buffer, filename, when } = await buildEnquiryWorkbook(enquiryForm, values, extras, { id: ref, receivedAt });
      const result = await sendMail({
        ...enquiryEmail(ref, when.display),
        replyTo: typeof values.email === "string" ? values.email : undefined,
        attachment: { filename, content: buffer },
        idempotencyKey: key,
      });
      status = "sent";
      console.info(`[enquiry ${ref}] notification accepted by ${result.provider}`);
    } catch (e) {
      status = "failed";
      // Log only non-personal metadata.
      console.error(`[enquiry ${ref}] saved, but notification failed: ${e instanceof MailError ? e.message : e instanceof Error ? e.name : "error"}`);
    }
  } else console.warn(`[enquiry ${ref}] saved; email notifications are not configured (ENQUIRY_NOTIFICATION_TO, SMTP_HOST, SMTP_USER, SMTP_PASS)`);
  try {
    await setEmailStatus(ref, status);
  } catch (e) {
    console.error(`[enquiry ${ref}] email status "${status}" not recorded: ${dbErrorCode(e)}`);
  }
}

export async function POST(request: Request) {
  // Requiring JSON makes browsers block cross-site form posts (they would need a CORS preflight).
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return json({ ok: false, code: "BAD_REQUEST" }, 415);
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

  if (rateLimited(clientIp(request))) return json({ ok: false, code: "RATE_LIMITED" }, 429);

  // Server-side validation against the same schema the browser uses (never trust the client).
  const values = sanitise(enquiryForm, raw);
  const errors = validateAll(enquiryForm, values);
  if (Object.keys(errors).length) return json({ ok: false, code: "VALIDATION", errors }, 422);
  const extras = extraFields(raw);

  if (!dbConfigured()) {
    console.error("[enquiry] rejected: database is not configured (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)");
    return json({ ok: false, code: "NOT_CONFIGURED" }, 503);
  }

  // Success is reported only after the row is stored.
  const receivedAt = new Date();
  try {
    const { ref, duplicate } = await saveEnquiry(key, values, extras, receivedAt);
    if (!duplicate) after(() => notify(ref, key, values, extras, receivedAt));
    return json({ ok: true, id: ref, ...(duplicate ? { duplicate } : {}) }, 200);
  } catch (e) {
    console.error(`[enquiry] not saved: ${dbErrorCode(e)}`);
    return json({ ok: false, code: "SAVE_FAILED" }, 500);
  }
}
