import { DEFAULT_SITE_DATA } from "./default-data.js";

const DEFAULT_EXTRA_NAV = {
  videolar: { label: "Videolar", visible: true },
  haberler: { label: "Basın Arşivi", visible: true }
};

const MAX_PINNED = 3;
const TOKEN_KEY = "yusuf_erkul_admin_token";
let adminToken = sessionStorage.getItem(TOKEN_KEY) || "";
let siteData = {
  ...structuredClone(DEFAULT_SITE_DATA),
  navLabels: { ...DEFAULT_EXTRA_NAV, ...DEFAULT_SITE_DATA.navLabels },
  videos: Array.isArray(DEFAULT_SITE_DATA.videos) ? structuredClone(DEFAULT_SITE_DATA.videos) : [],
  news: Array.isArray(DEFAULT_SITE_DATA.news) ? structuredClone(DEFAULT_SITE_DATA.news) : []
};

function slugify(text = "") {
  return text.toLowerCase().replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ç/g, "c").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `sayfa-${Date.now()}`;
}

function moveItem(arr, idx, dir) {
  const target = idx + dir;
  if (!Array.isArray(arr) || target < 0 || target >= arr.length) return false;
  [arr[idx], arr[target]] = [arr[target], arr[idx]];
  setStatus("Sıralama değişti — Yayınlamak için kaydedin");
  return true;
}

function reorderButtonsHtml(prefix, idx, len) {
  return `
    <button type="button" class="btn btn-ghost btn-sm" data-${prefix}-move="${idx}:-1" ${idx === 0 ? "disabled" : ""} title="Yukarı Taşı">&#9650;</button>
    <button type="button" class="btn btn-ghost btn-sm" data-${prefix}-move="${idx}:1" ${idx >= len - 1 ? "disabled" : ""} title="Aşağı Taşı">&#9660;</button>`;
}

function getPinnedCount() {
  const groups = [siteData.works, siteData.trainings, siteData.books, siteData.videos, siteData.news];
  return groups.reduce((acc, list) => acc + (Array.isArray(list) ? list.filter((i) => i && i.pinned).length : 0), 0);
}

function updatePinnedBadge() {
  const el = document.getElementById("pinnedCountBadge");
  if (el) el.textContent = `Tutturulan: ${getPinnedCount()}/${MAX_PINNED}`;
}

function handlePinToggle(item, chk) {
  if (chk.checked) {
    if (getPinnedCount() >= MAX_PINNED) {
      chk.checked = false;
      setStatus(`En fazla ${MAX_PINNED} içerik ana sayfaya tutturulabilir.`, true);
      return;
    }
    item.pinned = true;
    item.pinnedAt = Date.now();
  } else {
    item.pinned = false;
  }
  updatePinnedBadge();
  setStatus("Tutturma güncellendi — Yayınlamak için kaydedin");
}

function compressImageFile(file, maxSize = 900, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width > height) { height = Math.round((height * maxSize) / width); width = maxSize; }
          else { width = Math.round((width * maxSize) / height); height = maxSize; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        const mime = file.type === "image/png" ? "image/webp" : "image/jpeg";
        resolve(canvas.toDataURL(mime, quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function setStatus(msg, isError = false) {
  const el = document.getElementById("saveStatus");
  el.textContent = msg;
  el.style.color = isError ? "#f08080" : "#c9935b";
}

function escapeVal(str = "") {
  return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function checkConfig() {
  try {
    const res = await fetch("/api/login");
    if (!res.ok) return;
    const info = await res.json();
    const warn = document.getElementById("configWarning");
    const missing = [];
    if (!info.hasDatabase) missing.push("Neon Veritabanı (DATABASE_URL)");
    if (!info.hasAdminPassword) missing.push("ADMIN_PASSWORD ortam değişkeni");
    if (missing.length) {
      warn.innerHTML = `<strong>Kurulum Eksik:</strong> Vercel projenizde şunları ekleyin: ${missing.join(" ve ")}.`;
      warn.classList.remove("hidden");
    }
  } catch (err) { console.warn(err); }
}

async function enterDashboard() {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("adminApp").classList.remove("hidden");
  document.getElementById("loggedInEmail").textContent = "Yönetici Oturumu Aktif (Vercel + Neon)";
  await loadSiteData();
  await loadMessages();
}

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = document.getElementById("loginError");
  const btn = document.getElementById("loginBtn");
  errEl.textContent = ""; btn.disabled = true; btn.textContent = "Kontrol ediliyor...";
  try {
    const password = document.getElementById("loginPassword").value;
    const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const json = await res.json();
    if (!res.ok || !json.token) { errEl.textContent = json.error || "Giriş başarısız."; return; }
    adminToken = json.token;
    sessionStorage.setItem(TOKEN_KEY, adminToken);
    await enterDashboard();
  } catch { errEl.textContent = "Sunucuya bağlanılamadı."; }
  finally { btn.disabled = false; btn.textContent = "Giriş Yap"; }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  adminToken = ""; sessionStorage.removeItem(TOKEN_KEY);
  document.getElementById("adminApp").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("loginPassword").value = "";
});

document.querySelectorAll(".side-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".side-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    document.getElementById("activeTabTitle").textContent = btn.textContent.replace(/[0-9]+$/, "").trim();
  });
});

async function loadSiteData() {
  setStatus("Veriler yükleniyor...");
  try {
    const res = await fetch("/api/content", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json && json.data) {
        const remote = json.data;
        siteData = {
          ...structuredClone(DEFAULT_SITE_DATA), ...remote,
          general: { ...DEFAULT_SITE_DATA.general, ...(remote.general || {}) },
          navLabels: { ...DEFAULT_EXTRA_NAV, ...DEFAULT_SITE_DATA.navLabels, ...(remote.navLabels || {}) },
          hero: { ...DEFAULT_SITE_DATA.hero, ...(remote.hero || {}) },
          about: { ...DEFAULT_SITE_DATA.about, ...(remote.about || {}) },
          customPages: Array.isArray(remote.customPages) ? remote.customPages : [],
          works: Array.isArray(remote.works) ? remote.works : DEFAULT_SITE_DATA.works,
          trainings: Array.isArray(remote.trainings) ? remote.trainings : DEFAULT_SITE_DATA.trainings,
          books: Array.isArray(remote.books) ? remote.books : DEFAULT_SITE_DATA.books,
          videos: Array.isArray(remote.videos) ? remote.videos : [],
          news: Array.isArray(remote.news) ? remote.news : []
        };
      }
    }
    populateAllForms(); setStatus("Güncel");
  } catch { populateAllForms(); setStatus("Veri okuma hatası!", true); }
}

