"use client";

/** Classroom utility demos: spotlight, screen curtain, geometry, text recognition sample, simulation, library, recording recap. */
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Image as ImageIcon, PlayCircle, Search } from "lucide-react";
import { libraryItems, type DiagramKey } from "./data";
import { Diagram } from "./Diagrams";

export type Spot = { on: boolean; x: number; y: number; r: number };
export type Curtain = { on: boolean; cover: number };

/** Dims everything except a movable circle. Drag with pointer, or focus and use arrow keys. */
export function SpotlightOverlay({ spot, setSpot }: { spot: Spot; setSpot: (s: Spot) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  if (!spot.on) return null;
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = ref.current!.getBoundingClientRect();
    setSpot({ ...spot, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 3;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!d[e.key]) return;
    e.preventDefault();
    setSpot({ ...spot, x: Math.min(100, Math.max(0, spot.x + d[e.key][0])), y: Math.min(100, Math.max(0, spot.y + d[e.key][1])) });
  };
  return (
    <div
      ref={ref}
      className="st-spot"
      role="application"
      aria-label="Spotlight. Drag, or use arrow keys, to move the highlighted area."
      tabIndex={0}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        drag.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => drag.current && move(e)}
      onPointerUp={() => (drag.current = false)}
      onPointerCancel={() => (drag.current = false)}
      style={{ background: `radial-gradient(circle ${spot.r}px at ${spot.x}% ${spot.y}%, transparent 0, transparent ${spot.r - 2}px, rgba(9,16,18,0.82) ${spot.r}px)` }}
    />
  );
}

/** Covers the stage; drag the handle (or use arrow keys) to reveal content from the top. */
export function CurtainOverlay({ curtain, setCurtain }: { curtain: Curtain; setCurtain: (c: Curtain) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  if (!curtain.on) return null;
  const move = (e: PointerEvent) => {
    const host = ref.current!.parentElement!.getBoundingClientRect();
    const revealed = ((e.clientY - host.top) / host.height) * 100;
    setCurtain({ ...curtain, cover: Math.min(100, Math.max(0, 100 - revealed)) });
  };
  return (
    <div ref={ref} className="st-curtain" style={{ height: `${curtain.cover}%` }}>
      <div
        className="st-curtain-handle"
        role="slider"
        tabIndex={0}
        aria-label="Screen curtain. Use up and down arrows to reveal or cover."
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(100 - curtain.cover)}
        aria-valuetext={`${Math.round(100 - curtain.cover)}% revealed`}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") setCurtain({ ...curtain, cover: Math.max(0, curtain.cover - 5) });
          else if (e.key === "ArrowUp") setCurtain({ ...curtain, cover: Math.min(100, curtain.cover + 5) });
          else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          drag.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => drag.current && move(e)}
        onPointerUp={() => (drag.current = false)}
        onPointerCancel={() => (drag.current = false)}
      >
        <span>Drag to reveal</span>
      </div>
    </div>
  );
}

export type ToolDemo = "recognition" | "simulation" | "library" | "recording";

export function ToolDemos({ demo }: { demo: ToolDemo }) {
  if (demo === "recognition") return <Recognition />;
  if (demo === "simulation") return <AngleSim />;
  if (demo === "library") return <Library />;
  return <RecordingRecap />;
}

function Recognition() {
  return (
    <div className="st-scroll">
      <h2 className="st-h2">Text recognition (sample)</h2>
      <p className="st-note">Static before/after sample — no handwriting recognition runs in this demo.</p>
      <div className="st-before-after">
        <figure>
          <figcaption>Handwriting on the board</figcaption>
          <div className="st-hand" aria-label="Handwritten sample: Plants make food using sunlight">
            Plants make food
            <br />
            using sunlight
          </div>
        </figure>
        <figure>
          <figcaption>Converted to text</figcaption>
          <div className="st-typed">Plants make food using sunlight.</div>
        </figure>
      </div>
    </div>
  );
}

function AngleSim() {
  const [a, setA] = useState(60);
  const r = (a * Math.PI) / 180;
  const type = a === 0 ? "Zero angle" : a < 90 ? "Acute" : a === 90 ? "Right angle" : a < 180 ? "Obtuse" : "Straight angle";
  return (
    <div className="st-scroll">
      <h2 className="st-h2">Angle explorer (sample simulation)</h2>
      <p className="st-note">A small interactive simulation built for this demo.</p>
      <svg className="st-sim" viewBox="0 0 320 200" role="img" aria-label={`Angle of ${a} degrees, ${type}`}>
        <line x1="60" y1="160" x2="290" y2="160" stroke="#2F5455" strokeWidth="5" strokeLinecap="round" />
        <line x1="60" y1="160" x2={60 + 200 * Math.cos(r)} y2={160 - 200 * Math.sin(r)} stroke="#2F5455" strokeWidth="5" strokeLinecap="round" />
        <path d={`M100 160 A40 40 0 ${a > 180 ? 1 : 0} 0 ${60 + 40 * Math.cos(r)} ${160 - 40 * Math.sin(r)}`} stroke="#FAA33B" strokeWidth="5" fill="none" />
        <text x="160" y="190" textAnchor="middle" fontSize="16" fontWeight="700" fill="#111C36">
          {a}° — {type}
        </text>
      </svg>
      <label className="st-range">
        <span>Angle: {a}°</span>
        <input type="range" min={0} max={180} value={a} onChange={(e) => setA(Number(e.target.value))} />
      </label>
    </div>
  );
}

function Library() {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState<DiagramKey | null>(null);
  const results = libraryItems.filter((i) => !q.trim() || [i.title, ...i.tags].some((t) => t.toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <div className="st-scroll">
      <h2 className="st-h2">Image &amp; video search (sample library)</h2>
      <p className="st-note">Searches a small local sample library only — no internet search is performed.</p>
      <label className="st-search">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">Search the sample library</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try: water, shapes, energy" />
      </label>
      <p className="st-muted" aria-live="polite">
        {results.length} result{results.length === 1 ? "" : "s"}
      </p>
      <ul className="st-library">
        {results.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => setShown(r.diagram)} aria-label={`Show ${r.title}`}>
              <Diagram id={r.diagram} />
              <span>
                {r.kind === "video" ? <PlayCircle size={16} aria-hidden="true" /> : <ImageIcon size={16} aria-hidden="true" />} {r.title}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {shown && (
        <div className="st-shown">
          <Diagram id={shown} />
          <button type="button" className="st-btn" onClick={() => setShown(null)}>
            Close
          </button>
        </div>
      )}
      <p className="st-muted">Video cards are placeholders — playback is not included in this demo.</p>
    </div>
  );
}

function RecordingRecap() {
  return (
    <div className="st-scroll">
      <h2 className="st-h2">Recording with notes (sample recap)</h2>
      <p className="st-note">Sample recap card only. This demo never records your screen, camera or microphone.</p>
      <div className="st-recap">
        <div className="st-recap-head">
          <span className="st-tag">Sample</span>
          <strong>Lesson: The Water Cycle</strong>
          <span className="st-muted">Duration 18:20 (sample)</span>
        </div>
        <ol>
          <li><strong>00:00</strong> Introduction — water is always moving</li>
          <li><strong>04:15</strong> Evaporation and transpiration, with diagram</li>
          <li><strong>09:40</strong> Condensation — how clouds form</li>
          <li><strong>13:05</strong> Precipitation and collection</li>
          <li><strong>16:30</strong> Five-question quiz and recap</li>
        </ol>
      </div>
    </div>
  );
}
