"""
Thermal Camera Checking Report — Seasoning Oil 1
Ingestion, Upload Foto ke Supabase Storage (`thermal-photos`), Sync & Biweekly PM Schedule Updater.

Membaca folder lokal FLIR 2026, mengekstrak metadata R-JPEG via ExifTool,
mengklasifikasikan standar suhu 5 tingkat:
  - < 30.0 °C       : NORMAL (30.0–39.9 °C sementara dianggap Normal/Transisi)
  - 40.0 – 49.9 °C  : OBSERVATION
  - 50.0 – 59.9 °C  : WARNING
  - 60.0 – 69.9 °C  : HIGH_RISK
  - = 70.0 °C       : SUHU_MAX
  - > 70.0 °C / SAT : MAX_EXCEEDED
Mengunggah foto asli ke Supabase Storage bucket `thermal-photos` agar tampil langsung di website,
lalu menyimpan metadata + tindakan lanjut (`pm_actions`) ke database Supabase.

Contoh penggunaan:
  python parser/sync_to_supabase.py --input "D:\\FLIR_2026" --dry-run
  python parser/sync_to_supabase.py --input "D:\\FLIR_2026"
"""

import argparse
import json
import os
import re
from datetime import datetime, timedelta
from pathlib import Path
import requests
from parse_flir_rjpeg import (
    CONFIG_PATH,
    classify_area_group,
    classify_status_detailed,
    extract_flir_metadata,
    to_db_status,
)

STORAGE_BUCKET = "thermal-photos"


def safe_slug(text: str) -> str:
    return re.sub(r"[^a-zA-Z0-9._-]+", "_", text).strip("_")


def recommend_actions(detailed_status: str, panel_label: str, max_c: float, is_sat: bool = False) -> tuple[str, str, str, str]:
    temp_str = f">{max_c:.1f}°C (saturasi)" if is_sat else f"{max_c:.1f}°C"
    if detailed_status == "HIGH_RISK_MAX":
        label = "MELAMPAUI SUHU MAX (>70°C)" if (is_sat or max_c > 70.0) else "SUHU MAX (70°C)"
        return (
            "P1",
            "Darurat / LOTO (< 24 Jam)",
            f"{label} ({temp_str}) pada {panel_label}. Segera lakukan verifikasi lapangan & LOTO, periksa torsi baut/lug terminal, tanda gosong/leleh isolasi, dan ukur arus per fasa dengan clamp meter.",
            "Re-scan thermal setelah perbaikan pada beban >= 70%. Koreksi emissivity kamera ke 0.85–0.90 & jarak ukur 0.5–1.0 m. Naikkan inspeksi menjadi mingguan selama 1 bulan.",
        )
    if detailed_status == "HIGH_RISK":
        return (
            "P1",
            "Segera (<= 48 Jam)",
            f"HIGH RISK 60–70°C ({temp_str}) pada {panel_label}. Jadwalkan pemeriksaan terminal, pembersihan filter ventilasi/heatsink, dan pengukuran beban arus segera sebelum menembus suhu max 70°C.",
            "Masukkan pembersihan filter & pengecekan konektor panel ke checklist PM rutin 2 minggu sekali.",
        )
    if detailed_status == "WARNING":
        return (
            "P2",
            "Monitor <= 7 Hari",
            f"WARNING 50–60°C ({temp_str}) pada {panel_label}. Jadwalkan torque-check baut terminal & pembersihan debu/uap minyak saat downtime terdekat.",
            "Pantau tren kenaikan suhu pada siklus PM 2 minggu berikutnya agar tidak naik ke >= 60°C.",
        )
    if detailed_status == "OBSERVATION":
        return (
            "P3",
            "Observasi (14 Hari)",
            f"OBSERVATION 40–50°C ({temp_str}) pada {panel_label}. Catat sebagai baseline & cek keseragaman beban antar fasa saat PM berikutnya.",
            "Lanjutkan jadwal inspeksi PM thermal kamera per 2 minggu sekali.",
        )
    return (
        "P4",
        "Rutin (14 Hari)",
        "Kondisi aman (< 40°C). Tidak diperlukan tindakan korektif.",
        "Lanjutkan jadwal inspeksi PM thermal kamera per 2 minggu sekali.",
    )


def build_payload(image_path: Path, folder_name: str, folder_year_month: str = "2026-00") -> dict:
    meta = extract_flir_metadata(image_path)
    max_c = float(meta["max_temp_c"] or 0.0)
    amb_c = float(meta["ambient_temp_c"] or 30.0)
    is_sat = max_c >= 160.0
    detailed = classify_status_detailed(max_c, is_sat)
    db_status = to_db_status(detailed)
    area_group = classify_area_group(folder_name, meta["raw_flir_notes"])
    emiss = float(meta["emissivity"] or 1.0)
    dist = float(meta["distance_m"] or 0.0)
    priority, sla, corr, prev = recommend_actions(
        detailed, meta["raw_flir_notes"] or meta["file_name"], max_c, is_sat
    )

    storage_path = f"{safe_slug(folder_year_month)}/{safe_slug(area_group)}/{safe_slug(image_path.name)}"

    return {
        "local_path": image_path,
        "storage_path": storage_path,
        "inspection": {
            "file_sha256": meta["file_sha256"],
            "file_name": meta["file_name"],
            "raw_flir_notes": meta["raw_flir_notes"],
            "captured_at": meta["captured_at"],
            "camera_model": meta["camera_model"],
            "max_temp_c": round(max_c, 2),
            "min_temp_c": round(float(meta["min_temp_c"]), 2) if meta["min_temp_c"] is not None else None,
            "spot_temp_c": round(float(meta["spot_temp_c"]), 2) if meta["spot_temp_c"] is not None else None,
            "ambient_temp_c": round(amb_c, 2),
            "is_saturated": is_sat,
            "emissivity": round(emiss, 2),
            "distance_m": round(dist, 2),
            "status": db_status,
            "calibration_flag": emiss >= 0.99 or dist == 0.0,
            "is_real_sample": True,
            "storage_path": storage_path,
        },
        "meta": {
            "source_folder": folder_name,
            "area_group": area_group,
            "detailed_status": detailed,
            "priority": priority,
            "sla_label": sla,
            "corrective_action": corr,
            "preventive_action": prev,
        },
    }


