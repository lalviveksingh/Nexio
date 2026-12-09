# Nexio-4 — NEXIO R&D Tech website, Version 4

Version 4 is a refined copy of the approved Version 2 (`../Nexio-2`, which is unchanged), rebranded with the new **NEXIO R&D Tech** logo and palette. It also adds the brief's new product content and a working **Classroom Studio** simulator.

**Live demo:** https://lalviveksingh.github.io/Nexio/Nexio-4/ · Version 2 stays at https://lalviveksingh.github.io/Nexio/Nexio-2/

Stack: **Next.js 15 (App Router) · React 19 · TypeScript · CSS design tokens · Motion · Lucide · nodemailer**. It was kept identical to Version 2; no new dependencies were added.

## Routes

| Route | Page |
|---|---|
| `/` | Home: hero with product rail, 5 pillars, featured classroom, product portfolio, environments, Why NEXIO, CTA |
| `/about` | Story, vision and mission, 5 values, how NEXIO works (4 steps), R&D focus, promise |
| `/products-services` | 5 pillars (once, full text), 10 categories (filterable, V2 names and order), 11 computing/display families, 6 end-to-end services |
| `/classroom-solutions` | Hero, connected-classroom ecosystem diagram, Studio invitation, teaching workflow, use cases, capabilities, classroom enquiry form |
| `/interactive-flat-panels` | Hero (65/75/86″), 8 benefits, feature explorer tabs, size/configuration selector, grouped spec tables, software groups, in-the-box, CTAs |
| `/contact` | Enquiry-type selector and schema-driven form, WhatsApp click-to-chat, contact blocks |
| `/classroom-studio` | **Classroom Studio**: interactive website demo with sample data |
| `/api/enquiry` | Server-side validation and email delivery (not available on GitHub Pages; see below) |

## Run, build, deploy

```bash
npm install
npm run dev -- -p 3004        # http://localhost:3004
npm run typecheck && npm run lint
npm run build && npm start    # full server build (includes /api/enquiry email)
npm run build:pages           # static export for GitHub Pages → out/ (base path /Nexio/Nexio-4)
```

GitHub Pages is deployed by `../.github/workflows/pages.yml` on every push to `main`. It builds Nexio-1 to Nexio-4 as static sites, adds the landing page, and publishes to the `gh-pages` branch.

**Hosting note:** GitHub Pages is static, so the demo's form validates input and then honestly says email isn't set up. To receive real enquiries, deploy this folder to a Node host such as Vercel, Netlify (with Next runtime), Render or a VPS, using `npm run build && npm start`, and set the environment variables below.

## Brand system

- **Logo.** `public/assets/brand/nexio-logo.svg` and `nexio-logo-on-dark.svg` were converted 1:1 from the supplied `Nexio business logo.pdf`. The glyph outlines were extracted from the embedded fonts, not retyped. The on-dark variant is page 2 of the same PDF. The faint blurred shadow in the PDF was intentionally left out, per "no shadows" in the brief. `favicon.svg` / `nexio-symbol.svg` are the orange square with its N, padded to a square. A dedicated symbol file was not supplied, so this is used for the favicon only.
- **Tokens** are in `src/app/globals.css`:
  - colours: `--brand-teal #2F5455`, `--brand-orange #FAA33B`, `--brand-ink #111C36`, `--surface-soft #F6F8F7`, `--surface-warm #FFF8EF`, `--text-primary #182A2B`, `--text-secondary #647475`, `--border-subtle #E2E9E7`, `--success`, `--danger`;
  - radius, button height, gutter and section spacing tokens.
- **Contrast decisions.** Orange is used as a fill behind ink text (about 8:1), never as small text. Teal carries headings, navigation and selected states.
- **Type.** Plus Jakarta Sans for display, Inter for body, UI and labels. The old blue and lime were removed.

## Content model (single source of truth)

`src/data/content.ts` holds pillars, values, environments, the 10 categories, product families (with `status`/`sortOrder`), services, classroom data, panel sizes, feature explorer groups, spec groups, software groups and notes. Cards, filters, anchors and enquiry links all read from it.

**Guardrails built in**
- No supplier or manufacturer names, model numbers or certificates appear anywhere, including copy, metadata, alt text and images.
- PC, AIO and LED TV families show "Configuration varies by model — request a specification sheet" and nothing invented.
- Processor, RAM, storage, OS and camera are marked configuration-dependent.
- The **48 MP vs 13 MP camera discrepancy** is flagged on the IFP page. It is not merged into one value.
- Software features are qualified with "may vary by display model and software configuration".

## Classroom Studio (`src/studio/`)

All Studio logic is client-only and local. It loads only on its own route.

