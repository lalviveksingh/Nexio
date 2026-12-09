import type { ArtKind } from "@/data/content";

/**
 * Neutral, unbranded product renders drawn as SVG (one coherent flat style).
 * Used where no approved NEXIO product photography exists yet. No logos, no text,
 * no supplier styling — replace with approved product photos when available.
 * Decorative: the surrounding card always carries the product name as real text.
 */
const body = "var(--art-body)";
const edge = "var(--art-edge)";
const screen = "var(--art-screen)";
const glow = "var(--art-screen-2)";
const accent = "var(--art-accent)";
const light = "var(--art-light)";

function Screen({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  // Abstract "content" so screens read as switched on, without any text.
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={screen} />
      <rect x={x + w * 0.08} y={y + h * 0.16} width={w * 0.38} height={h * 0.1} rx={h * 0.05} fill={light} opacity={0.9} />
      <rect x={x + w * 0.08} y={y + h * 0.34} width={w * 0.28} height={h * 0.07} rx={h * 0.035} fill={light} opacity={0.5} />
      <rect x={x + w * 0.08} y={y + h * 0.48} width={w * 0.32} height={h * 0.07} rx={h * 0.035} fill={light} opacity={0.5} />
      <circle cx={x + w * 0.72} cy={y + h * 0.5} r={Math.min(w, h) * 0.22} fill={accent} />
      <rect x={x + w * 0.56} y={y + h * 0.62} width={w * 0.3} height={h * 0.2} fill={glow} opacity={0.85} />
    </g>
  );
}

