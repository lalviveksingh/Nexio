# NEXIO Version 4 — contact & enquiry integration: test report (13 Dec 2026)

> **Historical (Dec 2026).** Describes the earlier email-only version. Enquiries are now saved to MySQL first; see the README and `scripts/test/`. The contact address used then has been replaced by `enquiries@nexiordtech.com`.

Everything below was **actually exercised** against a production build (`next build && next start`) on this machine. Anything not verified is listed under §5.

## 1. Build & static checks
- `npm run typecheck`, `npm run lint`, `npm run build`: pass.
- `npm run build:pages` (GitHub Pages demo): pass.
- Fonts are now self-hosted (`@fontsource-variable`, OFL). This fixed an intermittent `next/font` Google download failure that broke two earlier builds; builds no longer need network access for fonts.

## 2. Enquiry pipeline: automated end-to-end suite (33/33 pass)
`scripts/test/e2e.mjs` was run against two instances of the same production build:
- **SMTP path:** a local SMTP sink, standing in for any SMTP provider such as Gmail.
- **Resend path:** a local mock of Resend's `POST /emails` API, with idempotency replay and a failure switch.

Raw output: `e2e-result-2026-12-13.txt`. Highlights:

| Area | Verified |
|---|---|
| Acceptance | Valid enquiry gets `200 {ok, id:"NX-XXXXXXXX"}` only after the provider accepted the email |
| Email | To the earlier contact address; subject "New Customer Enquiry — NEXIO"; body wording incl. reference and date/time; Reply-To = customer |
| Attachment | Real `.xlsx` (ZIP/OOXML), filename `NEXIO_Enquiry_2026-12-13_NX-….xlsx`. Resend: base64 attachment decodes to a valid workbook. |
| Workbook content | Sheets "Enquiry" + "Details"; bold header; wrapped requirements; `dd-mmm-yyyy` date; all core fields; message with newline + Unicode intact; all schema fields (city, room type, size, quantity, installation, source page) |
| Dynamic fields | Keys **not in the schema** (`preferredCallTime`, array `campuses`, object `budget`) appear as "Preferred Call Time", "North campus, South campus", "Currency: INR; Range: Not decided". Internal keys (idempotency key, timestamps, honeypot) are not included. |
| Duplicates | Same key re-sent → same reference, no second email. Two **simultaneous** requests with one key → exactly one email (the other got `409 IN_PROGRESS`). A genuinely new enquiry → sent. |
| Failure honesty | Resend returns 500 → API returns `502 SEND_FAILED` (no success shown). Retry with the same key after recovery → 200, and the repeat request does not re-send (1 accepted record for the key). |
| Abuse handling | Invalid data → 422 with field errors; honeypot → 400; missing key → 400; 40 KB body → 413 |

## 3. Workbook opened in Microsoft Excel
The generated workbook (`sample-enquiry-NEXIO_Enquiry_test.xlsx`, test data only) was opened in **Microsoft Excel 16.0** via automation, with no repair prompt and no errors:
- sheets "Enquiry, Details";
- ID `NX-B78412A3`;
- date displayed `13-Dec-2026`, time `17:44:18` (IST);
- all 19 headers, including the 3 dynamic ones;
- AutoFilter on; header bold.

## 4. Browser checks (Chromium, production build)

**Contact links.**
- `tel:+919911837655`, `tel:+919711765554` and the `mailto:` link to the earlier contact address are present on every page.
- Every WhatsApp link is `https://wa.me/919911837655`.
- A desktop click opens `https://web.whatsapp.com/send?phone=919911837655&text=…`.
- The floating button is hidden on Contact and on the Classroom Studio.

**Form through the UI (Resend mock).**
- A double-clicked Send left the button disabled and produced exactly **one** email; the reference was shown.
- Failure mode: the honest "could not be sent… NEXIO has not received it" message appeared and all values were kept. After recovery, pressing Send again succeeded, again with exactly one email.
- Conditional fields, prefill and validation work as before.

