# UMKM Digital — Modern Landing Page & CMS Admin Panel
### Ready to Deploy on Vercel (Next.js 14 App Router + PostgreSQL + Vercel Blob)

Aplikasi web modern full-stack siap produksi untuk kebutuhan Landing Page UMKM / Digital Agency / Top-Up Store dengan panel manajemen konten (CMS) lengkap dan siap di-deploy langsung ke **Vercel**.

---

## 🌟 Fitur Utama

- **100% Dinamis & Terintegrasi Database**:
  - Halaman Beranda (`/`) & Direktori Fitur (`/fitur`).
  - Halaman Penuh Testimoni Klien (`/testimoni`).
  - 16 Halaman Manajemen Admin Panel (`/admin`).
- **Sistem Ulasan / Testimoni Klien**:
  - Grid testimoni di beranda menampilkan maksimal 9 ulasan dengan tombol interaktif *"Lihat Testimoni Lainnya &rarr;"*.
  - Modal pengiriman ulasan langsung dari publik (`/#ulasan`).
  - Manajemen penuh di `/admin/reviews` (tambah, edit, hapus komentar negatif/spam, bintang rating 1–5, foto profil, badge terverifikasi).
- **Keamanan Tingkat Tinggi (Security Hardened)**:
  - Proteksi Brute-Force & Rate Limiting pada login admin dan submit ulasan (PostgreSQL + memory fallback).
  - Sanitasi berkas SVG dari serangan Stored XSS sebelum di-upload.
  - HTTP Security Headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, dll).
  - Enkripsi password dengan `bcryptjs` dan autentikasi sesi JWT Cookie (`jose`).
- **Desain & Responsif**:
  - Dark Mode & Light Mode switchable.
  - Responsif sempurna di semua resolusi layar (Mobile 375px/390px, Tablet, hingga Desktop 4K).
  - Vector SVG branding & zero visual overflow.

---

## 🔑 Kredensial Default Administrator

- **URL Login Admin**: `/admin/login` (atau `https://domain-anda.vercel.app/admin/login`)
- **Username Default**: `admin`
- **Password Default**: `admin123`

> **Catatan:** Setelah berhasil masuk pertama kali, silakan ubah kata sandi di menu **Akun Admin** (`/admin/profile`).

---

## 📦 Struktur Berkas Proyek

```text
├── app/                  # Next.js App Router (Halaman publik, admin, dan API routes)
│   ├── admin/            # 16 Halaman CMS Administrator
│   ├── api/              # Endpoint API publik & proteksi rate limiting
│   ├── components/       # Komponen UI (Header, Footer, Dark/Light Mode, Modal)
│   ├── fitur/            # Direktori Fitur Lengkap
│   ├── testimoni/        # Halaman Penuh Seluruh Ulasan Klien
│   ├── layout.js         # Root Layout
│   └── page.js           # Beranda Landing Page
├── lib/                  # Logika backend, koneksi DB, JWT Auth, Sanitasi & Rate Limit
├── public/               # Aset statis (SVG logo, icons, favicon)
├── database_postgres.sql # Skrip Skema & Data Awal Database (PostgreSQL)
├── .env.example          # Template konfigurasi environment variables
├── next.config.js        # Konfigurasi Next.js & HTTP Security Headers
├── middleware.js         # Route guard proteksi sesi admin
└── package.json          # Dependensi proyek
```

---

## 🚀 Panduan Setup & Deploy ke Vercel

### 1. Setup Database PostgreSQL
Proyek ini mendukung provider PostgreSQL serverless mana pun (Neon, Supabase, Railway, atau Vercel Postgres).
1. Buat database baru di **Neon.tech** (gratis) atau Supabase.
2. Buka menu **SQL Editor**.
3. Buka berkas `database_postgres.sql`, salin seluruh isinya, tempel ke SQL Editor, lalu jalankan (**Run**). Seluruh tabel dan data awal toko otomatis terisi.
4. Salin **Connection String** database Anda (misal: `postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require`).

### 2. Deploy ke Vercel
1. Unggah source code ini ke repositori **GitHub** (atau deploy via Vercel CLI).
2. Di dashboard **Vercel**, klik **Add New... > Project**, lalu pilih repositori proyek ini.
3. Masuk ke tab **Storage** di Vercel:
   - Buat store baru: **Vercel Blob**.
   - Hubungkan Blob tersebut ke project ini (otomatis mengisi variabel `BLOB_READ_WRITE_TOKEN`).
4. Masuk ke **Settings > Environment Variables**, tambahkan:
   - `DATABASE_URL`: Masukkan connection string PostgreSQL dari langkah 1.
   - `AUTH_SECRET`: String acak minimal 32 karakter (misal: `9ac9ca12caadcaad744626b43448d6cd32c3e62e452611f8`).
5. Klik **Deploy**. Website Anda langsung aktif dan live!

---

## 💻 Menjalankan di Komputer Lokal (Localhost)

```bash
# 1. Install dependensi
npm install

# 2. Buat file konfigurasi lokal
cp .env.example .env.local

# 3. Jalankan server pengembangan
npm run dev
```

Buka peramban di `http://localhost:3100`.
Akses admin di `http://localhost:3100/admin/login`.
