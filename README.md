# Dr.Yusuf ERKUL — Vercel + Neon Yönetim Panelli Web Sitesi

## Kurulum Adımları (3 Dakika)
1. Vercel projenizde **Storage → Create Database → Neon** adımıyla ücretsiz Postgres veritabanı oluşturun ve projenize bağlayın (`DATABASE_URL` otomatik eklenir).
2. Vercel projenizde **Settings → Environment Variables** bölümüne girin, Key: `ADMIN_PASSWORD`, Value: belirlediğiniz yönetici şifresi şeklinde ekleyip **Save** deyin.
3. Bu paketteki tüm dosya ve klasörleri (`api/`, `css/`, `js/`, `index.html`, `admin.html`, `package.json`) GitHub deponuza yükleyin.
4. Vercel otomatik dağıtımı tamamladığında `https://yusuferkul.vercel.app/admin.html` adresinden şifrenizle giriş yapıp tüm siteyi yönetebilirsiniz.