**Responsive.**
- No horizontal overflow and no off-screen elements on all 7 routes at **360, 375, 390, 414, 768, 1024, 1280 and 1440 px**.
- Self-hosted fonts load (display 200–800, body 100–900).

**Classroom Studio regression.**
- Draw (pointer events), undo, redo.
- Lesson, then quiz (5/5).
- Presentation next slide, spotlight, share demo (sharing), AI sample response.
- Reset clears the board.

## 5. Real email tests with Resend (local production build, 13 Dec 2026)

**Hosting context:**
- These tests ran the server build locally (`next start`) with the real Resend key in the git-ignored `.env.local`.
- The live site is on **GitHub Pages**, which cannot run the backend (see §6).
- Resend account owner: a developer test inbox. The recipient comes from `NEXIO_ENQUIRY_EMAIL`, whose temporary default is that address.

**Results, by level of confirmation.** Each of the three levels was checked separately: request accepted, email delivered, email received in the inbox.

| # | Test | Accepted by Resend | Received in inbox | Attachment verified |
|---|---|---|---|---|
| 1 | Classroom enquiry via the form (12:37 UTC) | Yes, NX-785818C3 | Yes, developer test inbox | Opened in Excel 16: 16 fields correct |
| 2 | Product enquiry via the form, **double-clicked** Send (12:49 UTC) | Yes, NX-657161CA, one send logged | Yes, exactly one email | Opened in Excel 16: 14 fields correct (ID, IST date/time, name, company, email, phone, category, product, multi-line requirements, city, quantity, installation, source page), filter on, bold header |
| 3 | Same enquiry key sent again **after a server restart** (memory wiped) | Refused by Resend (`409 invalid_idempotent_request`) | **No second email** (inbox holds one email for NX-7E17153D) | — |
| 4 | Server started with an **invalid API key** | Rejected (`401`) → site returns `502 SEND_FAILED` | None | — |

**Email checks.**
- Subject "New Customer Enquiry — NEXIO".
- The body matches the specified wording, including the reference and the IST date/time.
- The sender is "NEXIO Website" <onboarding@resend.dev>.

**Issue found and fixed by test 3.** Resend refuses a reused key with "invalid_idempotent_request", because the retry carries a new timestamp and workbook. The site had reported this as "still processing". It now reports **"This enquiry was already submitted… not sent again"** (`409 ALREADY_SUBMITTED`), with the reference.

**Mock suite after the recipient change:** 33/33 pass (`e2e-result-2026-12-13.txt`). The real key was moved out of the project during the mock run, so no mock test could send real mail.

**Secrets.**
- The key exists only in `Nexio-4/.env.local` (git-ignored).
- 0 occurrences in tracked files, in `.next/static` (browser bundles) or in the GitHub Pages `out/` export.
- Server logs never print the key.

## 6. GitHub Pages build (static)
- The static export builds and contains no API route and no key.
- Tested locally under `/Nexio/Nexio-4/`:
  - client validation still blocks an empty submit;
  - a valid submit makes **no API call** and shows **no success**;
  - the message reads "Online enquiries are not available here yet", with direct links to `tel:+919911837655`, `tel:+919711765554`, the `mailto:` link to the earlier contact address and `wa.me/919911837655`;
  - entered values stay in the form.
- The public contact email stays the earlier contact address. The temporary backend recipient is never shown on the site.

## 7. Not verified
| Item | Status |
|---|---|
| Delivery to the earlier contact address | Not possible yet. Resend's onboarding sender only reaches the account owner. Needs a verified domain, or a Resend account owned by nexiordtech (see README → Email service setup). |
| Email backend on a public server | Waiting for NEXIO's own server. GitHub Pages cannot run it. |
| Real phones (iPhone Safari, Android Chrome) | Not tested; Chromium emulation only. Check the dialler and WhatsApp hand-off on a phone. |