def upload_photo_to_storage(local_path: Path, storage_path: str, supabase_url: str, service_key: str) -> str:
    url = f"{supabase_url}/storage/v1/object/{STORAGE_BUCKET}/{storage_path}"
    mime = "image/jpeg" if local_path.suffix.lower() in (".jpg", ".jpeg") else "image/png"
    headers = {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
        "Content-Type": mime,
        "x-upsert": "true",
    }
    with local_path.open("rb") as f:
        resp = requests.post(url, headers=headers, data=f.read(), timeout=45)
    resp.raise_for_status()
    return f"{supabase_url}/storage/v1/object/public/{STORAGE_BUCKET}/{storage_path}"


def compute_next_pm(latest_capture_iso: str, interval_days: int = 14) -> tuple[str, str]:
    clean = latest_capture_iso.replace(":", "-", 2)
    dt = datetime.fromisoformat(clean[:10])
    due = dt + timedelta(days=interval_days)
    today = datetime.now().date()
    if today > due.date():
        reminder = "OVERDUE"
    elif (due.date() - today).days <= 3:
        reminder = "DUE_SOON"
    else:
        reminder = "SCHEDULED"
    return due.date().isoformat(), reminder


def push_to_supabase(payload: dict, supabase_url: str, service_key: str, upload_photo: bool = True) -> None:
    if upload_photo:
        public_url = upload_photo_to_storage(
            payload["local_path"], payload["storage_path"], supabase_url, service_key
        )
        payload["inspection"]["photo_url"] = public_url

    headers = {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=representation",
    }
    resp = requests.post(
        f"{supabase_url}/rest/v1/thermal_inspections?on_conflict=file_sha256",
        headers=headers,
        data=json.dumps(payload["inspection"]),
        timeout=20,
    )
    resp.raise_for_status()
    rows = resp.json()
    if rows and payload["meta"]["detailed_status"] in ("HIGH_RISK_MAX", "HIGH_RISK", "WARNING", "OBSERVATION"):
        action_body = {
            "inspection_id": rows[0]["id"],
            "priority": payload["meta"]["priority"],
            "sla_label": payload["meta"]["sla_label"],
            "corrective_action": payload["meta"]["corrective_action"],
            "preventive_action": payload["meta"]["preventive_action"],
            "pic_role": "Maintenance Engineering",
            "action_status": "OPEN" if payload["meta"]["detailed_status"] != "OBSERVATION" else "CLOSED",
        }
        requests.post(
            f"{supabase_url}/rest/v1/pm_actions",
            headers={**headers, "Prefer": "return=minimal"},
            data=json.dumps(action_body),
            timeout=20,
        ).raise_for_status()


def main():
    parser = argparse.ArgumentParser(description="Sync FLIR C3-X 2026 R-JPEG photos & images to Supabase")
    parser.add_argument("--input", required=True, help="Root folder lokal hasil download FLIR Ignite 2026")
    parser.add_argument("--dry-run", action="store_true", help="Tampilkan hasil parsing tanpa upload")
    parser.add_argument("--no-photo-upload", action="store_true", help="Skip upload file gambar ke Supabase Storage")
    args = parser.parse_args()

    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    allowed_folders = {f["flir_name"].lower(): f for f in cfg["folders"]}
    supabase_url = os.environ.get("SUPABASE_URL", cfg["supabase"]["url"])
    service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

    root = Path(args.input)
    if not root.exists():
        raise SystemExit(f"ERROR: Folder input tidak ditemukan: {root}")

    processed = 0
    latest_date = None
    for img in sorted(root.rglob("*")):
        if img.suffix.lower() not in (".jpg", ".jpeg"):
            continue
        rel_folder = img.parent.name.lower()
        if "2026" not in rel_folder and rel_folder not in allowed_folders and "2026" not in str(img.parent):
            continue
        ym = allowed_folders.get(rel_folder, {}).get("year_month", "2026-00")
        payload = build_payload(img, img.parent.name, ym)
        processed += 1
        cap = payload["inspection"]["captured_at"]
        if cap and (latest_date is None or cap > latest_date):
            latest_date = cap
        print(
            f"[{payload['meta']['detailed_status']:13s}] {payload['meta']['area_group']:21s} | "
            f"{img.name} | Max={payload['inspection']['max_temp_c']}C | Notes='{payload['inspection']['raw_flir_notes']}'"
        )
        if not args.dry_run:
            if not service_key:
                raise SystemExit("ERROR: Set SUPABASE_SERVICE_ROLE_KEY terlebih dahulu.")
            push_to_supabase(payload, supabase_url, service_key, upload_photo=not args.no_photo_upload)

    print(f"Selesai memproses {processed} file R-JPEG tahun 2026.")
    if latest_date:
        due, rem = compute_next_pm(latest_date, 14)
        print(f"Jadwal PM 2 minggu berikutnya: {due} (Status: {rem})")


if __name__ == "__main__":
    main()
