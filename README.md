# UMKM Digital — Landing Page & Panel Admin (Next.js + Neon Postgres + Vercel Blob)

Aplikasi web full-stack (halaman utama `/`, direktori fitur `/fitur`, dan 16 halaman panel administrator `/admin`) yang siap dijalankan secara native di **Vercel**.

## Teknologi Utama
- **Framework:** Next.js 14 (App Router)
- **Database:** PostgreSQL (Neon Serverless Postgres)
- **Storage Upload Gambar:** Vercel Blob (`@vercel/blob`)
- **Autentikasi Admin:** JWT Session Cookie (`jose` + `bcryptjs`)

## Variabel Lingkungan (Environment Variables)
Pastikan variabel berikut terpasang di **Vercel Project Settings > Environment Variables** (atau `.env.local` saat pengembangan lokal):

```env
DATABASE_URL="postgresql://user:password@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_xxxxxxxxx"
AUTH_SECRET="random-secret-minimal-32-karakter"
```

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3100` untuk halaman utama dan `http://localhost:3100/admin/login` untuk panel admin.

## Mengelola Konten (Panel Admin)
1. Buka `/admin/login` dan masuk menggunakan akun administrator.
2. Seluruh perubahan teks, warna tema, paket harga, portofolio, partner, FAQ, maupun upload gambar logo/mockup langsung tersimpan ke database PostgreSQL dan Vercel Blob serta tampil seketika di halaman publik.
3. Untuk mengganti nama akun, username, atau password admin, buka menu **Akun Admin** (`/admin/profile`).
