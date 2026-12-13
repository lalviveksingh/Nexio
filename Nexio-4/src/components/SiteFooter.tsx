import Link from "next/link";
import { siteConfig, navItems } from "@/config/site";
import { WhatsAppLink } from "@/components/WhatsApp";
import { concept } from "@/config/concept";
import { categories } from "@/data/content";
import { Logo } from "@/components/Logo";

export function SiteFooter() {
  const { contact } = siteConfig;
  const year = new Date().getFullYear();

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
          <ul>
            {contact.phones.map((p) => (
              <li key={p.tel}>
                <a href={p.tel} aria-label={`Call ${p.display}`}>
                  {p.display}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${contact.email}`} className="contact-email">
                {contact.email}
              </a>
            </li>
            <li>
              <WhatsAppLink className="footer-wa" />
            </li>
            {contact.address && <li className="footer-address">{contact.address}</li>}
          </ul>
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
