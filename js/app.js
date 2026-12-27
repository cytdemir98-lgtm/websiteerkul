import { DEFAULT_SITE_DATA } from "./default-data.js";

const DEFAULT_SPLASH = {
  enabled: true,
  title: "Dr. Yusuf ERKUL",
  btnText: "KEŞFET",
  photoUrl: "giris-foto.png"
};

const DEFAULT_EXTRA_NAV = {
  videolar: { label: "Videolar", visible: true },
  haberler: { label: "Haberler", visible: true }
};

let siteData = {
  ...structuredClone(DEFAULT_SITE_DATA),
  splash: { ...DEFAULT_SPLASH, ...(DEFAULT_SITE_DATA.splash || {}) },
  navLabels: { ...DEFAULT_EXTRA_NAV, ...DEFAULT_SITE_DATA.navLabels },
  videos: Array.isArray(DEFAULT_SITE_DATA.videos) ? structuredClone(DEFAULT_SITE_DATA.videos) : [],
  news: Array.isArray(DEFAULT_SITE_DATA.news) ? structuredClone(DEFAULT_SITE_DATA.news) : []
};
let currentFilter = "Tümü";

async function loadRemoteData() {
  try {
    const res = await fetch("/api/content", { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    if (json && json.data) {
      const remote = json.data;
      siteData = {
        ...structuredClone(DEFAULT_SITE_DATA),
        ...remote,
        general: { ...DEFAULT_SITE_DATA.general, ...(remote.general || {}) },
        splash: { ...DEFAULT_SPLASH, ...(remote.splash || {}) },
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
  } catch (err) {
    console.warn("Veritabanı verisi okunamadı, varsayılan içerikler gösteriliyor:", err);
  }
}

function escapeHtml(str = "") {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function normalizeExternalUrl(url = "") {
  const trimmed = String(url).trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function getYouTubeEmbedUrl(url = "") {
  const trimmed = String(url).trim();
  if (!trimmed) return "";
  const match = trimmed.match(/(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : "";
}

function renderVideoPlayer(url = "", title = "Video") {
  const trimmed = String(url).trim();
  if (!trimmed) return "";
  const embed = getYouTubeEmbedUrl(trimmed);
  if (embed) {
    return `<div class="video-embed-wrap"><iframe src="${embed}" title="${escapeHtml(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  }
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
    return `<div class="video-embed-wrap"><video controls preload="metadata"><source src="${escapeHtml(trimmed)}" /></video></div>`;
  }
  return `<a href="${escapeHtml(normalizeExternalUrl(trimmed))}" target="_blank" rel="noopener noreferrer" class="btn-outline">Videoyu İzle &nearr;</a>`;
}

function renderAll() {
  document.title = siteData.general.siteTitle;
  document.getElementById("brandNameText").textContent = siteData.general.brandName;
  document.getElementById("drawerBrandText").textContent = siteData.general.brandName;
  document.getElementById("footerNameText").textContent = siteData.general.footerName;
  document.getElementById("footerCityText").textContent = siteData.general.footerCity;

  const ytUrl = normalizeExternalUrl(siteData.general.youtubeUrl || "");
  const fYtWrap = document.getElementById("footerYoutubeWrap");
  const fYtLink = document.getElementById("footerYoutubeLink");
  const vChWrap = document.getElementById("videosChannelWrap");
  const vChLink = document.getElementById("videosChannelLink");
  if (ytUrl) {
    if (fYtLink) fYtLink.href = ytUrl;
    if (fYtWrap) fYtWrap.classList.remove("hidden");
    if (vChLink) vChLink.href = ytUrl;
    if (vChWrap) vChWrap.classList.remove("hidden");
  } else {
    if (fYtWrap) fYtWrap.classList.add("hidden");
    if (vChWrap) vChWrap.classList.add("hidden");
  }

  renderNavigation();
  renderHero();
  renderWorksSection();
  renderTrainings();
  renderBooks();
  renderVideos();
  renderNews();
  renderAbout();
  renderCustomPages();
  bindNavClicks();
}

function renderSplash() {
  const splashEl = document.getElementById("splashScreen");
  if (!splashEl || splashEl.classList.contains("splash-hide")) return;

  const splash = { ...DEFAULT_SPLASH, ...(siteData.splash || {}) };

  if (splash.enabled === false) {
    splashEl.remove();
    document.body.style.overflow = "";
    return;
  }

  const photoEl = splashEl.querySelector(".splash-photo");
  const nameEl = splashEl.querySelector(".splash-name");
  const btnEl = document.getElementById("enterSiteBtn");

  if (photoEl) {
    photoEl.onload = () => { photoEl.style.opacity = "1"; };
    photoEl.onerror = () => { photoEl.style.opacity = "1"; };
    photoEl.src = splash.photoUrl || "giris-foto.png";
    photoEl.alt = splash.title || siteData.general.brandName;
    if (photoEl.complete && photoEl.naturalWidth > 0) {
      photoEl.style.opacity = "1";
    }
  }
  if (nameEl) {
    nameEl.textContent = splash.title || "Dr. Yusuf ERKUL";
  }
  if (btnEl) {
    btnEl.innerHTML = `${escapeHtml(splash.btnText || "KEŞFET")} <span aria-hidden="true">&rarr;</span>`;
  }
}

function renderNavigation() {
  const desktopNav = document.getElementById("desktopNav");
  const drawerNav = document.getElementById("drawerNav");
  const nav = siteData.navLabels;
  const items = [];
  if (nav.calismalar?.visible !== false) items.push({ id: "calismalar", label: nav.calismalar?.label || "Çalışmalar" });
  if (nav.egitimler?.visible !== false) items.push({ id: "egitimler", label: nav.egitimler?.label || "Eğitimler" });
  if (nav.kitaplar?.visible !== false) items.push({ id: "kitaplar", label: nav.kitaplar?.label || "Kitaplar" });
  if (nav.videolar?.visible !== false) items.push({ id: "videolar", label: nav.videolar?.label || "Videolar" });
  if (nav.haberler?.visible !== false) items.push({ id: "haberler", label: nav.haberler?.label || "Haberler" });
  (siteData.customPages || []).forEach((page) => {
    if (page.visible !== false && page.slug && page.title) {
      items.push({ id: `sayfa-${page.slug}`, label: page.title });
    }
  });
  if (nav.hakkimda?.visible !== false) items.push({ id: "hakkimda", label: nav.hakkimda?.label || "Hakkımda" });

  desktopNav.innerHTML = items.map((item) => `<a href="#${item.id}" class="nav-link" data-nav="${item.id}">${escapeHtml(item.label)}</a>`).join("");
  drawerNav.innerHTML = `<a href="#anasayfa" class="drawer-link" data-nav="anasayfa">Ana Sayfa</a>` + items.map((item) => `<a href="#${item.id}" class="drawer-link" data-nav="${item.id}">${escapeHtml(item.label)}</a>`).join("");

  document.getElementById("worksPageTitle").textContent = nav.calismalar?.label || "Çalışmalar";
  document.getElementById("trainingsPageTitle").textContent = nav.egitimler?.label || "Eğitimler";
  document.getElementById("booksPageTitle").textContent = nav.kitaplar?.label || "Kitaplar";
  const vTitle = document.getElementById("videosPageTitle");
  if (vTitle) vTitle.textContent = nav.videolar?.label || "Videolar";
  const nTitle = document.getElementById("newsPageTitle");
  if (nTitle) nTitle.textContent = nav.haberler?.label || "Haberler";
  document.getElementById("aboutPageTitle").textContent = nav.hakkimda?.label || "Hakkımda";
}

function renderHero() {
  const hero = siteData.hero;
  document.getElementById("heroQuoteBlock").innerHTML = `<h1 class="hero-lead">${hero.lead}</h1>` + (hero.paragraphs || []).map((p) => `<p class="hero-paragraph">${p}</p>`).join("");
  const photo = document.getElementById("heroPhotoImg");
  photo.src = hero.photoUrl || "yusuf-erkul.jpg";
  photo.alt = hero.photoAlt || siteData.general.brandName;

  const nav = siteData.navLabels;
  const links = [];
  if (nav.calismalar?.visible !== false) links.push(`<a href="#calismalar" class="hero-primary-link" data-nav="calismalar">${escapeHtml(hero.primaryCta || "Çalışmaları Keşfet")} <span aria-hidden="true">&rarr;</span></a>`);
  if (nav.egitimler?.visible !== false) links.push(`<a href="#egitimler" class="hero-secondary-link" data-nav="egitimler">${escapeHtml(nav.egitimler?.label || "Eğitimler")}</a>`);
  if (nav.kitaplar?.visible !== false) links.push(`<a href="#kitaplar" class="hero-secondary-link" data-nav="kitaplar">${escapeHtml(nav.kitaplar?.label || "Kitaplar")}</a>`);
  if (nav.videolar?.visible !== false) links.push(`<a href="#videolar" class="hero-secondary-link" data-nav="videolar">${escapeHtml(nav.videolar?.label || "Videolar")}</a>`);
  if (nav.haberler?.visible !== false) links.push(`<a href="#haberler" class="hero-secondary-link" data-nav="haberler">${escapeHtml(nav.haberler?.label || "Haberler")}</a>`);
  document.getElementById("heroActions").innerHTML = links.join(`<span class="hero-sep" aria-hidden="true">&middot;</span>`);
}

function renderWorksSection() {
  const filterBar = document.getElementById("worksFilterBar");
  const categories = ["Tümü", ...new Set((siteData.works || []).map((w) => w.category).filter(Boolean))];
  if (!categories.includes(currentFilter)) currentFilter = "Tümü";
  filterBar.innerHTML = categories.map((cat) => `<button class="filter-btn ${cat === currentFilter ? "active" : ""}" data-filter="${escapeHtml(cat)}" role="tab" aria-selected="${cat === currentFilter}">${escapeHtml(cat)}</button>`).join("");
  filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => { currentFilter = btn.dataset.filter; renderWorksSection(); });
  });

  const listEl = document.getElementById("worksList");
  const filtered = currentFilter === "Tümü" ? siteData.works : siteData.works.filter((w) => w.category === currentFilter);
  if (!filtered.length) { listEl.innerHTML = `<p class="page-subtitle">Bu kategoride henüz içerik bulunmuyor.</p>`; return; }

  listEl.innerHTML = filtered.map((work) => {
    const realIndex = siteData.works.indexOf(work);
    return `<article class="work-card" tabindex="0" role="button" data-work-index="${realIndex}">
      <div class="work-meta"><span class="work-badge">${escapeHtml(work.category)}</span><span>${escapeHtml(work.date)}</span><span>&middot;</span><span>${escapeHtml(work.readTime)}</span></div>
      <h3 class="work-card-title">${escapeHtml(work.title)}</h3>
      <p class="work-card-excerpt">${escapeHtml(work.excerpt)}</p>
      <span class="work-read-more">Okumaya Başla &rarr;</span>
    </article>`;
  }).join("");

  listEl.querySelectorAll(".work-card").forEach((card) => {
    const open = () => openWorkReader(Number(card.dataset.workIndex));
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
}

function openWorkReader(index) {
  const work = siteData.works[index];
  if (!work) return;
  const reader = document.getElementById("workReader");
  const prevIndex = index > 0 ? index - 1 : null;
  const nextIndex = index < siteData.works.length - 1 ? index + 1 : null;

  reader.innerHTML = `
    <button class="reader-back" id="readerBackBtn">&larr; Çalışmalara Dön</button>
    <div class="work-meta"><span class="work-badge">${escapeHtml(work.category)}</span><span>${escapeHtml(work.date)}</span><span>&middot;</span><span>${escapeHtml(work.readTime)}</span></div>
    <h3 class="reader-title">${escapeHtml(work.title)}</h3>
    ${work.imageUrl ? `<img src="${work.imageUrl}" alt="${escapeHtml(work.title)}" class="reader-cover-img" />` : ""}
    ${work.videoUrl ? `<div class="work-video-wrap">${renderVideoPlayer(work.videoUrl, work.title)}</div>` : ""}
    <div class="reader-body">${(work.paragraphs || []).map((p, idx) => `<p class="${idx === 0 ? "drop-cap" : ""}">${escapeHtml(p)}</p>`).join("")}</div>
    <div class="reader-footer">
      <div>${prevIndex !== null ? `<button class="reader-nav-btn" data-jump="${prevIndex}">&larr; Önceki Çalışma</button>` : ""}</div>
      <div>${nextIndex !== null ? `<button class="reader-nav-btn" data-jump="${nextIndex}">Sonraki Çalışma &rarr;</button>` : ""}</div>
    </div>`;

  document.getElementById("worksList").classList.add("hidden");
  document.getElementById("worksFilterBar").classList.add("hidden");
  reader.classList.remove("hidden");
  document.getElementById("readerBackBtn").addEventListener("click", closeWorkReader);
  reader.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => { openWorkReader(Number(btn.dataset.jump)); window.scrollTo({ top: 120, behavior: "smooth" }); });
  });
}

function closeWorkReader() {
  document.getElementById("workReader").classList.add("hidden");
  document.getElementById("worksList").classList.remove("hidden");
  document.getElementById("worksFilterBar").classList.remove("hidden");
}

function renderTrainings() {
  const grid = document.getElementById("trainingsGrid");
  grid.innerHTML = (siteData.trainings || []).map((t, idx) => `
    <article class="training-card">
      <div class="training-tags"><span class="training-tag">${escapeHtml(t.format)}</span><span class="training-tag">${escapeHtml(t.duration)}</span><span class="training-tag">${escapeHtml(t.audience)}</span></div>
      <h3 class="training-title">${escapeHtml(t.title)}</h3>
      <p class="training-desc">${escapeHtml(t.desc)}</p>
      ${(t.syllabus || []).length ? `<button class="syllabus-toggle" data-syllabus="${idx}" aria-expanded="false">Müfredat Başlıklarını Gör +</button><ul class="syllabus-list" id="syllabus-${idx}">${t.syllabus.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
      <div class="training-cta"><button class="btn-outline" data-request-training="${escapeHtml(t.title)}">Eğitim Talebi Oluştur</button></div>
    </article>`).join("");

  grid.querySelectorAll(".syllabus-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const list = document.getElementById(`syllabus-${btn.dataset.syllabus}`);
      const isOpen = list.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.textContent = isOpen ? "Müfredat Başlıklarını Gizle −" : "Müfredat Başlıklarını Gör +";
    });
  });

  grid.querySelectorAll("[data-request-training]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.location.hash = "hakkimda";
      setActiveView("hakkimda");
      document.getElementById("contactSubject").value = "Eğitim Talebi";
      document.getElementById("contactMessage").value = `"${btn.dataset.requestTraining}" programı hakkında detaylı bilgi ve takvim talebinde bulunmak istiyorum.`;
      setTimeout(() => document.getElementById("iletisimBolumu").scrollIntoView({ behavior: "smooth" }), 120);
    });
  });
}

function renderBooks() {
  const grid = document.getElementById("booksGrid");
  grid.innerHTML = (siteData.books || []).map((b, idx) => `
    <article class="book-card">
      ${b.coverImage
        ? `<div class="book-cover book-cover-img-wrap"><img src="${b.coverImage}" alt="${escapeHtml(b.title)}" /></div>`
        : `<div class="book-cover" style="background: ${b.bg || "linear-gradient(145deg, #2b1d14 0%, #140d09 100%)"};"><span class="book-cover-author">${escapeHtml(siteData.general.brandName)}</span><span class="book-cover-title">${escapeHtml(b.title)}</span><span class="book-cover-ornament" aria-hidden="true"></span></div>`}
      <div><h3 class="book-info-title">${escapeHtml(b.title)}</h3><p class="book-info-meta">${escapeHtml(b.publisher)} &middot; ${escapeHtml(b.year)}</p></div>
      <button class="btn-outline" data-book-modal="${idx}">Alıntı &amp; Detay</button>
    </article>`).join("");

  grid.querySelectorAll("[data-book-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openBookModal(Number(btn.dataset.bookModal)));
  });
}

function renderVideos() {
  const grid = document.getElementById("videosGrid");
  if (!grid) return;
  const videos = siteData.videos || [];
  if (!videos.length) {
    grid.innerHTML = `<p class="page-subtitle">Henüz video eklenmedi.</p>`;
    return;
  }
  grid.innerHTML = videos.map((v) => `
    <article class="video-card">
      ${renderVideoPlayer(v.youtubeUrl, v.title)}
      <div class="work-meta">
        ${v.category ? `<span class="work-badge">${escapeHtml(v.category)}</span>` : ""}
        ${v.date ? `<span>${escapeHtml(v.date)}</span>` : ""}
      </div>
      <h3 class="video-card-title">${escapeHtml(v.title)}</h3>
      ${v.description ? `<p class="video-card-desc">${escapeHtml(v.description)}</p>` : ""}
    </article>`).join("");
}

function renderNews() {
  const grid = document.getElementById("newsGrid");
  if (!grid) return;
  const news = siteData.news || [];
  if (!news.length) {
    grid.innerHTML = `<p class="page-subtitle">Henüz haber eklenmedi.</p>`;
    return;
  }
  grid.innerHTML = news.map((n) => {
    const safeUrl = normalizeExternalUrl(n.url || "");
    return `
      <article class="news-card">
        ${n.imageUrl ? `<img src="${n.imageUrl}" alt="${escapeHtml(n.title)}" class="news-card-img" />` : ""}
        <div class="work-meta">
          ${n.source ? `<span class="work-badge">${escapeHtml(n.source)}</span>` : ""}
          ${n.date ? `<span>${escapeHtml(n.date)}</span>` : ""}
        </div>
        <h3 class="news-card-title">${escapeHtml(n.title)}</h3>
        ${n.summary ? `<p class="news-card-summary">${escapeHtml(n.summary)}</p>` : ""}
        ${safeUrl ? `<div class="news-card-footer"><a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">Habere Git &nearr;</a></div>` : ""}
      </article>`;
  }).join("");
}

function openBookModal(index) {
  const book = siteData.books[index];
  if (!book) return;
  document.getElementById("modalBookMeta").textContent = `${book.publisher} · ${book.year}`;
  document.getElementById("modalBookTitle").textContent = book.title;
  document.getElementById("modalBookQuote").textContent = book.quote ? `“${book.quote}”` : "";
  document.getElementById("modalBookSummary").textContent = book.summary || "";
  document.getElementById("bookModal").classList.remove("hidden");
}

function closeBookModal() { document.getElementById("bookModal").classList.add("hidden"); }

function renderAbout() {
  document.getElementById("aboutIntroText").textContent = siteData.about.intro || "";
  document.getElementById("educationTimeline").innerHTML = (siteData.about.education || []).map((item) => `<li class="timeline-item"><span class="timeline-year">${escapeHtml(item.year)}</span><p>${escapeHtml(item.text)}</p></li>`).join("");
  document.getElementById("careerTimeline").innerHTML = (siteData.about.career || []).map((item) => `<li class="timeline-item ${item.current ? "current" : ""}"><span class="timeline-year">${escapeHtml(item.year)}</span><p>${escapeHtml(item.text)}</p></li>`).join("");
}

function renderCustomPages() {
  document.getElementById("customViewsContainer").innerHTML = (siteData.customPages || [])
    .filter((p) => p.visible !== false && p.slug)
    .map((page) => `
      <section id="view-sayfa-${escapeHtml(page.slug)}" class="view" aria-label="${escapeHtml(page.title)}">
        <div class="page-container">
          <div class="page-header">
            ${page.eyebrow ? `<p class="page-eyebrow">${escapeHtml(page.eyebrow)}</p>` : ""}
            <h2 class="page-title">${escapeHtml(page.title)}</h2>
            ${page.subtitle ? `<p class="page-subtitle">${escapeHtml(page.subtitle)}</p>` : ""}
          </div>
          ${page.imageUrl ? `<div class="custom-page-banner"><img src="${page.imageUrl}" alt="${escapeHtml(page.title)}" /></div>` : ""}
          ${page.body ? `<div class="custom-page-body">${page.body.split("\n").filter((l) => l.trim()).map((p, idx) => `<p class="${idx === 0 ? "drop-cap" : ""}">${escapeHtml(p)}</p>`).join("")}</div>` : ""}
          ${(page.items || []).length ? `<div class="custom-cards-grid">${page.items.map((card) => {
            const safeLink = normalizeExternalUrl(card.linkUrl || "");
            return `<article class="custom-item-card">${card.imageUrl ? `<img src="${card.imageUrl}" alt="${escapeHtml(card.title)}" class="custom-item-img" />` : ""}${card.date ? `<span class="timeline-year">${escapeHtml(card.date)}</span>` : ""}<h3 class="training-title">${escapeHtml(card.title)}</h3><p class="training-desc">${escapeHtml(card.description)}</p>${safeLink ? `<div class="news-card-footer"><a href="${escapeHtml(safeLink)}" target="_blank" rel="noopener noreferrer" class="btn-outline">Habere Git &nearr;</a></div>` : ""}</article>`;
          }).join("")}</div>` : ""}
        </div>
      </section>`).join("");
}

function setActiveView(viewId) {
  const finalId = document.getElementById(`view-${viewId}`) ? viewId : "anasayfa";
  document.querySelectorAll(".view").forEach((sec) => sec.classList.toggle("active", sec.id === `view-${finalId}`));
  document.querySelectorAll("[data-nav]").forEach((link) => link.classList.toggle("active", link.getAttribute("data-nav") === finalId));
  if (finalId === "calismalar") closeWorkReader();
  closeDrawer();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function bindNavClicks() {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const target = el.getAttribute("data-nav");
      window.location.hash = target;
      setActiveView(target);
    });
  });
}

function openDrawer() {
  document.getElementById("mobileDrawer").classList.add("open");
  document.getElementById("drawerBackdrop").classList.add("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", "true");
  document.getElementById("mobileDrawer").setAttribute("aria-hidden", "false");
}

function closeDrawer() {
  document.getElementById("mobileDrawer").classList.remove("open");
  document.getElementById("drawerBackdrop").classList.remove("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
  document.getElementById("mobileDrawer").setAttribute("aria-hidden", "true");
}

document.addEventListener("DOMContentLoaded", async () => {
  renderAll();
  await loadRemoteData();
  renderAll();
  renderSplash();

  const initialHash = window.location.hash.replace("#", "") || "anasayfa";
  setActiveView(initialHash);
  window.addEventListener("hashchange", () => setActiveView(window.location.hash.replace("#", "") || "anasayfa"));

  document.getElementById("menuToggle").addEventListener("click", openDrawer);
  document.getElementById("drawerClose").addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop").addEventListener("click", closeDrawer);
  document.getElementById("modalClose").addEventListener("click", closeBookModal);
  document.getElementById("bookModal").addEventListener("click", (e) => { if (e.target.id === "bookModal") closeBookModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeBookModal(); closeDrawer(); } });

  document.getElementById("contactForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("senderName").value.trim();
    const email = document.getElementById("senderEmail").value.trim();
    const subject = document.getElementById("contactSubject").value;
    const message = document.getElementById("contactMessage").value.trim();
    const feedback = document.getElementById("formFeedback");
    const btn = document.getElementById("contactSubmitBtn");

    if (!name || !email || !message) {
      feedback.textContent = "Lütfen adınız, e-posta adresiniz ve mesaj alanlarını doldurunuz.";
      return;
    }

    btn.disabled = true;
    btn.textContent = "Gönderiliyor...";
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message })
      });
      if (!res.ok) throw new Error("Gönderim başarısız");
      feedback.textContent = `Teşekkürler ${name}. Mesajınız başarıyla iletildi; en kısa sürede dönüş yapılacaktır.`;
      e.target.reset();
    } catch {
      feedback.textContent = "Mesaj gönderilirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Mesajı Gönder";
    }
  });

  window.addEventListener("scroll", () => {
    document.getElementById("siteHeader").classList.toggle("scrolled", window.scrollY > 24);
  });
});
