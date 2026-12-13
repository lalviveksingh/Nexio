/**
 * Builds a genuine .xlsx workbook (ExcelJS) for one enquiry — entirely in memory.
 * Nothing is written to disk — the workbook only exists as an in-memory Buffer.
 *
 * Dynamic by design: every submitted field is included. Known fields use their label
 * from the form schema; any other submitted keys (e.g. fields added to the schema later)
 * are appended automatically with a readable label.
 */
import ExcelJS from "exceljs";
import { type FormSchema, type Values } from "./formSchema";
import { ENQUIRY_TYPES } from "@/data/enquiryForm";

export const BUSINESS_TZ = "Asia/Kolkata";

export type EnquiryMeta = { id: string; receivedAt: Date };

/** Core columns, in the order the business asked for, mapped to schema field ids. */
const CORE: { header: string; field?: string; width: number; wrap?: boolean }[] = [
  { header: "Enquiry ID", width: 22 },
  { header: "Submission Date", width: 16 },
  { header: "Submission Time", width: 16 },
  { header: "Customer Name", field: "name", width: 24 },
  { header: "Company / Organisation", field: "organisation", width: 28 },
  { header: "Email", field: "email", width: 30 },
  { header: "Phone", field: "phone", width: 20 },
  { header: "Enquiry Category", field: "enquiryType", width: 30 },
  { header: "Product / Service", field: "product", width: 32 },
  { header: "Requirements", field: "message", width: 60, wrap: true },
];

const humanise = (key: string) =>
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());

/** Arrays → "a, b"; objects → "key: value; …"; everything trimmed and printable. */
export function toCellText(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.map(toCellText).filter(Boolean).join(", ");
  if (typeof v === "object") return Object.entries(v as Record<string, unknown>).map(([k, x]) => `${humanise(k)}: ${toCellText(x)}`).join("; ");
  // Strip control characters that Excel cannot store (keeps tabs/newlines).
  return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

/** Wall-clock parts in the business time zone, for display and Excel date cells. */
export function zonedParts(d: Date, timeZone = BUSINESS_TZ) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  );
  const iso = `${parts.year}-${parts.month}-${parts.day}`;
  const time = `${parts.hour}:${parts.minute}:${parts.second}`;
  return { iso, time, display: `${parts.day}/${parts.month}/${parts.year} ${time} IST`, utcWallClock: new Date(`${iso}T${time}Z`) };
}

export type Row = { label: string; value: string };

/** Ordered label/value pairs: core fields first, then every other submitted field. */
export function enquiryRows(schema: FormSchema, values: Values, extras: Record<string, unknown>): { core: string[]; additional: Row[] } {
  const label = (id: string) => schema.fields.find((f) => f.id === id)?.label ?? humanise(id);
  const typeLabel = ENQUIRY_TYPES.find((t) => t.value === values.enquiryType)?.label ?? toCellText(values.enquiryType);
  const used = new Set(CORE.map((c) => c.field).filter(Boolean) as string[]);

  const core = CORE.slice(3).map((c) => (c.field === "enquiryType" ? typeLabel : toCellText(values[c.field!])));

  const additional: Row[] = [];
  // Schema fields in schema order (so new fields appear automatically, with their labels).
  for (const f of [...schema.fields].sort((a, b) => a.order - b.order)) {
    if (used.has(f.id) || !(f.id in values)) continue;
    additional.push({ label: f.label, value: toCellText(values[f.id]) });
  }
  // Any other submitted keys not in the schema (forward-compatible), already sanitised by the caller.
  for (const [k, v] of Object.entries(extras)) {
    if (used.has(k) || schema.fields.some((f) => f.id === k)) continue;
    additional.push({ label: label(k), value: toCellText(v) });
  }
  return { core, additional };
}

export async function buildEnquiryWorkbook(schema: FormSchema, values: Values, extras: Record<string, unknown>, meta: EnquiryMeta) {
  const { core, additional } = enquiryRows(schema, values, extras);
  const when = zonedParts(meta.receivedAt);

  const wb = new ExcelJS.Workbook();
  wb.creator = "NEXIO Website Enquiry System";
  wb.created = meta.receivedAt;
  wb.title = `NEXIO enquiry ${meta.id}`;

  const brand = { teal: "FF2F5455", orange: "FFFAA33B", soft: "FFF6F8F7", border: "FFC7D3D0" };
  const thin = { style: "thin" as const, color: { argb: brand.border } };
  const border = { top: thin, left: thin, bottom: thin, right: thin };

  /* Sheet 1 — one row per enquiry, filterable (easy to copy into a master list). */
  const ws = wb.addWorksheet("Enquiry", { views: [{ state: "frozen", ySplit: 1 }], properties: { defaultRowHeight: 20 } });
  ws.columns = [
    ...CORE.map((c) => ({ header: c.header, width: c.width })),
    ...additional.map((a) => ({ header: a.label, width: Math.min(40, Math.max(18, a.label.length + 4)) })),
  ];
  const row = ws.addRow([meta.id, when.utcWallClock, when.utcWallClock, ...core, ...additional.map((a) => a.value)]);
  ws.getCell(2, 2).numFmt = "dd-mmm-yyyy";
  ws.getCell(2, 3).numFmt = "hh:mm:ss";

  const header = ws.getRow(1);
  header.height = 28;
  header.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, name: "Calibri", size: 11 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: brand.teal } };
    cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
    cell.border = border;
  });
  row.eachCell({ includeEmpty: true }, (cell, col) => {
    cell.alignment = { vertical: "top", horizontal: col <= 3 ? "center" : "left", wrapText: true };
    cell.border = border;
    cell.font = { name: "Calibri", size: 11 };
  });
  // Requirements can be long: give the row room.
  const longest = Math.max(...[...core, ...additional.map((a) => a.value)].map((v) => v.length));
  row.height = Math.min(300, Math.max(22, Math.ceil(longest / 70) * 16));
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columns.length } };

  /* Sheet 2 — the same enquiry as a readable two-column form. */
  const ds = wb.addWorksheet("Details");
  ds.columns = [
    { header: "Field", width: 32 },
    { header: "Value", width: 80 },
  ];
  const detailRows: [string, string | Date][] = [
    ["Enquiry ID", meta.id],
    ["Submission date & time", when.display],
    ...CORE.slice(3).map((c, i): [string, string] => [c.header, core[i] || "—"]),
    ...additional.map((a): [string, string] => [a.label, a.value || "—"]),
  ];
  detailRows.forEach((r) => ds.addRow(r));
  ds.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: brand.teal } };
    cell.border = border;
  });
  ds.eachRow((r, n) => {
    if (n === 1) return;
    r.getCell(1).font = { bold: true, color: { argb: "FF2F5455" } };
    r.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: brand.soft } };
    r.eachCell((c) => {
      c.alignment = { vertical: "top", wrapText: true };
      c.border = border;
    });
  });

  const buffer = Buffer.from(await wb.xlsx.writeBuffer());
  const filename = `NEXIO_Enquiry_${when.iso}_${meta.id.replace(/[^A-Za-z0-9-]/g, "")}.xlsx`;
  return { buffer, filename, when };
}
