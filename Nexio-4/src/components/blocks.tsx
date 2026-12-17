import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Info, MonitorPlay } from "lucide-react";
import { specGroups } from "@/data/content";
import { ProductArt } from "@/components/ProductArt";
import type { ArtKind, SitePhoto } from "@/data/content";
import { ResponsivePhoto } from "@/components/ui";

/** Grouped specification table: one accessible <table> per group, readable on mobile. */
export function SpecificationTable() {
  return (
    <div className="spec-tables">
      {specGroups.map((g) => (
        <div className="spec-table-wrap" key={g.group}>
          <table className="spec-table">
            <caption>{g.group}</caption>
            <tbody>
              {g.rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td>{r.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

export function Note({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "warn" }) {
  return (
    <p className={`note note-${tone}`}>
      <Info size={18} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** Orange Classroom Studio invitation with a small looping-free preview. */
export function StudioInvite({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`studio-invite ${compact ? "compact" : ""}`}>
      <div className="studio-invite-copy">
        <p className="studio-badge">
          <MonitorPlay size={16} aria-hidden="true" /> Interactive website demonstration
        </p>
        <h2>Step inside a sample interactive classroom.</h2>
        <p>
          Draw on a whiteboard, open a sample lesson, run a quiz and try classroom tools — right in your browser. No sign-up, sample
          content only.
        </p>
        <Link className="btn btn-lg btn-ink" href="/classroom-studio">
          <span>Explore the Classroom Studio</span>
          <ArrowRight className="btn-arrow" size={18} aria-hidden="true" />
        </Link>
      </div>
      <div className="studio-invite-visual" aria-hidden="true">
        <div className="mini-studio">
          <div className="mini-top">
            <span />
            <span />
            <span />
          </div>
          <div className="mini-body">
            <div className="mini-rail">
              {Array.from({ length: 6 }).map((_, i) => (
                <i key={i} className={i === 0 ? "on" : ""} />
              ))}
            </div>
            <div className="mini-board">
              <svg viewBox="0 0 300 180">
                <path className="mini-stroke s1" d="M30 120 C 60 40, 100 40, 130 110 S 200 160, 240 60" />
                <path className="mini-stroke s2" d="M40 150 L 120 150" />
                <circle className="mini-stroke s3" cx="230" cy="125" r="26" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ArtCard({
  title,
  text,
  art,
  href,
  cta = "Explore",
  photo,
  position,
  focus,
}: {
  title: string;
  text: string;
  art: ArtKind;
  href: string;
  cta?: string;
  photo?: SitePhoto;
  position?: string;
  /** [x, y, zoom]: centre the product in the frame (see .site-photo.framed) */
  focus?: readonly [number, number, number];
}) {
  return (
    <Link href={href} className="art-card">
      {photo ? (
        <div className="product-art product-photo">
          <ResponsivePhoto
            photo={photo}
            position={position}
            className={focus ? "framed" : ""}
            style={focus ? ({ "--fx": focus[0], "--fy": focus[1], "--zoom": focus[2] } as CSSProperties) : undefined}
          />
        </div>
      ) : (
        <ProductArt kind={art} />
      )}
      <div className="art-card-body">
        <h3>{title}</h3>
        <p>{text}</p>
        <span className="text-link">
          <span>{cta}</span>
          <ArrowRight className="btn-arrow" size={16} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
