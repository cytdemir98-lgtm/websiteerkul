/* ==========================================================================
   Dr.Yusuf ERKUL — Uygulama Mantığı ve Chiaroscuro Masa Sahnesi
   ========================================================================== */

const WORKS_DATA = [
  {
    id: 'ortadogu-diplomasi-hafiza',
    category: 'Akademik',
    date: '2024',
    readTime: '7 dk okuma',
    title: 'Modern Ortadoğu Siyasi Tarihinde Kimlik, Hafıza ve Diplomasi',
    excerpt: 'Bölgesel kırılmaların arka planında tarihsel süreklilikleri ve devlet-toplum ilişkisini anlamaya yönelik karşılaştırmalı bir değerlendirme.',
    paragraphs: [
      'Ortadoğu coğrafyasını yalnızca güncel kriz başlıkları üzerinden okumak, yüzyıllara yayılan kültürel ve kurumsal birikimi gözden kaçırmaya yol açar. Siyasi tarih araştırmaları, bugünün diplomatik gerilimlerinin ardında çoğu zaman derin bir hafıza ve kimlik arayışının bulunduğunu göstermektedir.',
      'Uluslararası ilişkiler teorileri bölgeyi açıklarken güç dengelerini merkeze alır; ancak yerel aktörlerin tarihsel tecrübesi, toplumsal meşruiyet kaynakları ve değer dünyası hesaba katılmadan yapılan analizler eksik kalır.',
      'Bu çalışma, 20. yüzyıl ortasından günümüze uzanan diplomatik süreçlerde tarihsel hafızanın dış politika tercihlerine etkisini incelemekte ve genç araştırmacılar için çok boyutlu bir okuma çerçevesi sunmaktadır.'
    ]
  },
  {
    id: 'alimden-arife-egitim',
    category: 'Denemeler',
    date: '2025',
    readTime: '5 dk okuma',
    title: 'Bilgi Çağında Okulun Misyonu: Âlim Yetiştirmekten Ârif İnşasına',
    excerpt: 'Veri ve enformasyon bolluğu içinde insanı merkeze alan, vicdan ve hikmetle beslenen bir okul kültürü nasıl kurulabilir?',
    paragraphs: [
      'Çağımız bilgiye ulaşmanın en kolay, fakat bilgiyi hikmete dönüştürmenin en zor olduğu bir dönemdir. Öğrencilerimiz ekranlar aracılığıyla saniyeler içinde sayısız veriye erişebilmekte; ancak bu verinin anlam ve ahlak boyutunu süzmek için rehberliğe ihtiyaç duymaktadır.',
      'İyi bir okulun görevi yalnızca sınav başarısı veya akademik derece üretmek değildir. Asıl mesele, öğrencinin öğrendiği bilgiyi kendi karakteriyle bütünleştirebilmesi, haddini ve sorumluluğunu bilen bir bilinç geliştirmesidir.',
      'Sosyal bilimler liselerinden imam hatip okullarına kadar her eğitim kurumunda kurulan samimi öğretmen-öğrenci diyaloğu, bu dönüşümün en kıymetli zemini olmaya devam etmektedir.'
    ]
  },
  {
    id: 'sosyal-bilimler-okuma-atolyesi',
    category: 'Projeler',
    date: '2025',
    readTime: '6 dk okuma',
    title: 'Sosyal Bilimler Lisesinde Disiplinlerarası Okuma ve Düşünme Kültürleri',
    excerpt: 'Tarih, edebiyat, sosyoloji ve uluslararası ilişkileri bir araya getiren lise düzeyi seminer ve okuma halkaları modeli.',
    paragraphs: [
      'Lise yılları, öğrencinin dünyayı anlamlandırma haritasının şekillendiği en verimli dönemdir. Disiplinlerarası okuma halkaları, öğrencilerin tek bir ders kitabının sınırlarından çıkıp farklı alanlar arasında bağ kurmasını sağlar.',
      'Uygulanan modelde öğrenciler her ay belirlenen bir temel metni tarih, felsefe ve güncel dünya siyaseti perspektifleriyle tartışmakta; ardından kısa değerlendirme yazıları kaleme almaktadır.',
      'Bu süreç yalnızca akademik yazma becerisini değil, dinleme nezaketini, farklı görüşlere saygıyı ve entelektüel derinliği de güçlendirmektedir.'
    ]
  },
  {
    id: 'kuresellesme-yerel-degerler',
    category: 'Akademik',
    date: '2023',
    readTime: '8 dk okuma',
    title: 'Küreselleşme Sürecinde Yerel Değerler ve Gençliğin Aidiyet Arayışı',
    excerpt: 'Hızlı kültürel etkileşim çağında genç kuşakların kimlik, aidiyet ve değer algıları üzerine gözlemler.',
    paragraphs: [
      'Küreselleşme, mesafeleri kısaltırken kültürel sınırları da geçirgen hale getirmiştir. Genç kuşaklar bir yandan küresel bir dijital kültürün parçası olurken, diğer yandan köklü bir aidiyet ve anlam zemini aramaktadır.',
      'Eğitim kurumlarının bu arayışa vereceği en sağlıklı yanıt, yasaklayıcı ya da kopuk bir dil yerine; yerelden evrensele uzanan, özgüvenli ve eleştirel bir kültürel okuryazarlık kazandırmaktır.'
    ]
  },
  {
    id: 'okul-liderligi-insan-odakli',
    category: 'Projeler',
    date: '2024',
    readTime: '5 dk okuma',
    title: 'İnsan Odaklı Okul Liderliği ve Kurumsal Hafıza',
    excerpt: 'Eğitim yöneticiliğinde güven iklimi oluşturmak, öğretmen motivasyonunu desteklemek ve kalıcı okul kültürü inşa etmek.',
    paragraphs: [
      'Bir okulun başarısı yalnızca fiziki imkânlarla değil, o binanın içinde nefes alan güven ve dayanışma iklimiyle ölçülür. Yöneticilik, mevzuatı uygulamanın ötesinde insan potansiyeline alan açma sanatıdır.',
      'Öğretmenlerin kendilerini değerli hissettiği, öğrencilerin sesinin duyulduğu ve velilerin sürecin doğal paydaşı olduğu kurumlarda başarı kendiliğinden kalıcı hale gelir.'
    ]
  }
];

