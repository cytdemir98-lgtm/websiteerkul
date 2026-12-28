import { DEFAULT_SITE_DATA } from "./default-data.js";

const DEFAULT_EXTRA_NAV = {
  videolar: { label: "Videolar", visible: true },
  haberler: { label: "Basın Arşivi", visible: true }
};

let siteData = {
  ...structuredClone(DEFAULT_SITE_DATA),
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
  renderPinnedShowcase();
  renderWorksSection();
  renderTrainings();
  renderBooks();
  renderVideos();
  renderNews();
  renderAbout();
  renderCustomPages();
  bindNavClicks();
}

function renderNavigation() {
  const drawerNav = document.getElementById("drawerNav");
  const nav = siteData.navLabels;
  const items = [];
  if (nav.calismalar?.visible !== false) items.push({ id: "calismalar", label: nav.calismalar?.label || "Çalışmalar" });
  if (nav.egitimler?.visible !== false) items.push({ id: "egitimler", label: nav.egitimler?.label || "Eğitimler" });
  if (nav.kitaplar?.visible !== false) items.push({ id: "kitaplar", label: nav.kitaplar?.label || "Kitaplar" });
  if (nav.videolar?.visible !== false) items.push({ id: "videolar", label: nav.videolar?.label || "Videolar" });
  if (nav.haberler?.visible !== false) items.push({ id: "haberler", label: nav.haberler?.label || "Basın Arşivi" });
  (siteData.customPages || []).forEach((page) => {
    if (page.visible !== false && page.slug && page.title) {
      items.push({ id: `sayfa-${page.slug}`, label: page.title });
    }
  });
  if (nav.hakkimda?.visible !== false) items.push({ id: "hakkimda", label: nav.hakkimda?.label || "Hakkımda" });

  drawerNav.innerHTML =
    `<a href="#anasayfa" class="drawer-link" data-nav="anasayfa">Ana Sayfa</a>` +
    items.map((item) => `<a href="#${item.id}" class="drawer-link" data-nav="${item.id}">${escapeHtml(item.label)}</a>`).join("") +
    `<a href="#iletisim" class="drawer-link" data-nav="iletisim">İletişim</a>`;

  document.getElementById("worksPageTitle").textContent = nav.calismalar?.label || "Çalışmalar";
  document.getElementById("trainingsPageTitle").textContent = nav.egitimler?.label || "Eğitimler";
  document.getElementById("booksPageTitle").textContent = nav.kitaplar?.label || "Kitaplar";
  const vTitle = document.getElementById("videosPageTitle");
  if (vTitle) vTitle.textContent = nav.videolar?.label || "Videolar";
  const nTitle = document.getElementById("newsPageTitle");
  if (nTitle) nTitle.textContent = nav.haberler?.label || "Basın Arşivi";
  document.getElementById("aboutPageTitle").textContent = nav.hakkimda?.label || "Hakkımda";
}

function renderHero() {
  const hero = siteData.hero;
  document.getElementById("heroQuoteBlock").innerHTML =
    `<h1 class="hero-lead">${hero.lead}</h1>` +
    (hero.paragraphs || []).map((p) => `<p class="hero-paragraph">${p}</p>`).join("");

  const photo = document.getElementById("heroPhotoImg");
  const sigWrap = document.querySelector(".hero-signature");
  const contentWrap = document.querySelector(".hero-content");

  let started = false;
  const startHeroSequence = () => {
    if (started) return;
    started = true;
    photo.style.opacity = "1";
    setTimeout(() => {
      if (sigWrap) sigWrap.classList.add("animate");
    }, 450);
    setTimeout(() => {
      if (contentWrap) contentWrap.classList.add("visible");
    }, 900);
  };

  photo.onload = startHeroSequence;
  photo.onerror = startHeroSequence;
  photo.src = hero.photoUrl || "yusuf-erkul.jpg";
  photo.alt = hero.photoAlt || siteData.general.brandName;

  if (photo.complete && photo.naturalWidth > 0) {
    startHeroSequence();
  }
}

