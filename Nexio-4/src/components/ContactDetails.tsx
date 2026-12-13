import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { WhatsAppIcon, WhatsAppLink } from "@/components/WhatsApp";

/** Official NEXIO contact channels (from src/config/site.ts). Address/hours appear only once supplied. */
export function ContactDetails() {
  const { contact } = siteConfig;
  return (
    <div className="contact-details">
      <div className="contact-whatsapp">
        <WhatsAppIcon size={24} className="wa-green" />
        <div>
          <p className="contact-label">WhatsApp</p>
          <WhatsAppLink className="btn btn-whatsapp" />
          <p className="contact-note">Direct chat with NEXIO on +91 9911837655.</p>
        </div>
      </div>
      <dl className="contact-list">
        <div>
          <dt>
            <Phone size={18} aria-hidden="true" /> Phone
          </dt>
          {contact.phones.map((p) => (
            <dd key={p.tel}>
              <a href={p.tel} aria-label={`Call ${p.display}`}>
                {p.display}
              </a>
            </dd>
          ))}
        </div>
        <div>
          <dt>
            <Mail size={18} aria-hidden="true" /> Email
          </dt>
          <dd>
            <a href={`mailto:${contact.email}`} className="contact-email">
              {contact.email}
            </a>
          </dd>
        </div>
        {contact.address && (
          <div>
            <dt>
              <MapPin size={18} aria-hidden="true" /> Address
            </dt>
            <dd>{contact.address}</dd>
          </div>
        )}
        {contact.hours && (
          <div>
            <dt>
              <Clock size={18} aria-hidden="true" /> Hours
            </dt>
            <dd>{contact.hours}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