async function saveAllData() {
  syncSimpleFieldsToState(); setStatus("Kaydediliyor...");
  try {
    const res = await fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ data: siteData })
    });
    const json = await res.json();
    if (!res.ok) { setStatus(json.error || "Kaydetme hatası!", true); return; }
    setStatus("Yayınlandı ✓");
    setTimeout(() => setStatus("Güncel"), 3000);
  } catch { setStatus("Bağlantı hatası!", true); }
}

document.getElementById("saveAllBtn").addEventListener("click", saveAllData);

function syncSimpleFieldsToState() {
  siteData.general.brandName = document.getElementById("gBrandName").value.trim();
  siteData.general.siteTitle = document.getElementById("gSiteTitle").value.trim();
  siteData.general.footerName = document.getElementById("gFooterName").value.trim();
  siteData.general.footerCity = document.getElementById("gFooterCity").value.trim();
  siteData.general.youtubeUrl = document.getElementById("gYoutubeUrl").value.trim();

  siteData.hero.lead = document.getElementById("hLead").value.trim();
  siteData.hero.paragraphs = document.getElementById("hParagraphs").value.split("\n").map((s) => s.trim()).filter(Boolean);
  siteData.hero.photoUrl = document.getElementById("hPhotoUrl").value.trim();
  siteData.about.intro = document.getElementById("aIntro").value.trim();
}

function populateAllForms() {
  document.getElementById("gBrandName").value = siteData.general.brandName || "";
  document.getElementById("gSiteTitle").value = siteData.general.siteTitle || "";
  document.getElementById("gFooterName").value = siteData.general.footerName || "";
  document.getElementById("gFooterCity").value = siteData.general.footerCity || "";
  document.getElementById("gYoutubeUrl").value = siteData.general.youtubeUrl || "";

  document.getElementById("hLead").value = siteData.hero.lead || "";
  document.getElementById("hParagraphs").value = (siteData.hero.paragraphs || []).join("\n");
  document.getElementById("hPhotoUrl").value = siteData.hero.photoUrl || "";
  document.getElementById("hPhotoPreview").src = siteData.hero.photoUrl || "yusuf-erkul.jpg";
  document.getElementById("aIntro").value = siteData.about.intro || "";
  renderFixedNavEditor(); renderCustomPagesEditor(); renderWorksEditor(); renderTrainingsEditor(); renderBooksEditor(); renderVideosEditor(); renderNewsEditor(); renderAboutEditors();
  updatePinnedBadge();
}

document.getElementById("hPhotoFile").addEventListener("change", async (e) => {
  const file = e.target.files[0]; if (!file) return;
  const dataUrl = await compressImageFile(file, 900, 0.82);
  siteData.hero.photoUrl = dataUrl;
  document.getElementById("hPhotoUrl").value = dataUrl;
  document.getElementById("hPhotoPreview").src = dataUrl;
  setStatus("Fotoğraf hazır — Yayınlamak için kaydedin");
});
document.getElementById("hPhotoUrl").addEventListener("input", (e) => {
  document.getElementById("hPhotoPreview").src = e.target.value.trim() || "yusuf-erkul.jpg";
});

function renderFixedNavEditor() {
  const wrap = document.getElementById("fixedNavControls");
  const defaults = { calismalar: "Çalışmalar", egitimler: "Eğitimler", kitaplar: "Kitaplar", videolar: "Videolar", haberler: "Basın Arşivi", hakkimda: "Hakkımda" };
  wrap.innerHTML = ["calismalar", "egitimler", "kitaplar", "videolar", "haberler", "hakkimda"].map((key) => {
    if (!siteData.navLabels[key]) siteData.navLabels[key] = { label: defaults[key], visible: true };
    const item = siteData.navLabels[key];
    return `<div class="item-box"><div class="field"><label>Menü Başlığı (${key})</label><input type="text" value="${escapeVal(item.label)}" data-fnav-label="${key}" /></div><label class="checkbox-row"><input type="checkbox" ${item.visible !== false ? "checked" : ""} data-fnav-vis="${key}" /> Menüde Göster</label></div>`;
  }).join("");
  wrap.querySelectorAll("[data-fnav-label]").forEach((inp) => inp.addEventListener("input", () => { siteData.navLabels[inp.dataset.fnavLabel].label = inp.value; }));
  wrap.querySelectorAll("[data-fnav-vis]").forEach((chk) => chk.addEventListener("change", () => { siteData.navLabels[chk.dataset.fnavVis].visible = chk.checked; }));
}