const TRAININGS_DATA = [
  {
    title: 'Okul Kültürü ve İnsan Odaklı Eğitim Liderliği',
    format: 'Yüz Yüze / Seminer',
    duration: '4 Saat',
    audience: 'Okul Yöneticileri',
    desc: 'Kurum içi iletişim, güven temelli yönetim, kriz anlarında liderlik ve sürdürülebilir okul kültürü oluşturma yaklaşımları.',
    syllabus: [
      'Yöneticilikten liderliğe: Vizyon ve temsil sorumluluğu',
      'Öğretmen motivasyonu ve katılımcı karar süreçleri',
      'Veli ve çevre ile sağlıklı iletişim mimarisi',
      'Kurumsal hafıza ve okul geleneği inşası'
    ]
  },
  {
    title: 'Değerler Eğitimi ve Hikmet Temelli Öğretmenlik',
    format: 'Yüz Yüze / Atölye',
    duration: '6 Saat',
    audience: 'Öğretmenler',
    desc: 'Bilgi aktarımının ötesine geçerek sınıf içinde karakter, vicdan ve ahlak duyarlılığını besleyen pedagojik yaklaşımlar.',
    syllabus: [
      'Âlim ve ârif dengesinde modern eğitim',
      'Sınıf içi örnek olay ve değer analizi yöntemleri',
      'Ergenlik döneminde anlam ve aidiyet rehberliği',
      'Öğretmenin rol modelliği ve iletişim dili'
    ]
  },
  {
    title: 'Gençler İçin Ortadoğu Siyasi Tarihi ve Dünya Okumaları',
    format: 'Çevrim İçi / Seri',
    duration: '4 Hafta',
    audience: 'Lise & Üniversite Öğrencileri',
    desc: 'Güncel uluslararası gelişmeleri tarihsel kökleri, diplomasi dili ve kaynak okuma disipliniyle anlama seminerleri.',
    syllabus: [
      'Ortadoğu coğrafyasının tarihsel kırılma noktaları',
      'Küreselleşme ve bölgesel aktörlerin dönüşümü',
      'Birincil kaynaklar ve güvenilir haber okuryazarlığı',
      'Uluslararası ilişkilerde temel kavramlar'
    ]
  },
  {
    title: 'Sosyal Bilimlerde Okuma, Yazma ve Araştırma Metodolojisi',
    format: 'Atölye',
    duration: '8 Saat',
    audience: 'Sosyal Bilimler Öğrencileri',
    desc: 'Lise ve lisans düzeyinde akademik metin okuma, kaynak tarama, eleştirel düşünme ve makale yazım temelleri.',
    syllabus: [
      'Araştırma sorusu belirleme ve literatür taraması',
      'Eleştirel okuma ve not alma teknikleri',
      'Akademik etik ve kaynak gösterme ilkeleri',
      'Kısa deneme ve bildiri sunum pratiği'
    ]
  },
  {
    title: 'Dijital Çağda Aile, Gençlik ve İletişim',
    format: 'Konferans',
    duration: '2 Saat',
    audience: 'Veliler & Eğitimciler',
    desc: 'Ekran çağında aile içi sohbet kültürünü koruma, gençlerle sağlıklı sınırlar ve güven ilişkisi kurma üzerine söyleşi.',
    syllabus: [
      'Dijital alışkanlıklar ve dikkat ekonomisi',
      'Ailede dinleme ve empati becerileri',
      'Başarı baskısı yerine sorumluluk bilinci geliştirmek'
    ]
  }
];

