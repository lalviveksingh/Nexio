/**
 * MySQL connection pool. Server-only: imported by the API route, never by client components.
 * Credentials come only from environment variables (see .env.example).
 */
import mysql, { type Pool } from "mysql2/promise";

const env = (name: string) => process.env[name]?.trim() || null;

export function dbConfigured() {
  return Boolean(env("DB_HOST") && env("DB_USER") && env("DB_NAME") && process.env.DB_PASSWORD);
}

// Kept on globalThis so development reloads do not leak pools.
const store = globalThis as unknown as { nexioPool?: Pool };

export function db(): Pool {
  if (!dbConfigured()) throw new Error("DB_NOT_CONFIGURED");
  return (store.nexioPool ??= mysql.createPool({
    host: env("DB_HOST")!,
    port: Number(env("DB_PORT") ?? 3306),
    user: env("DB_USER")!,
    password: process.env.DB_PASSWORD,
    database: env("DB_NAME")!,
    ssl: env("DB_SSL") === "true" ? {} : undefined,
    charset: "utf8mb4",
    timezone: "Z",
    // Small on purpose: shared hosting limits simultaneous connections per user.
    connectionLimit: 5,
    maxIdle: 2,
    idleTimeout: 60_000,
    connectTimeout: 8_000,
    enableKeepAlive: true,
  }));
}

/** Driver error code only (e.g. ECONNREFUSED). Full messages can contain submitted values. */
export function dbErrorCode(e: unknown) {
  const code = (e as { code?: unknown } | null)?.code;
  return typeof code === "string" ? code : e instanceof Error ? e.name : "error";
}