function renderPinnedShowcase() {
  const section = document.getElementById("pinnedShowcase");
  const grid = document.getElementById("pinnedGrid");
  if (!section || !grid) return;

  const pinned = [];
  (siteData.news || []).forEach((item, idx) => {
    if (item.pinned) pinned.push({ type: "haber", badge: item.source || "Basın Arşivi", date: item.date, title: item.title, desc: item.summary, imageUrl: item.imageUrl, linkUrl: item.url, linkLabel: item.linkLabel || "Habere Git", pinnedAt: item.pinnedAt || 0, idx });
  });
  (siteData.videos || []).forEach((item, idx) => {
    if (item.pinned) pinned.push({ type: "video", badge: item.category || "Video", date: item.date, title: item.title, desc: item.description, youtubeUrl: item.youtubeUrl, linkUrl: item.linkUrl || item.youtubeUrl, linkLabel: item.linkLabel || "Videoyu Aç", pinnedAt: item.pinnedAt || 0, idx });
  });
  (siteData.books || []).forEach((item, idx) => {
    if (item.pinned) pinned.push({ type: "kitap", badge: "Kitap", date: item.year, title: item.title, desc: item.summary || item.quote, imageUrl: item.coverImage, linkUrl: item.linkUrl, linkLabel: item.linkLabel || "İncele", pinnedAt: item.pinnedAt || 0, idx });
  });
  (siteData.trainings || []).forEach((item, idx) => {
    if (item.pinned) pinned.push({ type: "egitim", badge: item.format || "Eğitim", date: item.duration, title: item.title, desc: item.desc, linkUrl: item.linkUrl, linkLabel: item.linkLabel || "Bağlantıya Git", pinnedAt: item.pinnedAt || 0, idx });
  });
  (siteData.works || []).forEach((item, idx) => {
    if (item.pinned) pinned.push({ type: "calisma", badge: item.category || "Çalışma", date: item.date, title: item.title, desc: item.excerpt, imageUrl: item.imageUrl, linkUrl: item.linkUrl, linkLabel: item.linkLabel || "Kaynağa Git", pinnedAt: item.pinnedAt || 0, idx });
  });

  pinned.sort((a, b) => (b.pinnedAt || 0) - (a.pinnedAt || 0));
  const topThree = pinned.slice(0, 3);

  if (!topThree.length) {
    section.classList.add("hidden");
    return;
  }

  section.classList.remove("hidden");
  grid.innerHTML = topThree.map((p) => {
    const safeUrl = normalizeExternalUrl(p.linkUrl || "");
    const mediaHtml = p.type === "video" && p.youtubeUrl
      ? renderVideoPlayer(p.youtubeUrl, p.title)
      : (p.imageUrl ? `<img src="${p.imageUrl}" alt="${escapeHtml(p.title)}" class="pinned-img" />` : "");

    let actionBtn = "";
    if (safeUrl) {
      actionBtn = `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">${escapeHtml(p.linkLabel)} &nearr;</a>`;
    } else if (p.type === "calisma") {
      actionBtn = `<button type="button" class="btn-outline" data-pinned-work="${p.idx}">Okumaya Başla &rarr;</button>`;
    } else if (p.type === "kitap") {
      actionBtn = `<button type="button" class="btn-outline" data-pinned-book="${p.idx}">Alıntı &amp; Detay</button>`;
    } else if (p.type === "egitim") {
      actionBtn = `<button type="button" class="btn-outline" data-nav="egitimler">Eğitimlere Git &rarr;</button>`;
    }

    return `
      <article class="pinned-card">
        ${mediaHtml}
        <div class="work-meta">
          <span class="work-badge">${escapeHtml(p.badge)}</span>
          ${p.date ? `<span>${escapeHtml(p.date)}</span>` : ""}
        </div>
        <h3 class="pinned-title">${escapeHtml(p.title)}</h3>
        ${p.desc ? `<p class="pinned-desc">${escapeHtml(p.desc)}</p>` : ""}
        ${actionBtn ? `<div class="pinned-actions">${actionBtn}</div>` : ""}
      </article>`;
  }).join("");

  grid.querySelectorAll("[data-pinned-work]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.location.hash = "calismalar";
      setActiveView("calismalar");
      openWorkReader(Number(btn.dataset.pinnedWork));
    });
  });
  grid.querySelectorAll("[data-pinned-book]").forEach((btn) => {
    btn.addEventListener("click", () => openBookModal(Number(btn.dataset.pinnedBook)));
  });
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
    const safeUrl = normalizeExternalUrl(work.linkUrl || "");
    return `<article class="work-card" tabindex="0" role="button" data-work-index="${realIndex}">
      <div class="work-meta"><span class="work-badge">${escapeHtml(work.category)}</span><span>${escapeHtml(work.date)}</span><span>&middot;</span><span>${escapeHtml(work.readTime)}</span></div>
      <h3 class="work-card-title">${escapeHtml(work.title)}</h3>
      <p class="work-card-excerpt">${escapeHtml(work.excerpt)}</p>
      <div class="work-card-actions">
        <span class="work-read-more">Okumaya Başla &rarr;</span>
        ${safeUrl ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" onclick="event.stopPropagation()">${escapeHtml(work.linkLabel || "Kaynağa Git")} &nearr;</a>` : ""}
      </div>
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
  const safeUrl = normalizeExternalUrl(work.linkUrl || "");

  reader.innerHTML = `
    <button class="reader-back" id="readerBackBtn">&larr; Çalışmalara Dön</button>
    <div class="work-meta"><span class="work-badge">${escapeHtml(work.category)}</span><span>${escapeHtml(work.date)}</span><span>&middot;</span><span>${escapeHtml(work.readTime)}</span></div>
    <h3 class="reader-title">${escapeHtml(work.title)}</h3>
    ${work.imageUrl ? `<img src="${work.imageUrl}" alt="${escapeHtml(work.title)}" class="reader-cover-img" />` : ""}
    ${work.videoUrl ? `<div class="work-video-wrap">${renderVideoPlayer(work.videoUrl, work.title)}</div>` : ""}
    <div class="reader-body">${(work.paragraphs || []).map((p, idx) => `<p class="${idx === 0 ? "drop-cap" : ""}">${escapeHtml(p)}</p>`).join("")}</div>
    ${safeUrl ? `<div style="margin-top:1.75rem;"><a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">${escapeHtml(work.linkLabel || "Kaynağa Git")} &nearr;</a></div>` : ""}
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
  grid.innerHTML = (siteData.trainings || []).map((t, idx) => {
    const safeUrl = normalizeExternalUrl(t.linkUrl || "");
    return `
      <article class="training-card">
        <div class="training-tags"><span class="training-tag">${escapeHtml(t.format)}</span><span class="training-tag">${escapeHtml(t.duration)}</span><span class="training-tag">${escapeHtml(t.audience)}</span></div>
        <h3 class="training-title">${escapeHtml(t.title)}</h3>
        <p class="training-desc">${escapeHtml(t.desc)}</p>
        ${(t.syllabus || []).length ? `<button class="syllabus-toggle" data-syllabus="${idx}" aria-expanded="false">Müfredat Başlıklarını Gör +</button><ul class="syllabus-list" id="syllabus-${idx}">${t.syllabus.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
        <div class="training-cta">
          <button class="btn-outline" data-request-training="${escapeHtml(t.title)}">Eğitim Talebi Oluştur</button>
          ${safeUrl ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">${escapeHtml(t.linkLabel || "Programa Git")} &nearr;</a>` : ""}
        </div>
      </article>`;
  }).join("");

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
      window.location.hash = "iletisim";
      setActiveView("iletisim");
      document.getElementById("contactSubject").value = "Eğitim Talebi";
      document.getElementById("contactMessage").value = `"${btn.dataset.requestTraining}" programı hakkında detaylı bilgi ve takvim talebinde bulunmak istiyorum.`;
    });
  });
}

function renderBooks() {
  const grid = document.getElementById("booksGrid");
  grid.innerHTML = (siteData.books || []).map((b, idx) => {
    const safeUrl = normalizeExternalUrl(b.linkUrl || "");
    return `
      <article class="book-card">
        ${b.coverImage
          ? `<div class="book-cover book-cover-img-wrap"><img src="${b.coverImage}" alt="${escapeHtml(b.title)}" /></div>`
          : `<div class="book-cover" style="background: ${b.bg || "linear-gradient(145deg, #2b1d14 0%, #140d09 100%)"};"><span class="book-cover-author">${escapeHtml(siteData.general.brandName)}</span><span class="book-cover-title">${escapeHtml(b.title)}</span><span class="book-cover-ornament" aria-hidden="true"></span></div>`}
        <div><h3 class="book-info-title">${escapeHtml(b.title)}</h3><p class="book-info-meta">${escapeHtml(b.publisher)} &middot; ${escapeHtml(b.year)}</p></div>
        <div class="book-actions">
          <button class="btn-outline" data-book-modal="${idx}">Alıntı &amp; Detay</button>
          ${safeUrl ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">${escapeHtml(b.linkLabel || "Kitaba Git")} &nearr;</a>` : ""}
        </div>
      </article>`;
  }).join("");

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
  grid.innerHTML = videos.map((v) => {
    const safeUrl = normalizeExternalUrl(v.linkUrl || "");
    return `
      <article class="video-card">
        ${renderVideoPlayer(v.youtubeUrl, v.title)}
        <div class="work-meta">
          ${v.category ? `<span class="work-badge">${escapeHtml(v.category)}</span>` : ""}
          ${v.date ? `<span>${escapeHtml(v.date)}</span>` : ""}
        </div>
        <h3 class="video-card-title">${escapeHtml(v.title)}</h3>
        ${v.description ? `<p class="video-card-desc">${escapeHtml(v.description)}</p>` : ""}
        ${safeUrl ? `<div class="news-card-footer"><a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">${escapeHtml(v.linkLabel || "Bağlantıya Git")} &nearr;</a></div>` : ""}
      </article>`;
  }).join("");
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
        ${safeUrl ? `<div class="news-card-footer"><a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">${escapeHtml(n.linkLabel || "Habere Git")} &nearr;</a></div>` : ""}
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
  const linkWrap = document.getElementById("modalBookLinkWrap");
  const safeUrl = normalizeExternalUrl(book.linkUrl || "");
  linkWrap.innerHTML = safeUrl
    ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary">${escapeHtml(book.linkLabel || "Kitaba Git")} &nearr;</a>`
    : "";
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
            return `<article class="custom-item-card">${card.imageUrl ? `<img src="${card.imageUrl}" alt="${escapeHtml(card.title)}" class="custom-item-img" />` : ""}${card.date ? `<span class="timeline-year">${escapeHtml(card.date)}</span>` : ""}<h3 class="training-title">${escapeHtml(card.title)}</h3><p class="training-desc">${escapeHtml(card.description)}</p>${safeLink ? `<div class="news-card-footer"><a href="${escapeHtml(safeLink)}" target="_blank" rel="noopener noreferrer" class="btn-outline">${escapeHtml(card.linkLabel || "Bağlantıya Git")} &nearr;</a></div>` : ""}</article>`;
          }).join("")}</div>` : ""}
        </div>
      </section>`).join("");
}