| Area | What works |
|---|---|
| Intro | Three entry actions; no sign-up |
| Tour | 4-step tour; Skip, Replay (?), not blocking |
| Whiteboard | Real `<canvas>` with Pointer Events (mouse, touch, stylus) and pointer capture. Includes: smoothing; pen, highlighter and stroke eraser (with visible eraser ring); line, arrow, rectangle, ellipse and triangle; text boxes; 7 colours; 2–24 px thickness with preview; plain, grid, ruled and dotted backgrounds; undo/redo (Ctrl+Z/Y); clear (undoable, with toast); PNG download. Content is stored in board units, so it survives resizes. `touch-action:none` applies only to the canvas. |
| Lessons | 6 original sample lessons from structured data, with SVG diagrams, prev/next, "Annotate on Whiteboard" (slide placed behind the canvas) and "Start a Quiz" |
| Quiz | 2 × 5 questions; progress bar; cannot check an unanswered question; feedback uses icon and text, not colour alone; explanations; score and %; Try again; Back to lesson |
| Presentation | Sample decks; prev/next (buttons and ← →); counter; annotation overlay; fullscreen with graceful fallback |
| AI Demo | Prompt chips and free text, answered only with predefined "Sample response"s or a fallback. Plus 3 content previews in an accessible `<dialog>`. No network calls. |
| Share Demo | Disconnected → connecting → connected → sharing → disconnect, always labelled "Simulated". No casting or capture APIs. |
| Tools | Spotlight (drag or arrow keys, size slider); screen curtain (drag or arrow keys, `role=slider`); geometry insert; and static samples for text recognition, angle simulation, local image/video library search and recording recap |
| Shell | Reset demo, Exit, "Interactive website demo — sample data" badge always visible. Tablet: options panel becomes a drawer. Phone: horizontal mode tabs, bottom toolbar, options bottom sheet, colour/size tray under the board. Focus moves into and back out of the drawer. |

The Studio never requests camera, microphone, screen or location access, never calls an AI API, and never stores anything on a server. The only browser storage is a `sessionStorage` flag recording that the tour was seen.

## Enquiry form (schema-driven)

- **Schema.** `src/data/enquiryForm.ts` defines each field's id, type, label, helper, required flag, options (grouped), order, active flag, validation rule and `showWhen` conditions.
- **Engine.** `src/lib/formSchema.ts` is shared by browser and server. It handles visibility (a condition only counts if its parent field is visible), validation and sanitising. Hidden fields are never submitted.
- **Prefill.** Links can pre-select fields: `/contact?type=classroom&product=…&size=…`.
- **Server.** `/api/enquiry` checks a honeypot and a minimum fill time, applies a 20 KB body limit and a per-IP rate limit, then re-validates against the schema.
  - If email isn't configured, it returns `503 EMAIL_NOT_CONFIGURED` and the form says plainly that the enquiry was not sent.
  - If configured, it emails the enquiry with a submission ID, timestamp and the visitor as reply-to.
  - If delivery fails, it returns `502` with an honest error.

### Admin field builder: needs a decision

The brief asks for an authenticated admin UI to add, edit, reorder and disable fields, preview, publish, and view submissions. **This cannot be built securely on GitHub Pages**, which has no server, database or authentication. The schema format is ready for it. What's missing is a backend, which brings recurring cost and an ownership decision:

| Option | What it gives | Typical cost/ownership |
|---|---|---|
| **A. Vercel (Next.js host) + Supabase** (Postgres + Auth) | Admin pages in this app, form schema and submissions in Postgres, role checks on the server | Free tiers to start, then paid plans as usage grows; NEXIO owns both accounts |
| **B. Headless CMS** (e.g. Sanity / Strapi Cloud) | Form fields and products edited in the CMS UI; site reads the schema; submissions via the API route | CMS free/paid tier; simpler admin, less custom |
| **C. Keep static + form service** | Hosted form backend handles submissions; field changes still need a code edit | Lowest effort; does not meet "no developer edits" |

Until a backend is chosen, fields are changed by editing `src/data/enquiryForm.ts`, which is plain data.

## Email & WhatsApp configuration

Copy `.env.example` to `.env.local` on the server host:
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `ENQUIRY_TO_EMAIL` and optional `ENQUIRY_FROM_EMAIL`. These are server-only; never use the `NEXT_PUBLIC_` prefix for them.
- `NEXT_PUBLIC_WHATSAPP_NUMBER`: digits with country code (e.g. `91XXXXXXXXXX`). This enables click-to-chat buttons that open `wa.me` with a pre-filled message. Automated WhatsApp messages need the WhatsApp Business Platform and are **not** included.
- `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_BUSINESS_ADDRESS`, `NEXT_PUBLIC_BUSINESS_HOURS` and `NEXT_PUBLIC_SOCIAL_*`: these show "To be confirmed" or are hidden until set. Rebuild after changing any `NEXT_PUBLIC_*` value.

See `Documentation/V4-IMPLEMENTATION-NOTES.md` for the audit summary, QA results and the full list of open items.
