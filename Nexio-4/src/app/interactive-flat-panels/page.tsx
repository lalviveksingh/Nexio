import type { Metadata } from "next";
import { pageUrl } from "@/lib/seo";
import Link from "next/link";
import { Check } from "lucide-react";
import { cameraNote, inTheBox, inTheBoxNote, panelBenefits, photos, sitePhotos, softwareGroups, specNote } from "@/data/content";
import { ButtonLink, Photo, ResponsivePhoto } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Note, SpecificationTable } from "@/components/blocks";
import { FeatureExplorer, SizeSelector } from "@/components/product";
import { MaskReveal, Reveal, RevealGroup, RevealItem, WordReveal } from "@/components/Motion";
import { SysHead } from "@/components/sys";
import { Cta } from "@/components/Cta";

export const metadata: Metadata = {
  ...pageUrl("/interactive-flat-panels"),
  title: "Interactive Flat Panels",
  description:
    "4K interactive flat panel displays in 65, 75 and 86-inch size families for classrooms, training rooms and meeting rooms — features, specifications and software from NEXIO.",
};

const quote = `/contact?type=classroom&product=${encodeURIComponent("Interactive Flat Panel Display")}`;

export default function PanelsPage() {
  return (
    <>
      <section className="v4-hero page" aria-labelledby="ifp-title">
        <div className="container v4-hero-grid">
          <div className="v4-hero-copy">
            <Reveal y={10}>
              <p className="status">
                <span className="sys-dot" aria-hidden="true" /> Interactive Flat Panels <span className="status-sep">/</span> 4K UHD
              </p>
            </Reveal>
            <div id="ifp-title">
              <WordReveal text={"Interactive displays for teaching, presenting and collaboration."} accentWords={["collaboration."]} />
            </div>
            <Reveal delay={0.4}>
              <p className="lead">4K interactive flat panel solutions for classrooms, training rooms, meeting rooms and collaborative environments.</p>
            </Reveal>
            <Reveal delay={0.45}>
              <ul className="size-chips" aria-label="Available size families">
                <li>65″</li>
                <li>75″</li>
                <li>86″</li>
              </ul>
              <p className="size-chip-note">Size families from product documentation — model availability is confirmed with each quotation.</p>
            </Reveal>
            <Reveal delay={0.55} className="btn-row">
              <ButtonLink href={quote} size="lg">
                Request a product quotation
              </ButtonLink>
              <ButtonLink href="#specifications" variant="secondary" size="lg">
                View specifications
              </ButtonLink>
            </Reveal>
          </div>
          <div className="v4-hero-visual">
            <MaskReveal onMount delay={0.25} className="v4-hero-photo">
              <div className="photo">
                <ResponsivePhoto photo={sitePhotos.ifpd} priority />
              </div>
            </MaskReveal>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="benefits-title">
        <div className="container">
          <SysHead label="Product benefits" id="benefits-title" title="Built for everyday teaching and meetings." />
          <RevealGroup className="module-grid four">
            {panelBenefits.map((b) => (
              <RevealItem key={b.title} className="mod">
                <span className="mod-icon">
                  <Icon name={b.icon} size={22} />
                </span>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section bg-alt" aria-labelledby="fx-title">
        <div className="container">
          <SysHead label="Feature explorer" id="fx-title" title="What’s inside." lead="Select a feature group — works with touch, mouse and keyboard." />
          <Reveal>
            <FeatureExplorer />
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="size-title">
        <div className="container">
          <SysHead label="Configuration selector" id="size-title" title="Choose a size family." lead="See the published dimensions, mounting and power for each size." />
          <Reveal>
            <SizeSelector />
          </Reveal>
        </div>
      </section>

      <section id="specifications" className="section bg-alt" aria-labelledby="spec-title">
        <div className="container">
          <SysHead label="Technical specifications" id="spec-title" title="Specifications." lead={specNote} />
          <Reveal>
            <Note tone="warn">{cameraNote}</Note>
          </Reveal>
          <Reveal>
            <SpecificationTable />
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="sw-title">
        <div className="container">
          <SysHead label="Software capabilities" id="sw-title" title="Teaching software, organised." lead="Available software features may vary by display model and software configuration." />
          <RevealGroup className="sw-grid">
            {softwareGroups.map((g) => (
              <RevealItem key={g.title} className="sw-card">
                <span className="mod-icon">
                  <Icon name={g.icon} size={22} />
                </span>
                <h3>{g.title}</h3>
                <ul>
                  {g.items.map((it) => (
                    <li key={it}>
                      <Check size={15} aria-hidden="true" /> {it}
                    </li>
                  ))}
                </ul>
              </RevealItem>
            ))}
          </RevealGroup>
          <Reveal>
            <p className="muted sw-foot">
              Want to try the ideas behind these tools? The <Link href="/classroom-studio">Classroom Studio</Link> is an interactive website
              demonstration with sample content.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section bg-alt" aria-labelledby="box-title">
        <div className="container split-v4">
          <MaskReveal direction="left" className="split-v4-media">
            <Photo photo={photos.opsConnectivity} sizes="(max-width: 1023px) 100vw, 50vw" position="55% 60%" />
          </MaskReveal>
          <div className="split-v4-copy">
            <SysHead label="What is included" id="box-title" title="In the box." />
            <RevealGroup as="ul" className="box-list">
              {inTheBox.map((b) => (
                <RevealItem as="li" key={b}>
                  <Check size={18} aria-hidden="true" /> {b}
                </RevealItem>
              ))}
            </RevealGroup>
            <Note>{inTheBoxNote}</Note>
          </div>
        </div>
      </section>

      <Cta
        title="Find the right panel for your rooms."
        text="Tell us about your rooms, the number of panels you need and how they will be used. We’ll share suitable options and the verified datasheet for your configuration."
        primary={{ label: "Request a product quotation", href: quote }}
        secondary={{ label: "Book a demonstration", href: "/contact?type=classroom" }}
      />
    </>
  );
}
