// End-to-end test of the enquiry pipeline. See scripts/test/README.md.
// Usage: node scripts/test/e2e.mjs <work-dir>   (work-dir holds mail.txt, resend.jsonl, resend_mode.txt)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
const require = createRequire(new URL("../../package.json", import.meta.url));
const ExcelJS = require("exceljs");

const S = process.argv[2];
const results = [];
const check = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
  message: "We need six 75-inch panels with wall mounts for Grades 6–10.\nPlease include installation and teacher training. Ünïcødé ✓ — test.",
  sourcePage: "contact",
  // Not in the current schema — must still appear in the workbook (dynamic field support):
  preferredCallTime: "Weekdays after 3 pm",
  campuses: ["North campus", "South campus"],
  budget: { currency: "INR", range: "Not decided" },
};

async function post(port, body) {
  const r = await fetch(`http://localhost:${port}/api/enquiry`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: r.status, body: await r.json() };
}

async function readWorkbook(buf) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.getWorksheet("Enquiry");
  const headers = ws.getRow(1).values.slice(1);
  const vals = ws.getRow(2).values.slice(1);
  const map = Object.fromEntries(headers.map((h, i) => [h, vals[i]]));
  const ds = wb.getWorksheet("Details");
  return { map, headers, bold: ws.getRow(1).getCell(1).font?.bold, wrap: ws.getRow(2).getCell(10).alignment?.wrapText, dateFmt: ws.getCell(2, 2).numFmt, details: ds.rowCount, sheets: wb.worksheets.map((w) => w.name) };
}

function smtpMessages() {
  if (!existsSync(`${S}/mail.txt`)) return [];
  return readFileSync(`${S}/mail.txt`, "utf8").split("=====END=====").filter((m) => m.includes("Subject:"));
}
function smtpAttachment(msg) {
  // nodemailer base64-encodes the attachment part
  const part = msg.split(/----_NmP[^\n]*\n/).find((p) => p.includes("spreadsheetml"));
  const b64 = part.split(/\r?\n\r?\n/).slice(1).join("").replace(/[^A-Za-z0-9+/=]/g, "");
  return { buf: Buffer.from(b64, "base64"), filename: ((part.match(/filename=("?)([^"\r\n;]+)\1/) || [])[2] ?? "").trim() };
}

