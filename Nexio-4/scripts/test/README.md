# Enquiry system test (local only)

Runs the real production build against a throwaway MySQL/MariaDB database and two local fake mail
services. Nothing leaves the computer, and values in `.env.local` are ignored. Needs Python 3.

```bash
npm run build
TEST_DB_PORT=3306 TEST_DB_USER=... TEST_DB_PASSWORD=... TEST_DB_NAME=nexio_test node scripts/test/e2e.mjs
```

**The `enquiries` table in that database is dropped and recreated.** The script refuses to run unless
the database name contains `test`. Never point it at the production database.

## Public contact details

Checks the email, phone and WhatsApp links in every built page. Needs no database.

```bash
npm run build
npm run test:contact
```
