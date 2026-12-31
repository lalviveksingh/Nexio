/** Saves enquiries to MySQL (table: database/schema.sql). Every value is a bound parameter. */
import { createHash } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { db, dbErrorCode } from "./db";
import type { Values } from "./formSchema";

/** Form field id → column. A field added to the form without a column here is kept in extra_fields. */
const COLUMNS = {
  enquiryType: "enquiry_type",
  name: "name",
  organisation: "organisation",
  email: "email",
  phone: "phone",
  city: "city",
  product: "product",
  roomType: "room_type",
  panelSize: "panel_size",
  quantity: "quantity",
  installation: "installation",
  supportDevice: "support_device",
  message: "message",
  sourcePage: "source_page",
} as const;

export type EmailStatus = "sent" | "failed" | "not_configured";

const TIMEOUT = 10_000;
const fieldIds = Object.keys(COLUMNS) as (keyof typeof COLUMNS)[];
const INSERT = `INSERT INTO enquiries (enquiry_ref, idempotency_key, submitted_at, ${fieldIds.map((f) => COLUMNS[f]).join(", ")}, extra_fields) VALUES (${Array(fieldIds.length + 4).fill("?").join(", ")})`;

/** Reference derived from the key, so a retry keeps the same one. `n` is used only on a collision. */
const refFor = (key: string, n: number) => `NX-${createHash("sha256").update(n ? `${key}:${n}` : key).digest("hex").slice(0, 8).toUpperCase()}`;

/**
 * Resolves only once the enquiry is stored. `duplicate` means this same key had already been
 * saved (double click, retry after a lost connection): the original row is kept, none is added.
 */
export async function saveEnquiry(key: string, values: Values, extras: Record<string, unknown>, submittedAt: Date): Promise<{ ref: string; duplicate: boolean }> {
  const text = (v: Values[string] | undefined) => (Array.isArray(v) ? v.join(", ") : v) || null;
  const unmapped = Object.fromEntries(Object.entries(values).filter(([k]) => !(k in COLUMNS)));
  const rest = { ...extras, ...unmapped };
  const fields = fieldIds.map((f) => (f === "quantity" && values.quantity ? Number(values.quantity) : text(values[f])));

  for (let n = 0; n < 3; n++) {
    const ref = refFor(key, n);
    try {
      await db().execute<ResultSetHeader>({ sql: INSERT, timeout: TIMEOUT }, [ref, key, submittedAt, ...fields, Object.keys(rest).length ? JSON.stringify(rest) : null]);
      return { ref, duplicate: false };
    } catch (e) {
      if (dbErrorCode(e) !== "ER_DUP_ENTRY") throw e;
      const [rows] = await db().execute<RowDataPacket[]>({ sql: "SELECT enquiry_ref FROM enquiries WHERE idempotency_key = ?", timeout: TIMEOUT }, [key]);
      if (rows[0]) return { ref: String(rows[0].enquiry_ref), duplicate: true };
      // Otherwise another enquiry happens to have this short reference: try the next one.
    }
  }
  throw new Error("REFERENCE_COLLISION");
}

export async function setEmailStatus(ref: string, status: EmailStatus) {
  await db().execute({ sql: "UPDATE enquiries SET email_status = ? WHERE enquiry_ref = ?", timeout: TIMEOUT }, [status, ref]);
}