/* ---------------- SMTP provider ---------------- */
{
  const key = randomUUID();
  const r = await post(3014, { ...base, idempotencyKey: key });
  check("SMTP: valid enquiry accepted (200 + reference)", r.status === 200 && r.body.ok && /^NX-[0-9A-F]{8}$/.test(r.body.id), JSON.stringify(r.body));
  await sleep(500);
  const msgs = smtpMessages();
  check("SMTP: exactly one email delivered to sink", msgs.length === 1, `${msgs.length} message(s)`);
  const m = msgs[0] ?? "";
  check("SMTP: recipient is default lalviveksingh2@gmail.com", /^To: lalviveksingh2@gmail\.com/m.test(m));
  check("SMTP: subject 'New Customer Enquiry — NEXIO'", m.includes("Subject:") && (m.includes("New Customer Enquiry") || m.includes("New_Customer_Enquiry")));
  check("SMTP: body contains reference", m.includes(r.body.id));
  check("SMTP: reply-to is the customer", /^Reply-To: test\.customer@example\.com/m.test(m));
  const { buf, filename } = smtpAttachment(m);
  writeFileSync(`${S}/test-smtp.xlsx`, buf);
  check("SMTP: attachment is a real .xlsx (ZIP signature PK)", buf[0] === 0x50 && buf[1] === 0x4b, `${buf.length} bytes`);
  check("SMTP: filename NEXIO_Enquiry_<date>_<id>.xlsx", /^NEXIO_Enquiry_\d{4}-\d{2}-\d{2}_NX-[0-9A-F]{8}\.xlsx$/.test(filename ?? ""), filename);
  const wb = await readWorkbook(buf);
  check("XLSX: sheets Enquiry + Details", wb.sheets.join(",") === "Enquiry,Details");
  check("XLSX: header row bold", wb.bold === true);
  check("XLSX: requirements wrap", wb.wrap === true);
  check("XLSX: date formatted", wb.dateFmt === "dd-mmm-yyyy");
  check("XLSX: Enquiry ID", wb.map["Enquiry ID"] === r.body.id);
  check("XLSX: core fields", wb.map["Customer Name"] === "Test Customer" && wb.map["Company / Organisation"] === "Sample Public School" && wb.map["Email"] === "test.customer@example.com" && wb.map["Phone"] === "+91 98765 43210" && wb.map["Enquiry Category"] === "Interactive panel / classroom" && wb.map["Product / Service"] === "Interactive Flat Panel Display");
  check("XLSX: message intact incl. newline + unicode", wb.map["Requirements"] === base.message);
  check("XLSX: schema extras (city, room, size, qty, installation, source)", wb.map["City / state"] === "Gurugram, Haryana" && wb.map["Room type"] === "Classroom" && wb.map["Preferred display size"] === "75-inch" && wb.map["Quantity"] === "6" && wb.map["Installation / deployment required?"] === "Yes" && wb.map["Source page"] === "contact");
  check("XLSX: dynamic non-schema fields included", wb.map["Preferred Call Time"] === "Weekdays after 3 pm" && wb.map["Campuses"] === "North campus, South campus" && wb.map["Budget"] === "Currency: INR; Range: Not decided", JSON.stringify({ a: wb.map["Preferred Call Time"], b: wb.map["Campuses"], c: wb.map["Budget"] }));
  check("XLSX: reserved keys not leaked", !wb.headers.some((h) => /idempotency|started|website/i.test(h)));

  // Retry of the same key (e.g. user pressed Send again after a timeout): same ID, no second email.
  const again = await post(3014, { ...base, idempotencyKey: key });
  await sleep(300);
  check("SMTP: retry with same key → same reference, no duplicate email", again.body.ok && again.body.id === r.body.id && smtpMessages().length === 1, JSON.stringify(again.body));

  // Double-click: two simultaneous requests with one key → exactly one email.
  const key2 = randomUUID();
  const both = await Promise.all([post(3014, { ...base, name: "Double Click", idempotencyKey: key2 }), post(3014, { ...base, name: "Double Click", idempotencyKey: key2 })]);
  await sleep(500);
  const okCount = both.filter((b) => b.body.ok).length;
  const inProgress = both.filter((b) => b.body.code === "IN_PROGRESS").length;
  check("SMTP: simultaneous double submit → 1 email (other gets IN_PROGRESS/same id)", smtpMessages().length === 2 && okCount >= 1 && okCount + inProgress === 2, `ok=${okCount} inProgress=${inProgress} emails=${smtpMessages().length}`);

  // A genuinely new enquiry (new key) is not treated as a duplicate.
  const r3 = await post(3014, { ...base, name: "Second Customer", idempotencyKey: randomUUID() });
  await sleep(300);
  check("SMTP: genuinely new enquiry is sent", r3.body.ok && r3.body.id !== r.body.id && smtpMessages().length === 3);

  // Validation + spam
  const bad = await post(3014, { ...base, email: "not-an-email", phone: "12", message: "short", idempotencyKey: randomUUID() });
  check("API: invalid data rejected 422 with field errors", bad.status === 422 && bad.body.errors?.email && bad.body.errors?.phone && bad.body.errors?.message);
  const spam = await post(3014, { ...base, website: "http://spam", idempotencyKey: randomUUID() });
  check("API: honeypot rejected 400", spam.status === 400);
  const nokey = await post(3014, { ...base });
  check("API: missing idempotency key rejected 400", nokey.status === 400);
  const big = await fetch("http://localhost:3014/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...base, message: "x".repeat(40000), idempotencyKey: randomUUID() }) });
  check("API: oversized body rejected 413", big.status === 413);
}

/* ---------------- Resend provider ---------------- */
{
  const key = randomUUID();
  const r = await post(3015, { ...base, idempotencyKey: key });
  check("RESEND: valid enquiry accepted (200 + reference)", r.status === 200 && r.body.ok, JSON.stringify(r.body));
  const lines = readFileSync(`${S}/resend.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const rec = lines.at(-1);
  check("RESEND: Authorization bearer sent", rec.auth_present);
  check("RESEND: Idempotency-Key header sent", rec.idempotency_key === `nexio-enquiry/${key}`);
  check("RESEND: to/from/subject/reply_to", rec.payload.to[0] === "lalviveksingh2@gmail.com" && rec.payload.subject === "New Customer Enquiry — NEXIO" && rec.payload.reply_to === "test.customer@example.com" && rec.payload.from.includes("enquiries@example.test"));
  check("RESEND: email body wording", rec.payload.text.startsWith("Dear NEXIO Team,") && rec.payload.text.includes(`Enquiry Reference: ${r.body.id}`) && rec.payload.text.includes("NEXIO Website Enquiry System"));
  const att = rec.payload.attachments[0];
  const buf = Buffer.from(att.content, "base64");
  writeFileSync(`${S}/test-resend.xlsx`, buf);
  const wb = await readWorkbook(buf);
  check("RESEND: attachment base64 decodes to a valid workbook with all fields", wb.map["Enquiry ID"] === r.body.id && wb.map["Requirements"] === base.message && wb.map["Preferred Call Time"] === "Weekdays after 3 pm", att.filename);

  // Provider failure → honest 502, then retry with same key after recovery → 200, one accepted email.
  writeFileSync(`${S}/resend_mode.txt`, "fail500");
  const key2 = randomUUID();
  const f = await post(3015, { ...base, name: "Retry Customer", idempotencyKey: key2 });
  check("RESEND: provider 500 → 502 SEND_FAILED (no false success)", f.status === 502 && f.body.code === "SEND_FAILED", JSON.stringify(f.body));
  writeFileSync(`${S}/resend_mode.txt`, "ok");
  const ok = await post(3015, { ...base, name: "Retry Customer", idempotencyKey: key2 });
  const ok2 = await post(3015, { ...base, name: "Retry Customer", idempotencyKey: key2 });
  const lines2 = readFileSync(`${S}/resend.jsonl`, "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((x) => x.idempotency_key === `nexio-enquiry/${key2}`);
  check("RESEND: retry after failure succeeds with same reference; repeat does not re-send", ok.body.ok && ok2.body.ok && ok.body.id === ok2.body.id && lines2.length === 1, `accepted records for key: ${lines2.length}`);
}

console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
