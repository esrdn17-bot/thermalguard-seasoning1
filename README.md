# ThermalGuard — Seasoning Oil 1

Sistem web monitoring suhu panel listrik berbasis **3D Digital Twin** untuk Preventive Maintenance (PM) Departemen Seasoning Oil 1 menggunakan kamera termal **FLIR C3-X**.

## URL Akses & Folder Google Drive
- **Lokal:** `http://localhost:8080`
- **Publik (Read-Only, HTTPS):** `https://thermalguard-seasoning1.vercel.app`
- **Supabase Dashboard:** `https://supabase.com/dashboard/project/aknyjqesnufwnoebaovg`
- **Arsip 2026 Google Drive (`PROJECT WEB-BASED THERMAL CAMERA MONITORING`):**
  - `2026_THERMAL_CAMERA_ARCHIVE`: `https://drive.google.com/drive/folders/1ZHLrgFazDhEmdT_QpAJ88-H-RHy8XzT0`
    - `01_PRE_PROCESS_PSO`: `1MENfIEZKGbisC-AmcDuMCIn4l517R909`
    - `02_MAIN_PROCESS_KAJIWARA_PSO`: `1hRnuGxz-e2_uEjzNq4_F4ASO5tLCZmr6`
    - `03_PACKING_PAO`: `11VjsqwiJyWl1MLr4uyRhLpfqa2PWjhiP`
    - `04_MIXED_TO_SORT_2026`: `1TzeCtAIVsR3MYKxqygY1VGu9lW39d_qh`

## Standar Suhu Internal Terbaru (5 Tingkat)
- **Normal:** `< 30.0 °C` *(rentang transisi `30.0–39.9 °C` sementara dikelompokkan Normal)*
- **Observation:** `40.0 – 49.9 °C`
- **Warning:** `50.0 – 59.9 °C` (monitor ≤ 7 hari)
- **High Risk:** `60.0 – 69.9 °C` (tindakan segera ≤ 48 jam)
- **Suhu Max (High Risk / Kritis):** `≥ 70.0 °C` (LOTO / tindakan darurat `< 24 jam`)

## Sistem Notifikasi Otomatis (Telegram Bot — Paling Mudah & Gratis)
Notifikasi dikirim otomatis untuk **3 pemicu**:
1. **Hasil foto berstatus `WARNING` (50–60°C), `HIGH RISK` (60–70°C), dan `SUHU MAX` (≥70°C)**
2. **Jadwal PM yang terlewat (`OVERDUE`)**
3. **Jadwal PM yang akan datang (`UPCOMING`, H-3 s/d H-0)**

Dua jalur pemicu:
- **Harian 08:00 WIB otomatis**: `web/api/pm-notify.js` dijalankan oleh **Vercel Schedules** (`web/vercel.json`).
- **Real-time saat sync foto baru**: `python parser/sync_to_supabase.py --input "D:\FLIR_2026" --notify`.
- **Manual / fallback di UI (Section 04)**: Preview pesan Telegram, Salin, **Kirim via WhatsApp ↗** (`wa.me`), dan **Unduh Kalender `.ics`**.

### Langkah Aktivasi Bot Telegram (~2 Menit)
1. Cari **`@BotFather`** di Telegram → `/newbot` → simpan **`TELEGRAM_BOT_TOKEN`**.
2. Kirim `/start` ke bot (atau masukkan ke grup teknisi) → buka `https://api.telegram.org/bot<TOKEN>/getUpdates` → salin `chat.id` sebagai **`TELEGRAM_CHAT_ID`**.
3. Masukkan kedua variabel di **Vercel Dashboard → `thermalguard-seasoning1` → Settings → Environment Variables** (Production) dan `.env` lokal.
4. Uji lokal: `python parser/telegram_notify.py --test`.
5. Deploy dari folder `web\`: `vercel --prod`.

## Pengelompokan Foto FLIR Ignite 2026
1. Unduh & ekstrak folder berakhiran `2026` dari `https://ignite.flir.com/library`.
2. Jalankan pengelompokan otomatis:
   ```powershell
   python parser/organize_flir_2026.py --input "D:\FLIR_DOWNLOAD" --output "D:\2026_THERMAL_CAMERA_ARCHIVE"
   ```
3. Unggah hasil folder `01_PRE_PROCESS_PSO`, `02_MAIN_PROCESS_KAJIWARA_PSO`, `03_PACKING_PAO`, dan `04_MIXED_TO_SORT_2026` ke **`PROJECT WEB-BASED THERMAL CAMERA MONITORING/2026_THERMAL_CAMERA_ARCHIVE`** di Google Drive.
4. Sync metadata & kirim alert Telegram otomatis:
   ```powershell
   python parser/sync_to_supabase.py --input "D:\2026_THERMAL_CAMERA_ARCHIVE" --notify
   ```
