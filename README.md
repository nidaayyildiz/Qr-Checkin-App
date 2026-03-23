# QR Check-in Sistemi

QR kod tabanlı etkinlik katılım takip uygulaması.  
Saf HTML + CSS + JavaScript, sıfır kurulum, sıfır backend.

---

## Klasör Yapısı

```
checkin-app/
├── index.html               ← Giriş noktası, tüm ekranlar burada
├── README.md
└── src/
    ├── app.js               ← Ana modül, global App nesnesi
    ├── styles/
    │   └── main.css         ← Design system, tüm CSS
    ├── modules/
    │   ├── screen.js        ← Ekran/sekme geçiş yönetimi
    │   ├── events.js        ← Etkinlik CRUD
    │   ├── attendees.js     ← Katılımcı CRUD + QR üretme/indirme
    │   ├── checkin.js       ← Kamera, jsQR tarama, check-in mantığı
    │   └── dashboard.js     ← İstatistik ve son check-in listesi
    └── utils/
        ├── storage.js       ← localStorage okuma/yazma/export/import
        ├── id.js            ← ID üretme, QR değer parse
        ├── toast.js         ← Bildirim sistemi
        └── time.js          ← Tarih/saat formatlama
```

---

## Kurulum

Bu proje **ES Modules** kullandığı için doğrudan dosya yolundan (`file://`) açılamaz.  
Bir yerel sunucu gereklidir.

### Seçenek 1 — VS Code Live Server (önerilen)
1. VS Code'da **Live Server** eklentisini kur
2. `index.html` üzerine sağ tıkla → **Open with Live Server**

### Seçenek 2 — Python
```bash
cd checkin-app
python -m http.server 8080
# http://localhost:8080 adresini aç
```

### Seçenek 3 — Node.js
```bash
cd checkin-app
npx serve .
```

---

## Kullanım

### Organizatör Akışı
1. Ana sayfadan **Organizatör Paneli**'ne gir
2. **Etkinlikler** sekmesinden yeni etkinlik oluştur
3. Etkinliğe tıkla → **Katılımcılar** sekmesine geç
4. Katılımcıları tek tek ekle
5. Her katılımcı için **⬇ QR** butonuyla QR kodunu PNG olarak indir
6. QR kodlarını katılımcılara ilet (e-posta, WhatsApp, baskı...)

### Check-in Akışı
1. Ana sayfadan **Check-in Ekranı**'na gir
2. **Kamera ile Tara** butonuna bas, kamera iznini ver
3. Katılımcının QR kodunu kamera çerçevesine tut
4. Başarılı okumada yeşil "Hoş geldin!" ekranı görünür
5. 3 saniye sonra otomatik olarak tekrar taramaya döner

### Yedek & Geri Yükleme
- **⬇ Yedek** → Tüm veriyi JSON dosyası olarak indirir
- **⬆ Yükle** → JSON yedek dosyasını geri yükler

---

## Veri Modeli

Tüm veri tarayıcının `localStorage`'ında `checkin_app_data` anahtarında saklanır.

```json
{
  "events": [
    {
      "id": "evt_1711190400000_abc12",
      "name": "Teknoloji Zirvesi 2026",
      "date": "2026-03-23",
      "description": "Açıklama...",
      "createdAt": "2026-03-01T10:00:00Z",
      "attendees": [
        {
          "id": "att_1711190400001_xyz34",
          "name": "Ahmet Yılmaz",
          "email": "ahmet@mail.com",
          "qrValue": "evt_....__att_....",
          "checkedIn": false,
          "checkInTime": null
        }
      ]
    }
  ]
}
```

---

## Teknik Notlar

| Konu | Detay |
|---|---|
| ES Modules | `<script type="module">` — yerel sunucu gerektirir |
| QR üretme | QRCode.js (CDN) |
| QR okuma | jsQR (CDN) |
| Veri | localStorage — backend yok |
| Kamera | `getUserMedia({ facingMode: 'environment' })` |
| Tarayıcı | Chrome, Firefox, Safari, Edge (modern) |

---

## Gelecek Geliştirmeler

- [ ] CSV ile toplu katılımcı yükleme
- [ ] Katılımcı listesini CSV olarak indirme
- [ ] E-posta ile QR gönderimi (EmailJS)
- [ ] QR koda logo ekleme
- [ ] Çoklu etkinlik organizatörü (şifre koruması)
