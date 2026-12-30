"""
ThermalGuard Seasoning Oil 1 — Auto-Organizer Foto FLIR Ignite 2026
Mengelompokkan foto R-JPEG hasil download folder berakhiran "2026" dari FLIR Ignite
ke struktur folder area yang sama dengan Google Drive:
  PROJECT WEB-BASED THERMAL CAMERA MONITORING/2026_THERMAL_CAMERA_ARCHIVE/
    ├── 01_PRE_PROCESS_PSO/
    ├── 02_MAIN_PROCESS_KAJIWARA_PSO/
    ├── 03_PACKING_PAO/
    └── 04_MIXED_TO_SORT_2026/

Penggunaan:
  python parser/organize_flir_2026.py --input "D:\\FLIR_DOWNLOAD" --output "D:\\2026_THERMAL_CAMERA_ARCHIVE" --dry-run
  python parser/organize_flir_2026.py --input "D:\\FLIR_DOWNLOAD" --output "G:\\My Drive\\PROJECT WEB-BASED THERMAL CAMERA MONITORING\\2026_THERMAL_CAMERA_ARCHIVE"
"""

import argparse
import csv
import shutil
from pathlib import Path

from parse_flir_rjpeg import (
    classify_area_group,
    classify_status_detailed,
    extract_flir_metadata,
)

AREA_FOLDER_MAP = {
    "PRE_PROCESS": "01_PRE_PROCESS_PSO",
    "MAIN_PROCESS_KAJIWARA": "02_MAIN_PROCESS_KAJIWARA_PSO",
    "PACKING": "03_PACKING_PAO",
    "MIXED_TBD": "04_MIXED_TO_SORT_2026",
}


def main() -> None:
    parser = argparse.ArgumentParser(description="Kelompokkan folder FLIR 2026 berdasarkan area panel.")
    parser.add_argument("--input", required=True, help="Folder lokal hasil ekstrak download dari FLIR Ignite Library")
    parser.add_argument("--output", required=True, help="Folder tujuan terstruktur (bisa langsung di Google Drive for Desktop)")
    parser.add_argument("--move", action="store_true", help="Pindahkan file (default: copy agar file asli tetap aman)")
    parser.add_argument("--dry-run", action="store_true", help="Simulasi tanpa menyalin/memindahkan file")
    args = parser.parse_args()

    src_root = Path(args.input)
    dst_root = Path(args.output)
    if not src_root.exists():
        raise SystemExit(f"ERROR: Folder input tidak ditemukan: {src_root}")

    rows = []
    counts = {v: 0 for v in AREA_FOLDER_MAP.values()}
    for img in sorted(src_root.rglob("*")):
        if img.suffix.lower() not in (".jpg", ".jpeg"):
            continue
        parent_name = img.parent.name
        if "2026" not in parent_name and "2026" not in str(img.parent):
            continue
        try:
            meta = extract_flir_metadata(img)
            raw_notes = meta["raw_flir_notes"]
            panel_label = meta["panel_label"]
            max_c = float(meta["max_temp_c"] or 0.0)
            status = classify_status_detailed(max_c, max_c >= 160.0)
        except Exception:
            raw_notes = ""
            panel_label = img.stem
            max_c = 0.0
            status = "UNKNOWN"

        area_key = classify_area_group(parent_name, raw_notes)
        target_bucket = AREA_FOLDER_MAP.get(area_key, "04_MIXED_TO_SORT_2026")
        target_dir = dst_root / target_bucket / parent_name
        target_path = target_dir / img.name
        counts[target_bucket] += 1

        print(f"[{target_bucket}] {parent_name}/{img.name} -> {panel_label} ({max_c:.1f}C, {status})")
        rows.append({
            "source_folder": parent_name,
            "file_name": img.name,
            "panel_label": panel_label,
            "area_bucket": target_bucket,
            "max_temp_c": max_c,
            "status": status,
            "raw_notes": raw_notes,
        })

        if not args.dry_run:
            target_dir.mkdir(parents=True, exist_ok=True)
            if args.move:
                shutil.move(str(img), str(target_path))
            else:
                shutil.copy2(str(img), str(target_path))

    if not args.dry_run and rows:
        dst_root.mkdir(parents=True, exist_ok=True)
        manifest = dst_root / "manifest_grouping_2026.csv"
        with manifest.open("w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
            writer.writeheader()
            writer.writerows(rows)
        print(f"Manifest disimpan ke: {manifest}")

    print("\nRingkasan Pengelompokan 2026:")
    for bucket, total in counts.items():
        print(f"  - {bucket}: {total} file")


if __name__ == "__main__":
    main()
