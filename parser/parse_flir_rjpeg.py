"""
ThermalGuard Seasoning Oil 1 — FLIR C3-X R-JPEG Parser
Standar Suhu Internal Terbaru (Pre-Process, Main Process Kajiwara, Packing):
  - < 30.0 °C       : NORMAL        (30.0–39.9 °C sementara dianggap Aman/Normal)
  - 40.0 – 49.9 °C  : OBSERVATION   (pantau rutin)
  - 50.0 – 59.9 °C  : WARNING       (tindak lanjut <= 7 hari)
  - 60.0 – 69.9 °C  : HIGH_RISK     (tindakan segera < 24–48 jam)
  - >= 70.0 °C      : HIGH_RISK_MAX (suhu max / LOTO segera < 24 jam)
"""

import hashlib
import json
import subprocess
from pathlib import Path

CONFIG_PATH = Path(__file__).parent / "flir_2026_config.json"

NORMAL_MAX_C = 30.0
OBS_MIN_C = 40.0
WARN_MIN_C = 50.0
HIGH_MIN_C = 60.0
MAX_LIMIT_C = 70.0

# Pemetaan nama/keterangan panel yang sudah diperbarui
PANEL_CAPTION_MAP = {
    "kajiwara kettle 1": "Panel Kajiwara 1",
    "kajiwara kettle 2": "Panel Kajiwara 2",
    "storage tank stg 16": "Panel Storage Tank Kajiwara",
    "stg 16": "Panel Storage Tank Kajiwara",
    "panel stg 16": "Panel Storage Tank Kajiwara",
    "packing line 1": "Panel Mesin Packing FT 58",
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def find_exiftool() -> str:
    default_win = Path.home() / "AppData" / "Local" / "Programs" / "ExifTool" / "ExifTool.exe"
    return str(default_win) if default_win.exists() else "exiftool"


def normalize_panel_caption(raw_notes: str, fallback: str = "") -> str:
    key = (raw_notes or "").strip().lower()
    for alias, standard_name in PANEL_CAPTION_MAP.items():
        if alias in key:
            return standard_name
    return (raw_notes or fallback).strip()


def extract_flir_metadata(image_path: Path) -> dict:
    cmd = [find_exiftool(), "-j", "-n", str(image_path)]
    out = subprocess.check_output(cmd, text=True, encoding="utf-8")
    data = json.loads(out)[0]
    raw_notes = data.get("UserComment") or data.get("ImageDescription") or ""
    return {
        "file_name": image_path.name,
        "file_sha256": sha256_file(image_path),
        "camera_model": data.get("Model", "FLIR C3-X"),
        "captured_at": data.get("DateTimeOriginal"),
        "raw_flir_notes": raw_notes,
        "panel_label": normalize_panel_caption(raw_notes, image_path.stem),
        "max_temp_c": data.get("ImageTemperatureMax") or data.get("Box1MaxTemperature"),
        "min_temp_c": data.get("ImageTemperatureMin") or data.get("Box1MinTemperature"),
        "spot_temp_c": data.get("Spot1Temperature"),
        "ambient_temp_c": data.get("AtmosphericTemperature", 30.0),
        "emissivity": data.get("Emissivity", 1.0),
        "distance_m": data.get("SubjectDistance", 0.0),
    }


def classify_area_group(folder_name: str, notes: str = "") -> str:
    text = f"{folder_name} {notes}".upper()
    if any(k in text for k in ("PACKING", "PAO", "FT 58", "FT58", "SEALER", "CONVEYOR")):
        return "PACKING"
    if any(k in text for k in ("KAJIWARA", "KETTLE", "SSR", "STG 16", "STG16", "STEAM", "STORAGE TANK")):
        return "MAIN_PROCESS_KAJIWARA"
    if any(k in text for k in ("PRE-PROCESS", "PRE PROCESS", "PREPROCESS", "MIXER", "GUDANG", "POMPA", "PSO")):
        return "PRE_PROCESS"
    return "MIXED_TBD"


def classify_status_detailed(max_c: float, is_saturated: bool = False) -> str:
    """Klasifikasi 5 tingkat standar internal terbaru."""
    if is_saturated or max_c >= MAX_LIMIT_C:
        return "HIGH_RISK_MAX"
    if max_c >= HIGH_MIN_C:
        return "HIGH_RISK"
    if max_c >= WARN_MIN_C:
        return "WARNING"
    if max_c >= OBS_MIN_C:
        return "OBSERVATION"
    return "NORMAL"


def to_db_status(detailed: str) -> str:
    """Mapping ke enum CHECK constraint tabel public.thermal_inspections."""
    if detailed in ("HIGH_RISK", "HIGH_RISK_MAX"):
        return "CRITICAL"
    if detailed == "WARNING":
        return "WARNING"
    if detailed == "OBSERVATION":
        return "MONITOR"
    return "NORMAL"


if __name__ == "__main__":
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    print(
        f"Standar Internal: <{NORMAL_MAX_C}°C Normal | {OBS_MIN_C}-{WARN_MIN_C}°C Observation | "
        f"{WARN_MIN_C}-{HIGH_MIN_C}°C Warning | {HIGH_MIN_C}-{MAX_LIMIT_C}°C High Risk | >={MAX_LIMIT_C}°C SUHU MAX"
    )
    print(f"Loaded {cfg['total_folders']} folders (2026 scope), target {cfg['total_expected_files']} files.")