function renderCustomPagesEditor() {
  const wrap = document.getElementById("customPagesEditor");
  if (!siteData.customPages.length) { wrap.innerHTML = `<p class="hint">Henüz yeni başlık eklenmedi.</p>`; return; }
  wrap.innerHTML = siteData.customPages.map((page, pIdx) => `
    <div class="item-box">
      <div class="item-box-head">
        <span class="item-box-title">${escapeVal(page.title || "Yeni Başlık")} (#sayfa-${escapeVal(page.slug)})</span>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          ${reorderButtonsHtml("cp", pIdx, siteData.customPages.length)}
          <label class="checkbox-row"><input type="checkbox" ${page.visible !== false ? "checked" : ""} data-cp-vis="${pIdx}" /> Göster</label>
          <button class="btn btn-danger btn-sm" data-cp-del="${pIdx}">Sil</button>
        </div>
      </div>
      <div class="grid-3">
        <div class="field"><label>Menü &amp; Sayfa Başlığı</label><input type="text" value="${escapeVal(page.title)}" data-cp-field="title" data-idx="${pIdx}" /></div>
        <div class="field"><label>Üst Etiket</label><input type="text" value="${escapeVal(page.eyebrow || "")}" data-cp-field="eyebrow" data-idx="${pIdx}" /></div>
        <div class="field"><label>Alt Açıklama</label><input type="text" value="${escapeVal(page.subtitle || "")}" data-cp-field="subtitle" data-idx="${pIdx}" /></div>
      </div>
      <div class="field"><label>Sayfa Metni</label><textarea rows="3" data-cp-field="body" data-idx="${pIdx}">${escapeVal(page.body || "")}</textarea></div>
      <div class="grid-2">
        <div class="field"><label>Kapak Fotoğrafı URL</label><input type="text" value="${escapeVal(page.imageUrl || "")}" data-cp-field="imageUrl" data-idx="${pIdx}" /></div>
        <div class="field"><label>Veya Bilgisayardan Yükle</label><input type="file" accept="image/*" data-cp-file="${pIdx}" /></div>
      </div>
      <div class="sub-cards-box">
        <div class="card-head-row"><span class="hint"><strong>Alt İçerik Kartları</strong></span><button class="btn btn-ghost btn-sm" data-cp-add-item="${pIdx}">+ Kart Ekle</button></div>
        ${(page.items || []).map((card, cIdx) => `
          <div class="item-box">
            <div class="item-box-head">
              <span class="item-box-title">${escapeVal(card.title || "Kart")}</span>
              <div style="display:flex;gap:6px;align-items:center;">
                <button type="button" class="btn btn-ghost btn-sm" data-cpi-move="${pIdx}:${cIdx}:-1" ${cIdx === 0 ? "disabled" : ""}>&#9650;</button>
                <button type="button" class="btn btn-ghost btn-sm" data-cpi-move="${pIdx}:${cIdx}:1" ${cIdx >= (page.items || []).length - 1 ? "disabled" : ""}>&#9660;</button>
                <button class="btn btn-danger btn-sm" data-cpi-del="${pIdx}-${cIdx}">Sil</button>
              </div>
            </div>
            <div class="grid-2"><div class="field"><label>Kart Başlığı</label><input type="text" value="${escapeVal(card.title)}" data-cpi="title" data-p="${pIdx}" data-c="${cIdx}" /></div><div class="field"><label>Tarih</label><input type="text" value="${escapeVal(card.date || "")}" data-cpi="date" data-p="${pIdx}" data-c="${cIdx}" /></div></div>
            <div class="field"><label>Açıklama</label><textarea rows="2" data-cpi="description" data-p="${pIdx}" data-c="${cIdx}">${escapeVal(card.description || "")}</textarea></div>
            <div class="grid-2">
              <div class="field"><label>Link URL (İsteğe bağlı)</label><input type="url" value="${escapeVal(card.linkUrl || "")}" placeholder="https://..." data-cpi="linkUrl" data-p="${pIdx}" data-c="${cIdx}" /></div>
              <div class="field"><label>Link Buton Yazısı</label><input type="text" value="${escapeVal(card.linkLabel || "")}" placeholder="Örn. İncele" data-cpi="linkLabel" data-p="${pIdx}" data-c="${cIdx}" /></div>
            </div>
            <div class="grid-2"><div class="field"><label>Fotoğraf URL</label><input type="text" value="${escapeVal(card.imageUrl || "")}" data-cpi="imageUrl" data-p="${pIdx}" data-c="${cIdx}" /></div><div class="field"><label>Fotoğraf Yükle</label><input type="file" accept="image/*" data-cpi-file="${pIdx}-${cIdx}" /></div></div>
          </div>`).join("")}
      </div>
    </div>`).join("");

  wrap.querySelectorAll("[data-cp-move]").forEach((btn) => btn.addEventListener("click", () => {
    const [idx, dir] = btn.dataset.cpMove.split(":").map(Number);
    if (moveItem(siteData.customPages, idx, dir)) renderCustomPagesEditor();
  }));
  wrap.querySelectorAll("[data-cpi-move]").forEach((btn) => btn.addEventListener("click", () => {
    const [p, c, dir] = btn.dataset.cpiMove.split(":").map(Number);
    if (moveItem(siteData.customPages[p].items, c, dir)) renderCustomPagesEditor();
  }));
  wrap.querySelectorAll("[data-cp-field]").forEach((el) => el.addEventListener("input", () => {
    const idx = Number(el.dataset.idx); siteData.customPages[idx][el.dataset.cpField] = el.value;
    if (el.dataset.cpField === "title") siteData.customPages[idx].slug = slugify(el.value);
  }));
  wrap.querySelectorAll("[data-cp-vis]").forEach((chk) => chk.addEventListener("change", () => { siteData.customPages[Number(chk.dataset.cpVis)].visible = chk.checked; }));
  wrap.querySelectorAll("[data-cp-del]").forEach((btn) => btn.addEventListener("click", () => { siteData.customPages.splice(Number(btn.dataset.cpDel), 1); renderCustomPagesEditor(); }));
  wrap.querySelectorAll("[data-cp-file]").forEach((inp) => inp.addEventListener("change", async () => { if (!inp.files[0]) return; siteData.customPages[Number(inp.dataset.cpFile)].imageUrl = await compressImageFile(inp.files[0], 900, 0.8); renderCustomPagesEditor(); }));
  wrap.querySelectorAll("[data-cp-add-item]").forEach((btn) => btn.addEventListener("click", () => { const idx = Number(btn.dataset.cpAddItem); siteData.customPages[idx].items = siteData.customPages[idx].items || []; siteData.customPages[idx].items.push({ title: "Yeni Kart", date: "2026", description: "", linkUrl: "", linkLabel: "", imageUrl: "" }); renderCustomPagesEditor(); }));
  wrap.querySelectorAll("[data-cpi]").forEach((el) => el.addEventListener("input", () => { siteData.customPages[Number(el.dataset.p)].items[Number(el.dataset.c)][el.dataset.cpi] = el.value; }));
  wrap.querySelectorAll("[data-cpi-file]").forEach((inp) => inp.addEventListener("change", async () => { if (!inp.files[0]) return; const [p, c] = inp.dataset.cpiFile.split("-").map(Number); siteData.customPages[p].items[c].imageUrl = await compressImageFile(inp.files[0], 720, 0.78); renderCustomPagesEditor(); }));
  wrap.querySelectorAll("[data-cpi-del]").forEach((btn) => btn.addEventListener("click", () => { const [p, c] = btn.dataset.cpiDel.split("-").map(Number); siteData.customPages[p].items.splice(c, 1); renderCustomPagesEditor(); }));
}
document.getElementById("addCustomPageBtn").addEventListener("click", () => { siteData.customPages.push({ slug: `yeni-baslik-${Date.now().toString().slice(-4)}`, title: "Yeni Başlık", eyebrow: "Bölüm", subtitle: "", body: "", imageUrl: "", visible: true, items: [] }); renderCustomPagesEditor(); });

