import { createAdminToken, getDbUrl } from "./_db.js";

export default async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({
      hasDatabase: Boolean(getDbUrl()),
      hasAdminPassword: Boolean(process.env.ADMIN_PASSWORD)
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const adminPass = process.env.ADMIN_PASSWORD;
  if (!adminPass) {
    return res.status(500).json({
      error: "Vercel Environment Variables içinde ADMIN_PASSWORD tanımlı değil."
    });
  }

  const { password } = req.body || {};
  if (!password || password !== adminPass) {
    return res.status(401).json({ error: "Şifre hatalı." });
  }

  const token = createAdminToken(adminPass);
  return res.status(200).json({ ok: true, token });
}
