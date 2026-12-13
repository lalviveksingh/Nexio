# NEXIO — website versions

**Live demo:** https://lalviveksingh.github.io/Nexio/

| Folder | Version | Look & feel | Live demo |
|---|---|---|---|
| [`Nexio-4/`](Nexio-4) | **Version 4 (latest)**, refined from Version 2 | New NEXIO R&D Tech logo (orange/teal), expanded products, IFP specifications, schema-driven enquiry form, **Classroom Studio** simulator | [/Nexio/Nexio-4/](https://lalviveksingh.github.io/Nexio/Nexio-4/) |
| [`Nexio-1/`](Nexio-1) | **Editorial Intelligence**, "Technology, thoughtfully delivered." | White-forward editorial with serif headlines, teal accents, numbered index lists and figure captions | [/Nexio/Nexio-1/](https://lalviveksingh.github.io/Nexio/Nexio-1/) |
| [`Nexio-2/`](Nexio-2) | **Intelligent Systems**, "Connected technology. Clearer possibilities." | Modular grid with cobalt accents and a tiny lime signal, framed modules, an ecosystem diagram and feature tabs | [/Nexio/Nexio-2/](https://lalviveksingh.github.io/Nexio/Nexio-2/) |
| [`Nexio-3/`](Nexio-3) | **Bold Future**, "Make technology matter." | Oversized type, carbon sections with angled edges, signal-orange markers and layered, asymmetric photos | [/Nexio/Nexio-3/](https://lalviveksingh.github.io/Nexio/Nexio-3/) |

Each folder is an independent, complete six-page Next.js site with its own dependencies, README, `.env.example`, `Documentation/REFERENCE-AUDIT.md` and `Documentation/ASSET-QA.md`.

Version 4's details, QA results and open items are in [`Nexio-4/README.md`](Nexio-4/README.md) and [`Nexio-4/Documentation/V4-IMPLEMENTATION-NOTES.md`](Nexio-4/Documentation/V4-IMPLEMENTATION-NOTES.md).

## Run a version locally
```bash
cd Nexio-4          # or Nexio-1 / Nexio-2 / Nexio-3
npm install
npm run dev         # http://localhost:3000
```

## GitHub Pages demo
`.github/workflows/pages.yml` runs on every push to `main`. It:
1. builds each version as a static site (`npm run build:pages`, using base path `/Nexio/Nexio-N`);
2. adds the landing page from `pages-landing/index.html`;
3. publishes everything to the `gh-pages` branch.

GitHub Pages is the current host and serves static files only, so the site **cannot send email** there. The enquiry form validates input, then honestly says it was not sent and links to phone, email and WhatsApp. When NEXIO runs Version 4 on its own server (`npm run build` + `npm start`), the `/api/enquiry` route emails each enquiry as an Excel attachment. See [`Nexio-4/README.md`](Nexio-4/README.md#hosting-current-and-future).

One-time setup, if the demo URL is not live after the first workflow run: go to **Settings → Pages → Build and deployment**, set **Source = Deploy from a branch**, choose **Branch = `gh-pages`** and **Folder = `/ (root)`**, then save.

## Shared across Versions 1–3
- The same six routes: `/`, `/about`, `/products-services`, `/classroom-solutions`, `/interactive-flat-panels`, `/contact`.
- The same content source (`src/data/content.ts`) and contact config (`src/config/site.ts`). Nothing is fabricated.
- The same enquiry form and server route: validation, a honeypot, rate limiting, SMTP through environment variables, and no fake "sent" message.
- The same theme rules: light by default, the OS setting is ignored, and the saved choice persists.
- The same QA'd photo set: 5 used, 3 rejected for fabricated NEXIO marks, 1 reserved.

## Before choosing one for production
See "Remaining configuration" in any concept README. In short: real phone, email, WhatsApp, address, SMTP credentials, verified panel specifications, approved photography, a production URL and legal pages.