function renderWorksEditor() {
  const wrap = document.getElementById("worksEditor");
  wrap.innerHTML = siteData.works.map((w, idx) => `
    <div class="item-box">
      <div class="item-box-head">
        <span class="item-box-title">${escapeVal(w.title || "Yeni Çalışma")}</span>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <label class="checkbox-row"><input type="checkbox" ${w.pinned ? "checked" : ""} data-w-pin="${idx}" /> Ana Sayfaya Tuttur</label>
          ${reorderButtonsHtml("w", idx, siteData.works.length)}
          <button class="btn btn-danger btn-sm" data-w-del="${idx}">Sil</button>
        </div>
      </div>
      <div class="grid-3"><div class="field"><label>Kategori</label><input type="text" value="${escapeVal(w.category)}" data-wf="category" data-idx="${idx}" /></div><div class="field"><label>Tarih</label><input type="text" value="${escapeVal(w.date)}" data-wf="date" data-idx="${idx}" /></div><div class="field"><label>Okuma Süresi</label><input type="text" value="${escapeVal(w.readTime)}" data-wf="readTime" data-idx="${idx}" /></div></div>
      <div class="field"><label>Başlık</label><input type="text" value="${escapeVal(w.title)}" data-wf="title" data-idx="${idx}" /></div>
      <div class="field"><label>Kısa Özet</label><textarea rows="2" data-wf="excerpt" data-idx="${idx}">${escapeVal(w.excerpt)}</textarea></div>
      <div class="field"><label>Tam Metin</label><textarea rows="4" data-wf="paragraphs" data-idx="${idx}">${escapeVal((w.paragraphs || []).join("\n"))}</textarea></div>
      <div class="grid-2"><div class="field"><label>Görsel URL</label><input type="text" value="${escapeVal(w.imageUrl || "")}" data-wf="imageUrl" data-idx="${idx}" /></div><div class="field"><label>Görsel Yükle</label><input type="file" accept="image/*" data-w-file="${idx}" /></div></div>
      <div class="field"><label>YouTube / Video Linki (İsteğe bağlı)</label><input type="url" value="${escapeVal(w.videoUrl || "")}" placeholder="https://www.youtube.com/watch?v=..." data-wf="videoUrl" data-idx="${idx}" /></div>
      <div class="grid-2">
        <div class="field"><label>Harici Link (PDF, Dergi, Site vb.)</label><input type="url" value="${escapeVal(w.linkUrl || "")}" placeholder="https://..." data-wf="linkUrl" data-idx="${idx}" /></div>
        <div class="field"><label>Link Buton Yazısı</label><input type="text" value="${escapeVal(w.linkLabel || "")}" placeholder="Örn. Kaynağa Git" data-wf="linkLabel" data-idx="${idx}" /></div>
      </div>
    </div>`).join("");
  wrap.querySelectorAll("[data-w-pin]").forEach((chk) => chk.addEventListener("change", () => handlePinToggle(siteData.works[Number(chk.dataset.wPin)], chk)));
  wrap.querySelectorAll("[data-w-move]").forEach((btn) => btn.addEventListener("click", () => {
    const [idx, dir] = btn.dataset.wMove.split(":").map(Number);
    if (moveItem(siteData.works, idx, dir)) renderWorksEditor();
  }));
  wrap.querySelectorAll("[data-wf]").forEach((el) => el.addEventListener("input", () => {
    const idx = Number(el.dataset.idx);
    if (el.dataset.wf === "paragraphs") siteData.works[idx].paragraphs = el.value.split("\n").map((s) => s.trim()).filter(Boolean);
    else siteData.works[idx][el.dataset.wf] = el.value;
  }));
  wrap.querySelectorAll("[data-w-file]").forEach((inp) => inp.addEventListener("change", async () => { if (!inp.files[0]) return; siteData.works[Number(inp.dataset.wFile)].imageUrl = await compressImageFile(inp.files[0], 850, 0.8); renderWorksEditor(); }));
  wrap.querySelectorAll("[data-w-del]").forEach((btn) => btn.addEventListener("click", () => { siteData.works.splice(Number(btn.dataset.wDel), 1); renderWorksEditor(); updatePinnedBadge(); }));
}
document.getElementById("addWorkBtn").addEventListener("click", () => { siteData.works.unshift({ id: `calisma-${Date.now()}`, category: "Akademik", date: "2026", readTime: "5 dk okuma", title: "Yeni Çalışma", excerpt: "", imageUrl: "", videoUrl: "", linkUrl: "", linkLabel: "", pinned: false, paragraphs: [""] }); renderWorksEditor(); });

