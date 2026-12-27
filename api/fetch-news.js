function decodeHtmlEntities(str = "") {
  return String(str)
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function parseMetaTags(html) {
  const metas = {};
  const tagRegex = /<meta\s+[^>]*>/gi;
  const attrRegex = /([a-zA-Z0-9:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;

  let tagMatch;
  while ((tagMatch = tagRegex.exec(html)) !== null) {
    const attrs = {};
    let attrMatch;
    while ((attrMatch = attrRegex.exec(tagMatch[0])) !== null) {
      const key = attrMatch[1].toLowerCase();
      const val = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? "";
      attrs[key] = val;
    }
    const metaKey = (attrs.property || attrs.name || attrs.itemprop || "").toLowerCase();
    if (metaKey && attrs.content && !metas[metaKey]) {
      metas[metaKey] = decodeHtmlEntities(attrs.content);
    }
  }
  return metas;
}

function formatTurkishDate(raw = "") {
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

function isBlockedHost(hostname = "") {
  const h = hostname.toLowerCase();
  return (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "0.0.0.0" ||
    h === "::1" ||
    h.startsWith("10.") ||
    h.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(h) ||
    h.endsWith(".local")
  );
}

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ error: "Yalnızca POST veya GET desteklenir." });
  }

  const rawUrl = (req.method === "POST" ? req.body?.url : req.query?.url) || "";
  const trimmed = String(rawUrl).trim();
  if (!trimmed) {
    return res.status(400).json({ error: "Lütfen geçerli bir haber linki girin." });
  }

  let targetUrl;
  try {
    targetUrl = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return res.status(400).json({ error: "Geçersiz URL formatı." });
  }

  if (!["http:", "https:"].includes(targetUrl.protocol) || isBlockedHost(targetUrl.hostname)) {
    return res.status(400).json({ error: "Bu adrese erişilemez." });
  }

  try {
    const response = await fetch(targetUrl.href, {
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7"
      }
    });

    if (!response.ok) {
      return res.status(502).json({ error: `Haber sitesi yanıt vermedi (HTTP ${response.status}).` });
    }

    const html = await response.text();
    const metas = parseMetaTags(html);

    const titleTagMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const fallbackTitle = titleTagMatch ? decodeHtmlEntities(titleTagMatch[1]) : "";

    const title = metas["og:title"] || metas["twitter:title"] || fallbackTitle || "";
    const summary = metas["og:description"] || metas["twitter:description"] || metas["description"] || "";
    const rawImage = metas["og:image"] || metas["og:image:secure_url"] || metas["twitter:image"] || "";

    let imageUrl = "";
    if (rawImage) {
      try {
        imageUrl = new URL(rawImage, targetUrl.href).href;
      } catch {
        imageUrl = rawImage;
      }
    }

    const source = metas["og:site_name"] || targetUrl.hostname.replace(/^www\./i, "");

    let rawDate = metas["article:published_time"] || metas["og:updated_time"] || metas["datepublished"] || "";
    if (!rawDate) {
      const jsonLdDate = html.match(/"datePublished"\s*:\s*"([^"]+)"/i);
      if (jsonLdDate) rawDate = jsonLdDate[1];
    }
    const date = formatTurkishDate(rawDate);

    return res.status(200).json({
      title,
      summary,
      imageUrl,
      source,
      date,
      url: targetUrl.href
    });
  } catch (err) {
    return res.status(502).json({
      error: "Haber sayfasına ulaşılamadı (site otomatik erişimi engelliyor olabilir)."
    });
  }
}
