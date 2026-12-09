"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, MessageCircle } from "lucide-react";
import { enquiryForm, ENQUIRY_TYPES } from "@/data/enquiryForm";
import {
  activeFields, isVisible, validateAll, validateField,
  type Errors, type FormField, type SubmitResponse, type Values,
} from "@/lib/formSchema";
import { whatsappHref } from "@/config/site";

/** True only in the static GitHub Pages demo build (see scripts/build-pages.mjs). */
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

type Status = "idle" | "submitting" | "success" | "not-configured" | "error" | "rate-limited";

/**
 * Renders any FormSchema. Field order, labels, options, required flags, validation
 * and conditional visibility all come from data (src/data/enquiryForm.ts).
 */
export function EnquiryForm({ defaultType, source = "website", title }: { defaultType?: string; source?: string; title?: string }) {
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
    if (status === "submitting") return;
    setSubmitted(true);
    const found = validateAll(schema, values);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setStatus("submitting");
    if (DEMO_MODE) {
      await new Promise((r) => setTimeout(r, 500));
      setStatus("not-configured");
      requestAnimationFrame(() => statusRef.current?.focus());
      return;
    }
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: honeypot, startedAt: startedAt.current }),
      });
      const body = (await res.json().catch(() => ({ ok: false, code: "SEND_FAILED" }))) as SubmitResponse;
      if (body.ok) {
        setSubmissionId(body.id);
        setStatus("success");
      } else if (body.code === "VALIDATION") {
        setErrors(body.errors);
        setStatus("idle");
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      } else setStatus(body.code === "EMAIL_NOT_CONFIGURED" ? "not-configured" : body.code === "RATE_LIMITED" ? "rate-limited" : "error");
    } catch {
      setStatus("error");
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const errorList = visible.filter((f) => errors[f.id]);
  const typeLabel = ENQUIRY_TYPES.find((t) => t.value === values.enquiryType)?.label;
  const wa = whatsappHref(
    [`Hello NEXIO, I have an enquiry${typeLabel ? ` (${typeLabel})` : ""}.`, values.product ? `Product: ${values.product}` : "", values.message ? `${values.message}` : ""]
      .filter(Boolean)
      .join("\n"),
  );

  if (status === "success") {
    return (
      <div className="form-status form-status-success" role="status" tabIndex={-1} ref={statusRef}>
        <CheckCircle2 size={28} aria-hidden="true" />
        <div>
          <h3>Thank you — your enquiry has been sent.</h3>
          <p>
            The NEXIO team has received it{submissionId ? ` (reference ${submissionId})` : ""} and will reply using the contact
            details you provided.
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
        <button type="submit" className="btn btn-lg" disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <Loader2 className="spin" size={18} aria-hidden="true" />
              <span>Sending…</span>
            </>
          ) : (
            <span>Send enquiry</span>
          )}
        </button>
        {wa && (
          <a className="btn btn-secondary btn-lg" href={wa} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={18} aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>
        )}
      </div>
      <p className="form-privacy">Your details are used only to respond to this enquiry. {/* TODO(NEXIO): approved privacy/consent copy */}</p>

      <div aria-live="polite" ref={statusRef} tabIndex={-1} className="form-live">
        {status === "not-configured" && (
          <div className="form-status form-status-info">
            <Info size={22} aria-hidden="true" />
            <div>
              <h3>Email delivery is not set up yet</h3>
              <p>
                This is a demo website. Your enquiry passed validation but was <strong>not sent</strong>, because the email service
                has not been configured. Your details are still in the form.
              </p>
            </div>
          </div>
        )}
        {status === "error" && (
          <div className="form-status form-status-error">
            <AlertCircle size={22} aria-hidden="true" />
            <div>
              <h3>Your enquiry could not be sent</h3>
              <p>Something went wrong on our side. Your details are still in the form — please try again in a moment.</p>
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
