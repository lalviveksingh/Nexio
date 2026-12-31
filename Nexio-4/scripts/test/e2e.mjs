// End-to-end test of the enquiry system against the real production build. See scripts/test/README.md.
// Starts its own servers and local mail mocks; no real email can be sent.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ExcelJS from "exceljs";
import mysql from "mysql2/promise";

const DB = { host: process.env.TEST_DB_HOST ?? "127.0.0.1", port: Number(process.env.TEST_DB_PORT ?? 3306), user: process.env.TEST_DB_USER, password: process.env.TEST_DB_PASSWORD, database: process.env.TEST_DB_NAME };
if (!/test/i.test(DB.database ?? "")) throw new Error("TEST_DB_NAME must contain 'test': its enquiries table is emptied.");

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "../..");
const W = mkdtempSync(join(tmpdir(), "nexio-e2e-"));
const file = (n) => join(W, n);
writeFileSync(file("mode"), "ok");

const results = [];
const check = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"}  ${name}${cond || !extra ? "" : "  — " + extra}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms = 8000) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) {
    const v = await fn();
    if (v) return v;
  }
  return false;
}

/* ------------------------------------------------------------------ servers */
const children = [];
let logs = "";
function run(cmd, args, env = {}) {
  const c = spawn(cmd, args, { cwd: root, env: { ...process.env, ...env } });
  for (const s of [c.stdout, c.stderr]) s.on("data", (d) => (logs += d));
  children.push(c);
}
// Every mail setting is set explicitly (even if empty) so values in a local .env.local are never used.
const noMail = { RESEND_API_KEY: "", RESEND_API_BASE: "http://127.0.0.1:2626", SMTP_HOST: "", SMTP_USER: "", SMTP_PASS: "", ENQUIRY_NOTIFICATION_TO: "" };
const INBOX = "enquiries@nexiordtech.com";
const smtp = { ENQUIRY_NOTIFICATION_TO: INBOX, SMTP_HOST: "127.0.0.1", SMTP_PORT: "2525", SMTP_SECURE: "false", SMTP_USER: INBOX, SMTP_PASS: "test" };
// Settings that must never decide who sends or receives: variables of earlier versions, and a leftover Resend key.
const stale = { NEXIO_ENQUIRY_EMAIL: "old@example.test", ENQUIRY_TO_EMAIL: "old@example.test", NEXIO_FROM_EMAIL: "Old <old@example.test>", ENQUIRY_FROM_EMAIL: "old@example.test", RESEND_API_KEY: "re_test_stale" };
const dbEnv = { DB_HOST: DB.host, DB_PORT: String(DB.port), DB_USER: DB.user, DB_PASSWORD: DB.password, DB_NAME: DB.database, DB_SSL: "" };
const next = (port, env) => run(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "0.0.0.0"], { NODE_ENV: "production", PORT: String(port), ...noMail, ...dbEnv, ...env });
const SMTP = 3014, RESEND = 3015, NO_DB = 3016, DB_DOWN = 3017, NO_MAIL = 3018, NO_PASS = 3019, NO_TO = 3020, BAD_LOGIN = 3021;

run("python", [join(here, "fake_smtp.py"), "2525", file("mail.txt")]);
run("python", [join(here, "mock_resend.py"), "2626", file("resend.jsonl"), file("mode")]);
next(SMTP, { ...smtp, ...stale });
next(RESEND, { ENQUIRY_NOTIFICATION_TO: INBOX, RESEND_API_KEY: "re_test_mock" });
next(NO_DB, { DB_HOST: "", DB_USER: "", DB_PASSWORD: "", DB_NAME: "" });
next(DB_DOWN, { DB_PORT: "1" });
next(NO_MAIL, {});
next(NO_PASS, { ...smtp, ...stale, SMTP_PASS: "" });
next(NO_TO, { ...smtp, ...stale, ENQUIRY_NOTIFICATION_TO: "" });
next(BAD_LOGIN, { ...smtp, ...stale, SMTP_PASS: "wrong" });

