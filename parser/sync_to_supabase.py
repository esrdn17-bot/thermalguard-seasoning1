"""
ThermalGuard Seasoning Oil 1 — Ingestion, Sync, Biweekly PM Schedule & Telegram Notifier
Membaca folder lokal FLIR 2026, mengekstrak metadata R-JPEG via ExifTool,
mengklasifikasikan standar internal 5 tingkat (<30 Normal, 40-50 Observation,
50-60 Warning, 60-70 High Risk, >=70 Suhu Max), menghitung jadwal PM (+14 hari),
mengirim ke Supabase, dan memicu alert Telegram otomatis.

Contoh penggunaan:
  python parser/sync_to_supabase.py --input "D:\\FLIR_2026" --dry-run
  python parser/sync_to_supabase.py --input "D:\\FLIR_2026" --notify
"""

import argparse
import json
import os
from datetime import datetime, timedelta
from pathlib import Path
import requests

from parse_flir_rjpeg import (
    CONFIG_PATH,
    HIGH_MIN_C,
    MAX_LIMIT_C,
    OBS_MIN_C,
    WARN_MIN_C,
    classify_area_group,
    classify_status_detailed,
    extract_flir_metadata,
    to_db_status,
)
from telegram_notify import notify_thermal_findings


def recommend_actions(detailed_status: str, panel_label: str, max_c: float) -> tuple[str, str, str, str]:
    if detailed_status == "HIGH_RISK_MAX":
        return (
            "P1",
            "Darurat / LOTO (< 24 Jam)",
            f"SUHU MAX ({max_c:.1f}°C >= {MAX_LIMIT_C:.0f}°C) pada {panel_label}. Segera verifikasi lapangan & LOTO, cek torsi baut/lug terminal, tanda gosong/leleh, dan ukur arus per fasa.",
            "Re-scan thermal setelah perbaikan pada beban operasi normal. Koreksi emissivity kamera ke 0.85–0.92 & jarak ukur 0.5–1.0 m.",
        )
    if detailed_status == "HIGH_RISK":
        return (
            "P1",
            "Segera (<= 48 Jam)",
            f"HIGH RISK ({max_c:.1f}°C berada di {HIGH_MIN_C:.0f}–{MAX_LIMIT_C:.0f}°C) pada {panel_label}. Jadwalkan inspeksi & pembersihan segera sebelum mencapai suhu max {MAX_LIMIT_C:.0f}°C.",
            "Pantau ketat & koreksi emissivity ke 0.85–0.92 saat re-scan.",
        )
    if detailed_status == "WARNING":
        return (
            "P2",
            "Monitor <= 7 Hari",
            f"WARNING ({max_c:.1f}°C berada di {WARN_MIN_C:.0f}–{HIGH_MIN_C:.0f}°C) pada {panel_label}. Jadwalkan pemeriksaan konektor, pembersihan debu/residu minyak, dan torque-check saat downtime terdekat.",
            "Pantau tren suhu pada siklus PM 2 minggu berikutnya agar tidak naik ke > 60°C.",
        )
    if detailed_status == "OBSERVATION":
        return (
            "P3",
            "Observasi (14 Hari)",
            f"OBSERVATION ({max_c:.1f}°C berada di {OBS_MIN_C:.0f}–{WARN_MIN_C:.0f}°C) pada {panel_label}. Catat sebagai baseline & cek keseragaman beban fasa R-S-T.",
            "Lanjutkan pemantauan rutin PM per 2 minggu.",
        )
    return (
        "P4",
        "Rutin (14 Hari)",
        "Kondisi aman (< 30°C Normal; rentang 30–39.9°C sementara dikelompokkan Normal). Tidak diperlukan tindakan korektif.",
        "Lanjutkan jadwal inspeksi PM thermal kamera per 2 minggu sekali.",
    )


