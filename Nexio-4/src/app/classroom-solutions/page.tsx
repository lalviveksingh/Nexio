import type { Metadata } from "next";
import { pageUrl } from "@/lib/seo";
import { classroom, classroomCapabilities, classroomUseCases, ecosystem, photos, sitePhotos, teachingWorkflow } from "@/data/content";
import { ButtonLink, Photo, ResponsivePhoto } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { StudioInvite } from "@/components/blocks";
import { EnquiryForm } from "@/components/EnquiryForm";
import { MaskReveal, Reveal, RevealGroup, RevealItem, WordReveal } from "@/components/Motion";
import { EcosystemDiagram, SysHead } from "@/components/sys";

export const metadata: Metadata = {
  ...pageUrl("/classroom-solutions"),
  title: "Classroom Solutions",
  description:
    "Smart classrooms. Smarter learning. Interactive flat panels, OPS computing, wireless sharing, classroom audio, installation, training and support from NEXIO.",
};

export default function ClassroomPage() {
  const [hub, ...nodes] = ecosystem;
  return (
    <>
      <section className="v4-hero page" aria-labelledby="cr-title">
        <div className="container v4-hero-grid">
          <div className="v4-hero-copy">
            <Reveal y={10}>
              <p className="status">
                <span className="sys-dot" aria-hidden="true" /> Classroom Solutions <span className="status-sep">/</span> Schools · Colleges · Institutes
              </p>
            </Reveal>
            <div id="cr-title" className="hero-h1">
              <WordReveal text={"Smart classrooms.\nSmarter learning."} accentWords={["Smarter"]} />
            </div>
            <Reveal delay={0.4}>
              <p className="lead">{classroom.intro}</p>
            </Reveal>
            <Reveal delay={0.5} className="btn-row">
              <ButtonLink href="/classroom-studio" size="lg">
                Explore Classroom Studio
              </ButtonLink>
              <ButtonLink href="#classroom-enquiry" variant="secondary" size="lg">
                Request a Classroom Demo
              </ButtonLink>
            </Reveal>
          </div>
          <div className="v4-hero-visual">
            <MaskReveal onMount delay={0.25} className="v4-hero-photo">
              <Photo photo={photos.classroomHero} priority sizes="(max-width: 1023px) 100vw, 52vw" position="68% 50%" />
            </MaskReveal>
          </div>
        </div>
      </section>

      <section id="ecosystem" className="section" aria-labelledby="eco-title">
        <div className="container">
          <SysHead label="The classroom ecosystem" id="eco-title" title="A connected classroom, not just a screen." lead="Every part connects back to the interactive panel at the front of the room." />
          <EcosystemDiagram hub={hub} nodes={nodes} />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-label="Classroom Studio">
        <div className="container">
          <Reveal>
            <StudioInvite />
          </Reveal>
        </div>
      </section>

      <section className="section bg-alt" aria-labelledby="flow-title">
        <div className="container">
          <SysHead label="Teaching workflow" id="flow-title" title="Before, during and after class." lead="Website demo workflows you can try in the Classroom Studio — not a learning management system." />
          <RevealGroup as="ol" className="workflow">
            {teachingWorkflow.map((w, i) => (
              <RevealItem as="li" key={w.stage} className="workflow-step">
                <span className="workflow-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="sys-code">{w.stage}</span>
                <h3>{w.title}</h3>
                <ul>
                  {w.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section" aria-labelledby="use-title">
        <div className="container split-v4 split-classroom">
          <MaskReveal direction="left" className="split-v4-media">
            <div className="photo">
              <ResponsivePhoto photo={sitePhotos.smartClassroom} />
            </div>
          </MaskReveal>
          <div className="split-v4-copy">
            <SysHead label="Use cases" id="use-title" title="For every kind of learning space." />
            <RevealGroup as="ul" className="highlight-list">
              {classroomUseCases.map((u) => (
                <RevealItem as="li" key={u.title}>
                  <span className="mod-icon">
                    <Icon name={u.icon} size={20} />
                  </span>
                  <span>
                    <strong>{u.title}</strong>
                    <span>{u.text}</span>
                  </span>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </div>
      </section>

      <section className="section bg-alt" aria-labelledby="cap-title">
        <div className="container">
          <SysHead label="Interactive capabilities" id="cap-title" title="What the classroom can do." lead="Available features may vary by display model and software configuration." />
          <RevealGroup className="module-grid three">
            {classroomCapabilities.map((c, i) => (
              <RevealItem key={c.title} className="mod">
                <div className="mod-top">
                  <span className="mod-icon">
                    <Icon name={c.icon} size={22} />
                  </span>
                  <span className="sys-code">M/{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section id="classroom-enquiry" className="section" aria-labelledby="enq-title">
        <div className="container form-shell form-shell-classroom">
          <div>
            <SysHead label="Plan your classroom" id="enq-title" title="Request a classroom demonstration or quotation." />
            <Reveal>
              <p className="lead muted">
                Tell us about your institute, city, room type, preferred panel size and whether you need installation. The NEXIO team
                will follow up to plan a demonstration or quotation.
              </p>
            </Reveal>
          </div>
          <Reveal className="form-module">
            <div className="form-module-body">
              <EnquiryForm defaultType="classroom" source="classroom-solutions" title="Classroom enquiry form" />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