const BOOKS_DATA = [
  {
    title: 'Âlimden Ârife: Eğitim ve Vicdan Notları',
    year: '2025',
    publisher: 'Eğitim & Düşünce Serisi',
    bg: 'linear-gradient(145deg, #2b1d14 0%, #140d09 100%)',
    quote: 'Zihni enformasyonla doldurmaktan daha mühim olan, o bilgiyi vicdanla süzüp iyi bir insan olabilmektir.',
    summary: 'Yıllar süren öğretmenlik ve okul yöneticiliği tecrübelerinden süzülen, modern okulun ruhunu ve insan inşasını ele alan denemeler.'
  },
  {
    title: 'Ortadoğu Siyasi Tarihinde Kırılmalar ve Süreklilikler',
    year: '2024',
    publisher: 'Akademik Çalışmalar',
    bg: 'linear-gradient(145deg, #1b2421 0%, #0d1210 100%)',
    quote: 'Tarih yalnızca geçmişin kronolojisi değil, bugünün diplomasi dilini çözen bir hafıza haritasıdır.',
    summary: 'Doktora araştırmaları ekseninde şekillenen, modern Ortadoğu siyasetini bölgesel ve küresel dinamikler ışığında inceleyen çalışma.'
  },
  {
    title: 'Küreselleşme ve Kimlik Ekseninde Uluslararası İlişkiler',
    year: '2021',
    publisher: 'Siyaset & Toplum',
    bg: 'linear-gradient(145deg, #221c29 0%, #110e15 100%)',
    quote: 'Küresel rüzgârların ortasında yönünü kaybetmemek, köklerini tanımakla mümkündür.',
    summary: 'Uluslararası sistemdeki dönüşümlerin yerel kültürler, diplomasi ve genç kuşakların dünya algısı üzerindeki etkilerini ele alan derleme.'
  },
  {
    title: 'Sınıfın Kalbi: Öğretmenlik Hatıraları ve Rehberlik',
    year: '2022',
    publisher: 'Eğitim Kültürü',
    bg: 'linear-gradient(145deg, #2d2318 0%, #16100b 100%)',
    quote: 'Bir öğrencinin hayatına dokunan tek bir samimi cümle, bazen koca bir müfredattan daha kalıcıdır.',
    summary: 'Anadolu liselerinden TRT EBA ekranlarına uzanan eğitim yolculuğundan samimi gözlemler ve genç öğretmenlere notlar.'
  }
];

