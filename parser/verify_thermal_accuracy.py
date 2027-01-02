"""
Thermal Camera Checking Report — Seasoning Oil 1 — Trial & Audit Akurasi Suhu FLIR R-JPEG (2026)
Fungsi:
  1. Membaca metadata radiometrik asli dari seluruh foto FLIR (.jpg) via ExifTool.
  2. Membandingkan berbagai tag suhu (ImageTemperatureMax, Box1MaxTemperature, Spot1Temperature)
     untuk mendeteksi potensi selisih / saturasi / parameter kalibrasi default.
  3. Menandai risiko akurasi:
       - EMISSIVITY_DEFAULT (>= 0.99)
       - DISTANCE_ZERO (== 0.0 m)
       - SATURATED (>= 160.0 °C batas atas FLIR C3-X)
       - MISSING_NOTES (field Notes kosong)
  4. Mengklasifikasikan hasil berdasarkan Standar Suhu 5 Tingkat terbaru:
       <30°C Normal | 30–39.9°C Normal (Transisi) | 40–49.9°C Observation |
       50–59.9°C Warning | 60–69.9°C High Risk | >=70°C Suhu Max
  5. Menghasilkan laporan CSV: accuracy_report_2026.csv

Cara menjalankan setelah foto 2026 selesai diunduh ke PC:
  python parser/verify_thermal_accuracy.py --input "D:\\FLIR_2026"
"""

import argparse
import csv
import json
import subprocess
from pathlib import Path

from parse_flir_rjpeg import find_exiftool


def classify_5tier(max_c: float, is_saturated: bool = False) -> str:
    if is_saturated or max_c >= 70.0:
        return "SUHU_MAX (>=70C)"
    if max_c >= 60.0:
        return "HIGH_RISK (60-69.9C)"
    if max_c >= 50.0:
        return "WARNING (50-59.9C)"
    if max_c >= 40.0:
        return "OBSERVATION (40-49.9C)"
    if max_c >= 30.0:
        return "NORMAL_TRANSISI (30-39.9C)"
    return "NORMAL (<30C)"


def detect_area(folder_name: str, notes: str) -> str:
    text = f"{folder_name} {notes}".upper()
    if any(k in text for k in ("PACKING", "PAO", "FT 58", "FT58")):
        return "PACKING (PAO)"
    if any(k in text for k in ("KAJIWARA", "KETTLE", "SSR", "STG 16", "STORAGE TANK")):
        return "MAIN_PROCESS_KAJIWARA (PSO)"
    if any(k in text for k in ("PRE-PROCESS", "PRE PROCESS", "MIXER", "GUDANG", "PSO")):
        return "PRE_PROCESS (PSO)"
    return "MIXED_TBD"


def inspect_image(img_path: Path, exiftool_bin: str) -> dict:
    cmd = [exiftool_bin, "-j", "-n", str(img_path)]
    out = subprocess.check_output(cmd, text=True, encoding="utf-8", errors="replace")
    raw = json.loads(out)[0]

    img_max = raw.get("ImageTemperatureMax")
    box_max = raw.get("Box1MaxTemperature")
    spot_1 = raw.get("Spot1Temperature")
    amb = raw.get("AtmosphericTemperature")
    emiss = raw.get("Emissivity")
    dist = raw.get("SubjectDistance")
    notes = (raw.get("UserComment") or raw.get("ImageDescription") or "").strip()

    chosen_max = box_max if box_max is not None else (img_max if img_max is not None else spot_1)
    max_val = float(chosen_max) if chosen_max is not None else None
    is_sat = max_val is not None and max_val >= 160.0

    flags = []
    if max_val is None:
        flags.append("NO_THERMAL_TAG")
    if is_sat:
        flags.append("SATURATED_OVER_160C")
    if emiss is not None and float(emiss) >= 0.99:
        flags.append("EMISSIVITY_DEFAULT_1.00")
    if dist is not None and float(dist) == 0.0:
        flags.append("DISTANCE_DEFAULT_0.0m")
    if not notes:
        flags.append("MISSING_NOTES")
    if img_max is not None and box_max is not None and abs(float(img_max) - float(box_max)) > 5.0:
        flags.append("DELTA_IMG_VS_BOX_GT_5C")

    return {
        "file_name": img_path.name,
        "folder": img_path.parent.name,
        "area_detected": detect_area(img_path.parent.name, notes),
        "captured_at": raw.get("DateTimeOriginal", ""),
        "camera_model": raw.get("Model", ""),
        "notes_flir": notes,
        "img_temp_max_c": round(float(img_max), 2) if img_max is not None else "",
        "box1_max_c": round(float(box_max), 2) if box_max is not None else "",
        "spot1_c": round(float(spot_1), 2) if spot_1 is not None else "",
        "ambient_c": round(float(amb), 2) if amb is not None else "",
        "emissivity": round(float(emiss), 2) if emiss is not None else "",
        "distance_m": round(float(dist), 2) if dist is not None else "",
        "status_5tier": classify_5tier(max_val, is_sat) if max_val is not None else "NO_DATA",
        "accuracy_flags": "; ".join(flags) if flags else "OK",
    }


def main():
    parser = argparse.ArgumentParser(description="Audit akurasi pembacaan suhu foto FLIR R-JPEG 2026")
    parser.add_argument("--input", required=True, help="Folder lokal berisi foto FLIR (.jpg)")
    parser.add_argument("--output", default="accuracy_report_2026.csv", help="Nama file laporan CSV")
    args = parser.parse_args()

    root = Path(args.input)
    if not root.exists():
        raise SystemExit(f"ERROR: Folder tidak ditemukan: {root}")

    exiftool_bin = find_exiftool()
    jpgs = sorted(p for p in root.rglob("*") if p.suffix.lower() in (".jpg", ".jpeg"))
    if not jpgs:
        print(f"Tidak ada file .jpg ditemukan di {root}. Unduh folder 2026 dari FLIR Ignite terlebih dahulu.")
        return

    rows = []
    flag_counts = {}
    status_counts = {}
    for img in jpgs:
        row = inspect_image(img, exiftool_bin)
        rows.append(row)
        status_counts[row["status_5tier"]] = status_counts.get(row["status_5tier"], 0) + 1
        for fl in row["accuracy_flags"].split("; "):
            flag_counts[fl] = flag_counts.get(fl, 0) + 1

    out_path = Path(args.output)
    with out_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    print(f"=== LAPORAN AKURASI SUHU FLIR ({len(rows)} FOTO) ===")
    print("Distribusi Status 5 Tingkat:")
    for k, v in sorted(status_counts.items()):
        print(f"  - {k}: {v} foto")
    print("Audit Bendera Akurasi / Kalibrasi:")
    for k, v in sorted(flag_counts.items(), key=lambda kv: -kv[1]):
        print(f"  - {k}: {v} foto")
    print(f"Laporan CSV tersimpan di: {out_path.resolve()}")


if __name__ == "__main__":
    main()
