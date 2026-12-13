"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Info, Loader2 } from "lucide-react";
import { enquiryForm, ENQUIRY_TYPES } from "@/data/enquiryForm";
import {
  activeFields, isVisible, validateAll, validateField,
  type Errors, type FormField, type SubmitResponse, type Values,
} from "@/lib/formSchema";
import { WhatsAppLink } from "@/components/WhatsApp";
import { siteConfig } from "@/config/site";

/** True only in the static GitHub Pages demo build (see scripts/build-pages.mjs). */
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

type Status = "idle" | "submitting" | "success" | "not-configured" | "error" | "unknown" | "rate-limited" | "already";

const newKey = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Renders any FormSchema. Field order, labels, options, required flags, validation
 * and conditional visibility all come from data (src/data/enquiryForm.ts).
 */
export function EnquiryForm({
  defaultType,
  source = "website",
  title,
  showWhatsApp = true,
}: {
  defaultType?: string;
  source?: string;
  title?: string;
  /** Hide the in-form WhatsApp button where the page already shows one (e.g. Contact). */
  showWhatsApp?: boolean;
}) {
  const schema = enquiryForm;
  const uid = useId();
  const [values, setValues] = useState<Values>(() => ({ enquiryType: defaultType ?? "", sourcePage: source }));
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [submissionId, setSubmissionId] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const startedAt = useRef(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  /** Guards against double-clicks / parallel submits from this form session. */
  const inFlight = useRef(false);
  /**
   * Idempotency key for the current enquiry. Reused for every retry of the SAME values
   * (so a retry never emails twice), replaced when the values change or after success.
   */
  const attempt = useRef<{ key: string; fingerprint: string } | null>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    // Pre-fill from ?type=…&product=… (used by product cards and CTAs).
    const q = new URLSearchParams(window.location.search);
    const next: Values = {};
    const t = q.get("type");
    if (t && ENQUIRY_TYPES.some((e) => e.value === t)) next.enquiryType = t;
    const product = q.get("product");
    const productField = schema.fields.find((f) => f.id === "product");
    if (product && productField?.options?.some((o) => o.value === product)) {
      next.product = product;
      if (!t && !defaultType) next.enquiryType = "product";
    }
    const size = q.get("size");
    if (size) next.panelSize = size;
    if (Object.keys(next).length) setValues((v) => ({ ...v, ...next }));
  }, [schema, defaultType]);

  const fields = useMemo(() => activeFields(schema).filter((f) => f.type !== "hidden"), [schema]);
  const visible = fields.filter((f) => isVisible(f, values, schema.fields));
  const id = (f: string) => `${uid}-${f}`;

  const set = (field: FormField, value: string | string[]) => {
    const next = { ...values, [field.id]: value };
    setValues(next);
    if (submitted || errors[field.id]) setErrors((e) => ({ ...e, [field.id]: validateField(field, value) ?? "" }));
  };

  const onBlur = (field: FormField) => {
    const err = validateField(field, values[field.id]);
    setErrors((e) => ({ ...e, [field.id]: err ?? "" }));
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current) return;
    setSubmitted(true);
    const found = validateAll(schema, values);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    inFlight.current = true;
    setStatus("submitting");
    try {
      if (DEMO_MODE) {
        await sleep(500);
        setStatus("not-configured");
        return;
      }
      const fingerprint = JSON.stringify(values);
      if (!attempt.current || attempt.current.fingerprint !== fingerprint) attempt.current = { key: newKey(), fingerprint };
      const payload = JSON.stringify({ ...values, website: honeypot, startedAt: startedAt.current, idempotencyKey: attempt.current.key });

      // A 409 means the server is still processing this same key — wait and ask again (same key).
      for (let tries = 0; tries < 4; tries++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 30_000);
        let res: Response;
        try {
          res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, signal: controller.signal });
        } finally {
          clearTimeout(timer);
        }
        const body = (await res.json().catch(() => ({ ok: false, code: "SEND_FAILED" }))) as SubmitResponse;
        if (body.ok) {
          setSubmissionId(body.id);
          setStatus("success");
          attempt.current = null;
          return;
        }
        if (body.code === "ALREADY_SUBMITTED") {
          setSubmissionId(body.id);
          setStatus("already");
          return;
        }
        if (body.code === "IN_PROGRESS") {
          await sleep(2500);
          continue;
        }
        if (body.code === "VALIDATION") {
          setErrors(body.errors);
          setStatus("idle");
          requestAnimationFrame(() => summaryRef.current?.focus());
          return;
        }
        setStatus(body.code === "EMAIL_NOT_CONFIGURED" ? "not-configured" : body.code === "RATE_LIMITED" ? "rate-limited" : "error");
        return;
      }
      setStatus("unknown");
    } catch {
      // Network error or timeout: the server may or may not have accepted it. Keep the key for a safe retry.
      setStatus("unknown");
    } finally {
      inFlight.current = false;
      requestAnimationFrame(() => statusRef.current?.focus());
    }
  }

  const errorList = visible.filter((f) => errors[f.id]);
  const typeLabel = ENQUIRY_TYPES.find((t) => t.value === values.enquiryType)?.label;
  const waMessage = [`Hello NEXIO, I have an enquiry${typeLabel ? ` (${typeLabel})` : ""}.`, values.product ? `Product: ${values.product}` : "", values.message ? `${values.message}` : ""]
    .filter(Boolean)
    .join("\n");

  if (status === "success") {
    return (
      <div className="form-status form-status-success" role="status" tabIndex={-1} ref={statusRef}>
        <CheckCircle2 size={28} aria-hidden="true" />
        <div>
          <h3>Thank you — your enquiry has been submitted.</h3>
          <p>
            It has been accepted for delivery to the NEXIO team{submissionId ? ` (reference ${submissionId})` : ""}. We will reply
            using the contact details you provided.
          </p>
          <button type="button" className="btn btn-secondary" onClick={() => { setStatus("idle"); setValues({ enquiryType: "", sourcePage: source }); setSubmitted(false); }}>
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  const describedBy = (f: FormField) => (errors[f.id] ? `${id(f.id)}-error` : f.helper ? `${id(f.id)}-hint` : undefined);

  const control = (f: FormField) => {
    const common = {
      id: id(f.id),
      name: f.id,
      "aria-invalid": errors[f.id] ? (true as const) : undefined,
      "aria-required": f.required || undefined,
      "aria-describedby": describedBy(f),
      onBlur: () => onBlur(f),
    };
    const v = (values[f.id] as string) ?? "";
    switch (f.type) {
      case "textarea":
        return <textarea rows={5} value={v} placeholder={f.placeholder} onChange={(e) => set(f, e.target.value)} {...common} />;
      case "select": {
        const groups = Array.from(new Set(f.options?.map((o) => o.group ?? "")));
        return (
          <div className="select-wrap">
            <select value={v} onChange={(e) => set(f, e.target.value)} {...common}>
              <option value="">Select an option</option>
              {groups.map((g) =>
                g ? (
                  <optgroup key={g} label={g}>
                    {f.options!.filter((o) => o.group === g).map((o) => (
                      <option key={o.value} value={o.value}>{o.label ?? o.value}</option>
                    ))}
                  </optgroup>
                ) : (
                  f.options!.filter((o) => !o.group).map((o) => <option key={o.value} value={o.value}>{o.label ?? o.value}</option>)
                ),
              )}
            </select>
          </div>
        );
      }
      case "number":
        return <input type="number" inputMode="numeric" min={1} step={1} value={v} placeholder={f.placeholder} onChange={(e) => set(f, e.target.value)} {...common} />;
      default:
        return (
          <input
            type={f.type === "tel" ? "tel" : f.type === "email" ? "email" : "text"}
            inputMode={f.type === "tel" ? "tel" : f.type === "email" ? "email" : undefined}
            autoComplete={f.autoComplete}
            value={v}
            placeholder={f.placeholder}
            onChange={(e) => set(f, e.target.value)}
            {...common}
          />
        );
    }
  };

  const fieldBlock = (f: FormField) => {
    const head = (
      <>
        {f.label}
        {f.required ? <span className="req" aria-hidden="true"> *</span> : <span className="optional"> (optional)</span>}
      </>
    );
    const hint = f.helper && !errors[f.id] ? <p className="field-hint" id={`${id(f.id)}-hint`}>{f.helper}</p> : null;
    const err = errors[f.id] ? (
      <p className="field-error" id={`${id(f.id)}-error`}>
        <AlertCircle size={14} aria-hidden="true" /> {errors[f.id]}
      </p>
    ) : null;

    if (f.type === "radio" || f.type === "checkbox-group") {
      const isRadio = f.type === "radio";
      const selected = values[f.id];
      return (
        <fieldset key={f.id} className={`field field-choice field-${f.id} ${errors[f.id] ? "has-error" : ""}`} aria-describedby={describedBy(f)}>
          <legend>{head}</legend>
          <div className={`choice-row ${f.id === "enquiryType" ? "choice-cards" : ""}`} role={isRadio ? "radiogroup" : undefined} aria-required={f.required || undefined}>
            {f.options!.map((o) => {
              const checked = isRadio ? selected === o.value : Array.isArray(selected) && selected.includes(o.value);
              return (
                <label key={o.value} className={`choice ${checked ? "is-checked" : ""}`}>
                  <input
                    type={isRadio ? "radio" : "checkbox"}
                    name={f.id}
                    value={o.value}
                    checked={checked}
                    onChange={() => {
                      if (isRadio) set(f, o.value);
                      else {
                        const cur = Array.isArray(selected) ? selected : [];
                        set(f, checked ? cur.filter((x) => x !== o.value) : [...cur, o.value]);
                      }
                    }}
                  />
                  <span>{o.label ?? o.value}</span>
                </label>
              );
            })}
          </div>
          {hint}
          {err}
        </fieldset>
      );
    }
    return (
      <div key={f.id} className={`field field-${f.id} ${f.half ? "half" : "full"} ${errors[f.id] ? "has-error" : ""}`}>
        <label htmlFor={id(f.id)}>{head}</label>
        {control(f)}
        {hint}
        {err}
      </div>
    );
  };

  return (
    <form className="enquiry-form" noValidate onSubmit={onSubmit} aria-label={title ?? "Enquiry form"}>
      <p className="form-note">
        Fields marked <span className="req">*</span> are required. More fields appear depending on your enquiry type.
      </p>

      {submitted && errorList.length > 0 && (
        <div className="form-summary" role="alert" tabIndex={-1} ref={summaryRef}>
          <p>
            <strong>Please check {errorList.length === 1 ? "1 field" : `${errorList.length} fields`}:</strong>
          </p>
          <ul>
            {errorList.map((f) => (
              <li key={f.id}>
                <a href={`#${id(f.id)}`}>{f.label}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="form-grid">{visible.map(fieldBlock)}</div>

      <div className="hp" aria-hidden="true">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input id={`${uid}-website`} type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-lg" disabled={status === "submitting"} aria-busy={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <Loader2 className="spin" size={18} aria-hidden="true" />
              <span>Sending…</span>
            </>
          ) : (
            <span>Send enquiry</span>
          )}
        </button>
        {showWhatsApp && <WhatsAppLink className="btn btn-whatsapp btn-lg" message={waMessage} />}
      </div>
      <p className="form-privacy">Your details are used only to respond to this enquiry. {/* TODO(NEXIO): approved privacy/consent copy */}</p>

      <div aria-live="polite" ref={statusRef} tabIndex={-1} className="form-live">
        {status === "not-configured" && (
          <div className="form-status form-status-info">
            <Info size={22} aria-hidden="true" />
            <div>
              <h3>Online enquiries are not available here yet</h3>
              <p>
                Your enquiry passed validation but was <strong>not sent</strong>, because online submission is not active on this copy
                of the website. Your details are still in the form — please contact NEXIO directly:
              </p>
              <p className="fallback-contacts">
                {siteConfig.contact.phones.map((ph) => (
                  <a key={ph.tel} href={ph.tel} aria-label={`Call ${ph.display}`}>
                    {ph.display}
                  </a>
                ))}
                <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
                <WhatsAppLink className="fallback-wa" message={waMessage} label="WhatsApp" />
              </p>
            </div>
          </div>
        )}
        {status === "error" && (
          <div className="form-status form-status-error">
            <AlertCircle size={22} aria-hidden="true" />
            <div>
              <h3>Your enquiry could not be sent</h3>
              <p>
                Our email service did not accept it, so NEXIO has <strong>not</strong> received it yet. Your details are still in the
                form — press <strong>Send enquiry</strong> again in a moment, or contact us by phone or WhatsApp.
              </p>
            </div>
          </div>
        )}
        {status === "unknown" && (
          <div className="form-status form-status-error">
            <AlertCircle size={22} aria-hidden="true" />
            <div>
              <h3>We couldn’t confirm your enquiry</h3>
              <p>
                The connection was interrupted, so we can’t tell whether it reached us. Your details are still in the form — press
                <strong> Send enquiry</strong> again. Retrying the same enquiry will not send a duplicate.
              </p>
            </div>
          </div>
        )}
        {status === "already" && (
          <div className="form-status form-status-info">
            <Info size={22} aria-hidden="true" />
            <div>
              <h3>This enquiry was already submitted</h3>
              <p>
                An earlier attempt with these same details{submissionId ? ` (reference ${submissionId})` : ""} was already handed to our
                email service, so it was <strong>not sent again</strong> to avoid a duplicate. If you are unsure it reached us, please
                call or WhatsApp NEXIO, or change your message to send a new enquiry.
              </p>
            </div>
          </div>
        )}
        {status === "rate-limited" && (
          <div className="form-status form-status-error">
            <AlertCircle size={22} aria-hidden="true" />
            <div>
              <h3>Too many attempts</h3>
              <p>Please wait a few minutes before sending another enquiry.</p>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
