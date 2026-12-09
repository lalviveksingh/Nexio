"use client";

/**
 * Product-page interactive components: category catalogue, feature explorer tabs,
 * size/configuration selector. All read from src/data/content.ts.
 */
import Link from "next/link";
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { categories, categoryGroups, featureExplorer, panelSizes, productFamilies, type CategoryGroup } from "@/data/content";
import { Icon } from "@/components/Icon";
import { ProductArt } from "@/components/ProductArt";
import { ease } from "@/components/Motion";

const enquire = (product: string) => `/contact?type=product&product=${encodeURIComponent(product)}`;

/* ------------------------------------------------------------ catalogue */

type Filter = "All" | CategoryGroup;

export function CategoryCatalogue() {
  const [filter, setFilter] = useState<Filter>("All");
  const filters: Filter[] = ["All", ...categoryGroups];
  const items = useMemo(() => (filter === "All" ? categories : categories.filter((c) => c.group === filter)), [filter]);

  return (
    <div className="catalogue">
      <div className="catalogue-toolbar">
        <div className="chip-row" role="group" aria-label="Filter categories">
          {filters.map((f) => (
            <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
              <span className="chip-count" aria-hidden="true">
                {f === "All" ? categories.length : categories.filter((c) => c.group === f).length}
              </span>
            </button>
          ))}
        </div>
        <p className="catalogue-count" aria-live="polite">
          Showing {items.length} of {categories.length} categories
        </p>
      </div>
      <motion.ul className="cat-grid" layout>
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((c) => {
            const families = productFamilies.filter((p) => p.categoryId === c.id && p.status === "published");
            return (
              <motion.li
                key={c.id}
                id={c.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease }}
                className="cat-card"
              >
                <article aria-labelledby={`cat-${c.id}`}>
                  <ProductArt kind={c.art} />
                  <div className="cat-card-body">
                    <p className="cat-card-meta">
                      <span className="cat-num">{c.number}</span>
                      <Icon name={c.icon} size={18} />
                      <span>{c.group}</span>
                    </p>
                    <h3 id={`cat-${c.id}`}>{c.title}</h3>
                    <p>{c.summary}</p>
                    {families.length > 0 && (
                      <ul className="cat-families" aria-label={`${c.title} product families`}>
                        {families.map((f) => (
                          <li key={f.id}>{f.name}</li>
                        ))}
                      </ul>
                    )}
                    <div className="cat-card-actions">
                      {c.href ? (
                        <Link className="text-link" href={c.href}>
                          <span>Explore</span>
                          <ArrowRight className="btn-arrow" size={16} aria-hidden="true" />
                          <span className="sr-only"> {c.title}</span>
                        </Link>
                      ) : families.length > 0 ? (
                        <a className="text-link" href={`#families-${c.id}`}>
                          <span>See families</span>
                          <ArrowRight className="btn-arrow" size={16} aria-hidden="true" />
                          <span className="sr-only"> for {c.title}</span>
                        </a>
                      ) : null}
                      <Link className="text-link subtle" href={enquire(c.enquiryProduct)}>
                        <span>Enquire</span>
                        <span className="sr-only"> about {c.title}</span>
                      </Link>
                    </div>
                  </div>
                </article>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}

/* ------------------------------------------------------- feature explorer */

/** Accessible tabs (WAI-ARIA): click, touch, arrow keys, Home/End. Nothing hover-only. */
export function FeatureExplorer() {
  const [active, setActive] = useState(0);
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const items = featureExplorer;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = {
      ArrowRight: (i + 1) % items.length,
      ArrowDown: (i + 1) % items.length,
      ArrowLeft: (i - 1 + items.length) % items.length,
      ArrowUp: (i - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    setActive(map[e.key]);
    refs.current[map[e.key]]?.focus();
  };

  const item = items[active];
  return (
    <div className="fx">
      <div className="fx-list" role="tablist" aria-label="Interactive flat panel features">
        {items.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            type="button"
            id={`${uid}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${uid}-panel`}
            tabIndex={active === i ? 0 : -1}
            className="fx-tab"
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <Icon name={t.icon} size={20} />
            <span>{t.title}</span>
          </button>
        ))}
      </div>
      <div className="fx-panel" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${active}`} tabIndex={0}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
            <p className="fx-kicker">
              {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </p>
            <h3>{item.title}</h3>
            <p className="fx-intro">{item.intro}</p>
            <ul className="fx-points">
              {item.points.map((p) => (
                <li key={p}>
                  <Check size={18} aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* --------------------------------------------------------- size selector */

export function SizeSelector() {
  const [size, setSize] = useState<(typeof panelSizes)[number]["id"]>("75");
  const uid = useId();
  const s = panelSizes.find((p) => p.id === size)!;
  return (
    <div className="size-selector">
      <fieldset className="size-options">
        <legend className="sr-only">Choose a display size</legend>
        {panelSizes.map((p) => (
          <label key={p.id} className={`size-option ${size === p.id ? "is-checked" : ""}`}>
            <input type="radio" name={`${uid}-size`} value={p.id} checked={size === p.id} onChange={() => setSize(p.id)} />
            <span className="size-num">{p.id}″</span>
            <span className="size-label">{p.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="size-result" aria-live="polite">
        <div className="size-visual" aria-hidden="true">
          <div className="size-screen" style={{ width: `${size === "65" ? 72 : size === "75" ? 84 : 96}%` }}>
            <span>{s.label}</span>
          </div>
        </div>
        <dl className="size-specs">
          <div>
            <dt>Dimensions (W × H × D)</dt>
            <dd>{s.dimensions}</dd>
          </div>
          <div>
            <dt>Net / gross weight</dt>
            <dd>
              {s.net} / {s.gross}
            </dd>
          </div>
          <div>
            <dt>VESA mount</dt>
            <dd>{s.vesa}</dd>
          </div>
          <div>
            <dt>Max power consumption</dt>
            <dd>{s.power}</dd>
          </div>
          <div>
            <dt>Processor, memory, storage, OS, camera</dt>
            <dd className="spec-pending">Configuration dependent</dd>
          </div>
        </dl>
        <Link className="btn btn-sm" href={`/contact?type=classroom&product=${encodeURIComponent("Interactive Flat Panel Display")}&size=${encodeURIComponent(s.label)}`}>
          <span>Request a quotation for {s.label}</span>
          <ArrowRight className="btn-arrow" size={16} aria-hidden="true" />
        </Link>
        <p className="size-note">Published specification data for the size family — not a guarantee of live stock.</p>
      </div>
    </div>
  );
}
