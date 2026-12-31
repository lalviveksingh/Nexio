# Nexio-4 — NEXIO R&D Tech website, Version 4

Version 4 is a refined copy of the approved Version 2 (`../Nexio-2`, which is unchanged), rebranded with the new **NEXIO R&D Tech** logo and palette. It also adds the brief's new product content and a working **Classroom Studio** simulator.

**Live demo:** https://lalviveksingh.github.io/Nexio/Nexio-4/ · Version 2 stays at https://lalviveksingh.github.io/Nexio/Nexio-2/

Stack: **Next.js 15 (App Router) · React 19 · TypeScript · CSS design tokens · Motion · Lucide · MySQL (mysql2) · ExcelJS · SMTP (nodemailer) or Resend**. Fonts are self-hosted from `@fontsource-variable` (Plus Jakarta Sans, Inter — OFL), so builds never depend on downloading Google Fonts.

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
| `/api/enquiry` | Saves enquiries to MySQL, then emails NEXIO (needs the Node.js server; **not available on GitHub Pages**) |

## Run, build, deploy

```bash
npm ci
npm run dev -- -p 3004        # http://localhost:3004
npm run typecheck && npm run lint
npm run build && npm start    # production server; port from PORT (default 3000)
npm run build:pages           # static GitHub Pages demo → out/
npm run db:check              # tests the database settings (read-only)
```

- **Production:** MilesWeb Node.js hosting at https://nexiordtech.com. Steps: [Documentation/MILESWEB-DEPLOYMENT.md](Documentation/MILESWEB-DEPLOYMENT.md).
- **Demo:** GitHub Pages, published automatically on every push to `main`. It is static, marked `noindex`, and its enquiry form says honestly that nothing was sent.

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

## Official contact details

These are set once, in `src/config/site.ts`, and used everywhere:

| Channel | Value | Link |
|---|---|---|
| Phone | +91 9911837655 | `tel:+919911837655` |
| Phone | +91 9711765554 | `tel:+919711765554` |
| Email | enquiries@nexiordtech.com | `mailto:enquiries@nexiordtech.com` |
| WhatsApp | +91 9911837655 | `https://wa.me/919911837655` |

They appear in:
- the Contact page panel;
- the footer (every page);
- the "Prefer to talk?" line inside every closing CTA;
- the WhatsApp button in enquiry forms;
- a small floating WhatsApp button. It is hidden on Contact, where WhatsApp is already prominent, and on the Classroom Studio, where it would cover the toolbars.

**WhatsApp behaviour** (`src/components/WhatsApp.tsx`, official glyph from Simple Icons, CC0):
- **Phones and tablets:** the `wa.me/919911837655` link opens the WhatsApp app. If the app isn't installed, the browser shows WhatsApp's own fallback page.
- **Desktop:** a click opens `web.whatsapp.com/send?phone=919911837655` in a new tab, straight into the chat.
- **Without JavaScript:** the `wa.me` link still works.

Address, hours and social links stay hidden until NEXIO supplies them.

## Enquiries: form → database → email

```
Browser form (schema-driven validation, one idempotency key per enquiry)
  → POST /api/enquiry
      JSON only · 32 KB limit · honeypot + 3 s minimum · 6 requests / 10 min per visitor
      validated again on the server against the same schema
      INSERT into MySQL `enquiries` (parameterised)
  ← success + reference, only once the row is saved
      afterwards: email to ENQUIRY_NOTIFICATION_TO with the enquiry as an .xlsx attachment
```

| File | Role |
|---|---|
| `src/data/enquiryForm.ts` | The form: fields, options, rules, conditions |
| `database/schema.sql` | The `enquiries` table |
| `src/lib/db.ts`, `src/lib/enquiryStore.ts` | Connection pool; field → column mapping and saving |
| `src/lib/excel.ts`, `src/lib/mailer.ts` | Excel attachment; SMTP or Resend |

- **Duplicates:** double clicks and retries reuse the same key, and the database allows each key once, so they return the same reference and send no second email.
- **Email problems never lose an enquiry.** The result is stored in `email_status`: `pending`, `sent`, `failed` or `not_configured`. Failed emails are not retried automatically.
- **New form fields** need no database change: without a column they are stored as JSON in `extra_fields`.
- **Logs** contain references and error codes, never customer details.

| Server result | What the customer sees |
|---|---|
| 200 | Submitted, with a reference |
| 422 | Which fields to correct |
| 429 | Too many attempts |
| 500 | Not saved, NEXIO has **not** received it; entries kept |
| 503 (no database settings) / GitHub Pages | Not sent; phone, email and WhatsApp links |
| No answer | Could not confirm; retrying is safe |

All settings are listed in `.env.example`. The automated test is described in [scripts/test/README.md](scripts/test/README.md).
