# ɴᴇxᴀ Bot - Manajer VPS & Panel Hosting

Bot Telegram yang powerful untuk mengelola server VPS dan Pterodactyl panel dengan fitur keamanan canggih dan alat otomasi komprehensif.

---

## 📋 Daftar Isi

- [Ringkasan](#ringkasan)
- [Fitur](#fitur)
- [Struktur Proyek](#struktur-proyek)
- [Instalasi](#instalasi)
- [Konfigurasi](#konfigurasi)
- [Perintah](#perintah)
- [Fitur Keamanan](#fitur-keamanan)
- [Pengembangan](#pengembangan)
- [Persyaratan](#persyaratan)

---

## 🎯 Ringkasan

**ɴᴇxᴀ Bot** adalah bot Telegram canggih yang dirancang untuk:
- **Manajemen VPS**: Pantau dan kontrol sumber daya VPS dari jarak jauh
- **Otomasi Panel**: Kelola instalasi Pterodactyl panel dan tema
- **Operasi Keamanan**: Proteksi dan pengerasan keamanan server hosting
- **Manajemen Pengguna**: Database pengguna lengkap dan kontrol akses berbasis peran

**Versi**: 7.0.0  
**Pengembang**: ɴᴇxᴀ  
**ID Pemilik**: 8317563450

---

## ✨ Fitur

### Fungsionalitas Inti
- 🔐 **Kontrol Akses Berbasis Lisensi**: Sistem verifikasi token berbasis kata sandi
- 🎮 **Sistem Menu Interaktif**: Antarmuka yang intuitif dan berbasis perintah
- 💾 **Manajemen Database Pengguna**: Penyimpanan pengguna yang persisten dan pelacakan
- 🔄 **Keamanan Multi-Lapisan**: Verifikasi identitas berbasis hash
- ⚡ **Pembatasan Laju**: Proteksi anti-spam dan anti-banjir untuk pengguna non-pemilik

### Manajemen VPS
- 📊 **Spesifikasi VPS**: Pantau real-time CPU, RAM, dan disk
- 🖥️ **Status Server**: Periksa performa dan uptime VPS
- 🔌 **Koneksi SSH**: Integrasi SSH langsung untuk operasi jarak jauh
- 🔄 **Informasi Sistem**: Detail kernel, OS, dan sumber daya

### Manajemen Panel
- 📦 **Instalasi Tema**: Dukungan multiple tema (Elysium, Stellar, Nebula, dll)
- 🎨 **Kustomisasi**: Konfigurasi background dan warna
- 🛡️ **Pengerasan Keamanan**: Proteksi panel dan pembatasan akses
- 💾 **Backup & Restore**: Backup sistem lengkap
- 🔧 **Manajemen Node**: Buat dan konfigurasi node
- 🚀 **Konfigurasi Wings**: Konfigurasi daemon wings

### Fitur Lanjutan
- 🌐 **Integrasi DigitalOcean**: Rebuild droplet dan manajemen
- ☁️ **Integrasi Cloudflare**: Toggle proteksi DDoS
- 📧 **Integrasi Email**: Notifikasi backup
- 🔐 **Alat Enkripsi**: Enkripsi data dan utilitas keamanan
- 📱 **Autentikasi Pengguna**: Verifikasi pengguna multi-level

---

## 📁 Struktur Proyek

```
nexa-bot-tele/
├── index.js                  # Titik masuk utama & inisialisasi
├── start.js                  # Rutinitas startup dan handler menu
├── package.json              # Dependencies dan metadata proyek
├── package-lock.json         # Versi dependency terkunci
│
├── settings/
│   └── config.js             # Konfigurasi bot dan API keys
│
├── lib/                      # Perpustakaan inti
│   ├── license.js            # Sistem validasi lisensi
│   ├── security.js           # Fungsi keamanan & verifikasi
│   ├── function.js           # Fungsi utility
│   ├── logger.js             # Logging dan notifikasi
│   └── datavps.js            # Manajemen data VPS
│
├── menu/                     # Handler perintah
│   ├── install.js            # Perintah instalasi
│   ├── encrypt.js            # Alat enkripsi
│   ├── panel.js              # Manajemen panel
│   ├── private.js            # Fitur private/admin
│   ├── cvps.js               # Pembuatan VPS
│   ├── other.js              # Utility miscellaneous
│   └── users.js              # Manajemen pengguna
│
├── db/
│   └── users/                # Penyimpanan database pengguna
│
├── @kizaldev/
│   └── main.js               # Branding bot dan tampilan startup
│
├── backup/                   # Penyimpanan backup
├── node_modules/             # Dependencies
└── .gitignore                # File konfigurasi
```

---

## 🚀 Instalasi

### Prasyarat
- Node.js 16+ 
- npm atau yarn
- Token Bot Telegram
- Akses SSH credentials (opsional, untuk manajemen VPS)

### Langkah 1: Clone/Setup
```bash
git clone <repository-url>
cd nexa-bot-tele
npm install
```

### Langkah 2: Konfigurasi
Edit `settings/config.js`:
```javascript
module.exports = {
  botToken: "TOKEN_BOT_ANDA_DI_SINI",
  ownerId: 8317563450,
  panel: {
    url: "https://panel-anda.com",
    apiKey: "api-key-anda"
  },
  // Pengaturan tambahan...
};
```

### Langkah 3: Jalankan
```bash
# Produksi
npm start

# Pengembangan (dengan auto-reload)
npm run dev
```

---

## ⚙️ Konfigurasi

### Pengaturan config.js

```javascript
{
  // Pengaturan Bot
  botToken: "TOKEN_BOT_TELEGRAM",
  ownerId: 8317563450,
  
  // Konfigurasi Panel
  panel: {
    url: "https://panel.contoh.com",
    apiKey: "api-key-anda"
  },
  
  // Database
  database: {
    host: "localhost",
    user: "root",
    password: "password",
    database: "pterodactyl"
  },
  
  // Cloudflare (untuk proteksi DDoS)
  cfApiToken: "token-cf-anda",
  cfZoneId: "zone-id-anda",
  
  // Logging
  logEnabled: true,
  logLevel: "info"
}
```

---

## 💬 Perintah

### Perintah Umum
| Perintah | Deskripsi | Akses |
|----------|-----------|-------|
| `/start` | Mulai bot | Semua orang |
| `/cekid` | Dapatkan ID Telegram | Semua orang |
| `/help` | Tampilkan menu bantuan | Semua orang |

### Perintah Pemilik
| Perintah | Deskripsi | Akses |
|----------|-----------|-------|
| `/backup` | Buat backup sistem | Hanya pemilik |
| `/broadcast [msg]` | Kirim pesan ke semua pengguna | Hanya pemilik |
| `/setting` | Kelola pengaturan bot | Hanya pemilik |
| `/users` | Daftar semua pengguna | Hanya pemilik |
| `/ban [id]` | Blokir seorang pengguna | Hanya pemilik |

### Perintah VPS
| Perintah | Deskripsi | Format |
|----------|-----------|--------|
| `/spekvps` | Dapatkan spesifikasi VPS | `/spekvps ip,password` |
| `/cpuvps` | Cek penggunaan CPU | `/cpuvps ip,password` |
| `/rebuild` | Rebuild droplet DigitalOcean | `/rebuild apikey,dropletid` |
| `/antiddos` | Toggle proteksi DDoS | `/antiddos on/off` |

### Perintah Panel
| Perintah | Deskripsi |
|----------|-----------|
| `/installtheme` | Instalasi tema |
| `/createnode` | Buat node baru |
| `/configwings` | Konfigurasi wings |
| `/nodeinfo` | Tampilkan informasi node |

---

## 🔐 Fitur Keamanan

### Autentikasi & Kontrol Akses
- **Gate Lisensi**: Verifikasi akses berbasis token pada startup
- **Verifikasi Pemilik**: Bypass lengkap untuk ID pemilik
- **Whitelist Pengguna**: Autentikasi pengguna berbasis database
- **Pembatasan Laju**: Throttling otomatis untuk pengguna reguler

### Proteksi Identitas
- **Hashing SHA256**: Verifikasi identitas menggunakan hash kriptografi
- **Anchor Hardcoded**: Konstanta identitas yang tidak dapat diubah
- **Pengecekan Integritas Startup**: Validasi konfigurasi saat boot
- **Verifikasi Multi-Lapisan**: Titik keamanan yang saling direferensikan

### Keamanan Data
- **Tidak Ada Penyimpanan Plain-Text**: Data sensitif dienkripsi
- **Manajemen SSH Key**: Penanganan koneksi aman
- **Proteksi Token API**: Manajemen kredensial tersembunyi
- **Isolasi Data Pengguna**: Database terpisah per pengguna

### Tindakan Anti-Penyalahgunaan
- **Deteksi Banjir**: Pembatasan laju otomatis
- **Pencegahan Spam**: Throttling perintah
- **Penanganan Perintah Tidak Valid**: Penekanan error
- **Manajemen Sesi**: Timeout otomatis

---

## 🛠️ Pengembangan

### Dependencies Proyek

**Runtime**
- `node-telegram-bot-api`: Klien API bot Telegram
- `axios`: Klien HTTP untuk permintaan API
- `ssh2`: Perpustakaan koneksi SSH
- `mysql2`: Konektor database
- `bcrypt`: Hashing password

**Utilitas**
- `chalk`: Styling output konsol
- `pino`: Framework logging
- `luxon`: Penanganan tanggal/waktu
- `qrcode`: Pembuatan kode QR
- `archiver`: Kompresi file
- `crypto-random-string`: Pembuatan random aman

**Alat Pengembangan**
- `nodemon`: Auto-reload pada perubahan file

### Menjalankan di Pengembangan
```bash
npm run dev
```

Ini menjalankan bot dengan auto-reload ketika file berubah.

---

## 📋 Persyaratan

### Persyaratan Sistem
- Lingkungan Linux/Unix (Ubuntu 18.04+)
- Node.js 16 atau lebih tinggi
- npm 7+

### Persyaratan API
- Token Bot Telegram
- API Key Panel
- Token API DigitalOcean (opsional)
- Token API Cloudflare (opsional)

### Persyaratan Jaringan
- Akses HTTPS outbound
- SSH inbound (opsional)
- Kemampuan webhook atau polling bot

---

## 🔄 Repository GitHub

### Repository Utama
- **NEXA**: https://github.com/byy-nexa/hosting
  - Script instalasi
  - File tema
  - Template konfigurasi

### Repository Sekunder
- **KIWAMI**: https://github.com/KiwamiXq1031/installer-premium
  - Alat kustomisasi lanjutan
  - Manajemen tema
  - Script pengerasan keamanan

---

## 📝 Lisensi & Kredit

**Proyek**: ɴᴇxᴀ Bot v7.0.0  
**Pengembang**: ɴᴇxᴀ  
**Lisensi**: ISC  

Proyek ini dibangun untuk otomasi manajemen VPS dan panel.

---

## 🤝 Dukungan & Pemecahan Masalah

### Masalah Umum

**Bot tidak mau dimulai**
- Periksa bot token di config.js
- Verifikasi token lisensi benar
- Pastikan koneksi jaringan tersedia

**Perintah tidak merespons**
- Periksa whitelist/database pengguna
- Verifikasi konfigurasi ID pemilik
- Tinjau izin token bot

**Koneksi SSH gagal**
- Verifikasi alamat IP dan kredensial
- Periksa port SSH (default: 22)
- Pastikan firewall memungkinkan SSH

---

## 📚 Sumber Daya Tambahan

- Telegram Bot API: https://core.telegram.org/bots/api
- Pterodactyl Panel: https://pterodactyl.io
- Dokumentasi Node.js: https://nodejs.org/docs
- Perpustakaan SSH2: https://github.com/mscdex/ssh2

---

**Terakhir Diperbarui**: 18 Desember 2024  
**Status**: Aktif & Terawat
