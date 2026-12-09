import { NextResponse } from "next/server";
import { enquiryForm } from "@/data/enquiryForm";
import { sanitise, validateAll, type SubmitResponse } from "@/lib/formSchema";
import { getMailConfig, sendEnquiryEmail } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Minimal in-memory rate limit (per server instance). Use a shared store in production. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const json = (body: SubmitResponse, status: number) => NextResponse.json(body, { status });

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) return json({ ok: false, code: "BAD_REQUEST" }, 413);

  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, code: "BAD_REQUEST" }, 400);
  }

  // Anti-spam: honeypot must stay empty; people take more than ~3s to fill the form.
  const startedAt = Number(raw.startedAt);
  if ((typeof raw.website === "string" && raw.website) || !Number.isFinite(startedAt) || Date.now() - startedAt < 3000)
    return json({ ok: false, code: "BAD_REQUEST" }, 400);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return json({ ok: false, code: "RATE_LIMITED" }, 429);

  // Server-side validation against the same schema the browser uses.
  const values = sanitise(enquiryForm, raw);
  const errors = validateAll(enquiryForm, values);
  if (Object.keys(errors).length) return json({ ok: false, code: "VALIDATION", errors }, 422);

  if (!getMailConfig()) return json({ ok: false, code: "EMAIL_NOT_CONFIGURED" }, 503);

  const id = `NX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  try {
    await sendEnquiryEmail(enquiryForm, values, id, new Date());
    return json({ ok: true, id }, 200);
  } catch (error) {
    console.error(`[enquiry ${id}] email delivery failed:`, error instanceof Error ? error.message : error);
    return json({ ok: false, code: "SEND_FAILED" }, 502);
  }
}