/* ------------------------------------------------------------------ helpers */
const base = {
  startedAt: Date.now() - 60_000,
  enquiryType: "classroom",
  name: "Test Customer",
  organisation: "Sample Public School",
  email: "test.customer@example.com",
  phone: "+91 98765 43210",
  city: "Gurugram, Haryana",
  product: "Interactive Flat Panel Display",
  roomType: "Classroom",
  panelSize: "75-inch",
  quantity: "6",
  installation: "Yes",
  message: "We need six 75-inch panels for Grades 6–10.\nपैनल ✓ Robert'); DROP TABLE enquiries;--",
  sourcePage: "contact",
  // Not in the schema: must still be stored and reach the workbook.
  preferredCallTime: "Weekdays after 3 pm",
};
let visitor = 0;
/** Each call is a different visitor unless `ip` is given (the rate limit is per visitor). */
async function post(port, body, { ip = `10.0.${port % 250}.${++visitor}`, type = "application/json" } = {}) {
  const r = await fetch(`http://127.0.0.1:${port}/api/enquiry`, { method: "POST", headers: { "Content-Type": type, "X-Forwarded-For": ip }, body: typeof body === "string" ? body : JSON.stringify(body) });
  return { status: r.status, body: await r.json() };
}
const fresh = (over = {}) => ({ ...base, ...over, idempotencyKey: randomUUID() });
const mails = () => (existsSync(file("mail.txt")) ? readFileSync(file("mail.txt"), "utf8").split("=====END=====").filter((m) => m.includes("Subject:")) : []);
const resends = () => (existsSync(file("resend.jsonl")) ? readFileSync(file("resend.jsonl"), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
async function workbook(buf) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.getWorksheet("Enquiry");
  const vals = ws.getRow(2).values;
  return Object.fromEntries(ws.getRow(1).values.slice(1).map((h, i) => [h, vals[i + 1]]));
}

/* -------------------------------------------------------------------- tests */
let db;
try {
  db = await mysql.createConnection({ ...DB, timezone: "Z", multipleStatements: true });
  const sql = readFileSync(join(root, "database/schema.sql"), "utf8");
  await db.query("DROP TABLE IF EXISTS enquiries");
  await db.query(sql);
  await db.query(sql);
  check("SQL: schema.sql imports, and is safe to import twice", true);
  const row = async (ref) => (await db.query("SELECT * FROM enquiries WHERE enquiry_ref = ?", [ref]))[0][0];
  const count = async () => (await db.query("SELECT COUNT(*) n FROM enquiries"))[0][0].n;

  for (const p of [SMTP, RESEND, NO_DB, DB_DOWN, NO_MAIL, NO_PASS, NO_TO, BAD_LOGIN]) if (!(await until(() => fetch(`http://127.0.0.1:${p}/robots.txt`).then((r) => r.ok, () => false), 30_000))) throw new Error(`server ${p} did not start`);

  /* Save + SMTP notification */
  const sent = fresh();
  const r = await post(SMTP, sent);
  check("saved: 200 with a reference", r.status === 200 && r.body.ok && /^NX-[0-9A-F]{8}$/.test(r.body.id), JSON.stringify(r));
  const d = await row(r.body.id);
  const want = { enquiry_type: "classroom", name: base.name, organisation: base.organisation, email: base.email, phone: base.phone, city: base.city, product: base.product, room_type: "Classroom", panel_size: "75-inch", quantity: 6, installation: "Yes", support_device: null, message: base.message, source_page: "contact", status: "received" };
  const wrong = Object.keys(want).filter((k) => d?.[k] !== want[k]);
  check("saved: every form field in its column (incl. newline, Unicode, SQL-like text)", !wrong.length, wrong.map((k) => `${k}=${d?.[k]}`).join("; "));
  check("saved: unknown field kept in extra_fields", JSON.parse(d.extra_fields).preferredCallTime === base.preferredCallTime);
  check("saved: submitted_at is current UTC", Math.abs(Date.now() - d.submitted_at.getTime()) < 60_000);
  check("email: SMTP accepted, email_status = sent", await until(async () => (await row(r.body.id)).email_status === "sent"));
  const m = mails()[0] ?? "";
  check("email: To is exactly the company inbox", /^To: enquiries@nexiordtech\.com\r?$/m.test(m) && !/^(Cc|Bcc):/im.test(m), m.slice(0, 600));
  check("email: From is the company name and address", /^From: "?NEXIO R&D TECH PRIVATE LIMITED"? <enquiries@nexiordtech\.com>\r?$/m.test(m), m.slice(0, 600));
  check("email: reply-to is the customer; reference in body", /^Reply-To: test\.customer@example\.com/m.test(m) && m.includes(r.body.id));

  /* Duplicates */
  const again = await post(SMTP, sent);
  check("duplicate: retry returns the same reference, no new row", again.body.ok && again.body.id === r.body.id && again.body.duplicate === true && (await count()) === 1);
  const twice = fresh({ name: "Double Click" });
  const both = await Promise.all([post(SMTP, twice), post(SMTP, twice)]);
  await sleep(1200);
  check("duplicate: simultaneous double submit → one row, one email", both.every((b) => b.body.ok) && both[0].body.id === both[1].body.id && (await count()) === 2 && mails().length === 2, `rows=${await count()} mails=${mails().length}`);

  /* The six enquiry types with their own fields */
  const cases = {
    product: { quantity: "2", installation: "No" },
    installation: { installation: "Not sure" },
    support: { supportDevice: "Panel in room 4" },
    business: { quantity: "9999" },
    other: {},
  };
  for (const [type, extra] of Object.entries(cases)) {
    const x = await post(NO_MAIL, { ...fresh(), enquiryType: type, product: type === "support" || type === "other" ? "" : "Not sure yet", roomType: "Classroom", panelSize: "", quantity: "", installation: "", ...extra });
    const y = x.body.ok && (await row(x.body.id));
    check(`type "${type}": saved with its own fields only`, y && y.enquiry_type === type && y.room_type === null && (y.support_device ?? undefined) === extra.supportDevice && (y.installation ?? undefined) === extra.installation && (y.quantity ?? undefined) === (extra.quantity ? Number(extra.quantity) : undefined), JSON.stringify(x));
  }
  const last = await post(NO_MAIL, fresh());
  check("no mail settings: still saved, email_status = not_configured", last.body.ok && (await until(async () => (await row(last.body.id)).email_status === "not_configured")));

  /* Notification settings and failures */
  const resendCalls = resends().length;
  const statusOf = async (port, body = fresh()) => {
    const x = await post(port, body);
    if (!x.body.ok) return `HTTP ${x.status}`;
    await until(async () => (await row(x.body.id)).email_status !== "pending");
    return (await row(x.body.id)).email_status;
  };
  const mailCount = mails().length;
  check("no SMTP password: saved, not_configured", (await statusOf(NO_PASS)) === "not_configured");
  check("no ENQUIRY_NOTIFICATION_TO: saved, not_configured, no fallback address", (await statusOf(NO_TO)) === "not_configured");
  check("SMTP login refused: saved, failed", (await statusOf(BAD_LOGIN)) === "failed");
  check("none of these sent an email by any route", mails().length === mailCount && resends().length === resendCalls);
  check("email: a customer's Gmail address is only the Reply-To", (await statusOf(SMTP, fresh({ email: "some.customer@gmail.com" }))) === "sent" && /^Reply-To: some\.customer@gmail\.com\r?$/m.test(mails().at(-1)));
  const envelopes = mails().map((x) => x.split(/\r?\n/).filter((l) => l.startsWith("ENVELOPE")).join(" "));
  check("email: every message was delivered from and to the company inbox only", envelopes.length >= 3 && envelopes.every((e) => /^ENVELOPE MAIL FROM:<enquiries@nexiordtech\.com>[^<]* ENVELOPE RCPT TO:<enquiries@nexiordtech\.com>[^<]*$/.test(e)), envelopes.join(" | "));

  /* Rejections */
  const before = await count();
  const bad = await post(SMTP, fresh({ email: "not-an-email", phone: "12", message: "short", quantity: "1.5" }));
  check("validation: 422 with field errors", bad.status === 422 && ["email", "phone", "message", "quantity"].every((k) => bad.body.errors?.[k]), JSON.stringify(bad));
  check("validation: option not in the list rejected", (await post(SMTP, fresh({ enquiryType: "hack" }))).status === 422);
  check("spam: honeypot 400", (await post(SMTP, fresh({ website: "x" }))).status === 400);
  check("spam: filled in under 3 s 400", (await post(SMTP, fresh({ startedAt: Date.now() }))).status === 400);
  check("bad request: missing key 400, broken JSON 400", (await post(SMTP, base)).status === 400 && (await post(SMTP, "{oops")).status === 400);
  check("bad request: non-JSON content type 415", (await post(SMTP, fresh(), { type: "text/plain" })).status === 415);
  check("bad request: over 32 KB 413", (await post(SMTP, fresh({ message: "x".repeat(40_000) }))).status === 413);
  check("bad request: GET 405", (await fetch(`http://127.0.0.1:${SMTP}/api/enquiry`)).status === 405);
  const codes = [];
  for (let i = 0; i < 7; i++) codes.push((await post(SMTP, fresh({ email: "bad" }), { ip: `9.9.9.${i}, 203.0.113.7` })).status);
  check("rate limit: 7th request 429, even with forged X-Forwarded-For entries", codes.slice(0, 6).every((c) => c === 422) && codes[6] === 429, codes.join(","));
  check("rejected requests saved nothing", (await count()) === before);

  /* No false success */
  const none = await post(NO_DB, fresh());
  check("no database settings: 503, no success", none.status === 503 && none.body.code === "NOT_CONFIGURED");
  const down = await post(DB_DOWN, fresh({ name: "Private Person" }));
  check("database unreachable: 500 SAVE_FAILED, no success", down.status === 500 && down.body.code === "SAVE_FAILED" && !JSON.stringify(down.body).includes("ECONN"));

  /* Resend */
  const q = await post(RESEND, fresh());
  check("Resend: accepted, email_status = sent", q.body.ok && (await until(async () => (await row(q.body.id)).email_status === "sent")));
  const rec = resends().at(-1);
  check("Resend: same recipient, sender and reply-to", JSON.stringify([rec.payload.to, rec.payload.from, rec.payload.reply_to]) === JSON.stringify([[INBOX], `NEXIO R&D TECH PRIVATE LIMITED <${INBOX}>`, base.email]), JSON.stringify(rec.payload.to));
  const sheet = await workbook(Buffer.from(rec.payload.attachments[0].content, "base64"));
  check("Excel: attachment opens with the enquiry", sheet["Enquiry ID"] === q.body.id && sheet["Requirements"] === base.message && sheet["Preferred Call Time"] === base.preferredCallTime && sheet["Quantity"] === "6");
  writeFileSync(file("mode"), "fail500");
  const f = await post(RESEND, fresh());
  check("mail provider down: enquiry still saved, email_status = failed", f.body.ok && (await until(async () => (await row(f.body.id)).email_status === "failed")));

  await sleep(300);
  check("logs: no customer data", !/test\.customer|98765|Private Person|Sample Public|DROP TABLE/.test(logs));
} catch (e) {
  check("test run completed", false, e.message);
} finally {
  await db?.end();
  for (const c of children) c.kill();
}
await sleep(300);
try {
  rmSync(W, { recursive: true, force: true });
} catch {}
const failed = results.filter((x) => x.startsWith("FAIL")).length;
console.log(`${results.join("\n")}\n\n${results.length - failed}/${results.length} passed`);
if (failed) console.log(`\n--- server output ---\n${logs.slice(-3000)}`);
process.exit(failed ? 1 : 0);
