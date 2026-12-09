import type { DiagramKey } from "./data";

/** Simple, original SVG teaching diagrams (one coherent style). Labels are real SVG text. */
const teal = "#2F5455";
const orange = "#FAA33B";
const ink = "#111C36";
const soft = "#E8F0EF";
const sky = "#DCEEF2";

const T = ({ x, y, children, anchor = "middle" }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end" }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize="15" fontFamily="Inter, system-ui, sans-serif" fontWeight="600" fill={ink}>
    {children}
  </text>
);

const diagrams: Record<DiagramKey, { label: string; svg: React.ReactNode }> = {
  "water-cycle": {
    label: "Diagram of the water cycle: evaporation from the sea, condensation into clouds, precipitation as rain, and collection in rivers.",
    svg: (
      <>
        <rect width="400" height="240" fill={sky} />
        <circle cx="60" cy="48" r="26" fill={orange} />
        <path d="M0 190 Q100 170 200 188 T400 182 V240 H0Z" fill={teal} opacity="0.85" />
        <path d="M250 190 L330 110 L400 170 V240 H250Z" fill="#7E9B8E" />
        <ellipse cx="270" cy="58" rx="56" ry="22" fill="#fff" />
        <ellipse cx="300" cy="48" rx="40" ry="20" fill="#fff" />
        {[255, 275, 295, 315].map((x) => (
          <line key={x} x1={x} y1="86" x2={x - 6} y2="110" stroke={teal} strokeWidth="3" strokeLinecap="round" />
        ))}
        <path d="M120 178 C 110 140, 140 110, 200 80" stroke={orange} strokeWidth="3" fill="none" strokeDasharray="6 6"/>
        <path d="M192 76 L210 76 L200 90Z" fill={orange} transform="rotate(-35 200 80)" />
        <T x={110} y={150}>Evaporation</T>
        <T x={290} y={30}>Condensation</T>
        <T x={355} y={100}>Precipitation</T>
        <T x={90} y={225}>Collection</T>
      </>
    ),
  },
  plant: {
    label: "Diagram of a plant showing roots, stem, leaves and a flower.",
    svg: (
      <>
        <rect width="400" height="240" fill={soft} />
        <rect y="170" width="400" height="70" fill="#C9B38F" />
        <path d="M200 170 V70" stroke="#3E7D4F" strokeWidth="8" />
        <path d="M200 120 C 160 110 140 90 140 70 C 170 72 195 92 200 120Z" fill="#4F9C62" />
        <path d="M200 140 C 240 130 262 110 262 90 C 232 92 205 112 200 140Z" fill="#4F9C62" />
        <circle cx="200" cy="58" r="20" fill={orange} />
        <circle cx="200" cy="58" r="8" fill="#fff" />
        <path d="M200 170 C 190 195 170 205 150 220 M200 170 C 210 195 230 205 255 222 M200 170 V225" stroke="#7A5A3A" strokeWidth="4" fill="none" />
        <T x={255} y={52} anchor="start">Flower</T>
        <T x={95} y={70} anchor="start">Leaf</T>
        <T x={215} y={160} anchor="start">Stem</T>
        <T x={270} y={226} anchor="start">Roots</T>
      </>
    ),
  },
  shapes: {
    label: "Common 2D shapes: a triangle, a square, a rectangle and a circle.",
    svg: (
      <>
        <rect width="400" height="240" fill="#fff" />
        <path d="M60 170 L110 70 L160 170Z" fill={soft} stroke={teal} strokeWidth="4" />
        <rect x="190" y="80" width="80" height="80" fill={soft} stroke={teal} strokeWidth="4" />
        <rect x="290" y="95" width="90" height="55" fill={soft} stroke={teal} strokeWidth="4" />
        <T x={110} y={200}>Triangle</T>
        <T x={230} y={190}>Square</T>
        <T x={335} y={180}>Rectangle</T>
      </>
    ),
  },
  angles: {
    label: "Three angles: acute (less than 90 degrees), right (90 degrees) and obtuse (more than 90 degrees).",
    svg: (
      <>
        <rect width="400" height="240" fill="#fff" />
        {[
          { x: 30, a: 45, l: "Acute" },
          { x: 160, a: 90, l: "Right 90°" },
          { x: 280, a: 130, l: "Obtuse" },
        ].map(({ x, a, l }) => {
          const r = (a * Math.PI) / 180;
          return (
            <g key={l}>
              <line x1={x} y1="170" x2={x + 90} y2="170" stroke={teal} strokeWidth="4" strokeLinecap="round" />
              <line x1={x} y1="170" x2={x + 90 * Math.cos(r)} y2={170 - 90 * Math.sin(r)} stroke={teal} strokeWidth="4" strokeLinecap="round" />
              <path d={`M${x + 28} 170 A28 28 0 0 0 ${x + 28 * Math.cos(r)} ${170 - 28 * Math.sin(r)}`} stroke={orange} strokeWidth="4" fill="none" />
              <T x={x + 45} y={205}>{l}</T>
            </g>
          );
        })}
      </>
    ),
  },
  area: {
    label: "A 6 by 4 rectangle divided into 24 unit squares, showing area and perimeter.",
    svg: (
      <>
        <rect width="400" height="240" fill="#fff" />
        {Array.from({ length: 24 }).map((_, i) => (
          <rect key={i} x={110 + (i % 6) * 30} y={50 + Math.floor(i / 6) * 30} width="30" height="30" fill={i % 2 ? soft : "#F6F8F7"} stroke="#C7D3D0" />
        ))}
        <rect x="110" y="50" width="180" height="120" fill="none" stroke={orange} strokeWidth="5" />
        <T x={200} y={195}>6 cm</T>
        <T x={318} y={115} anchor="start">4 cm</T>
        <T x={200} y={225}>Area 24 cm² · Perimeter 20 cm</T>
      </>
    ),
  },
  reading: {
    label: "An open book with a small potted seedling beside it.",
    svg: (
      <>
        <rect width="400" height="240" fill={soft} />
        <path d="M70 60 Q140 40 200 64 V200 Q140 176 70 196Z" fill="#fff" stroke={teal} strokeWidth="3" />
        <path d="M330 60 Q260 40 200 64 V200 Q260 176 330 196Z" fill="#fff" stroke={teal} strokeWidth="3" />
        {[90, 110, 130, 150].map((y) => (
          <g key={y}>
            <line x1="90" y1={y} x2="180" y2={y - 6} stroke="#C7D3D0" strokeWidth="4" strokeLinecap="round" />
            <line x1="220" y1={y - 6} x2="310" y2={y} stroke="#C7D3D0" strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
        <path d="M350 210 h36 l-6 28 h-24z" fill={orange} />
        <path d="M368 210 V180 M368 192 c-12 -4 -16 -12 -14 -20 c10 2 14 10 14 20z M368 186 c10 -4 14 -10 12 -18 c-8 2 -12 8 -12 18z" stroke="#3E7D4F" strokeWidth="3" fill="#4F9C62" />
      </>
    ),
  },
  energy: {
    label: "Energy sources: a sun and wind turbine for renewable energy, and a factory chimney for non-renewable energy.",
    svg: (
      <>
        <rect width="400" height="240" fill={sky} />
        <circle cx="70" cy="60" r="28" fill={orange} />
        <path d="M150 200 V95" stroke="#fff" strokeWidth="6" />
        {[0, 120, 240].map((d) => (
          <path key={d} d="M150 95 L150 45" stroke="#fff" strokeWidth="6" strokeLinecap="round" transform={`rotate(${d} 150 95)`} />
        ))}
        <rect x="270" y="120" width="90" height="80" fill="#7A7F86" />
        <rect x="330" y="70" width="18" height="50" fill="#5E636A" />
        <circle cx="350" cy="56" r="12" fill="#B8BDC3" />
        <circle cx="365" cy="40" r="9" fill="#C9CDD2" />
        <rect y="200" width="400" height="40" fill="#7E9B8E" />
        <T x={110} y={228}>Renewable</T>
        <T x={315} y={228}>Non-renewable</T>
      </>
    ),
  },
};

export function Diagram({ id, className = "" }: { id: DiagramKey; className?: string }) {
  const d = diagrams[id];
  return (
    <svg className={`diagram ${className}`} viewBox="0 0 400 240" role="img" aria-label={d.label}>
      {d.svg}
    </svg>
  );
}
