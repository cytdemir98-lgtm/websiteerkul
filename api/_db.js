import { neon } from "@neondatabase/serverless";
import crypto from "node:crypto";

export function getDbUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function getSql() {
  const url = getDbUrl();
  if (!url) {
    throw new Error("DATABASE_URL ortam değişkeni tanımlı değil.");
  }
  return neon(url);
}

export async function ensureTables(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS site_content (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT DEFAULT 'Genel',
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
}

export function createAdminToken(password) {
  return crypto
    .createHmac("sha256", password)
    .update("dr-yusuf-erkul-admin-session-v1")
    .digest("hex");
}

export function isAuthorized(req) {
  const adminPass = process.env.ADMIN_PASSWORD;
  if (!adminPass) return false;
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return false;
  const expected = createAdminToken(adminPass);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
