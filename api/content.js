import { getSql, ensureTables, isAuthorized } from "./_db.js";

export default async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    if (req.method === "GET") {
      const rows = await sql`SELECT data FROM site_content WHERE id = 'main' LIMIT 1`;
      if (!rows.length) {
        return res.status(200).json({ data: null });
      }
      return res.status(200).json({ data: rows[0].data });
    }

    if (req.method === "POST" || req.method === "PUT") {
      if (!isAuthorized(req)) {
        return res.status(401).json({ error: "Yetkisiz işlem. Lütfen tekrar giriş yapın." });
      }
      const payload = req.body?.data;
      if (!payload || typeof payload !== "object") {
        return res.status(400).json({ error: "Geçersiz veri formatı." });
      }

      await sql`
        INSERT INTO site_content (id, data, updated_at)
        VALUES ('main', ${JSON.stringify(payload)}::jsonb, NOW())
        ON CONFLICT (id)
        DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
      `;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method Not Allowed" });
  } catch (err) {
    console.error("content api error:", err);
    return res.status(500).json({ error: err.message || "Sunucu hatası" });
  }
}
