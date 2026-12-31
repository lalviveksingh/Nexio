import type { Metadata } from "next";
import { pageUrl } from "@/lib/seo";
import { Reveal, WordReveal } from "@/components/Motion";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ContactDetails } from "@/components/ContactDetails";

export const metadata: Metadata = {
  ...pageUrl("/contact"),
  title: "Contact Us",
  description: "Enquire about interactive flat panels, classroom solutions, computers, displays, installation, integration or technical support from NEXIO.",
};

export default function ContactPage() {
  return (
    <>
      <section className="v4-hero page compact" aria-labelledby="contact-title">
        <div className="container page-hero-split">
          <div>
            <Reveal y={10}>
              <p className="status">
                <span className="sys-dot" aria-hidden="true" /> Contact <span className="status-sep">/</span> Enquiries
              </p>
            </Reveal>
            <div id="contact-title">
              <WordReveal text={"Let’s discuss what you’re looking to build."} accentWords={["build."]} />
            </div>
          </div>
          <Reveal delay={0.4}>
            <p className="lead">
              Choose an enquiry type and the form shows only the questions that matter. The more context you share, the more useful
              our first reply will be.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-label="Enquiry form and contact details">
        <div className="container form-shell">
          <Reveal className="form-module">
            <div className="frame-bar">
              <span>Enquiry form</span>
              <span>Tell us what you need</span>
            </div>
            <div className="form-module-body">
              <EnquiryForm source="contact" showWhatsApp={false} />
            </div>
          </Reveal>
          <Reveal delay={0.1} as="section" className="contact-panel">
            <div>
              <p className="sys-code" style={{ marginBottom: 20 }}>
                <span className="sys-dot" aria-hidden="true" /> Direct channels
              </p>
              <ContactDetails />
            </div>
            <div>
              <p className="sys-code" style={{ marginBottom: 16 }}>
                What happens next
              </p>
              <ol className="steps">
                <li>We review your requirement and the details you share.</li>
                <li>We get in touch to understand your space, users and goals.</li>
                <li>We recommend suitable products, solutions and support.</li>
              </ol>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
