# Deploying NEXIO on MilesWeb (mPanel)

Pushing to GitHub does not publish the site on MilesWeb. These steps do.

## 1. Settings for the Node.js application

| Setting | Value |
|---|---|
| Repository | `lalviveksingh/Nexio` |
| Branch | `main` |
| Application folder / working directory | `Nexio-4` (relative to the repository root, i.e. `<where mPanel clones the repo>/Nexio-4`) |
| Mode | Production |
| Node.js version | **26.15.1** (LTS). Tested fallback: **24.24.0** (LTS). Stay on the 26 or 24 line; do not use 20 or older. |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Startup command | `npm start` |
| Port | `3000`. The app reads `PORT`; it listens on `0.0.0.0`. |
| Proxy path | `/` |
| Build output | `.next` (created by the build; do not upload it) |

**If mPanel has no build-command field:** open its terminal in the `Nexio-4` folder and run
`npm ci && npm run build` after each update, then restart the app. If there is no terminal either,
use the startup command `npm run build && npm start` (each restart then takes a minute or two longer).

The build may print "ESLint must be installed" when the panel installs production packages only. That is harmless.

**If the build stops with "Killed" or "out of memory"**, the plan's memory limit is too small to build
there. Ask MilesWeb support what the limit is. The running app used about 175 MB in our test.

## 2. Database

1. In mPanel, create a MySQL database and a database user, and give the user access to that database.
   After setup the site needs only `SELECT`, `INSERT` and `UPDATE`.
2. Open the database in phpMyAdmin, choose **Import**, and import `Nexio-4/database/schema.sql`.
   It creates one table, `enquiries`. Importing it again is harmless.
3. Note the host, port, database name, user and password that mPanel shows. The host is often
   `localhost`, but use what the panel says.
4. After adding the variables below, run `npm run db:check` in the `Nexio-4` folder. It only reads.

## 3. Environment variables

Add these in mPanel. Never put real values in GitHub.

| Variable | Needed | Value |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Recommended | `https://nexiordtech.com` (also the built-in default) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | **Yes, for enquiries** | From step 2 |
| `DB_SSL` | Only if required | `true` |
| `NEXIO_ENQUIRY_EMAIL` | Recommended | `nexiordtech@gmail.com` (also the default) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | For email alerts | Gmail: `smtp.gmail.com`, `465`, `true`, the Gmail address, a Google **App Password** (not the normal password) |
| `NEXIO_FROM_EMAIL` | Optional | Sender, e.g. `NEXIO Website <enquiries@nexiordtech.com>`, once that mailbox exists |
| `TRUSTED_PROXIES` | Optional | `1` (default). Use `2` if Cloudflare or another CDN is put in front. |

- `PORT` and `NODE_ENV=production` are normally set by the panel.
- Do not set `NEXT_PUBLIC_DEMO_MODE`, `NEXT_PUBLIC_BASE_PATH`, `PAGES_BUILD` or `RESEND_API_BASE`.
- After changing a `NEXT_PUBLIC_` variable, rebuild. After changing any other, restart.

## 4. Domain and SSL

1. Attach `nexiordtech.com` and `www.nexiordtech.com` to the hosting, following MilesWeb's DNS values.
2. Turn on the free SSL certificate for both names, then turn on "Force HTTPS".
3. The app itself redirects `www` to `https://nexiordtech.com`. Do not add an opposite redirect in the panel.

## 5. Check after going live

- `https://nexiordtech.com` and each menu page open, and refresh correctly.
- `http://` and `www.` addresses end up at `https://nexiordtech.com`.
- Send one test enquiry. The site shows a reference such as `NX-1A2B3C4D`, the row is in `enquiries`,
  `email_status` becomes `sent`, and the email arrives.
- `https://nexiordtech.com/robots.txt` lists the sitemap. Then submit the sitemap in Google Search Console.

## Looking after enquiries

Every accepted enquiry is a row in `enquiries` (times in UTC). To find any whose email alert did not go out:

```sql
SELECT enquiry_ref, submitted_at, name, phone, email, email_status
FROM enquiries WHERE email_status <> 'sent' ORDER BY id DESC;
```

The table holds personal data: include it in backups and limit who can open phpMyAdmin.
