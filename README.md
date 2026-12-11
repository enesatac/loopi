# Loopi

Kafe ve restoranlar için dijital mühür kartı ve kampanya uygulaması. React + Vite.

## Çalıştırma

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173` adresini aç.

| Adres | Ne var |
| --- | --- |
| `/` | Mekan sayfası: bilgiler, anlık ve sürekli kampanyalar, menü, saatler |
| `/kart` | Müşterinin mühür kartı (demo numara: 532 111 22 33) |
| `/admin` | Yönetim paneli (demo: `admin` / `loopi`) |

Mühürlerin anında düştüğünü görmek için `/kart` sayfasını bir sekmede, `/admin/muhur` sayfasını başka bir sekmede aç.

## Yapı

- `src/store.jsx`: tüm veri ve işlemler. Şimdilik veriler localStorage'da tutuluyor; backend gelince yalnızca bu dosya değişecek.
- `src/components/StampCard.jsx`: mühür kartı ve mühür basma animasyonu
- `src/pages/`: müşteriye açık sayfalar
- `src/admin/`: yönetim paneli

Mekan adı, marka rengi, kaç mühürde ödül verileceği ve ödülün kendisi `/admin/mekan` sayfasından değiştirilebiliyor. Bu sayede uygulama her mekana uyuyor.
