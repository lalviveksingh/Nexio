import type { Metadata } from "next";
import { pageUrl } from "@/lib/seo";
import Link from "next/link";
import { Check } from "lucide-react";
import { categories, configNote, pillars, productFamilies, services, servicesNote } from "@/data/content";
import { Icon } from "@/components/Icon";
import { ProductArt } from "@/components/ProductArt";
import { Note } from "@/components/blocks";
import { CategoryCatalogue } from "@/components/product";
import { Reveal, RevealGroup, RevealItem, WordReveal } from "@/components/Motion";
import { SysHead } from "@/components/sys";
import { Cta } from "@/components/Cta";

export const metadata: Metadata = {
  ...pageUrl("/products-services"),
  title: "Products & Services",
  description:
    "IT products, technology solutions, sales & distribution, technical support and R&D — ten product categories, computing and display families, and end-to-end services from NEXIO.",
};

export default function ProductsServicesPage() {
  const familyCats = categories.filter((c) => productFamilies.some((p) => p.categoryId === c.id && p.status === "published"));
  return (
    <>
      <section className="v4-hero page compact" aria-labelledby="ps-title">
        <div className="container">
          <Reveal y={10}>
            <p className="status">
              <span className="sys-dot" aria-hidden="true" /> Products &amp; Services <span className="status-sep">/</span> 5 pillars · 10 categories
            </p>
          </Reveal>
          <div className="page-hero-split">
            <div id="ps-title">
              <WordReveal text={"Technology products and solutions, brought together."} accentWords={["together."]} />
            </div>
            <Reveal delay={0.4}>
              <p className="lead">
                NEXIO provides products, integration, deployment and ongoing support across education, business and institutional
                environments.
              </p>
              <nav className="anchor-nav" aria-label="On this page">
                <a href="#pillars">Business pillars</a>
                <a href="#catalogue">Product categories</a>
                <a href="#families">Computing &amp; display families</a>
                <a href="#services">Services</a>
              </nav>
            </Reveal>
          </div>
        </div>
      </section>

      {/* A — five pillars, full descriptions, once */}
      <section id="pillars" className="section" aria-labelledby="pillars-title">
        <div className="container">
          <SysHead label="Business pillars" id="pillars-title" title="Five pillars of service." />
          <RevealGroup className="pillar-rows">
            {pillars.map((p) => (
              <RevealItem key={p.id} className="pillar-row">
                <div id={p.id} className="pillar-row-head">
                  <span className="sys-code">{p.code}</span>
                  <span className="mod-icon">
                    <Icon name={p.icon} size={22} />
                  </span>
                  <h3>{p.title}</h3>
                </div>
                <p className="pillar-row-desc">{p.description}</p>
                <ul className="pillar-row-points">
                  {p.points.map((pt) => (
                    <li key={pt}>
                      <Check size={15} aria-hidden="true" /> {pt}
                    </li>
                  ))}
                </ul>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* B — ten categories (Version 2 names and order) */}
      <section id="catalogue" className="section bg-alt" aria-labelledby="catalogue-title">
        <div className="container">
          <SysHead label="Product categories" id="catalogue-title" title="Ten categories. One clear structure." lead="Filter by area, explore a category or send an enquiry straight from its card." />
          <CategoryCatalogue />
        </div>
      </section>

      {/* C — extended families, nested under their categories */}
      <section id="families" className="section" aria-labelledby="families-title">
        <div className="container">
          <SysHead label="Computing & display families" id="families-title" title="Product families within our categories." lead={configNote} />
          {familyCats.map((c) => (
            <div key={c.id} id={`families-${c.id}`} className="family-group">
              <Reveal>
                <h3 className="family-group-title">
                  <span className="sys-code">{c.number}</span> {c.title}
                </h3>
              </Reveal>
              <RevealGroup as="ul" className="family-grid">
                {productFamilies
                  .filter((p) => p.categoryId === c.id && p.status === "published")
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((f) => (
                    <RevealItem as="li" key={f.id} className="family-card">
                      <ProductArt kind={f.art} />
                      <div>
                        <h4>{f.name}</h4>
                        <p>{f.summary}</p>
                        <p className="family-config">{configNote}</p>
                        <Link className="spec-link" href={`/contact?type=product&product=${encodeURIComponent(f.name)}`}>
                          <span>Request a specification sheet</span>
                          <span className="sr-only"> for {f.name}</span>
                        </Link>
                      </div>
                    </RevealItem>
                  ))}
              </RevealGroup>
            </div>
          ))}
          <Note>Model-level specifications (processor, memory, storage, screen size, ports, OS and warranty) are shared with each quotation once the exact model is confirmed.</Note>
        </div>
      </section>

      {/* D — end-to-end services (actions, not the pillars again) */}
      <section id="services" className="section bg-alt" aria-labelledby="services-title">
        <div className="container">
          <SysHead label="End-to-end services" id="services-title" title="From planning to long-term support." lead={servicesNote} />
          <RevealGroup className="module-grid three">
            {services.map((s, i) => (
              <RevealItem key={s.title} className="mod">
                <div className="mod-top">
                  <span className="mod-icon">
                    <Icon name={s.icon} size={22} />
                  </span>
                  <span className="sys-code">SV/{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <Cta title="Need a complete set-up, not just a product?" text="NEXIO can combine products, integration, installation and after-sales support into one solution for your institution or business." primary={{ label: "Send a product enquiry", href: "/contact?type=product" }} />
    </>
  );
}
