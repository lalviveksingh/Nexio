import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { concept } from "@/config/concept";
import { classroomHighlights, environments, photos, pillars, portfolioPreview, sitePhotos, whyNexio } from "@/data/content";
import { ButtonLink, Photo, ResponsivePhoto } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ArtCard } from "@/components/blocks";
import { MaskReveal, Reveal, RevealGroup, RevealItem, WordReveal } from "@/components/Motion";
import { SysHead } from "@/components/sys";
import { Cta } from "@/components/Cta";

export default function HomePage() {
  const { hero } = concept;
  return (
    <>
      {/* 2 — Hero: copy beside the image (never over it), compact product rail */}
      <section className="v4-hero" aria-labelledby="hero-title">
        <div className="container v4-hero-grid">
          <div className="v4-hero-copy">
            <Reveal y={10}>
              <p className="status">
                <span className="sys-dot" aria-hidden="true" /> NEXIO R&amp;D Tech <span className="status-sep">/</span> Innovate. Educate. Elevate.
              </p>
            </Reveal>
            <div id="hero-title" className="hero-h1">
              <WordReveal text={hero.title} accentWords={["Smarter"]} />
            </div>
            <Reveal delay={0.4}>
              <p className="lead">{hero.support}</p>
            </Reveal>
            <Reveal delay={0.5} className="btn-row hero-cta">
              <ButtonLink href={hero.primary.href} size="lg">
                {hero.primary.label}
              </ButtonLink>
              <ButtonLink href={hero.secondary.href} variant="secondary" size="lg">
                {hero.secondary.label}
              </ButtonLink>
            </Reveal>
          </div>
          <div className="v4-hero-visual">
            <MaskReveal onMount delay={0.25} className="v4-hero-photo">
              <Photo photo={photos.classroomHero} priority sizes="(max-width: 1023px) 100vw, 52vw" position="62% 50%" />
            </MaskReveal>
            <Reveal delay={0.7} className="product-rail" y={12}>
              <ul aria-label="Featured products">
                {[
                  // focus = centre of the product within the photo (fractions) and zoom, so each product sits centred
                  { kind: "ifpd" as const, label: "Interactive panels", href: "/interactive-flat-panels", focus: [0.57, 0.42, 1.2] },
                  { kind: "aio" as const, label: "Desktop & AIO PCs", href: "/products-services#computers-peripherals", focus: [0.52, 0.5, 1.05] },
                  { kind: "ledtv" as const, label: "LED displays", href: "/products-services#led-display", focus: [0.6, 0.43, 1.25] },
                ].map((p) => (
                  <li key={p.kind}>
                    <Link href={p.href} className="rail-item">
                      <span className="product-art product-photo">
                        <ResponsivePhoto
                          photo={sitePhotos[p.kind]}
                          className="framed"
                          style={{ "--fx": p.focus[0], "--fy": p.focus[1], "--zoom": p.focus[2] } as CSSProperties}
                          decorative
                        />
                      </span>
                      <span>{p.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3 — Five business pillars (short promise only; full descriptions live on Products & Services) */}
      <section className="section" aria-labelledby="pillars-title">
        <div className="container">
          <SysHead code="NX/01" label="What we do" id="pillars-title" title="Five capabilities. One integrated partner." lead="Products, solutions, supply, support and development — designed to work together." />
          <RevealGroup as="ul" className="pillar-grid">
            {pillars.map((p) => (
              <RevealItem as="li" key={p.id}>
                <Link href={`/products-services#${p.id}`} className="pillar-card">
                  <span className="pillar-card-top">
                    <span className="mod-icon">
                      <Icon name={p.icon} size={22} />
                    </span>
                    <span className="sys-code">{p.code}</span>
                  </span>
                  <h3>{p.title}</h3>
                  <p>{p.promise}</p>
                  <ArrowUpRight className="pillar-card-arrow" size={18} aria-hidden="true" />
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* 4 — Featured smart classroom */}
      <section className="section bg-alt" aria-labelledby="classroom-title">
        <div className="container split-v4">
          <MaskReveal direction="left" className="split-v4-media">
            <div className="photo photo-native" style={{ aspectRatio: `${sitePhotos.smartClassroom.width} / ${sitePhotos.smartClassroom.height}` }}>
              <ResponsivePhoto photo={sitePhotos.smartClassroom} />
            </div>
          </MaskReveal>
          <div className="split-v4-copy">
            <SysHead code="NX/02" label="Smart classroom" id="classroom-title" title="Smart classrooms. Smarter learning." />
            <Reveal>
              <p className="lead">Interactive displays bring visual teaching, participation and collaboration together at the front of the room.</p>
            </Reveal>
            <RevealGroup as="ul" className="highlight-list">
              {classroomHighlights.map((h) => (
                <RevealItem as="li" key={h.title}>
                  <span className="mod-icon">
                    <Icon name={h.icon} size={20} />
                  </span>
                  <span>
                    <strong>{h.title}</strong>
                    <span>{h.text}</span>
                  </span>
                </RevealItem>
              ))}
            </RevealGroup>
            <Reveal className="btn-row">
              <ButtonLink href="/classroom-solutions">Explore Classroom Solutions</ButtonLink>
              <ButtonLink href="/classroom-studio" variant="secondary">
                Try Classroom Studio
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5 — Product portfolio preview */}
      <section className="section" aria-labelledby="portfolio-title">
        <div className="container">
          <SysHead
            code="NX/03"
            label="Product portfolio"
            id="portfolio-title"
            title="Displays, computing and the essentials around them."
            lead={<Link className="text-link" href="/products-services#catalogue">Browse all ten categories</Link>}
          />
          <RevealGroup className="art-grid">
            {portfolioPreview.map((p) => (
              <RevealItem key={p.id}>
                <ArtCard title={p.title} text={p.text} art={p.art} href={p.href} photo={p.photo && sitePhotos[p.photo]} position={p.position} focus={p.focus} />
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* 6 — Solutions by environment */}
      <section className="section bg-alt" aria-labelledby="env-title">
        <div className="container">
          <SysHead code="NX/04" label="Solutions by environment" id="env-title" title="Technology shaped for where you work." />
          <RevealGroup as="ul" className="env-cards">
            {environments.map((e) => (
              <RevealItem as="li" key={e.id} className="env-card">
                <span className="mod-icon">
                  <Icon name={e.icon} size={22} />
                </span>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
                <ul className="mini-tags" aria-label={`${e.title} examples`}>
                  {e.examples.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* 7 — Why NEXIO */}
      <section className="section" aria-labelledby="why-title">
        <div className="container">
          <SysHead code="NX/05" label="Why NEXIO" id="why-title" title="Built to be dependable." />
          <RevealGroup className="module-grid four">
            {whyNexio.map((w, i) => (
              <RevealItem key={w.title} className="mod">
                <div className="mod-top">
                  <span className="mod-icon">
                    <Icon name={w.icon} size={22} />
                  </span>
                  <span className="sys-code">W/{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <Cta />
    </>
  );
}