/* ==========================================================================
   SPA Navigasyon ve Menü
   ========================================================================== */

let currentFilter = 'Tümü';
let currentWorkIndex = null;

function setActiveView(viewId) {
  const validViews = ['anasayfa', 'calismalar', 'egitimler', 'kitaplar', 'hakkimda'];
  const target = validViews.includes(viewId) ? viewId : 'anasayfa';

  document.querySelectorAll('.view').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${target}`);
  });

  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('data-nav') === target);
  });

  if (target === 'calismalar') {
    closeWorkReader();
  }

  closeDrawer();
  window.scrollTo({ top: 0, behavior: 'instant' });

  if (target === 'anasayfa') {
    requestAnimationFrame(drawDeskScene);
  }
}

function openDrawer() {
  document.getElementById('mobileDrawer').classList.add('open');
  document.getElementById('drawerBackdrop').classList.add('open');
  document.getElementById('menuToggle').setAttribute('aria-expanded', 'true');
  document.getElementById('mobileDrawer').setAttribute('aria-hidden', 'false');
}

function closeDrawer() {
  document.getElementById('mobileDrawer').classList.remove('open');
  document.getElementById('drawerBackdrop').classList.remove('open');
  document.getElementById('menuToggle').setAttribute('aria-expanded', 'false');
  document.getElementById('mobileDrawer').setAttribute('aria-hidden', 'true');
}

/* ==========================================================================
   Çalışmalar Render & Okuma Görünümü
   ========================================================================== */

function renderWorks() {
  const listEl = document.getElementById('worksList');
  const filtered = currentFilter === 'Tümü'
    ? WORKS_DATA
    : WORKS_DATA.filter((w) => w.category === currentFilter);

  listEl.innerHTML = filtered.map((work) => {
    const realIndex = WORKS_DATA.findIndex((item) => item.id === work.id);
    return `
      <article class="work-card" tabindex="0" role="button" data-work-index="${realIndex}">
        <div class="work-meta">
          <span class="work-badge">${work.category}</span>
          <span>${work.date}</span>
          <span>&middot;</span>
          <span>${work.readTime}</span>
        </div>
        <h3 class="work-card-title">${work.title}</h3>
        <p class="work-card-excerpt">${work.excerpt}</p>
        <span class="work-read-more">Okumaya Başla &rarr;</span>
      </article>
    `;
  }).join('');

  listEl.querySelectorAll('.work-card').forEach((card) => {
    const open = () => openWorkReader(Number(card.dataset.workIndex));
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function openWorkReader(index) {
  currentWorkIndex = index;
  const work = WORKS_DATA[index];
  const reader = document.getElementById('workReader');
  const list = document.getElementById('worksList');
  const filterBar = document.querySelector('.filter-bar');

  const prevIndex = index > 0 ? index - 1 : null;
  const nextIndex = index < WORKS_DATA.length - 1 ? index + 1 : null;

  reader.innerHTML = `
    <button class="reader-back" id="readerBackBtn">&larr; Çalışmalara Dön</button>
    <div class="work-meta">
      <span class="work-badge">${work.category}</span>
      <span>${work.date}</span>
      <span>&middot;</span>
      <span>${work.readTime}</span>
    </div>
    <h3 class="reader-title">${work.title}</h3>
    <div class="reader-body">
      ${work.paragraphs.map((p, idx) => `<p class="${idx === 0 ? 'drop-cap' : ''}">${p}</p>`).join('')}
    </div>
    <div class="reader-footer">
      <div>
        ${prevIndex !== null ? `<button class="reader-nav-btn" data-jump="${prevIndex}">&larr; Önceki Çalışma</button>` : ''}
      </div>
      <div>
        ${nextIndex !== null ? `<button class="reader-nav-btn" data-jump="${nextIndex}">Sonraki Çalışma &rarr;</button>` : ''}
      </div>
    </div>
  `;

  list.classList.add('hidden');
  filterBar.classList.add('hidden');
  reader.classList.remove('hidden');

  document.getElementById('readerBackBtn').addEventListener('click', closeWorkReader);
  reader.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openWorkReader(Number(btn.dataset.jump));
      window.scrollTo({ top: 120, behavior: 'smooth' });
    });
  });
}

function closeWorkReader() {
  document.getElementById('workReader').classList.add('hidden');
  document.getElementById('worksList').classList.remove('hidden');
  document.querySelector('.filter-bar').classList.remove('hidden');
}

/* ==========================================================================
   Eğitimler & Kitaplar Render
   ========================================================================== */

function renderTrainings() {
  const grid = document.getElementById('trainingsGrid');
  grid.innerHTML = TRAININGS_DATA.map((t, idx) => `
    <article class="training-card">
      <div class="training-tags">
        <span class="training-tag">${t.format}</span>
        <span class="training-tag">${t.duration}</span>
        <span class="training-tag">${t.audience}</span>
      </div>
      <h3 class="training-title">${t.title}</h3>
      <p class="training-desc">${t.desc}</p>
      <button class="syllabus-toggle" data-syllabus="${idx}" aria-expanded="false">
        Müfredat Başlıklarını Gör +
      </button>
      <ul class="syllabus-list" id="syllabus-${idx}">
        ${t.syllabus.map((item) => `<li>${item}</li>`).join('')}
      </ul>
      <div class="training-cta">
        <button class="btn-outline" data-request-training="${t.title}">Eğitim Talebi Oluştur</button>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.syllabus-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const list = document.getElementById(`syllabus-${btn.dataset.syllabus}`);
      const isOpen = list.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      btn.textContent = isOpen ? 'Müfredat Başlıklarını Gizle −' : 'Müfredat Başlıklarını Gör +';
    });
  });

  grid.querySelectorAll('[data-request-training]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const trainingName = btn.dataset.requestTraining;
      window.location.hash = 'hakkimda';
      setActiveView('hakkimda');
      const subjectEl = document.getElementById('contactSubject');
      const messageEl = document.getElementById('contactMessage');
      subjectEl.value = 'Eğitim Talebi';
      messageEl.value = `"${trainingName}" programı hakkında detaylı bilgi ve takvim talebinde bulunmak istiyorum.`;
      setTimeout(() => {
        document.getElementById('iletisimBolumu').scrollIntoView({ behavior: 'smooth' });
      }, 120);
    });
  });
}

