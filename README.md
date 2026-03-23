<div align="center">
  <h1>🎟️ QR Check-in Sistemi</h1>
  <p>Etkinlikleriniz için hızlı, güvenli ve kolay QR kod tabanlı katılım takip uygulaması.</p>
  
  <br />
</div>

<details>
  <summary>İçindekiler</summary>
  <ol>
    <li><a href="#proje-hakkında">Proje Hakkında</a></li>
    <li><a href="#temel-özellikler">Temel Özellikler</a></li>
    <li><a href="#klasör-yapısı">Klasör Yapısı</a></li>
    <li><a href="#kurulum-ve-çalıştırma">Kurulum ve Çalıştırma</a></li>
    <li><a href="#kullanım-rehberi">Kullanım Rehberi</a></li>
    <li><a href="#teknik-detaylar">Teknik Detaylar</a></li>
    <li><a href="#katkıda-bulunma">Katkıda Bulunma</a></li>
    <li><a href="#lisans">Lisans</a></li>
  </ol>
</details>

## 📌 Proje Hakkında
**QR Check-in Sistemi**, herhangi bir arka uç (backend) sunucusuna veya veritabanı kurulumuna ihtiyaç duymadan, doğrudan tarayıcı üzerinde çalışan modern bir etkinlik yönetim aracıdır. Tüm veriler güvenli bir şekilde tarayıcınızın `localStorage` alanında tutulur.

Özellikle küçük ve orta ölçekli etkinlikler, atölyeler ve seminerler için katılım takibini dijitalleştirir.

## ✨ Temel Özellikler
- **🌐 Sıfır Kurulum:** Sunucu veya veritabanı kurulumu gerektirmez.
- **📱 Mobil Uyumlu Tasarım:** Kameranızı kullanarak anında check-in işlemi yapabilirsiniz.
- **🎫 Otomatik QR Üretimi:** Her katılımcı için özel QR kodlar oluşturur ve PNG olarak indirme imkanı sunar.
- **📷 Gerçek Zamanlı Tarama:** Cihaz kamerasını kullanarak saniyeler içinde QR tarayıp katılımcıyı onaylar.
- **💾 Veri Yedekleme:** Etkinlik verilerinizi JSON formatında dışa aktarabilir ve sonradan geri yükleyebilirsiniz.
- **⚡ ES Modules Mimarisi:** Modern, modüler ve kolay okunabilir JavaScript yapısı.

## 📂 Klasör Yapısı
Proje, okunabilirliği artırmak ve bakımı kolaylaştırmak adına modüler yapıdadır:

```text
checkin-app/
├── index.html               # Uygulamanın ana giriş noktası
├── README.md                # Proje dokümantasyonu
└── src/                     # Kaynak kodlar
    ├── app.js               # Ana modül ve uygulamayı başlatan dosya
    ├── styles/              
    │   └── main.css         # Tasarım sistemi ve global stiller
    ├── modules/             
    │   ├── screen.js        # Ekran/sekme geçiş yönetimi
    │   ├── events.js        # Etkinlik oluşturma ve listeleme
    │   ├── attendees.js     # Katılımcı yönetimi ve QR süreçleri
    │   ├── checkin.js       # Kamera kontrolü ve jsQR tarama akışı
    │   └── dashboard.js     # İstatistiksel veriler ve son işlemler
    └── utils/               
        ├── storage.js       # localStorage veri okuma/yazma/yedekleme
        ├── id.js            # Benzersiz ID ve QR verisi oluşturma
        ├── toast.js         # Kullanıcı bildirim sistemi
        └── time.js          # Tarih ve saat formatlama araçları
```

## 🚀 Kurulum ve Çalıştırma
Proje temel olarak HTML, CSS ve JavaScript (ES Modules) kullanmaktadır. ES Modules yapısı nedeniyle uygulamanın doğrudan dosya sisteminden (`file://`) çalıştırılması CORS kısıtlamalarına takılabilir. Bu yüzden **yerel bir sunucu (local server)** üzerinde çalıştırılmalıdır.

### Yöntem 1: VS Code Live Server (Önerilen)
1. Visual Studio Code'a [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) eklentisini kurun.
2. Proje dizinini VS Code ile açın.
3. `index.html` dosyasına sağ tıklayın ve **"Open with Live Server"** seçeneğini seçin.

### Yöntem 2: Python HTTP Server (Eğer sisteminizde Python yüklüyse)
Terminal (veya CMD) açın ve proje kök dizinine gidip aşağıdaki komutu çalıştırın:
```bash
# Python 3.x için
python -m http.server 8080

# Tarayıcı üzerinden http://localhost:8080 adresine gidin.
```