function renderTrainingsEditor() {
  const wrap = document.getElementById("trainingsEditor");
  wrap.innerHTML = siteData.trainings.map((t, idx) => `
    <div class="item-box">
      <div class="item-box-head">
        <span class="item-box-title">${escapeVal(t.title || "Yeni Eğitim")}</span>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <label class="checkbox-row"><input type="checkbox" ${t.pinned ? "checked" : ""} data-t-pin="${idx}" /> Ana Sayfaya Tuttur</label>
          ${reorderButtonsHtml("t", idx, siteData.trainings.length)}
          <button class="btn btn-danger btn-sm" data-t-del="${idx}">Sil</button>
        </div>
      </div>
      <div class="field"><label>Başlık</label><input type="text" value="${escapeVal(t.title)}" data-tf="title" data-idx="${idx}" /></div>
      <div class="grid-3"><div class="field"><label>Format</label><input type="text" value="${escapeVal(t.format)}" data-tf="format" data-idx="${idx}" /></div><div class="field"><label>Süre</label><input type="text" value="${escapeVal(t.duration)}" data-tf="duration" data-idx="${idx}" /></div><div class="field"><label>Hedef Kitle</label><input type="text" value="${escapeVal(t.audience)}" data-tf="audience" data-idx="${idx}" /></div></div>
      <div class="field"><label>Açıklama</label><textarea rows="2" data-tf="desc" data-idx="${idx}">${escapeVal(t.desc)}</textarea></div>
      <div class="field"><label>Müfredat (Her satıra 1 madde)</label><textarea rows="3" data-tf="syllabus" data-idx="${idx}">${escapeVal((t.syllabus || []).join("\n"))}</textarea></div>
      <div class="grid-2">
        <div class="field"><label>Eğitim / Başvuru Linki (İsteğe bağlı)</label><input type="url" value="${escapeVal(t.linkUrl || "")}" placeholder="https://..." data-tf="linkUrl" data-idx="${idx}" /></div>
        <div class="field"><label>Link Buton Yazısı</label><input type="text" value="${escapeVal(t.linkLabel || "")}" placeholder="Örn. Programa Git" data-tf="linkLabel" data-idx="${idx}" /></div>
      </div>
    </div>`).join("");
  wrap.querySelectorAll("[data-t-pin]").forEach((chk) => chk.addEventListener("change", () => handlePinToggle(siteData.trainings[Number(chk.dataset.tPin)], chk)));
  wrap.querySelectorAll("[data-t-move]").forEach((btn) => btn.addEventListener("click", () => {
    const [idx, dir] = btn.dataset.tMove.split(":").map(Number);
    if (moveItem(siteData.trainings, idx, dir)) renderTrainingsEditor();
  }));
  wrap.querySelectorAll("[data-tf]").forEach((el) => el.addEventListener("input", () => {
    const idx = Number(el.dataset.idx);
    if (el.dataset.tf === "syllabus") siteData.trainings[idx].syllabus = el.value.split("\n").map((s) => s.trim()).filter(Boolean);
    else siteData.trainings[idx][el.dataset.tf] = el.value;
  }));
  wrap.querySelectorAll("[data-t-del]").forEach((btn) => btn.addEventListener("click", () => { siteData.trainings.splice(Number(btn.dataset.tDel), 1); renderTrainingsEditor(); updatePinnedBadge(); }));
}
document.getElementById("addTrainingBtn").addEventListener("click", () => { siteData.trainings.unshift({ title: "Yeni Eğitim", format: "Seminer", duration: "2 Saat", audience: "Öğretmenler", desc: "", syllabus: [], linkUrl: "", linkLabel: "", pinned: false }); renderTrainingsEditor(); });

function renderBooksEditor() {
  const wrap = document.getElementById("booksEditor");
  wrap.innerHTML = siteData.books.map((b, idx) => `
    <div class="item-box">
      <div class="item-box-head">
        <span class="item-box-title">${escapeVal(b.title || "Yeni Kitap")}</span>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <label class="checkbox-row"><input type="checkbox" ${b.pinned ? "checked" : ""} data-b-pin="${idx}" /> Ana Sayfaya Tuttur</label>
          ${reorderButtonsHtml("b", idx, siteData.books.length)}
          <button class="btn btn-danger btn-sm" data-b-del="${idx}">Sil</button>
        </div>
      </div>
      <div class="grid-3"><div class="field"><label>Kitap Adı</label><input type="text" value="${escapeVal(b.title)}" data-bf="title" data-idx="${idx}" /></div><div class="field"><label>Yayınevi</label><input type="text" value="${escapeVal(b.publisher)}" data-bf="publisher" data-idx="${idx}" /></div><div class="field"><label>Yıl</label><input type="text" value="${escapeVal(b.year)}" data-bf="year" data-idx="${idx}" /></div></div>
      <div class="field"><label>Alıntı</label><textarea rows="2" data-bf="quote" data-idx="${idx}">${escapeVal(b.quote)}</textarea></div>
      <div class="field"><label>Özet</label><textarea rows="2" data-bf="summary" data-idx="${idx}">${escapeVal(b.summary)}</textarea></div>
      <div class="grid-2">
        <div class="field"><label>Kitap Satın Alma / İnceleme Linki (Kitapyurdu vb.)</label><input type="url" value="${escapeVal(b.linkUrl || "")}" placeholder="https://www.kitapyurdu.com/..." data-bf="linkUrl" data-idx="${idx}" /></div>
        <div class="field"><label>Link Buton Yazısı</label><input type="text" value="${escapeVal(b.linkLabel || "")}" placeholder="Örn. Kitapyurdu'nda İncele" data-bf="linkLabel" data-idx="${idx}" /></div>
      </div>
      <div class="grid-2"><div class="field"><label>Kapak URL</label><input type="text" value="${escapeVal(b.coverImage || "")}" data-bf="coverImage" data-idx="${idx}" /></div><div class="field"><label>Kapak Yükle</label><input type="file" accept="image/*" data-b-file="${idx}" /></div></div>
    </div>`).join("");
  wrap.querySelectorAll("[data-b-pin]").forEach((chk) => chk.addEventListener("change", () => handlePinToggle(siteData.books[Number(chk.dataset.bPin)], chk)));
  wrap.querySelectorAll("[data-b-move]").forEach((btn) => btn.addEventListener("click", () => {
    const [idx, dir] = btn.dataset.bMove.split(":").map(Number);
    if (moveItem(siteData.books, idx, dir)) renderBooksEditor();
  }));
  wrap.querySelectorAll("[data-bf]").forEach((el) => el.addEventListener("input", () => { siteData.books[Number(el.dataset.idx)][el.dataset.bf] = el.value; }));
  wrap.querySelectorAll("[data-b-file]").forEach((inp) => inp.addEventListener("change", async () => { if (!inp.files[0]) return; siteData.books[Number(inp.dataset.bFile)].coverImage = await compressImageFile(inp.files[0], 500, 0.8); renderBooksEditor(); }));
  wrap.querySelectorAll("[data-b-del]").forEach((btn) => btn.addEventListener("click", () => { siteData.books.splice(Number(btn.dataset.bDel), 1); renderBooksEditor(); updatePinnedBadge(); }));
}
document.getElementById("addBookBtn").addEventListener("click", () => { siteData.books.unshift({ title: "Yeni Kitap", year: "2026", publisher: "Yayınevi", bg: "linear-gradient(145deg, #2b1d14 0%, #140d09 100%)", coverImage: "", quote: "", summary: "", linkUrl: "", linkLabel: "", pinned: false }); renderBooksEditor(); });

