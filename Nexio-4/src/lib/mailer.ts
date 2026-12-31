/**
 * Server-side email delivery with the Excel attachment. Imported only by the API route.
 * Credentials come only from environment variables — never from client code.
 *
 * Provider selection:
 *   1. RESEND_API_KEY set      → Resend HTTP API (sends an Idempotency-Key, so a retried
 *                                request with the same key is not emailed twice — Resend keeps keys ~24h)
 *   2. SMTP_HOST/USER/PASS set → SMTP via nodemailer (e.g. Gmail with an app password)
 *   3. neither                 → no notification; the enquiry is still saved in the database
 */
import nodemailer from "nodemailer";

/** Notification recipient when NEXIO_ENQUIRY_EMAIL is not set. */
const DEFAULT_TO = "nexiordtech@gmail.com";

function env(name: string) {
  const v = process.env[name]?.trim();
  return v ? v : null;
}

export type Provider = "resend" | "smtp";

export function mailConfig() {
  const to = env("NEXIO_ENQUIRY_EMAIL") ?? env("ENQUIRY_TO_EMAIL") ?? DEFAULT_TO;
  const resendKey = env("RESEND_API_KEY");
  if (resendKey) {
    // Without a verified domain Resend only allows onboarding@resend.dev, and only to the
    // Resend account owner's own address — see README "Email service setup".
    const from = env("NEXIO_FROM_EMAIL") ?? "NEXIO Website <onboarding@resend.dev>";
    return { provider: "resend" as const, to, from, resendKey };
  }
  const host = env("SMTP_HOST");
  const user = env("SMTP_USER");
  const pass = env("SMTP_PASS");
  if (host && user && pass) {
    const port = Number(env("SMTP_PORT") ?? 587);
    const secure = (env("SMTP_SECURE") ?? (port === 465 ? "true" : "false")) === "true";
    const from = env("NEXIO_FROM_EMAIL") ?? env("ENQUIRY_FROM_EMAIL") ?? `NEXIO Website <${user}>`;
    return { provider: "smtp" as const, to, from, host, port, secure, user, pass };
  }
  return null;
}

export type Message = {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  attachment: { filename: string; content: Buffer };
  idempotencyKey: string;
};

/** Message is safe to log: it never contains customer data. */
export class MailError extends Error {}

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Returns the provider's message id once the provider has ACCEPTED the email. */
export async function sendMail(m: Message): Promise<{ provider: Provider; messageId: string }> {
  const cfg = mailConfig();
  if (!cfg) throw new MailError("EMAIL_NOT_CONFIGURED");

  if (cfg.provider === "resend") {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    let res: Response;
    try {
      // RESEND_API_BASE exists only so the integration can be tested against a local mock; leave unset in production.
      res = await fetch(`${env("RESEND_API_BASE") ?? "https://api.resend.com"}/emails`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${cfg.resendKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `nexio-enquiry/${m.idempotencyKey}`,
        },
        body: JSON.stringify({
          from: cfg.from,
          to: [cfg.to],
          reply_to: m.replyTo,
          subject: m.subject,
          text: m.text,
          html: m.html,
          attachments: [{ filename: m.attachment.filename, content: m.attachment.content.toString("base64"), content_type: XLSX_MIME }],
        }),
      });
    } catch (e) {
      throw new MailError(`Resend request failed: ${e instanceof Error ? e.name : "error"}`);
    } finally {
      clearTimeout(timer);
    }
    const body = (await res.json().catch(() => ({}))) as { id?: string; name?: string; message?: string };
    if (res.ok && body.id) return { provider: "resend", messageId: body.id };
    // Resend's message explains configuration problems (e.g. unverified sender); it contains no customer data.
    throw new MailError(`Resend ${res.status} ${body.name ?? ""}: ${(body.message ?? "").slice(0, 200)}`);
  }

  const local = cfg.host === "localhost" || cfg.host === "127.0.0.1";

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    // Port 587: never send the password unencrypted. (A mail server on this same machine may have no TLS.)
    requireTLS: !cfg.secure && !local,
    auth: { user: cfg.user, pass: cfg.pass },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  try {
    const info = await transporter.sendMail({
      from: cfg.from,
      to: cfg.to,
      // Object form: the customer-typed address is used as one literal address, never parsed as a list.
      replyTo: m.replyTo ? { name: "", address: m.replyTo } : undefined,
      subject: m.subject,
      text: m.text,
      html: m.html,
      headers: { "X-Nexio-Enquiry-Key": m.idempotencyKey },
      attachments: [{ filename: m.attachment.filename, content: m.attachment.content, contentType: XLSX_MIME }],
    });
    return { provider: "smtp", messageId: info.messageId };
  } catch (e) {
    // Code only (e.g. "EAUTH 535"): server replies can quote addresses.
    const { code, responseCode } = (e ?? {}) as { code?: string; responseCode?: number };
    throw new MailError(`SMTP ${code ?? "error"} ${responseCode ?? ""}`.trim());
  }
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The notification email requested by NEXIO (subject and body wording as specified). */
export function enquiryEmail(id: string, whenDisplay: string) {
  const subject = "New Customer Enquiry — NEXIO";
  const text = [
    "Dear NEXIO Team,",
    "",
    "A new customer enquiry has been submitted through the NEXIO website.",
    "",
    "Please find the attached Excel file containing the complete customer enquiry details.",
    "",
    `Enquiry Reference: ${id}`,
    "",
    `Submission Date: ${whenDisplay}`,
    "",
    "Regards,",
    "NEXIO Website Enquiry System",
  ].join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#182A2B">
<p>Dear NEXIO Team,</p>
<p>A new customer enquiry has been submitted through the NEXIO website.</p>
<p>Please find the attached Excel file containing the complete customer enquiry details.</p>
<p><strong>Enquiry Reference:</strong> ${escapeHtml(id)}<br/><strong>Submission Date:</strong> ${escapeHtml(whenDisplay)}</p>
<p>Regards,<br/>NEXIO Website Enquiry System</p>
</div>`;
  return { subject, text, html };
}