### Yöntem 3: Node.js (Eğer NPM yüklüyse)
```bash
npx serve .
```

## 📖 Kullanım Rehberi

### 1️⃣ Organizatör Akışı (Etkinlik ve Katılımcı Yönetimi)
1. Uygulama açıldığında menüden **Organizatör Paneli**'ne geçiş yapın.
2. **"Etkinlikler"** sekmesinden yeni bir etkinlik oluşturun (Tarih ve açıklama girerek).
3. Etkinlik detayına tıklayın ve **"Katılımcılar"** bölümüne geçin.
4. İsim ve e-posta adresleri ile katılımcılarınızı ekleyin.
5. Her katılımcının satırında yer alan **"⬇ QR"** butonuna basarak kişiye özel QR kodunu indirin ve katılımcılara iletin.

### 2️⃣ Check-in Akışı (Kapı Yönetimi)
1. Menüden **Check-in Ekranı**'na gidin.
2. **"Kamera ile Tara"** butonuna tıklayın ve uygulamanın kamera erişimine izin verin.
3. Katılımcıların QR kodlarını ekrandaki tarama alanına gösterin.
4. Başarılı eşleşmelerde **"Hoş geldin!"** bildirimi ile katılımcı otomatik check-in yapılır. Sistem 3 saniye sonra diğer katılımcıyı okumak için hazır hale gelir.

### 3️⃣ Veri Yedekleme ve Taşıma
Uygulama, veritabanı kullanmadığından cihaz değişikliği öncesi verilerinizi yedeklemeniz gerekir.
- **⬇ Yedekle:** Etkinlik ekranındaki yedekle butonu, tüm etkinlik ve katılımcı verilerini `.json` dosyası olarak bilgisayarınıza indirir.
- **⬆ Geri Yükle:** Yeni cihazda veya tarayıcıda yedeklediğiniz JSON dosyasını içeri aktararak kaldığınız yerden devam edebilirsiniz.

## 🛠️ Teknik Detaylar

| Bileşen | Kullanılan Teknoloji / Kütüphane | Ekstra Notlar |
|---------|----------------------------------|---------------|
| **Mantık & Yapı** | Vanilla JS (ES Modules) | `<script type="module">` zorunlu kıldığı için yerel sunucu ister. |
| **Görünüm** | HTML5, CSS3, CSS Değişkenleri | Modern tarayıcı API'leri, Responsive (Mobil uyumlu) |
| **QR Üretici** | [QRCode.js](https://davidshimjs.github.io/qrcodejs/) (CDN) | Dinamik DOM elemanı oluşturma ve canvas export. |
| **QR Okuyucu** | [jsQR](https://github.com/cozmo/jsQR) (CDN) | Video stream üzerinden saniye bazlı kare (frame) yakalama. |
| **Veri Saklama** | Tarayıcı LocalStorage | Backend gerektirmez, limit tarayıcı kapasitesidir (~5MB sınır). |
| **Kamera API** | `navigator.mediaDevices.getUserMedia` | `facingMode: 'environment'` ile mobil arka kamerayı öncelikli kullanır. |

## 🔮 Gelecek Geliştirmeler (Roadmap)
- [ ] CSV / Excel dosyası ile toplu katılımcı içe aktarma *(Import)*.
- [ ] Etkinliğe ait check-in listesini Excel kalitesinde dışa aktarma (CSV).
- [ ] E-posta entegrasyonu *(Örn: EmailJS)* ile QR kodların anında uygulama üzerinden gönderimi.
- [ ] Üretilen QR kodun ortasına özel organizasyon logosu yerleştirme.
- [ ] Organizatör panelini bir PIN veya şifre mekanizmasıyla koruma altına alma.

## 🤝 Katkıda Bulunma
Bu repo açık kaynak olarak geliştirilmeye tamamen açıktır. Herhangi bir hata bulursanız veya özellik eklemek isterseniz PR (Pull Request) gönderebilirsiniz:
1. Projeyi çatallayın (`Fork`).
2. Kendi özellik dalınızı oluşturun (`git checkout -b feature/YeniOzellik`).
3. Değişikliklerinizi commit edin (`git commit -m 'Yeni özellik eklendi'`).
4. Dalınıza gönderin (`git push origin feature/YeniOzellik`).
5. Bir Pull Request açın.

## 📄 Lisans
Bu proje açık kaynaklı bir yazılımdır ve kısıtlama olmaksızın kullanılabilir ve düzenlenebilir. Herhangi bir ticari ya da akademik kullanımda serbestsiniz.