function renderVideosEditor() {
  siteData.videos = siteData.videos || [];
  const wrap = document.getElementById("videosEditor");
  if (!siteData.videos.length) { wrap.innerHTML = `<p class="hint">Henüz video eklenmedi.</p>`; return; }
  wrap.innerHTML = siteData.videos.map((v, idx) => `
    <div class="item-box">
      <div class="item-box-head">
        <span class="item-box-title">${escapeVal(v.title || "Yeni Video")}</span>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <label class="checkbox-row"><input type="checkbox" ${v.pinned ? "checked" : ""} data-v-pin="${idx}" /> Ana Sayfaya Tuttur</label>
          ${reorderButtonsHtml("v", idx, siteData.videos.length)}
          <button class="btn btn-danger btn-sm" data-v-del="${idx}">Sil</button>
        </div>
      </div>
      <div class="grid-3">
        <div class="field"><label>Video Başlığı</label><input type="text" value="${escapeVal(v.title)}" data-vf="title" data-idx="${idx}" /></div>
        <div class="field"><label>Kategori</label><input type="text" value="${escapeVal(v.category || "")}" data-vf="category" data-idx="${idx}" /></div>
        <div class="field"><label>Tarih</label><input type="text" value="${escapeVal(v.date || "")}" data-vf="date" data-idx="${idx}" /></div>
      </div>
      <div class="field"><label>YouTube veya Video Linki</label><input type="url" value="${escapeVal(v.youtubeUrl || "")}" placeholder="https://www.youtube.com/watch?v=..." data-vf="youtubeUrl" data-idx="${idx}" /></div>
      <div class="field"><label>Kısa Açıklama</label><textarea rows="2" data-vf="description" data-idx="${idx}">${escapeVal(v.description || "")}</textarea></div>
      <div class="grid-2">
        <div class="field"><label>Ek Link (İsteğe bağlı)</label><input type="url" value="${escapeVal(v.linkUrl || "")}" placeholder="https://..." data-vf="linkUrl" data-idx="${idx}" /></div>
        <div class="field"><label>Link Buton Yazısı</label><input type="text" value="${escapeVal(v.linkLabel || "")}" placeholder="Örn. YouTube'da Aç" data-vf="linkLabel" data-idx="${idx}" /></div>
      </div>
    </div>`).join("");
  wrap.querySelectorAll("[data-v-pin]").forEach((chk) => chk.addEventListener("change", () => handlePinToggle(siteData.videos[Number(chk.dataset.vPin)], chk)));
  wrap.querySelectorAll("[data-v-move]").forEach((btn) => btn.addEventListener("click", () => {
    const [idx, dir] = btn.dataset.vMove.split(":").map(Number);
    if (moveItem(siteData.videos, idx, dir)) renderVideosEditor();
  }));
  wrap.querySelectorAll("[data-vf]").forEach((el) => el.addEventListener("input", () => { siteData.videos[Number(el.dataset.idx)][el.dataset.vf] = el.value; }));
  wrap.querySelectorAll("[data-v-del]").forEach((btn) => btn.addEventListener("click", () => { siteData.videos.splice(Number(btn.dataset.vDel), 1); renderVideosEditor(); updatePinnedBadge(); }));
}
document.getElementById("addVideoBtn").addEventListener("click", () => {
  siteData.videos = siteData.videos || [];
  siteData.videos.unshift({ id: `video-${Date.now()}`, title: "Yeni Video", category: "Söyleşi", date: "2026", youtubeUrl: "", description: "", linkUrl: "", linkLabel: "", pinned: false });
  renderVideosEditor();
});

async function fetchNewsMeta(idx, btnEl) {
  const item = siteData.news[idx];
  const url = (item?.url || "").trim();
  if (!url) { setStatus("Önce haber linkini yapıştırın.", true); return; }
  if (btnEl) { btnEl.disabled = true; btnEl.textContent = "Çekiliyor..."; }
  setStatus("Haber bilgileri çekiliyor...");
  try {
    const res = await fetch("/api/fetch-news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });
    const data = await res.json();
    if (!res.ok) { setStatus(data.error || "Haber bilgileri alınamadı.", true); return; }
    if (data.url) item.url = data.url;
    if (data.title) item.title = data.title;
    if (data.summary) item.summary = data.summary;
    if (data.imageUrl) item.imageUrl = data.imageUrl;
    if (data.source) item.source = data.source;
    if (data.date) item.date = data.date;
    renderNewsEditor();
    setStatus("Haber bilgileri çekildi — Yayınlamak için kaydedin");
  } catch {
    setStatus("Sunucuya bağlanılamadı.", true);
  } finally {
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = "Bilgileri Çek"; }
  }
}

