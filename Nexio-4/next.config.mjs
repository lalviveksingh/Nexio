/**
 * Two modes:
 * - Normal (`npm run dev` / `npm run build` + `npm start`): full Next.js Node server at the domain
 *   root, incl. the /api/enquiry route. This is the MilesWeb production build.
 * - GitHub Pages demo (`npm run build:pages`): static export under a base path, no server routes.
 *   Everything Pages-specific is inside the `isPages` branch, so it cannot leak into production.
 */
const isPages = process.env.PAGES_BUILD === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const isProd = process.env.NODE_ENV === "production";

/** Canonical origin. Keep the default in step with src/config/site.ts. */
const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://nexiordtech.com");

// Next.js and the theme script use inline <script>/<style>, so 'unsafe-inline' is required without
// per-request nonces (which would disable static rendering). Everything else is same-origin only.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Browsers ignore HSTS over plain HTTP, so it only takes effect once SSL is active.
  ...(isProd
    ? [
        { key: "Strict-Transport-Security", value: "max-age=15552000" },
        { key: "Content-Security-Policy", value: csp },
      ]
    : []),
];

/** @type {import('next').NextConfig} */
const nextConfig = isPages
  ? {
      output: "export",
      basePath,
      trailingSlash: true,
      reactStrictMode: true,
      images: { unoptimized: true },
    }
  : {
      poweredByHeader: false,
      // Keep server-only libraries out of the bundler; they run in the Node.js runtime.
      serverExternalPackages: ["exceljs", "nodemailer", "mysql2"],
      reactStrictMode: true,
      images: {
        formats: ["image/avif", "image/webp"],
        deviceSizes: [360, 430, 640, 768, 1024, 1280, 1440, 1920],
      },
      async redirects() {
        if (siteUrl.hostname.startsWith("www.")) return [];
        // www → non-www. (HTTP → HTTPS is done by the hosting panel, where SSL terminates.)
        return [
          {
            source: "/:path*",
            has: [{ type: "host", value: `www.${siteUrl.hostname}` }],
            destination: `${siteUrl.origin}/:path*`,
            permanent: true,
          },
        ];
      },
      async headers() {
        return [{ source: "/(.*)", headers: securityHeaders }];
      },
    };

export default nextConfig;
