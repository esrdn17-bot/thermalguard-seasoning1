"""
ThermalGuard Seasoning Oil 1 — Telegram Bot Notifier
Opsi paling mudah & gratis (tanpa approval template Meta / biaya per pesan).

Mengirim notifikasi otomatis ke Telegram untuk 3 kondisi:
  1. Hasil foto baru masuk status WARNING (50–60°C), HIGH RISK (60–70°C), atau SUHU MAX (>=70°C)
  2. Jadwal pengecekan thermal camera yang terlewat (OVERDUE)
  3. Jadwal pengecekan yang akan datang (UPCOMING, H-3 s/d H-0)

Uji koneksi:
  python parser/telegram_notify.py --test
"""

import argparse
import html
import os
from datetime import datetime
import requests

DASHBOARD_URL = os.environ.get("DASHBOARD_URL", "https://thermalguard-seasoning1.vercel.app/#schedule")


def send_telegram_html(html_text: str, token: str | None = None, chat_id: str | None = None) -> bool:
    bot_token = token or os.environ.get("TELEGRAM_BOT_TOKEN", "")
    target_chat = chat_id or os.environ.get("TELEGRAM_CHAT_ID", "")
    if not bot_token or not target_chat:
        print("[TELEGRAM] Skipped: set TELEGRAM_BOT_TOKEN dan TELEGRAM_CHAT_ID di .env")
        return False

    resp = requests.post(
        f"https://api.telegram.org/bot{bot_token}/sendMessage",
        json={
            "chat_id": target_chat,
            "text": html_text,
            "parse_mode": "HTML",
            "disable_web_page_preview": True,
        },
        timeout=15,
    )
    resp.raise_for_status()
    return True


def notify_thermal_findings(findings: list[dict], next_due_iso: str | None = None, reminder_status: str | None = None) -> bool:
    """Kirim ringkasan foto WARNING / HIGH RISK / SUHU MAX + status jadwal PM berikutnya."""
    if not findings and reminder_status not in ("OVERDUE", "DUE_SOON"):
        return False

    today_str = datetime.now().strftime("%d %b %Y %H:%M WIB")
    lines = [
        "<b>🔔 ALERT THERMALGUARD — SYNC FOTO BARU</b>",
        f"Departemen Seasoning Oil 1 · {html.escape(today_str)}",
        "",
    ]

    if findings:
        lines.append(f"<b>⚠️ TEMUAN WARNING &amp; HIGH RISK ({len(findings)})</b>")
        for item in findings[:10]:
            detailed = item.get("detailed_status", "WARNING")
            icon = "🟠" if detailed == "WARNING" else "🔴"
            label = {
                "HIGH_RISK_MAX": "HIGH RISK / SUHU MAX (≥70°C)",
                "HIGH_RISK": "HIGH RISK (60–70°C)",
                "WARNING": "WARNING (50–60°C)",
            }.get(detailed, detailed)
            panel = html.escape(item.get("panel_label") or item.get("file_name") or "-")
            area = html.escape(item.get("area_group") or "-")
            fname = html.escape(item.get("file_name") or "-")
            temp = f"{'>' if item.get('is_saturated') else ''}{float(item.get('max_temp_c', 0)):.1f} °C"
            lines.append(
                f"{icon} <b>{panel}</b> — <b>{temp}</b>\n"
                f"  Status: {html.escape(label)} · Area: {area}\n"
                f"  File: <code>{fname}</code>"
            )
        if len(findings) > 10:
            lines.append(f"  <i>...dan {len(findings) - 10} temuan lainnya.</i>")
        lines.append("")

    if next_due_iso and reminder_status:
        badge = {
            "OVERDUE": "🔴 LEWAT JADWAL (OVERDUE)",
            "DUE_SOON": "🟡 AKAN DATANG (UPCOMING H-3)",
            "SCHEDULED": "🟢 TERJADWAL (+14 HARI)",
        }.get(reminder_status, reminder_status)
        lines.append(f"<b>📅 Jadwal PM Berikutnya:</b> {html.escape(next_due_iso)} ({badge})")
        lines.append("")

    lines.append(f'<a href="{html.escape(DASHBOARD_URL)}">Buka Dashboard ThermalGuard →</a>')
    return send_telegram_html("\n".join(lines))


def main() -> None:
    parser = argparse.ArgumentParser(description="Uji kirim notifikasi Telegram ThermalGuard")
    parser.add_argument("--test", action="store_true", help="Kirim pesan tes ke Telegram Bot")
    args = parser.parse_args()
    if args.test:
        try:
            from dotenv import load_dotenv
            load_dotenv()
        except ImportError:
            pass
        ok = send_telegram_html(
            "<b>✅ TES KONEKSI BERHASIL — THERMALGUARD</b>\n"
            "Bot Telegram aktif untuk notifikasi:\n"
            "• ⚠️ Foto Warning (50–60°C) &amp; High Risk (60–70°C / ≥70°C Max)\n"
            "• 🔴 Jadwal PM Overdue\n"
            "• 🟡 Jadwal PM Upcoming (H-3)\n\n"
            f'<a href="{html.escape(DASHBOARD_URL)}">Buka Dashboard →</a>'
        )
        print("OK: Pesan tes terkirim!" if ok else "SKIPPED: Env var belum lengkap.")


if __name__ == "__main__":
    main()
