# NEXIO Version 4 — contact & enquiry integration: test report (13 Dec 2026)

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
| Email | To `nexiordtech@gmail.com`; subject "New Customer Enquiry — NEXIO"; body wording incl. reference and date/time; Reply-To = customer |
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
- `tel:+919911837655`, `tel:+919711765554` and `mailto:nexiordtech@gmail.com` are present on every page.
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

## 5. Not verified, and why
| Item | Status |
|---|---|
| **Real email to `nexiordtech@gmail.com`** | **Not yet.** It needs NEXIO's Resend API key (or a Gmail App Password) set in Vercel. Only local mocks were used, so no real email has been delivered. |
| **Vercel deployment / production URL** | **Not yet.** Deploying needs NEXIO's Vercel account (sign-in by the owner). Steps are in README → "Deploying to Vercel". |
| Custom domain | Pending deployment and approval |
| Real devices (iPhone Safari, Android Chrome, iPad) | Not tested; only Chromium width emulation. The WhatsApp app hand-off on a real phone should be checked after deploy. |
| Duplicate protection across serverless instances | By design only guaranteed with Resend's Idempotency-Key; see README → "Duplicate-submission protection — limitations" |

### After deployment, run this final check (5 minutes)
1. Submit a test enquiry on the Vercel URL, with real-looking data marked "TEST".
2. Confirm the Resend dashboard shows the email as **Delivered**, and that `nexiordtech@gmail.com` received it with the `.xlsx`. Open it in Excel.
3. On a phone: tap both numbers (dialler opens), the email (mail app opens) and WhatsApp (app opens the NEXIO chat).
