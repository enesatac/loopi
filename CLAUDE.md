# Loopi — proje notları

Kafe ve restoranlar için dijital mühür (loyalty) kartı ve kampanya uygulaması. Her mekana uyacak kadar generic. React 19 + Vite + react-router-dom + motion (Framer Motion).

## Çalışma şekli
- Kullanıcı Enes; Türkçe konuşuyoruz, arayüz metinleri Türkçe.
- İnteraktif ilerliyoruz: her adımda kısa bir deneme yap, sonra soru-cevapla karar al.
- Tasarım: Apple gibi sade ve şık, ama biraz eğlenceli renkler. "AI tasarımı" gibi durmasın: ALL CAPS etiket, her bölüme fade-up animasyonu, aynı kart kitinin her yerde tekrarı, butonlarda "→" gibi kalıplardan kaçın.
- Mobil uyumlu ve responsive olmalı.

## Alınan kararlar
- İsim: **Loopi** (Stampy, Perkle, Punchie elendi).
- Renkler: kahve + mercan. Zemin süt köpüğü `#FCF9F6`, metin espresso `#2B1B14`, ikincil metin `#7A645A`, vurgu mercan `#FF6A55`, anlık kampanyalar için sarı `#FFD66E`.
  - Vurgu rengi `--accent` CSS değişkeni; mekan bunu admin panelinden değiştirebiliyor.
- Font: sistem fontu (SF Pro). Büyük başlıklarda negatif harf aralığı.
- Sayfanın imza öğesi mühür kartı (`StampCard`): **kâğıt bilet**. Krem dokulu kâğıt, sağda ödül koçanı (çentikli, kesikli çizgi), pürüzlü lastik mühür mürekkebi (`InkDefs` SVG filtresi, App.jsx'te bir kez), her mühür biraz kayık. Basılınca mürekkep dağılıp toplanır, kâğıt hafifçe çöker, telefon kısa titrer.
  - `qr` verilirse karta dokununca döner (`Flip`), arkada kişisel QR (`Qr`, `qrcode` paketi) ve üye kodu durur. QR içeriği `store.jsx` içindeki `memberQr()`.
  - Sınıflar `.bilet__*`; `.ticket` ödül biletine ait, karıştırma. Koçan çentiklerinin rengi `--card-cut` (panel içinde beyaz).
  - Cüzdan kartı ve kraft damga yönleri denendi, elendi.
- Kasada QR okutma (`QrScanner`): kamera arka yüzü tercih eder; tarayıcının `BarcodeDetector`'ı varsa onu, yoksa (iPhone Safari) `jsqr`'ı kullanır, jsqr yalnızca gerekince yüklenir. Okunan üye seçilir, mühürü kasiyer yine düğmeyle basar.
  - Yabancı QR, başka mekanın kartı ve bulunamayan üye için tarama sürerken uyarı gösterir. İzin yok / kamera yok / https değil durumları için mesaj var.
  - Kamera yalnızca güvenli bağlantıda açılır: localhost'ta çalışır, telefondan yerel ağ IP'siyle (http) açılınca açılmaz; telefonda denemek için https gerekir.

## Mevcut durum (ilk sürüm)
- `/`: mekan sayfası. Bilgiler, açık/kapalı durumu, anlık kampanyalar (geri sayım + üstte sarı şerit), sürekli kampanyalar, "nasıl işliyor" adımları, kategorili menü, saatler ve iletişim.
- `/kart`: müşteri kartı. Telefon ve adla katılım, 4 haneli üye kodu, ödül bileti, kampanya bildirimi anahtarı, kart dolunca kutlama. Demo numara: 532 111 22 33.
- `/admin`: kullanıcı adı ve şifreyle giriş (demo: `admin` / `loopi`; oturum sessionStorage'da tutuluyor).
  - Özet, Mühür bas (kasa: kamerayla kart QR'ı okutma, ya da kod, telefon veya adla arama; fazla basılan mührü silme; üyenin dolan kart / kullanılan ödül / toplam mühür sayıları), Kampanyalar (anlık/sürekli, süre, abonelere duyur), Menü düzenleyici, Mekan ayarları (bilgiler, saatler, renk, kaç mühürde ödül, ödül, şifre, demo verisini sıfırla).
- Müşteri sayaçları (`store.jsx`): `stamps` şu anki kart, `rewards` kazanılıp kullanılmamış ödül, `redeemed` kullanılan ödül, `completed` kaç kez kart doldu, `totalStamps` bugüne kadarki net mühür. Eski kayıtlara `migrate()` son ikisini ekliyor.
  - Mühür silme (`removeStamp`): karttaki mühürü düşer; kart boşsa ve kullanılmamış ödül varsa dolmayı geri alır (ödül −1, kart dolu −1). Kullanılmış ödülün mühürleri geri alınamaz. Özet'teki haftalık mühür sayısı silinenleri düşüyor.
- Veriler: `src/store.jsx` içinde localStorage. Sekmeler arasında `storage` event'iyle senkron (kasada basılan mühür, açık müşteri kartına anında düşüyor). Backend yok; backend eklenince yalnızca bu dosya değişmeli.

## Ürün kararları (2026-12-11)
- **Mekan yapısı:** şimdilik tek mekan, ama veri yapısı mekan kimliğiyle (`venueId`) kurulacak; ileride `/mola-kahve` gibi çok mekanlı platforma kolayca geçilebilsin.
- **Mühür basma:** müşterinin kartında kişisel QR olacak, kasada kamerayla taranacak. 4 haneli kod / telefon / adla arama yedek yöntem olarak kalıyor.
- **Bildirim:** varsayılan PWA + tarayıcı bildirimi (ücretsiz). Mekan isterse ek olarak ücretli WhatsApp duyurusu açabilecek.
- **Görsel:** genel görünüm iyi; mühür kartı kâğıt bilet olarak yenilendi (bkz. Alınan kararlar).

## Sıradaki işler
1. `store.jsx` veri yapısına `venueId` ekle (şimdilik `VENUE_SLUG` sabiti; `memberQr` / `parseMemberQr` onu kullanıyor).
2. PWA (manifest + service worker) ve tarayıcı bildirimi; admin'de opsiyonel WhatsApp duyurusu ayarı.

## Komutlar
- `npm install && npm run dev`, ardından http://localhost:5173 adresini aç.
- `npm run build`: production build.
