# NEXIO Version 4 — implementation notes, QA and open items

## 1. Repository audit (before building)

| Item | Finding |
|---|---|
| Repo | `lalviveksingh/Nexio`, with one folder per site: `Nexio-1` to `Nexio-3` (concepts) and now `Nexio-4` |
| Version 2 | `Nexio-2/`: Next.js 15.5 App Router, React 19, TypeScript, CSS tokens (`base.css` + `globals.css`), Motion, Lucide, nodemailer |
| Routing | Six App Router pages plus `/api/enquiry`; static export for Pages via `scripts/build-pages.mjs` (moves `api` aside, `output: export`, base path) |
| Hosting | GitHub Pages (static only) via GitHub Actions → `gh-pages` branch. **No backend in production.** |
| Assets | Five QA'd concept photos (`public/images`), V2 brand SVG (retired in V4), Lucide icons |
| Form | V2 had a fixed-field form, server validation, honeypot and SMTP via env vars |

**Approach.** V2 was copied file-for-file into `Nexio-4/`, and `Nexio-2` was not modified. The V2 stack, component patterns (SysHead, modules, ecosystem diagram, Motion primitives, header and footer) and photography were kept. Visual tokens, logo, content, catalogue, IFPD content, form engine and the Studio were then rebuilt or added.

## 2. Decisions and deviations

- **Logo.** The only supplied files for the new logo were `Nexio business logo.pdf` and `Logo.jpeg`. `Nexio.svg` in the parent folder is the *old* green logo. A true vector SVG was produced from the PDF's embedded glyph outlines. The PDF's faint blur shadow was dropped (the brief says no shadows). The favicon uses the orange "N" square, padded square; a separate symbol asset should be confirmed by NEXIO.
- **Product imagery.** No approved product photos exist for PCs, AIOs, TVs, servers and so on. Instead of unlicensed stock, product cards use custom neutral SVG renders (`components/ProductArt.tsx`, one style, no text or logos). Replace them with approved photography when available.
- **Supplier-specific names avoided.** "Feather Touch" became "zero-gap writing", "Bright AI Agent" became "AI teaching agent", PhET became "interactive science simulations", and "as per NCERT" became "curriculum e-content (availability to be confirmed)".
- **Admin field builder / database.** Not built, by client decision (13 Dec 2026): no admin, no database, no Supabase. Enquiries are emailed as an Excel attachment instead (see README → Enquiry pipeline).
- **Dark theme.** Kept from V2 (light by default, OS setting ignored) and re-tokenised in teal and ink. The header uses the on-dark logo from page 2 of the PDF.
- **Fonts.** Plus Jakarta Sans and Inter only (V2's Space Mono was dropped to keep two families).

## 3. QA summary (what was actually exercised)

**Builds.** `npm run typecheck`, `npm run lint`, `npm run build` (server) and `npm run build:pages` (static) all pass. The `/classroom-studio` route bundle is split from the marketing pages.

**Responsive (automated sweep).**
- No horizontal page overflow on any of the 7 routes at **360, 390, 430, 768, 1024, 1280, 1440 and 1920 px**.
- The Studio's bottom toolbar fits at every width, including 360 px.
- All internal links resolve under `/Nexio/Nexio-4/`. No broken images, every image has `alt`, and there is one `h1` per page.

**Classroom Studio (driven in Chromium).**
- Pen, rectangle and highlighter drawing with real pointer drags, at desktop and 390 px widths.
- Eraser removes a stroke, undo restores it, redo re-applies, clear empties the board and undo brings it back.
- Lessons: 6 cards; viewer and slide navigation; annotate places the slide behind the whiteboard.
- Quiz: unanswered check is blocked; per-question feedback; score 4/5 = 80% for a mixed run; Try again resets.
- Presentation: next/prev and annotation layer.
- Tools: spotlight moves by keyboard; curtain reveals by keyboard; geometry adds a shape; all four sample demos open.
- AI Demo: chip gives a "Sample response"; free text gives the fallback "Demo notice"; the preview `<dialog>` opens and closes.
- Share Demo: connecting → connected → sharing → disconnected.
- Reset demo clears everything. The phone bottom sheet opens and moves focus into it.

**Enquiry form.**
- `?type=&product=&size=` prefill works.
- Conditional fields change correctly per enquiry type (product, classroom, support). Hidden parent fields don't reveal children.
- An empty submit shows a focusable error summary.
- Server responses:
  - 400: honeypot, or form filled too fast.
  - 422: invalid data, with field errors.
  - 503: valid enquiry with email not configured.
- **Real email path:** tested against a local SMTP sink. The result was 200 with submission ID `NX-…`, and the received email contained all fields, the ID, a timestamp and the visitor as reply-to. With the SMTP server stopped, the API returns 502 and the form shows "could not be sent".
- WhatsApp: with a test number set, the links render as `https://wa.me/<number>?text=…`.

**Not verified.**
- Real devices: iPhone Safari, iPad Safari and Android Chrome. Only Chromium emulation at those widths was used.
- A screen-reader pass with NVDA or VoiceOver.
- Lighthouse scores.
- A real SMTP provider.
- A formal WCAG audit. The target is WCAG 2.2 AA; conformance is not claimed.

## 4. Open items needing NEXIO input

1. ~~Phones, email, WhatsApp~~: done (13 Dec 2026). Address/hours still to be supplied.
2. Hosting: GitHub Pages now (static, enquiry fallback). The email backend goes live when NEXIO's own server runs the app; recipient is set by `NEXIO_ENQUIRY_EMAIL` (temporary `lalviveksingh2@gmail.com`, later `nexiordtech@gmail.com`). See README → Hosting. Vercel is not used.
3. ~~Admin field builder~~: dropped by client decision.
4. Approved privacy and consent copy for the form, and a privacy policy page.
5. Exact panel SKU datasheet. Confirm:
   - camera (48 MP or 13 MP);
   - processor, RAM, storage and Android version per configuration;
   - weights and dimensions.
6. Confirmation of which product families NEXIO actually supplies. Set `status: "draft"` in `content.ts` for any it does not.
7. Approved product and installation photography to replace the SVG renders and AI concept photos.
8. A dedicated symbol-only logo file, if one exists.
9. Any permitted product compliance documents. They should be shared only in quotations, attributed to the actual certificate holder; nothing is shown on the site.
