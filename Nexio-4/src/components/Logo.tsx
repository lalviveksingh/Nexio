/**
 * Supplied NEXIO R&D Tech lock-up (orange square "N", teal "exio", "R & D Tech").
 * The SVGs in /public/assets/brand were converted 1:1 from the supplied
 * "Nexio business logo.pdf" (glyph outlines extracted, not retyped). The on-dark
 * variant comes from page 2 of the same PDF. Do not recolour or restyle.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`logo ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG lock-up, fixed size */}
      <img className="logo-light" src={`${BASE}/assets/brand/nexio-logo.svg`} alt="NEXIO R&D Tech" width={147} height={63} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo-on-dark" src={`${BASE}/assets/brand/nexio-logo-on-dark.svg`} alt="NEXIO R&D Tech" width={147} height={63} />
    </span>
  );
}
