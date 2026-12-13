# Nexio-4 — NEXIO R&D Tech website, Version 4

Version 4 is a refined copy of the approved Version 2 (`../Nexio-2`, which is unchanged), rebranded with the new **NEXIO R&D Tech** logo and palette. It also adds the brief's new product content and a working **Classroom Studio** simulator.

**Live demo:** https://lalviveksingh.github.io/Nexio/Nexio-4/ · Version 2 stays at https://lalviveksingh.github.io/Nexio/Nexio-2/

Stack: **Next.js 15 (App Router) · React 19 · TypeScript · CSS design tokens · Motion · Lucide · ExcelJS · Resend (HTTP API) or SMTP via nodemailer**. Fonts are self-hosted from `@fontsource-variable` (Plus Jakarta Sans, Inter — OFL), so builds never depend on downloading Google Fonts.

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
| `/api/enquiry` | Server-side validation → Excel workbook → email (needs a Node.js server; **not available on GitHub Pages**) |

## Run, build, deploy

```bash
npm install
npm run dev -- -p 3004        # http://localhost:3004
npm run typecheck && npm run lint
npm run build && npm start    # full server build (includes /api/enquiry email)
npm run build:pages           # static export for GitHub Pages → out/ (base path /Nexio/Nexio-4)
```

- **Current hosting: GitHub Pages** (static) at https://lalviveksingh.github.io/Nexio/Nexio-4/. See [Hosting](#hosting-current-and-future).
- **Future hosting: NEXIO's own server** running `npm run build && npm start`, which enables the email backend.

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
| Email | nexiordtech@gmail.com | `mailto:nexiordtech@gmail.com` |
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

## Enquiry pipeline: form → Excel → email

```
Browser form (schema-driven, client validation, idempotency key)
  → POST /api/enquiry (Node.js server: `next start` on NEXIO's own server)
      size limit 32 KB · honeypot + minimum fill time · rate limit · key check
      server-side validation + sanitising against the same schema
      ExcelJS builds a real .xlsx in memory (Buffer; nothing written to disk)
      email to NEXIO_ENQUIRY_EMAIL with the workbook attached (Resend or SMTP)
  ← 200 only after the provider ACCEPTS the email; otherwise an honest error
```

### The Excel attachment (`src/lib/excel.ts`)
- **Filename:** `NEXIO_Enquiry_<YYYY-MM-DD>_<EnquiryID>.xlsx`, for example `NEXIO_Enquiry_2026-12-13_NX-95A2BED8.xlsx`.
- **Sheet "Enquiry":** one filterable row, with a teal bold header row, frozen header, auto-filter and sized columns.
  - Columns, in order: Enquiry ID, Submission Date (`dd-mmm-yyyy`), Submission Time (`hh:mm:ss`, IST), Customer Name, Company / Organisation, Email, Phone, Enquiry Category, Product / Service, Requirements (wrapped).
  - **Every other submitted field** follows in additional columns.
- **Sheet "Details":** the same enquiry as a readable two-column Field / Value list.
- **Dynamic fields:**
  - Schema fields use their schema label, so new or renamed fields appear automatically.
  - Submitted keys that aren't in the schema are also included with a readable label.
  - Arrays become "a, b", and objects become "Key: value; …".
  - Empty optional fields show "—" on the Details sheet.
- Text is stored as text, not formulas. Control characters are stripped, and Unicode is kept.

### The email (`src/lib/mailer.ts`)
- To the **backend notification recipient** `NEXIO_ENQUIRY_EMAIL`.
  - The temporary default is `lalviveksingh2@gmail.com`, the Resend account owner.
  - Later, set it to `nexiordtech@gmail.com`; no code change is needed.
  - This is separate from the **public contact email** shown on the website (`nexiordtech@gmail.com`, in `src/config/site.ts`).
- Subject **"New Customer Enquiry — NEXIO"**, with the body wording specified by NEXIO: reference and submission date/time.
- Reply-To is set to the customer, so NEXIO can simply press Reply.
- Provider: **Resend** if `RESEND_API_KEY` is set, otherwise **SMTP** if `SMTP_*` is set, otherwise the API returns `503` and the form says enquiries aren't available.
- Only non-personal metadata is logged (enquiry ID, provider, message ID, error type).

### What the customer sees
| Server result | Message | Form values |
|---|---|---|
| 200 (provider accepted) | "Submitted… accepted for delivery to the NEXIO team (reference NX-…)" | Cleared on "Send another" |
| 422 | Field errors and a focusable summary | Kept |
| 502/500 (provider rejected or down) | "Could not be sent… NEXIO has **not** received it" | Kept; Send again retries safely |
| Network drop or timeout | "We couldn't confirm… retrying won't send a duplicate" | Kept |
| 429 | "Too many attempts" | Kept |
| 503 / GitHub Pages | "Online enquiries are not available here yet… call, email or WhatsApp" | Kept |

"Accepted" means the email provider accepted the message. Final inbox delivery is tracked in the Resend dashboard (delivered, bounced or complained). The site does not claim more than acceptance.