def build_payload(image_path: Path, folder_name: str) -> dict:
    meta = extract_flir_metadata(image_path)
    max_c = float(meta["max_temp_c"] or 0.0)
    amb_c = float(meta["ambient_temp_c"] or 30.0)
    is_sat = max_c >= 160.0
    detailed = classify_status_detailed(max_c, is_sat)
    db_status = to_db_status(detailed)
    area_group = classify_area_group(folder_name, meta["raw_flir_notes"])
    emiss = float(meta["emissivity"] or 1.0)
    dist = float(meta["distance_m"] or 0.0)
    panel_label = meta["panel_label"] or meta["file_name"]
    priority, sla, corr, prev = recommend_actions(detailed, panel_label, max_c)

    return {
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
        },
        "meta": {
            "source_folder": folder_name,
            "area_group": area_group,
            "panel_label": panel_label,
            "detailed_status": detailed,
            "priority": priority,
            "sla_label": sla,
            "corrective_action": corr,
            "preventive_action": prev,
        },
    }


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


def push_to_supabase(payload: dict, supabase_url: str, service_key: str) -> None:
    headers = {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
        "Content-Type": "application/json",
        "Prefer": "resolution=ignore-duplicates,return=representation",
    }
    resp = requests.post(
        f"{supabase_url}/rest/v1/thermal_inspections",
        headers=headers,
        data=json.dumps(payload["inspection"]),
        timeout=20,
    )
    resp.raise_for_status()
    rows = resp.json()
    if rows and payload["inspection"]["status"] in ("CRITICAL", "WARNING"):
        action_body = {
            "inspection_id": rows[0]["id"],
            "priority": payload["meta"]["priority"],
            "sla_label": payload["meta"]["sla_label"],
            "corrective_action": payload["meta"]["corrective_action"],
            "preventive_action": payload["meta"]["preventive_action"],
            "pic_role": "Maintenance Engineering",
            "action_status": "OPEN",
        }
        requests.post(
            f"{supabase_url}/rest/v1/pm_actions",
            headers={**headers, "Prefer": "return=minimal"},
            data=json.dumps(action_body),
            timeout=20,
        ).raise_for_status()


def main():
    try:
        from dotenv import load_dotenv
        load_dotenv()
    except ImportError:
        pass

    parser = argparse.ArgumentParser(description="Sync FLIR C3-X 2026 R-JPEG photos to Supabase + Telegram alerts")
    parser.add_argument("--input", required=True, help="Root folder lokal hasil FLIR Ignite Sync / Drive 2026")
    parser.add_argument("--dry-run", action="store_true", help="Tampilkan hasil parsing tanpa upload ke Supabase")
    parser.add_argument("--notify", action="store_true", help="Kirim notifikasi Telegram bila ada Warning/High Risk/Overdue/Upcoming")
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
    alert_findings = []
    for img in sorted(root.rglob("*.jpg")):
        rel_folder = img.parent.name.lower()
        if "2026" not in rel_folder and rel_folder not in allowed_folders:
            continue
        payload = build_payload(img, img.parent.name)
        processed += 1
        cap = payload["inspection"]["captured_at"]
        if cap and (latest_date is None or cap > latest_date):
            latest_date = cap
        detailed = payload["meta"]["detailed_status"]
        if detailed in ("WARNING", "HIGH_RISK", "HIGH_RISK_MAX"):
            alert_findings.append({
                "file_name": payload["inspection"]["file_name"],
                "panel_label": payload["meta"]["panel_label"],
                "area_group": payload["meta"]["area_group"],
                "max_temp_c": payload["inspection"]["max_temp_c"],
                "is_saturated": payload["inspection"]["is_saturated"],
                "detailed_status": detailed,
            })
        print(
            f"[{detailed:13s}] {payload['meta']['area_group']:21s} | "
            f"{img.name} | {payload['meta']['panel_label']} | Max={payload['inspection']['max_temp_c']}C"
        )
        if not args.dry_run:
            if not service_key:
                raise SystemExit("ERROR: Set SUPABASE_SERVICE_ROLE_KEY terlebih dahulu.")
            push_to_supabase(payload, supabase_url, service_key)

    print(f"Selesai memproses {processed} file R-JPEG tahun 2026. Temuan Warning/High Risk: {len(alert_findings)}.")
    due, rem = (None, None)
    if latest_date:
        due, rem = compute_next_pm(latest_date, 14)
        print(f"Jadwal PM 2 minggu berikutnya: {due} (Status: {rem})")

    if args.notify:
        sent = notify_thermal_findings(alert_findings, due, rem)
        print("Notifikasi Telegram terkirim." if sent else "Tidak ada notifikasi Telegram yang dikirim.")


if __name__ == "__main__":
    main()
