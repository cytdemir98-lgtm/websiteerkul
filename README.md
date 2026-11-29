# Dr.Yusuf ERKUL — Kişisel Web Sitesi

Karanlık, edebi ve minimalist tasarıma sahip; **Dr.Yusuf ERKUL** için hazırlanmış tek sayfa (SPA) kişisel web sitesi.

## Klasör Yapısı

```text
dr-yusuf-erkul-website/
├── index.html      # Ana sayfa ve tüm bölüm iskeleti
├── css/
│   └── style.css   # Karanlık edebi tema ve duyarlı (responsive) stiller
├── js/
│   └── app.js      # SPA gezinme, içerik verileri ve chiaroscuro Canvas sahnesi
├── .nojekyll       # GitHub Pages için Jekyll işlemesini devre dışı bırakır
├── .gitignore      # Gereksiz sistem dosyalarını hariç tutar
└── README.md       # Proje ve yayınlama rehberi
```

## GitHub'a Yükleme ve GitHub Pages ile Yayınlama

1. GitHub'da yeni bir **Public** depo (repository) oluşturun (ör. `dr-yusuf-erkul` veya `kullaniciadi.github.io`).
2. ZIP arşivini bilgisayarınıza çıkarın ve içindeki tüm dosyaları deponuza yükleyin:
   - **Web arayüzünden:** *Add file → Upload files* adımıyla tüm dosya ve klasörleri sürükleyip bırakın, ardından **Commit changes** butonuna tıklayın.
   - **Terminal (Git) ile:**
     ```bash
     git init
     git add .
     git commit -m "İlk sürüm: Dr.Yusuf ERKUL kişisel web sitesi"
     git branch -M main
     git remote add origin https://github.com/KULLANICI_ADINIZ/DEPO_ADINIZ.git
     git push -u origin main
     ```
3. Depo sayfasında **Settings → Pages** sekmesine gidin.
4. **Build and deployment → Source** bölümünden **Deploy from a branch** seçin, dal olarak **main** ve klasör olarak **/ (root)** belirleyip **Save** butonuna tıklayın.
5. 1-2 dakika içinde siteniz `https://KULLANICI_ADINIZ.github.io/DEPO_ADINIZ/` adresinde yayına alınacaktır.
