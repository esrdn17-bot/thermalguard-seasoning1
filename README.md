# Thermal Camera Checking Report — Seasoning Oil 1

Sistem web monitoring suhu panel listrik berbasis **3D Digital Twin** untuk Preventive Maintenance (PM) Departemen Seasoning Oil 1 menggunakan kamera termal **FLIR C3-X**.

## URL Akses
- **Lokal:** `http://localhost:8080`
- **Publik (Read-Only, HTTPS):** `https://thermalguard-seasoning1.vercel.app`
- **Supabase Dashboard:** `https://supabase.com/dashboard/project/aknyjqesnufwnoebaovg`

## Standar Suhu Internal (PSO & PAO — 5 Tingkat)
Berlaku untuk **Pre-Process (PSO)**, **Main Process Kajiwara (PSO)**, dan **Packing (PAO)**:
- **Normal:** `< 30.0 °C` *(rentang 30.0–39.9 °C sementara dikelompokkan Normal/Transisi)*
- **Observation:** `40.0 – 49.9 °C`
- **Warning:** `50.0 – 59.9 °C` (monitor ≤ 7 hari)
- **High Risk:** `60.0 – 69.9 °C` (tindakan segera ≤ 48 jam)
- **Suhu Max / Melampaui Max:** `70.0 °C` dan `> 70.0 °C` / saturasi `> 160 °C` (Darurat / LOTO < 24 jam)

## Fitur Utama (v4.0)
- **Tampilan Analisis Khusus per Foto (Warning, High Risk, Suhu Max, Melampaui Max)** lengkap dengan viewer foto aktual dari Supabase Storage (`thermal-photos`) / Google Drive, filter area **PSO** & **PAO**, tombol navigasi **Prev / Next**, tab **Analisis & Tindakan** + **Parameter & Kalibrasi**, checklist lapangan, dan salin laporan WhatsApp per foto.
- **3D Plant Digital Twin** (drag 360° + scroll fly-through 4 babak) & **Volumetric 3D Thermal Surface**.
- **History Log & Kalender PM 2 Mingguan** + **Notifikasi Otomatis WhatsApp (Fonnte API)** setiap **Senin–Sabtu pukul 09:00 WIB** (`Asia/Jakarta`).
- **Master Data Registry 2026** (9 folder bulanan, 1.362 file).
- **Mode Read-Only Publik** (RLS `SELECT` terbuka untuk `anon`, seluruh `INSERT/UPDATE/DELETE` tetap terkunci).

## Upload & Sinkronisasi Foto Aktual FLIR 2026
```powershell
# 1. Uji akurasi suhu foto R-JPEG
python parser/verify_thermal_accuracy.py --input "D:\FLIR_2026"

# 2. Dry-run parsing & sortir area
python parser/sync_to_supabase.py --input "D:\FLIR_2026" --dry-run

# 3. Upload foto ke Supabase Storage (`thermal-photos`) + sync metadata ke database
set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
python parser/sync_to_supabase.py --input "D:\FLIR_2026"
```

## Struktur File Program
```text
C:\Projects\thermal-camera-checking-report\
├── README.md
├── .env.example
├── start-local.ps1
├── web/
│   ├── index.html
│   ├── app.js
│   ├── styles.css
│   ├── favicon.svg
│   ├── vercel.json
│   ├── package.json
│   └── api/pm-notify.js
├── parser/
│   ├── flir_2026_config.json
│   ├── parse_flir_rjpeg.py
│   ├── sync_to_supabase.py
│   ├── verify_thermal_accuracy.py
│   └── telegram_notifier.py
└── supabase/
    └── migrations/
        ├── 0001_initial_schema.sql
        ├── 0002_seed_2026_master.sql
        ├── 0003_advisor_optimizations.sql
        ├── 0004_anon_readonly_policies.sql
        ├── 0005_internal_60_70_and_schedule.sql
        └── 0006_tccr_rename_and_photo_storage.sql
```
