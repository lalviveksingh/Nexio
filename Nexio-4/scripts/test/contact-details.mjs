// Checks the public contact details in the built site. Run after `npm run build`; no server or database needed.
// Another build folder can be given, e.g. `out` for the GitHub Pages export.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const EMAIL = "enquiries@nexiordtech.com";
const PHONES = ["tel:+919911837655", "tel:+919711765554"];
const WHATSAPP = "https://wa.me/919911837655";
const PAGES = ["index", "about", "products-services", "interactive-flat-panels", "classroom-solutions", "classroom-studio", "contact"];

const root = fileURLToPath(new URL("../..", import.meta.url));
const dir = join(root, process.argv[2] ?? ".next/server/app");
const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith(".html"));
const problems = [];

for (const page of PAGES) if (!files.some((f) => f === `${page}.html` || f.replaceAll("\\", "/") === `${page}/index.html`)) problems.push(`${page}: page not built`);
for (const f of files) {
  const html = readFileSync(join(dir, f), "utf8");
  const mail = [...html.matchAll(/href="mailto:([^"?]*)/g)].map((m) => m[1]);
  if (PAGES.some((p) => f.replaceAll("\\", "/").replace(/(\/index)?\.html$/, "") === p)) {
    if (!mail.length || !html.includes(`>${EMAIL}<`)) problems.push(`${f}: company email is missing`);
    for (const link of [...PHONES, WHATSAPP]) if (!html.includes(`href="${link}`)) problems.push(`${f}: ${link} is missing`);
  }
  for (const m of mail) if (m !== EMAIL) problems.push(`${f}: links to ${m}`);
  if (/@gmail\.com/i.test(html)) problems.push(`${f}: contains a Gmail address`);
}

console.log(problems.length ? `FAIL\n${problems.join("\n")}` : `PASS  ${files.length} pages: contact email, phones and WhatsApp are correct`);
process.exit(problems.length ? 1 : 0);
