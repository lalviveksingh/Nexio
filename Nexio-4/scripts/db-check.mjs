/**
 * Checks the database settings and the `enquiries` table without writing anything.
 *   npm run db:check      (reads the same environment variables / .env files as the site)
 */
import nextEnv from "@next/env";
import mysql from "mysql2/promise";

nextEnv.loadEnvConfig(process.cwd());
const missing = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"].filter((k) => !process.env[k]?.trim());
if (missing.length) {
  console.error(`Not configured. Missing: ${missing.join(", ")}`);
  process.exit(1);
}
let conn;
try {
  conn = await mysql.createConnection({
    host: process.env.DB_HOST.trim(),
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER.trim(),
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME.trim(),
    ssl: process.env.DB_SSL === "true" ? {} : undefined,
    connectTimeout: 8000,
  });
  const [[v]] = await conn.query("SELECT VERSION() AS version");
  console.log(`Connected (server ${v.version}).`);
  const [[c]] = await conn.query("SELECT COUNT(*) AS total, COALESCE(SUM(email_status <> 'sent'), 0) AS unsent FROM enquiries");
  console.log(`Table "enquiries" found: ${c.total} saved, ${c.unsent} without a sent notification.`);
} catch (e) {
  console.error(e.code === "ER_NO_SUCH_TABLE" ? 'Connected, but the "enquiries" table is missing. Import database/schema.sql.' : `Failed: ${e.code ?? e.message}`);
  process.exitCode = 1;
} finally {
  await conn?.end();
}