function renderBooks() {
  const grid = document.getElementById('booksGrid');
  grid.innerHTML = BOOKS_DATA.map((b, idx) => `
    <article class="book-card">
      <div class="book-cover" style="background: ${b.bg};">
        <span class="book-cover-author">Dr.Yusuf ERKUL</span>
        <span class="book-cover-title">${b.title}</span>
        <span class="book-cover-ornament" aria-hidden="true"></span>
      </div>
      <div>
        <h3 class="book-info-title">${b.title}</h3>
        <p class="book-info-meta">${b.publisher} &middot; ${b.year}</p>
      </div>
      <button class="btn-outline" data-book-modal="${idx}">Alıntı &amp; Detay</button>
    </article>
  `).join('');

  grid.querySelectorAll('[data-book-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openBookModal(Number(btn.dataset.bookModal)));
  });
}

function openBookModal(index) {
  const book = BOOKS_DATA[index];
  document.getElementById('modalBookMeta').textContent = `${book.publisher} · ${book.year}`;
  document.getElementById('modalBookTitle').textContent = book.title;
  document.getElementById('modalBookQuote').textContent = `“${book.quote}”`;
  document.getElementById('modalBookSummary').textContent = book.summary;
  document.getElementById('bookModal').classList.remove('hidden');
}

function closeBookModal() {
  document.getElementById('bookModal').classList.add('hidden');
}

