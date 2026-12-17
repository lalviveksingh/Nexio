import type { Metadata } from "next";
import { company, howWeWork, rdFocus, sitePhotos, values } from "@/data/content";
import { ResponsivePhoto } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { MaskReveal, Reveal, RevealGroup, RevealItem, WordReveal } from "@/components/Motion";
import { SysHead } from "@/components/sys";
import { Cta } from "@/components/Cta";

export const metadata: Metadata = {
  title: "About NEXIO",
  description: "NEXIO R&D Tech — our story, vision, mission, values, way of working and research & development focus.",
};

export default function AboutPage() {
  return (
    <>
      <section className="v4-hero page" aria-labelledby="about-title">
        <div className="container v4-hero-grid">
          <div className="v4-hero-copy">
            <Reveal y={10}>
              <p className="status">
                <span className="sys-dot" aria-hidden="true" /> About <span className="status-sep">/</span> NEXIO R&amp;D Tech Private Limited
              </p>
            </Reveal>
            <div id="about-title">
              <WordReveal text={"Technology with purpose.\nProgress with possibility."} accentWords={["possibility."]} />
            </div>
            <Reveal delay={0.4}>
              <p className="lead">{company.belief}</p>
            </Reveal>
          </div>
          <div className="v4-hero-visual">
            <MaskReveal onMount delay={0.25} className="v4-hero-photo">
              <div className="photo">
                <ResponsivePhoto photo={sitePhotos.aboutTeam} priority />
              </div>
            </MaskReveal>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="story-title">
        <div className="container">
          <SysHead code="A/01" label="Our story" id="story-title" title="A technology company built around practical outcomes." />
          <div className="overview">
            <Reveal>
              <p className="lead story-statement">{company.intro}</p>
            </Reveal>
            <Reveal delay={0.1} className="overview-side">
              <p className="muted">
                We bring together technology, creativity and practical expertise — supplying products, helping organisations plan
                and deploy solutions, and providing technical support and services after delivery.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section bg-alt" aria-labelledby="vm-title">
        <div className="container">
          <SysHead code="A/02" label="Direction" id="vm-title" title="Vision & mission." />
          <RevealGroup className="module-grid two">
            <RevealItem className="mod mod-lg">
              <span className="sys-code">Vision</span>
              <p className="mod-statement">{company.vision}</p>
            </RevealItem>
            <RevealItem className="mod mod-lg">
              <span className="sys-code">Mission</span>
              <p className="mod-statement">{company.mission}</p>
            </RevealItem>
          </RevealGroup>
        </div>
      </section>

      <section className="section" aria-labelledby="values-title">
        <div className="container">
          <SysHead code="A/03" label="Values" id="values-title" title="Five values we work by." />
          <RevealGroup as="ol" className="values-grid">
            {values.map((v, i) => (
              <RevealItem as="li" key={v.title} className="value-mod">
                <span className="value-num">{String(i + 1).padStart(2, "0")}</span>
                <Icon name={v.icon} size={22} />
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section bg-alt" aria-labelledby="how-title">
        <div className="container">
          <SysHead code="A/04" label="How NEXIO works" id="how-title" title="From requirement to long-term support." />
          <RevealGroup as="ol" className="timeline">
            {howWeWork.map((s, i) => (
              <RevealItem as="li" key={s.title} className="timeline-step">
                <span className="timeline-dot" aria-hidden="true">
                  <Icon name={s.icon} size={20} />
                </span>
                <span className="sys-code">Step {i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section" aria-labelledby="rd-title">
        <div className="container">
          <div className="stage stage-text">
            <SysHead code="A/05" label="Research & development" id="rd-title" inverse title="Exploring better ways to make technology useful." />
            <RevealGroup as="ul" className="rd-list">
              {rdFocus.map((r) => (
                <RevealItem as="li" key={r.title}>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </RevealItem>
              ))}
            </RevealGroup>
            <Reveal>
              <p className="stage-lead">The NEXIO promise: {company.promise.charAt(0).toLowerCase() + company.promise.slice(1)}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <Cta code="A/END" title="Let’s talk about what you’re building next." />
    </>
  );
}
