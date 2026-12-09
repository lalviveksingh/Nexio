import Link from "next/link";
import { siteConfig, navItems, whatsappHref } from "@/config/site";
import { concept } from "@/config/concept";
import { categories } from "@/data/content";
import { Logo } from "@/components/Logo";

export function SiteFooter() {
  const { contact } = siteConfig;
  const wa = whatsappHref("Hello NEXIO, I would like to make an enquiry.");
  const year = new Date().getFullYear();
  const hasContact = contact.phone || contact.email || contact.address || wa;

  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <Logo />
          <p className="footer-line">{concept.descriptor}</p>
          <p className="footer-tagline">{siteConfig.tagline}</p>
        </div>

        <nav className="footer-col" aria-label="Footer: pages">
          <p className="footer-heading">Company</p>
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/classroom-studio">Classroom Studio</Link>
            </li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Footer: products">
          <p className="footer-heading">Products</p>
          <ul>
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link href={c.href ?? `/products-services#${c.id}`}>{c.title}</Link>
              </li>
            ))}
            <li>
              <Link href="/products-services#catalogue">All categories</Link>
            </li>
          </ul>
        </nav>

        <div className="footer-col">
          <p className="footer-heading">Contact</p>
          {hasContact ? (
            <ul>
              {contact.phone && (
                <li>
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a>
                </li>
              )}
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
              )}
              {wa && (
                <li>
                  <a href={wa} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </li>
              )}
              {contact.address && <li className="footer-address">{contact.address}</li>}
            </ul>
          ) : (
            <p className="footer-muted">
              Contact details will be published soon. Until then, please use the <Link href="/contact">enquiry form</Link>.
            </p>
          )}
          {siteConfig.social.length > 0 && (
            <ul className="footer-social">
              {siteConfig.social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          © {year} {siteConfig.legalName}. All rights reserved.
        </p>
        <p className="footer-muted">
          {/* TODO(NEXIO): link the approved privacy policy here once published. */}
          Imagery is illustrative. Product specifications are confirmed with each quotation.
        </p>
      </div>
    </footer>
  );
}