## Duplicate-submission protection

1. **Button guard.** While a request is in flight the submit button is disabled (`aria-busy`), and an in-flight lock ignores extra clicks.
2. **Idempotency key per enquiry.** The browser creates a random key when an enquiry is first sent.
   - Every retry of the **same values** reuses that key.
   - Changing the values, or sending a new enquiry after success, creates a new key, so real new enquiries are never treated as duplicates.
   - The Enquiry ID is derived from the key, so a retry keeps the same reference.
3. **Server memory (per instance).**
   - A key that already succeeded returns the same reference without sending again.
   - A key still being processed returns `409 IN_PROGRESS`; the browser waits and asks again with the same key.
4. **Resend `Idempotency-Key` header.** This applies across server processes and restarts: Resend will not send a second email for the same key for about 24 hours.

**Limitations (no database by design):**
- Steps 3 and 4 protect best when using **Resend**.
- With **SMTP**, protection relies on steps 1–3 only. A retry after a server restart, or one handled by a different server process, *could* send a second email.
- If a provider accepted an email but the response was lost (network drop), a retry is deduplicated by Resend. Over SMTP it may produce a duplicate.
- Exactly-once delivery is therefore **not guaranteed**, especially across processes and restarts. Guaranteeing it would need a shared store such as a database, which is out of scope by design.

Tests proving this behaviour are in `Documentation/V4-ENQUIRY-TEST-REPORT.md`.

## Email service setup (Resend)

The current Resend account is registered to **lalviveksingh2@gmail.com**.
- Until a domain is verified, Resend only delivers mail sent from `onboarding@resend.dev` **to the account owner's own address**.
- That is why the temporary recipient is `lalviveksingh2@gmail.com`.

1. In Resend, open **API Keys** and create a key with **Sending access**.
   - Put it **only** in the server's environment as `RESEND_API_KEY`.
   - For local tests, put it in `Nexio-4/.env.local`, which git ignores.
   - Never put it in code, in a `NEXT_PUBLIC_` variable, in GitHub or in documentation.
2. Leave `NEXIO_FROM_EMAIL` empty while using the onboarding sender.
3. **To deliver to `nexiordtech@gmail.com`, choose one:**
   - **(a) Verify a NEXIO domain** in Resend (**Domains → Add**, then add the SPF/DKIM DNS records). Then set `NEXIO_FROM_EMAIL="NEXIO Website <enquiries@your-domain>"` and `NEXIO_ENQUIRY_EMAIL=nexiordtech@gmail.com`.
   - **(b) Use a Resend account owned by `nexiordtech@gmail.com`**, with its own key, and set `NEXIO_ENQUIRY_EMAIL=nexiordtech@gmail.com`.
4. Restart the server after changing environment variables.

SMTP (for example a Gmail App Password) is still supported as an alternative when `RESEND_API_KEY` is empty (see `.env.example`).

## Hosting: current and future

### Current: GitHub Pages (static)
- **URL:** https://lalviveksingh.github.io/Nexio/Nexio-4/
- **Deploy:** automatic. `../.github/workflows/pages.yml` runs `npm run build:pages` on every push to `main` and publishes to the `gh-pages` branch.
- **What works:** GitHub Pages serves static files only. All pages, product interactions, the Classroom Studio, phone/email links and WhatsApp work fully.
- **What can't work there:** `/api/enquiry`, the Excel generation and Resend sending all need a server, so they cannot run on Pages. The static build removes the API route and enables `NEXT_PUBLIC_DEMO_MODE`.
- **Form behaviour on Pages:** the form still validates, then honestly says the enquiry was **not sent**. It keeps the customer's entries and shows direct links to both phone numbers, the email address and WhatsApp.
- No secret is ever part of the Pages build: the API key is read only by server code, which is not built for Pages.

### Future: NEXIO's own server
The same Version 4 app runs on any server with **Node.js 20+**, and then online enquiries work end to end.

```bash
cd Nexio-4
npm ci
npm run build
npm start -- -p 3000      # run behind Nginx/IIS/Apache with HTTPS, or under a process manager (e.g. PM2)
```

Set these as server environment variables (or in a `.env.local` file on the server, never committed):

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | Resend key (secret) |
| `NEXIO_ENQUIRY_EMAIL` | `lalviveksingh2@gmail.com` now; change to `nexiordtech@gmail.com` later |
| `NEXIO_FROM_EMAIL` | Empty for the onboarding sender, or a verified-domain sender later |
| `NEXT_PUBLIC_SITE_URL` | The server's public URL (rebuild after changing) |

Workflow on the server:
1. A customer submits the form.
2. `/api/enquiry` validates it against the schema.
3. ExcelJS builds the `.xlsx` in memory.
4. Resend emails it to `NEXIO_ENQUIRY_EMAIL`.
5. The customer sees the accurate status.

Changing the recipient needs no code, form or Excel changes: update the variable and restart.

**Optional:** to make the GitHub Pages form submit to the server instead of showing the fallback, the Pages build would need the server's API URL and CORS. That isn't configured; ask when the server exists.
