import { getSql, ensureTables, isAuthorized } from "./_db.js";

export default async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    if (req.method === "POST") {
      const { name, email, subject, message } = req.body || {};
      if (!name || !email || !message) {
        return res.status(400).json({ error: "Ad, e-posta ve mesaj alanları zorunludur." });
      }
      await sql`
        INSERT INTO messages (name, email, subject, message)
        VALUES (${String(name).trim()}, ${String(email).trim()}, ${String(subject || "Genel").trim()}, ${String(message).trim()})
      `;
      return res.status(201).json({ ok: true });
    }

    if (req.method === "GET") {
      if (!isAuthorized(req)) {
        return res.status(401).json({ error: "Yetkisiz erişim." });
      }
      const rows = await sql`
        SELECT id, name, email, subject, message, created_at
        FROM messages
        ORDER BY created_at DESC
      `;
      return res.status(200).json({ messages: rows });
    }

    if (req.method === "DELETE") {
      if (!isAuthorized(req)) {
        return res.status(401).json({ error: "Yetkisiz erişim." });
      }
      const id = Number(req.query?.id);
      if (!id) {
        return res.status(400).json({ error: "Geçersiz mesaj ID." });
      }
      await sql`DELETE FROM messages WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method Not Allowed" });
  } catch (err) {
    console.error("messages api error:", err);
    return res.status(500).json({ error: err.message || "Sunucu hatası" });
  }
}