function renderNewsEditor() {
  siteData.news = siteData.news || [];
  const wrap = document.getElementById("newsEditor");
  if (!siteData.news.length) { wrap.innerHTML = `<p class="hint">Henüz haber eklenmedi.</p>`; return; }
  wrap.innerHTML = siteData.news.map((n, idx) => `
    <div class="item-box">
      <div class="item-box-head">
        <span class="item-box-title">${escapeVal(n.title || "Yeni Haber")}</span>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <label class="checkbox-row"><input type="checkbox" ${n.pinned ? "checked" : ""} data-n-pin="${idx}" /> Ana Sayfaya Tuttur</label>
          ${reorderButtonsHtml("n", idx, siteData.news.length)}
          <button class="btn btn-danger btn-sm" data-n-del="${idx}">Sil</button>
        </div>
      </div>
      <div class="field">
        <label>Haber Linki (URL) — Yapıştırınca otomatik çeker</label>
        <div style="display:flex;gap:8px;align-items:center;">
          <input type="url" style="flex:1;" value="${escapeVal(n.url || "")}" placeholder="https://www.habersitesi.com/haber-linki" data-nf="url" data-idx="${idx}" />
          <button type="button" class="btn btn-gold btn-sm" data-n-fetch="${idx}">Bilgileri Çek</button>
        </div>
      </div>
      <div class="grid-3">
        <div class="field"><label>Haber Başlığı</label><input type="text" value="${escapeVal(n.title)}" data-nf="title" data-idx="${idx}" /></div>
        <div class="field"><label>Haber Kaynağı / Site Adı</label><input type="text" value="${escapeVal(n.source || "")}" placeholder="Örn. Anadolu Ajansı, TRT Haber" data-nf="source" data-idx="${idx}" /></div>
        <div class="field"><label>Tarih</label><input type="text" value="${escapeVal(n.date || "")}" placeholder="Örn. Aralık 2026" data-nf="date" data-idx="${idx}" /></div>
      </div>
      <div class="field"><label>Kısa Özet</label><textarea rows="2" data-nf="summary" data-idx="${idx}">${escapeVal(n.summary || "")}</textarea></div>
      <div class="grid-3">
        <div class="field"><label>Link Buton Yazısı</label><input type="text" value="${escapeVal(n.linkLabel || "")}" placeholder="Örn. Habere Git" data-nf="linkLabel" data-idx="${idx}" /></div>
        <div class="field"><label>Haber Görseli URL</label><input type="text" value="${escapeVal(n.imageUrl || "")}" data-nf="imageUrl" data-idx="${idx}" /></div>
        <div class="field"><label>Veya Bilgisayardan Yükle</label><input type="file" accept="image/*" data-n-file="${idx}" /></div>
      </div>
    </div>`).join("");

  wrap.querySelectorAll("[data-n-pin]").forEach((chk) => chk.addEventListener("change", () => handlePinToggle(siteData.news[Number(chk.dataset.nPin)], chk)));
  wrap.querySelectorAll("[data-n-move]").forEach((btn) => btn.addEventListener("click", () => {
    const [idx, dir] = btn.dataset.nMove.split(":").map(Number);
    if (moveItem(siteData.news, idx, dir)) renderNewsEditor();
  }));
  wrap.querySelectorAll("[data-nf]").forEach((el) => el.addEventListener("input", () => { siteData.news[Number(el.dataset.idx)][el.dataset.nf] = el.value; }));
  wrap.querySelectorAll('[data-nf="url"]').forEach((inp) => {
    inp.addEventListener("paste", () => {
      const idx = Number(inp.dataset.idx);
      const btn = wrap.querySelector(`[data-n-fetch="${idx}"]`);
      setTimeout(() => {
        siteData.news[idx].url = inp.value.trim();
        const curTitle = (siteData.news[idx].title || "").trim();
        if (siteData.news[idx].url && (!curTitle || curTitle === "Yeni Haber")) {
          fetchNewsMeta(idx, btn);
        }
      }, 60);
    });
  });
  wrap.querySelectorAll("[data-n-fetch]").forEach((btn) => btn.addEventListener("click", () => fetchNewsMeta(Number(btn.dataset.nFetch), btn)));
  wrap.querySelectorAll("[data-n-file]").forEach((inp) => inp.addEventListener("change", async () => { if (!inp.files[0]) return; siteData.news[Number(inp.dataset.nFile)].imageUrl = await compressImageFile(inp.files[0], 800, 0.8); renderNewsEditor(); }));
  wrap.querySelectorAll("[data-n-del]").forEach((btn) => btn.addEventListener("click", () => { siteData.news.splice(Number(btn.dataset.nDel), 1); renderNewsEditor(); updatePinnedBadge(); }));
}
document.getElementById("addNewsBtn").addEventListener("click", () => {
  siteData.news = siteData.news || [];
  siteData.news.unshift({ id: `haber-${Date.now()}`, title: "Yeni Haber", source: "", date: "", url: "", linkLabel: "", summary: "", imageUrl: "", pinned: false });
  renderNewsEditor();
});