/* ==========================================================================
   Chiaroscuro Ahşap Masa, Açık Defter ve Dolma Kalem Canvas Çizimi
   ========================================================================== */

function drawDeskScene() {
  const canvas = document.getElementById('deskCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;

  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.scale(dpr, dpr);

  // 1. Koyu ceviz ahşap masa zemini
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, '#090706');
  baseGrad.addColorStop(0.45, '#120b07');
  baseGrad.addColorStop(0.78, '#28170d');
  baseGrad.addColorStop(1, '#140b06');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Ahşap damar dokusu
  ctx.save();
  for (let i = 0; i < 85; i++) {
    const y = (h / 85) * i;
    ctx.beginPath();
    ctx.moveTo(w * 0.35, y);
    ctx.bezierCurveTo(
      w * 0.58, y + Math.sin(i * 0.45) * 8,
      w * 0.82, y - Math.cos(i * 0.32) * 6,
      w, y + Math.sin(i * 0.2) * 5
    );
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(130, 78, 40, 0.09)' : 'rgba(12, 7, 4, 0.22)';
    ctx.lineWidth = (i % 4) + 0.6;
    ctx.stroke();
  }
  ctx.restore();

  // 2. Çapraz sıcak gün ışığı hüzmesi (Chiaroscuro)
  ctx.save();
  const beamGrad = ctx.createRadialGradient(w * 0.86, h * 0.34, 20, w * 0.72, h * 0.56, w * 0.55);
  beamGrad.addColorStop(0, 'rgba(255, 202, 138, 0.36)');
  beamGrad.addColorStop(0.4, 'rgba(196, 124, 64, 0.16)');
  beamGrad.addColorStop(1, 'rgba(9, 7, 6, 0)');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Mobilde defter ve kalemi daha zarif konumlandır
  const scale = w < 720 ? 0.65 : Math.min(1.05, w / 1280);
  const cx = w < 720 ? w * 0.86 : w * 0.84;
  const cy = w < 720 ? h * 0.68 : h * 0.55;

  // 3. Açık Krem Defter
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.22);
  ctx.scale(scale, scale);

  // Defter gölgesi
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetX = -18;
  ctx.shadowOffsetY = 22;

  // Kapak alt kenarı
  ctx.fillStyle = '#3a2417';
  roundRect(ctx, -172, -192, 350, 415, 10);
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Krem sayfalar
  const pageGrad = ctx.createLinearGradient(-160, -180, 170, 210);
  pageGrad.addColorStop(0, '#c8b498');
  pageGrad.addColorStop(0.32, '#e6d7be');
  pageGrad.addColorStop(0.75, '#d5c0a0');
  pageGrad.addColorStop(1, '#9e8567');
  ctx.fillStyle = pageGrad;
  roundRect(ctx, -162, -184, 332, 396, 6);
  ctx.fill();

  // Sayfa kenar katmanları
  ctx.strokeStyle = 'rgba(84, 58, 36, 0.32)';
  ctx.lineWidth = 1.2;
  for (let k = 1; k <= 5; k++) {
    ctx.beginPath();
    ctx.moveTo(-162 - k * 2, -180 + k * 2);
    ctx.lineTo(-162 - k * 2, 212 + k * 1.5);
    ctx.stroke();
  }

  // Defter üzerine düşen yumuşak pencere/yaprak gölgesi
  const shadowGrad = ctx.createLinearGradient(-160, -180, 150, 120);
  shadowGrad.addColorStop(0, 'rgba(30, 18, 10, 0.34)');
  shadowGrad.addColorStop(0.45, 'rgba(30, 18, 10, 0.02)');
  shadowGrad.addColorStop(0.65, 'rgba(255, 224, 180, 0.24)');
  shadowGrad.addColorStop(1, 'rgba(30, 18, 10, 0.28)');
  ctx.fillStyle = shadowGrad;
  roundRect(ctx, -162, -184, 332, 396, 6);
  ctx.fill();
  ctx.restore();

  // 4. Altın Uçlu Siyah Dolma Kalem
  ctx.save();
  ctx.translate(cx - 205 * scale, cy + 120 * scale);
  ctx.rotate(-0.52);
  ctx.scale(scale, scale);

  // Kalem gölgesi
  ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = -10;
  ctx.shadowOffsetY = 14;

  // Gövde
  const bodyGrad = ctx.createLinearGradient(-12, 0, 12, 0);
  bodyGrad.addColorStop(0, '#0b0908');
  bodyGrad.addColorStop(0.42, '#2d2520');
  bodyGrad.addColorStop(0.7, '#110d0b');
  bodyGrad.addColorStop(1, '#060504');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-10, -78);
  ctx.lineTo(10, -78);
  ctx.lineTo(8, 118);
  ctx.quadraticCurveTo(0, 132, -8, 118);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Altın halkalar
  const goldGrad = ctx.createLinearGradient(-11, 0, 11, 0);
  goldGrad.addColorStop(0, '#8d6230');
  goldGrad.addColorStop(0.45, '#f2cf8d');
  goldGrad.addColorStop(1, '#7a5224');
  ctx.fillStyle = goldGrad;
  ctx.fillRect(-10.5, -52, 21, 7);
  ctx.fillRect(-9, 86, 18, 5);

  // Tutma bölümü (grip)
  ctx.fillStyle = '#181310';
  ctx.beginPath();
  ctx.moveTo(-9, -78);
  ctx.lineTo(9, -78);
  ctx.lineTo(6, -112);
  ctx.lineTo(-6, -112);
  ctx.closePath();
  ctx.fill();

  // Altın uç (Nib)
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(-6, -112);
  ctx.lineTo(6, -112);
  ctx.lineTo(8, -126);
  ctx.lineTo(0, -152);
  ctx.lineTo(-8, -126);
  ctx.closePath();
  ctx.fill();

  // Uç yarığı ve deliği
  ctx.strokeStyle = '#3b240f';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -152);
  ctx.lineTo(0, -126);
  ctx.stroke();

  ctx.fillStyle = '#3b240f';
  ctx.beginPath();
  ctx.arc(0, -126, 1.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/* ==========================================================================
   Başlatma ve Olay Dinleyicileri
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderWorks();
  renderTrainings();
  renderBooks();

  // Hash yönlendirmesi
  const initialHash = window.location.hash.replace('#', '') || 'anasayfa';
  setActiveView(initialHash);

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '') || 'anasayfa';
    setActiveView(hash);
  });

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.getAttribute('data-nav');
      window.location.hash = target;
      setActiveView(target);
    });
  });

  // Mobil menü
  document.getElementById('menuToggle').addEventListener('click', openDrawer);
  document.getElementById('drawerClose').addEventListener('click', closeDrawer);
  document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);

  // Çalışma filtreleri
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      renderWorks();
    });
  });

  // Kitap modalı kapatma
  document.getElementById('modalClose').addEventListener('click', closeBookModal);
  document.getElementById('bookModal').addEventListener('click', (e) => {
    if (e.target.id === 'bookModal') closeBookModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBookModal();
      closeDrawer();
    }
  });

  // İletişim formu
  document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('senderName').value.trim();
    const email = document.getElementById('senderEmail').value.trim();
    const msg = document.getElementById('contactMessage').value.trim();
    const feedback = document.getElementById('formFeedback');

    if (!name || !email || !msg) {
      feedback.textContent = 'Lütfen adınız, e-posta adresiniz ve mesaj alanlarını doldurunuz.';
      return;
    }

    feedback.textContent = `Teşekkürler ${name}. Mesajınız başarıyla kaydedildi; en kısa sürede dönüş yapılacaktır.`;
    e.target.reset();
  });

  // Header scroll durumu & Canvas yeniden boyutlandırma
  window.addEventListener('scroll', () => {
    document.getElementById('siteHeader').classList.toggle('scrolled', window.scrollY > 24);
  });

  window.addEventListener('resize', () => {
    requestAnimationFrame(drawDeskScene);
  });

  requestAnimationFrame(drawDeskScene);
});
