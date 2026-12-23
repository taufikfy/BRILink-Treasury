# Trezva

Aplikasi manajemen kas operasional **BRILink Multi-Cabang (1 Rekening Pusat)** berbasis **Web, Android, dan iOS** dengan **Supabase Realtime**, **Atomic Row Locking**, **Analisis Laba/Rugi Bulanan & Tahunan**, serta **AI Command Center (Gemini API)**.

## Tech Stack
- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4 + React Router
- **Mobile Native:** Capacitor (`Trezva`) untuk Android & iOS
- **Backend & Database:** Supabase (PostgreSQL + Auth + RLS + Realtime + Edge Functions)
- **AI Engine:** Supabase Edge Function + Gemini API (`gemini-flash-lite-latest`)

## Fitur Utama
- **Neraca Likuiditas Terpusat:** `Saldo Rekening Pusat + Total Uang CASH Cabang = Total Saldo Akhir`
- **Multi-Role & Isolasi Cabang (RLS):** Role `Owner` (akses penuh) dan `Admin Cabang` (terkunci per cabang)
- **Input Cepat Tim Lapangan:** Auto-Fill Fee BRILink, tombol nominal cepat, preset Pulsa/Token, cetak struk thermal, dan **Kalkulator Cek Fisik Laci (Rekonsiliasi Shift)**
- **Arsip Tutup Buku & Laba/Rugi:** Arsip otomatis saat Tutup Buku Harian + grafik & peringkat laba/rugi Bulanan & Tahunan + **Cetak Laporan Tabel Resmi A4** & Export CSV
- **AI Command Center (Owner):** Audit & Anti-Fraud, Prediksi Likuiditas Drop Cash/Setor, dan AI Asisten Laporan Live

## Setup Lokal
```bash
git clone https://github.com/taufikfy/Trezva.git
cd Trezva
npm install
cp .env.example .env.local
# Isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY (atau biarkan kosong untuk Mode Demo Lokal)
npm run dev
```

## Build Production & Mobile
```bash
npm run build
npm run cap:sync
npm run cap:android
```