function setActiveView(viewId) {
  const isContact = viewId === "iletisim";
  const targetView = isContact ? "anasayfa" : (document.getElementById(`view-${viewId}`) ? viewId : "anasayfa");
  document.querySelectorAll(".view").forEach((sec) => sec.classList.toggle("active", sec.id === `view-${targetView}`));
  document.querySelectorAll("[data-nav]").forEach((link) => link.classList.toggle("active", link.getAttribute("data-nav") === (isContact ? "iletisim" : targetView)));
  if (targetView === "calismalar") closeWorkReader();
  closeDrawer();
  if (isContact) {
    setTimeout(() => document.getElementById("iletisimBolumu")?.scrollIntoView({ behavior: "smooth" }), 80);
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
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
  await loadRemoteData();
  renderAll();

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
    const phone = document.getElementById("senderPhone").value.trim();
    const email = document.getElementById("senderEmail").value.trim();
    const subject = document.getElementById("contactSubject").value;
    const rawMessage = document.getElementById("contactMessage").value.trim();
    const feedback = document.getElementById("formFeedback");
    const btn = document.getElementById("contactSubmitBtn");

    if (!name || !phone || !email || !rawMessage) {
      feedback.textContent = "Lütfen Ad Soyad, Telefon, Mail ve Açıklama alanlarını doldurunuz.";
      return;
    }

    const message = `Telefon: ${phone}\n\n${rawMessage}`;

    btn.disabled = true;
    btn.textContent = "Gönderiliyor...";
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, subject, message })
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
