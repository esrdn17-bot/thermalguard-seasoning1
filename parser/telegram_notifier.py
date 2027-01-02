"""
Thermal Camera Checking Report — Seasoning Oil 1 — Telegram Auto-Alert Notifier
Mengirim notifikasi otomatis ke Grup Telegram Maintenance (GRATIS, setup 2 menit via @BotFather):
  1. Temuan foto WARNING (50–59.9 °C) & HIGH RISK (>= 60 °C / >= 70 °C MAX)
  2. Jadwal pengecekan thermal camera yang OVERDUE (> 14 hari dari foto terakhir)
  3. Pengingat UPCOMING SCHEDULE (H-3 s.d. H-0 sebelum jatuh tempo 2 minggu)

Cara Pakai:
  1. Uji format pesan tanpa token (dry-run):
       python parser/telegram_notifier.py --dry-run
  2. Kirim sungguhan ke Telegram:
       set TELEGRAM_BOT_TOKEN=123456:ABC...
       set TELEGRAM_CHAT_ID=-100xxxxxxxxxx
       python parser/telegram_notifier.py --send
"""

import argparse
import html
import json
import os
from datetime import datetime, timedelta
from pathlib import Path
import requests

CONFIG_PATH = Path(__file__).parent / "flir_2026_config.json"


def fetch_supabase_data(supabase_url: str, key: str) -> tuple[list[dict], list[dict]]:
    headers = {"apikey": key, "Authorization": f"Bearer {key}"}
    ins_resp = requests.get(
        f"{supabase_url}/rest/v1/v_dashboard_inspections?select=*&order=max_temp_c.desc",
        headers=headers,
        timeout=20,
    )
    ins_resp.raise_for_status()
    sch_resp = requests.get(
        f"{supabase_url}/rest/v1/pm_schedule_log?select=*&order=next_due_date.desc&limit=5",
        headers=headers,
        timeout=20,
    )
    sch_resp.raise_for_status()
    return ins_resp.json(), sch_resp.json()


def build_alert_message(inspections: list[dict], schedules: list[dict]) -> str:
    now_str = datetime.now().strftime("%d %b %Y %H:%M WIB")
    today = datetime.now().date()

    high_risk = [r for r in inspections if r.get("is_saturated") or float(r.get("max_temp_c") or 0) >= 60.0]
    warnings = [r for r in inspections if 50.0 <= float(r.get("max_temp_c") or 0) < 60.0 and not r.get("is_saturated")]

    lines = [
        "<b>THERMAL CAMERA CHECKING REPORT — SEASONING OIL 1</b>",
        f"<i>Update Alert: {html.escape(now_str)}</i>",
        "Standar: &lt;30 Normal | 40–50 Obs | 50–60 Warn | 60–70 High | ≥70 MAX",
        "",
    ]

    # 1. Biweekly PM Schedule (Overdue / Upcoming)
    if schedules:
        latest = schedules[0]
        due = datetime.fromisoformat(latest["next_due_date"]).date()
        delta = (today - due).days
        if delta > 0:
            lines.append(f"🔴 <b>JADWAL PM 2 MINGGU OVERDUE ({delta} HARI)</b>")
            lines.append(
                f"• Foto terakhir: <code>{html.escape(latest['latest_file_name'])}</code> ({latest['latest_captured_at'][:10]})\n"
                f"• Seharusnya cek: <b>{due.strftime('%d %b %Y')}</b>\n"
                f"• Segera jadwalkan scan ulang panel area PSO &amp; PAO."
            )
        elif delta >= -3:
            lines.append(f"🟠 <b>UPCOMING SCHEDULE (H{delta if delta < 0 else '-0'})</b>")
            lines.append(f"• Jadwal PM berikutnya: <b>{due.strftime('%d %b %Y')}</b>")
        else:
            next_cycle = due + timedelta(days=14)
            lines.append(f"🟢 <b>JADWAL PM TERJADWAL</b>")
            lines.append(f"• Jadwal terdekat: <b>{due.strftime('%d %b %Y')}</b> (berikutnya {next_cycle.strftime('%d %b %Y')})")
        lines.append("")

    # 2. High Risk (>=60°C & >=70°C MAX)
    if high_risk:
        lines.append(f"🚨 <b>HIGH RISK (≥ 60 °C): {len(high_risk)} TEMUAN</b>")
        for r in high_risk[:6]:
            max_c = float(r.get("max_temp_c") or 0)
            tag = "MAX ≥70°C" if (r.get("is_saturated") or max_c >= 70.0) else "60–70°C"
            prefix = "&gt;" if r.get("is_saturated") else ""
            panel = html.escape(r.get("panel_name") or r.get("raw_flir_notes") or r.get("file_name"))
            lines.append(f"• <b>{panel}</b> — <code>{prefix}{max_c:.1f} °C</code> [{tag}] ({html.escape(r['file_name'])})")
        lines.append("")

    # 3. Warning (50–59.9°C)
    if warnings:
        lines.append(f"⚠️ <b>WARNING (50–60 °C): {len(warnings)} TEMUAN</b>")
        for r in warnings[:6]:
            max_c = float(r.get("max_temp_c") or 0)
            panel = html.escape(r.get("panel_name") or r.get("raw_flir_notes") or r.get("file_name"))
            lines.append(f"• <b>{panel}</b> — <code>{max_c:.1f} °C</code> ({html.escape(r['file_name'])})")
        lines.append("")

    lines.append('Dashboard: <a href="https://thermalguard-seasoning1.vercel.app">thermalguard-seasoning1.vercel.app</a>')
    return "\n".join(lines)


def send_telegram(token: str, chat_id: str, html_text: str) -> dict:
    resp = requests.post(
        f"https://api.telegram.org/bot{token}/sendMessage",
        json={
            "chat_id": chat_id,
            "text": html_text,
            "parse_mode": "HTML",
            "disable_web_page_preview": True,
        },
        timeout=20,
    )
    resp.raise_for_status()
    return resp.json()


def main():
    parser = argparse.ArgumentParser(description="Send Thermal Camera Checking Report alerts via Telegram Bot API")
    parser.add_argument("--dry-run", action="store_true", help="Tampilkan pesan tanpa mengirim ke Telegram")
    parser.add_argument("--send", action="store_true", help="Kirim pesan ke Telegram Bot")
    args = parser.parse_args()

    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    supabase_url = os.environ.get("SUPABASE_URL", cfg["supabase"]["url"])
    supabase_key = os.environ.get("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_rO94BJKoPfJUEqL4ZoGXVg_98LZNV_5")

    inspections, schedules = fetch_supabase_data(supabase_url, supabase_key)
    msg = build_alert_message(inspections, schedules)

    print("=== PREVIEW PESAN TELEGRAM ===")
    print(msg)
    print("==============================")

    if args.send:
        token = os.environ.get("TELEGRAM_BOT_TOKEN", "")
        chat_id = os.environ.get("TELEGRAM_CHAT_ID", "")
        if not token or not chat_id:
            raise SystemExit("ERROR: Set TELEGRAM_BOT_TOKEN dan TELEGRAM_CHAT_ID terlebih dahulu.")
        result = send_telegram(token, chat_id, msg)
        print("Berhasil terkirim! message_id:", result.get("result", {}).get("message_id"))


if __name__ == "__main__":
    main()
