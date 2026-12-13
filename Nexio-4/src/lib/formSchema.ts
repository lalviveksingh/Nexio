/**
 * Schema-driven form engine shared by the browser and the server.
 *
 * A form is plain data (see src/data/enquiryForm.ts). Today the schema ships with the
 * site; when NEXIO chooses a backend/CMS, the same structure can be loaded from the
 * admin field builder instead (see README → "Admin field builder"). Nothing in this
 * file needs to change for that: every rule (required, options, validation, order,
 * active, conditional visibility) is read from the schema.
 */

export type FieldType = "text" | "textarea" | "email" | "tel" | "number" | "select" | "radio" | "checkbox-group" | "hidden";

export type Condition = { field: string; in: string[] };

export type FieldOption = { value: string; label?: string; group?: string };

export type FormField = {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  helper?: string;
  required?: boolean;
  options?: FieldOption[];
  order: number;
  active: boolean;
  /** "email" | "phone" | "int:min:max" | "len:min:max" */
  validation?: string;
  /** Field is shown (and validated) only if ANY condition matches. */
  showWhen?: Condition[];
  /** Layout hint: half-width on wide screens. */
  half?: boolean;
  autoComplete?: string;
};

export type FormSchema = {
  id: string;
  version: number;
  status: "draft" | "published";
  fields: FormField[];
};

export type Values = Record<string, string | string[]>;
export type Errors = Record<string, string>;

export function activeFields(schema: FormSchema) {
  return schema.fields.filter((f) => f.active).sort((a, b) => a.order - b.order);
}

const asString = (v: Values[string] | undefined) => (Array.isArray(v) ? v.join(", ") : (v ?? "")).trim();

/**
 * A field is visible when it has no conditions, or when ANY condition matches — and a
 * condition only counts if the field it depends on is itself visible (so hidden values
 * left over from an earlier choice never reveal fields).
 */
export function isVisible(field: FormField, values: Values, fields?: FormField[], depth = 0): boolean {
  if (!field.showWhen?.length) return true;
  if (depth > 8) return false;
  return field.showWhen.some((c) => {
    const dep = fields?.find((f) => f.id === c.field);
    if (dep && dep.active === false) return false;
    if (dep && !isVisible(dep, values, fields, depth + 1)) return false;
    const v = values[c.field];
    const list = Array.isArray(v) ? v : [v ?? ""];
    return list.some((x) => c.in.includes(x));
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateField(field: FormField, raw: Values[string] | undefined): string | undefined {
  const value = asString(raw);
  if (field.type === "hidden") return undefined;
  if (!value) return field.required ? `Please ${field.type === "select" || field.type === "radio" ? "choose" : "enter"} ${field.label.toLowerCase()}.` : undefined;

  if (field.options && (field.type === "select" || field.type === "radio")) {
    if (!field.options.some((o) => o.value === value)) return `Please choose a valid option for ${field.label.toLowerCase()}.`;
  }
  if (field.type === "checkbox-group" && field.options) {
    const picked = Array.isArray(raw) ? raw : [value];
    if (picked.some((p) => !field.options!.some((o) => o.value === p))) return "Please choose from the listed options.";
  }

  const rule = field.validation ?? (field.type === "email" ? "email" : field.type === "tel" ? "phone" : undefined);
  if (rule === "email" && !EMAIL_RE.test(value)) return "Please enter a valid email address, e.g. name@organisation.com.";
  if (rule === "phone") {
    const digits = value.replace(/\D/g, "");
    if (!/^[+\d][\d\s\-()]*$/.test(value) || digits.length < 7 || digits.length > 15)
      return "Please enter a valid phone number (7–15 digits, country code optional).";
  }
  if (rule?.startsWith("int:")) {
    const [, min, max] = rule.split(":").map(Number);
    const n = Number(value);
    if (!Number.isInteger(n) || n < min || n > max) return `Please enter a whole number between ${min} and ${max}.`;
  }
  if (rule?.startsWith("len:")) {
    const [, min, max] = rule.split(":").map(Number);
    if (value.length < min) return `Please write at least ${min} characters.`;
    if (value.length > max) return `Please keep this under ${max} characters.`;
  }
  return undefined;
}

/** Validate every active, visible field. Hidden-by-condition fields are ignored. */
export function validateAll(schema: FormSchema, values: Values): Errors {
  const errors: Errors = {};
  for (const f of activeFields(schema)) {
    if (!isVisible(f, values, schema.fields)) continue;
    const e = validateField(f, values[f.id]);
    if (e) errors[f.id] = e;
  }
  return errors;
}

/** Keep only known, visible fields; trim and cap lengths. Used on the server. */
export function sanitise(schema: FormSchema, raw: Record<string, unknown>): Values {
  const out: Values = {};
  for (const f of activeFields(schema)) {
    const v = raw[f.id];
    if (Array.isArray(v)) out[f.id] = v.filter((x): x is string => typeof x === "string").map((x) => x.trim().slice(0, 200)).slice(0, 20);
    else if (typeof v === "string") out[f.id] = v.trim().slice(0, f.type === "textarea" ? 3000 : 300);
  }
  for (const f of activeFields(schema)) if (!isVisible(f, out, schema.fields)) delete out[f.id];
  return out;
}

export function labelFor(schema: FormSchema, id: string) {
  return schema.fields.find((f) => f.id === id)?.label ?? id;
}

export type SubmitResponse =
  | { ok: true; id: string; duplicate?: boolean }
  | { ok: false; code: "VALIDATION"; errors: Errors }
  | { ok: false; code: "ALREADY_SUBMITTED"; id: string }
  | { ok: false; code: "EMAIL_NOT_CONFIGURED" | "SEND_FAILED" | "RATE_LIMITED" | "BAD_REQUEST" | "IN_PROGRESS" };