function renderAboutEditors() {
  const eduWrap = document.getElementById("eduEditor");
  eduWrap.innerHTML = (siteData.about.education || []).map((item, idx) => `
    <div class="item-box">
      <div class="grid-2">
        <div class="field"><label>Yıl</label><input type="text" value="${escapeVal(item.year)}" data-ef="year" data-idx="${idx}" /></div>
        <div class="field" style="flex-direction:row;justify-content:flex-end;align-items:flex-end;gap:6px;">
          ${reorderButtonsHtml("e", idx, (siteData.about.education || []).length)}
          <button class="btn btn-danger btn-sm" data-e-del="${idx}">Sil</button>
        </div>
      </div>
      <div class="field"><label>Açıklama</label><textarea rows="2" data-ef="text" data-idx="${idx}">${escapeVal(item.text)}</textarea></div>
    </div>`).join("");
  eduWrap.querySelectorAll("[data-e-move]").forEach((btn) => btn.addEventListener("click", () => {
    const [idx, dir] = btn.dataset.eMove.split(":").map(Number);
    if (moveItem(siteData.about.education, idx, dir)) renderAboutEditors();
  }));
  eduWrap.querySelectorAll("[data-ef]").forEach((el) => el.addEventListener("input", () => { siteData.about.education[Number(el.dataset.idx)][el.dataset.ef] = el.value; }));
  eduWrap.querySelectorAll("[data-e-del]").forEach((btn) => btn.addEventListener("click", () => { siteData.about.education.splice(Number(btn.dataset.eDel), 1); renderAboutEditors(); }));

  const carWrap = document.getElementById("careerEditor");
  carWrap.innerHTML = (siteData.about.career || []).map((item, idx) => `
    <div class="item-box">
      <div class="grid-3">
        <div class="field"><label>Yıl</label><input type="text" value="${escapeVal(item.year)}" data-cf="year" data-idx="${idx}" /></div>
        <div class="field" style="justify-content:center;"><label class="checkbox-row"><input type="checkbox" ${item.current ? "checked" : ""} data-cf-cur="${idx}" /> Güncel Görev</label></div>
        <div class="field" style="flex-direction:row;justify-content:flex-end;align-items:flex-end;gap:6px;">
          ${reorderButtonsHtml("c", idx, (siteData.about.career || []).length)}
          <button class="btn btn-danger btn-sm" data-c-del="${idx}">Sil</button>
        </div>
      </div>
      <div class="field"><label>Görev / Kurum</label><input type="text" value="${escapeVal(item.text)}" data-cf="text" data-idx="${idx}" /></div>
    </div>`).join("");
  carWrap.querySelectorAll("[data-c-move]").forEach((btn) => btn.addEventListener("click", () => {
    const [idx, dir] = btn.dataset.cMove.split(":").map(Number);
    if (moveItem(siteData.about.career, idx, dir)) renderAboutEditors();
  }));
  carWrap.querySelectorAll("[data-cf]").forEach((el) => el.addEventListener("input", () => { siteData.about.career[Number(el.dataset.idx)][el.dataset.cf] = el.value; }));
  carWrap.querySelectorAll("[data-cf-cur]").forEach((chk) => chk.addEventListener("change", () => { siteData.about.career[Number(chk.dataset.cfCur)].current = chk.checked; }));
  carWrap.querySelectorAll("[data-c-del]").forEach((btn) => btn.addEventListener("click", () => { siteData.about.career.splice(Number(btn.dataset.cDel), 1); renderAboutEditors(); }));
}
document.getElementById("addEduBtn").addEventListener("click", () => { siteData.about.education.push({ year: "2026", text: "" }); renderAboutEditors(); });
document.getElementById("addCareerBtn").addEventListener("click", () => { siteData.about.career.push({ year: "2026", text: "", current: false }); renderAboutEditors(); });

async function loadMessages() {
  const wrap = document.getElementById("messagesList");
  const badge = document.getElementById("msgCountBadge");
  try {
    const res = await fetch("/api/messages", { headers: { Authorization: `Bearer ${adminToken}` } });
    if (!res.ok) { wrap.innerHTML = `<p class="hint">Mesajlar okunamadı.</p>`; return; }
    const json = await res.json();
    const msgs = json.messages || [];
    badge.textContent = msgs.length;
    if (!msgs.length) { wrap.innerHTML = `<p class="hint">Henüz gelen mesaj yok.</p>`; return; }
    wrap.innerHTML = msgs.map((m) => `<div class="msg-card"><div class="msg-meta"><span><strong>${escapeVal(m.name)}</strong> (${escapeVal(m.email)}) — ${escapeVal(m.subject)}</span><span>${m.created_at ? new Date(m.created_at).toLocaleString("tr-TR") : ""}</span></div><p class="msg-body" style="white-space:pre-line;">${escapeVal(m.message)}</p><button class="btn btn-danger btn-sm" style="align-self:flex-end;" data-del-msg="${m.id}">Mesajı Sil</button></div>`).join("");
    wrap.querySelectorAll("[data-del-msg]").forEach((btn) => btn.addEventListener("click", async () => { await fetch(`/api/messages?id=${btn.dataset.delMsg}`, { method: "DELETE", headers: { Authorization: `Bearer ${adminToken}` } }); await loadMessages(); }));
  } catch { wrap.innerHTML = `<p class="hint">Mesajlar yüklenirken hata oluştu.</p>`; }
}
document.getElementById("refreshMsgsBtn").addEventListener("click", loadMessages);

document.getElementById("exportJsonBtn").addEventListener("click", () => {
  syncSimpleFieldsToState();
  const blob = new Blob([JSON.stringify(siteData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "dr-yusuf-erkul-yedek.json"; a.click(); URL.revokeObjectURL(url);
});
document.getElementById("importJsonFile").addEventListener("change", (e) => {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { try { siteData = JSON.parse(reader.result); populateAllForms(); setStatus("Yedek yüklendi — Yayınlamak için kaydedin"); } catch { setStatus("Geçersiz JSON!", true); } };
  reader.readAsText(file);
});
document.getElementById("resetDefaultBtn").addEventListener("click", () => {
  if (!confirm("Tüm içerikler varsayılan başlangıç metinlerine dönecek. Emin misiniz?")) return;
  siteData = {
    ...structuredClone(DEFAULT_SITE_DATA),
    navLabels: { ...DEFAULT_EXTRA_NAV, ...DEFAULT_SITE_DATA.navLabels },
    videos: [],
    news: []
  };
  populateAllForms(); setStatus("Varsayılana döndü — Yayınlamak için kaydedin");
});

checkConfig();
if (adminToken) enterDashboard();