const shapes: Record<ArtKind, React.ReactNode> = {
  ifpd: (
    <g>
      <rect x="40" y="46" width="320" height="186" rx="8" fill={body} />
      <Screen x={52} y={58} w={296} h={162} />
      <rect x="150" y="232" width="100" height="6" rx="3" fill={edge} />
      <path d="M210 150 q22 -30 48 -6 t46 -14" stroke={light} strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="300" y="236" width="44" height="6" rx="3" fill={accent} />
    </g>
  ),
  desktop: (
    <g>
      <rect x="40" y="60" width="210" height="140" rx="8" fill={body} />
      <Screen x={50} y={70} w={190} h={118} />
      <rect x="132" y="200" width="26" height="30" fill={edge} />
      <rect x="100" y="228" width="90" height="10" rx="5" fill={body} />
      <rect x="276" y="70" width="84" height="168" rx="10" fill={body} />
      <rect x="290" y="88" width="56" height="6" rx="3" fill={edge} />
      <rect x="290" y="102" width="56" height="6" rx="3" fill={edge} />
      <circle cx="318" cy="210" r="8" fill={accent} />
    </g>
  ),
  aio: (
    <g>
      <rect x="60" y="40" width="280" height="180" rx="12" fill={body} />
      <Screen x={72} y={52} w={256} h={146} />
      <rect x="72" y="200" width="256" height="12" fill={edge} />
      <path d="M180 220 L160 254 H240 L220 220 Z" fill={edge} />
      <rect x="150" y="252" width="100" height="8" rx="4" fill={body} />
    </g>
  ),
  ledtv: (
    <g>
      <rect x="30" y="54" width="340" height="192" rx="6" fill={body} />
      <Screen x={38} y={62} w={324} h={176} />
      <path d="M110 246 l-16 22 M290 246 l16 22" stroke={body} strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
  lfd: (
    <g>
      <rect x="26" y="40" width="348" height="200" rx="6" fill={body} />
      <Screen x={34} y={48} w={332} h={184} />
      <rect x="186" y="240" width="28" height="22" fill={edge} />
      <rect x="140" y="260" width="120" height="10" rx="5" fill={body} />
    </g>
  ),
  laptop: (
    <g>
      <rect x="86" y="56" width="228" height="148" rx="10" fill={body} />
      <Screen x={98} y={68} w={204} h={124} />
      <path d="M50 214 H350 L332 240 H68 Z" fill={edge} />
      <rect x="170" y="214" width="60" height="6" rx="3" fill={body} />
    </g>
  ),
  tablet: (
    <g>
      <rect x="120" y="36" width="160" height="228" rx="18" fill={body} />
      <Screen x={132} y={54} w={136} h={190} />
      <circle cx="200" cy="254" r="4" fill={edge} />
    </g>
  ),
  server: (
    <g>
      {[60, 112, 164].map((y) => (
        <g key={y}>
          <rect x="70" y={y} width="260" height="44" rx="6" fill={body} />
          <rect x="86" y={y + 16} width="120" height="12" rx="3" fill={edge} />
          <circle cx="290" cy={y + 22} r="6" fill={accent} />
          <circle cx="310" cy={y + 22} r="6" fill={screen} />
        </g>
      ))}
      <rect x="90" y="208" width="220" height="40" rx="6" fill={edge} opacity="0.6" />
    </g>
  ),
  workstation: (
    <g>
      <rect x="24" y="66" width="170" height="116" rx="8" fill={body} />
      <Screen x={32} y={74} w={154} h={98} />
      <rect x="200" y="66" width="120" height="116" rx="8" fill={body} />
      <Screen x={208} y={74} w={104} h={98} />
      <rect x="150" y="182" width="24" height="28" fill={edge} />
      <rect x="110" y="208" width="104" height="10" rx="5" fill={body} />
      <rect x="330" y="80" width="50" height="160" rx="8" fill={body} />
      <circle cx="355" cy="214" r="7" fill={accent} />
    </g>
  ),
  minipc: (
    <g>
      <rect x="110" y="120" width="180" height="80" rx="16" fill={body} />
      <rect x="130" y="176" width="40" height="8" rx="4" fill={edge} />
      <circle cx="262" cy="160" r="8" fill={accent} />
      <rect x="128" y="200" width="144" height="8" rx="4" fill={edge} opacity="0.6" />
    </g>
  ),
  thinclient: (
    <g>
      <rect x="40" y="70" width="200" height="132" rx="8" fill={body} />
      <Screen x={50} y={80} w={180} h={110} />
      <rect x="124" y="202" width="32" height="26" fill={edge} />
      <rect x="96" y="226" width="88" height="10" rx="5" fill={body} />
      <rect x="270" y="110" width="50" height="126" rx="10" fill={body} />
      <circle cx="295" cy="214" r="6" fill={accent} />
    </g>
  ),
  peripherals: (
    <g>
      <rect x="40" y="170" width="230" height="62" rx="10" fill={body} />
      {Array.from({ length: 3 }).map((_, r) =>
        Array.from({ length: 9 }).map((__, c) => (
          <rect key={`${r}-${c}`} x={52 + c * 24} y={180 + r * 16} width="18" height="11" rx="2" fill={edge} />
        )),
      )}
      <rect x="292" y="166" width="58" height="80" rx="29" fill={body} />
      <rect x="318" y="176" width="6" height="18" rx="3" fill={accent} />
      <rect x="90" y="54" width="200" height="98" rx="8" fill={body} />
      <Screen x={100} y={64} w={180} h={78} />
    </g>
  ),
  network: (
    <g>
      <rect x="60" y="150" width="280" height="56" rx="8" fill={body} />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={84 + i * 26} y="170" width="18" height="16" rx="2" fill={edge} />
      ))}
      <circle cx="310" cy="178" r="7" fill={accent} />
      <path d="M200 140 V96 M200 96 L110 60 M200 96 L290 60 M200 96 V52" stroke={screen} strokeWidth="5" strokeLinecap="round" />
      {[[110, 56], [290, 56], [200, 46]].map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r="14" fill={screen} />
      ))}
    </g>
  ),
  ops: (
    <g>
      <rect x="70" y="96" width="260" height="110" rx="10" fill={body} />
      <rect x="92" y="118" width="120" height="66" rx="6" fill={edge} />
      {Array.from({ length: 4 }).map((_, i) => (
        <rect key={i} x={230 + (i % 2) * 40} y={124 + Math.floor(i / 2) * 30} width="30" height="18" rx="3" fill={screen} />
      ))}
      <rect x="330" y="128" width="30" height="46" rx="4" fill={accent} />
    </g>
  ),
  audio: (
    <g>
      <rect x="40" y="130" width="320" height="64" rx="32" fill={body} />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={74 + i * 19} cy={162} r="5" fill={edge} />
      ))}
      <path d="M200 96 q20 -24 0 -48 M224 106 q36 -40 0 -80" stroke={accent} strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="168" y="214" width="64" height="40" rx="8" fill={body} />
      <circle cx="200" cy="234" r="10" fill={screen} />
    </g>
  ),
  mount: (
    <g>
      <rect x="60" y="40" width="22" height="220" rx="4" fill={edge} />
      <rect x="82" y="110" width="110" height="18" rx="4" fill={body} />
      <rect x="82" y="170" width="110" height="18" rx="4" fill={body} />
      <rect x="192" y="70" width="18" height="160" rx="4" fill={body} />
      <rect x="226" y="60" width="130" height="180" rx="6" fill={screen} opacity="0.25" stroke={screen} strokeWidth="3" strokeDasharray="8 8" />
      <circle cx="201" cy="119" r="5" fill={accent} />
      <circle cx="201" cy="179" r="5" fill={accent} />
    </g>
  ),
  signage: (
    <g>
      <rect x="136" y="26" width="128" height="214" rx="8" fill={body} />
      <Screen x={146} y={36} w={108} h={194} />
      <rect x="186" y="240" width="28" height="22" fill={edge} />
      <rect x="150" y="260" width="100" height="10" rx="5" fill={body} />
    </g>
  ),
  wireless: (
    <g>
      <rect x="150" y="60" width="210" height="130" rx="8" fill={body} />
      <Screen x={160} y={70} w={190} h={110} />
      <rect x="40" y="170" width="70" height="104" rx="12" fill={body} />
      <rect x="48" y="182" width="54" height="78" fill={screen} />
      <path d="M118 176 q34 -40 76 -54 M122 200 q46 -50 100 -64" stroke={accent} strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray="2 12" />
    </g>
  ),
  cable: (
    <g>
      <path d="M60 220 C 120 120, 200 260, 260 140 S 340 80, 350 120" stroke={body} strokeWidth="14" fill="none" strokeLinecap="round" />
      <rect x="30" y="206" width="44" height="30" rx="6" fill={edge} />
      <rect x="330" y="96" width="44" height="30" rx="6" fill={edge} />
      <rect x="36" y="214" width="14" height="14" rx="2" fill={accent} />
      <rect x="354" y="104" width="14" height="14" rx="2" fill={screen} />
    </g>
  ),
};

export function ProductArt({ kind, className = "" }: { kind: ArtKind; className?: string }) {
  return (
    <div className={`product-art ${className}`} aria-hidden="true">
      <svg viewBox="0 0 400 300" focusable="false">
        {shapes[kind]}
      </svg>
    </div>
  );
}
