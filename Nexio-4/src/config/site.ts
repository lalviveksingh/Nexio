/**
 * Central business configuration — the single source for contact details.
 *
 * Phone numbers, email and WhatsApp below are NEXIO's confirmed business details
 * (supplied by the client). They can be overridden per environment with the optional
 * NEXT_PUBLIC_* variables in `.env.example`; NEXT_PUBLIC_* values are inlined at build
 * time, so rebuild after changing them. Address/hours/socials stay hidden until supplied.
 */
const clean = (value: string | undefined) => {
  const v = value?.trim();
  return v ? v : null;
};

/** Confirmed by NEXIO. Display format "+91 99118 37655"-style is kept as supplied. */
const OFFICIAL = {
  phones: ["+91 9911837655", "+91 9711765554"],
  email: "enquiries@nexiordtech.com",
  whatsapp: "919911837655",
};

const phoneList = (clean(process.env.NEXT_PUBLIC_CONTACT_PHONES)?.split(",").map((p) => p.trim()).filter(Boolean) ?? OFFICIAL.phones).map(
  (display) => ({ display, tel: `tel:${display.replace(/[^\d+]/g, "")}` }),
);

export const siteConfig = {
  brand: "NEXIO",
  legalName: "NEXIO R&D TECH PRIVATE LIMITED",
  tagline: "Innovate. Educate. Elevate.",
  /** Canonical origin, no trailing slash. Keep the default in step with next.config.mjs. */
  siteUrl: (clean(process.env.NEXT_PUBLIC_SITE_URL) ?? "https://nexiordtech.com").replace(/\/+$/, ""),
  contact: {
    /** e.g. [{ display: "+91 9911837655", tel: "tel:+919911837655" }, …] */
    phones: phoneList,
    email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ?? OFFICIAL.email,
    /** Digits only with country code. */
    whatsapp: (clean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ?? OFFICIAL.whatsapp).replace(/\D/g, ""),
    /** TODO(client): registered / office address — hidden until supplied. */
    address: clean(process.env.NEXT_PUBLIC_BUSINESS_ADDRESS),
    /** TODO(client): business hours — hidden until supplied. */
    hours: clean(process.env.NEXT_PUBLIC_BUSINESS_HOURS),
  },
  /** Official social profile URLs. Empty entries are not rendered. */
  social: [
    { label: "LinkedIn", href: clean(process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN) },
    { label: "Instagram", href: clean(process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM) },
    { label: "Facebook", href: clean(process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK) },
    { label: "YouTube", href: clean(process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE) },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href)),
} as const;

/** Official click-to-chat link (opens the WhatsApp app on phones). */
export function whatsappHref(message?: string) {
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${siteConfig.contact.whatsapp}${text}`;
}

/** Desktop: open WhatsApp Web straight into the chat with NEXIO's number. */
export function whatsappWebHref(message?: string) {
  const text = message ? `&text=${encodeURIComponent(message)}` : "";
  return `https://web.whatsapp.com/send?phone=${siteConfig.contact.whatsapp}${text}`;
}

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/products-services", label: "Products & Services" },
  { href: "/classroom-solutions", label: "Classroom Solutions" },
  { href: "/interactive-flat-panels", label: "Interactive Flat Panels" },
  { href: "/contact", label: "Contact" },
] as const;
