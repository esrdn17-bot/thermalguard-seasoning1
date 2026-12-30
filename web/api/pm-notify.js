import { handleSchedule } from '@vercel/schedules';

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  'https://aknyjqesnufwnoebaovg.supabase.co';
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  'sb_publishable_rO94BJKoPfJUEqL4ZoGXVg_98LZNV_5';
const DASHBOARD_URL =
  process.env.DASHBOARD_URL || 'https://thermalguard-seasoning1.vercel.app/#schedule';

const WARN_MIN_C = 50.0;
const HIGH_MIN_C = 60.0;
const MAX_LIMIT_C = 70.0;

function getTodayJakartaISO() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function diffDaysFromToday(dueIso, todayIso) {
  const dueMs = new Date(`${dueIso}T00:00:00Z`).getTime();
  const todayMs = new Date(`${todayIso}T00:00:00Z`).getTime();
  return Math.round((todayMs - dueMs) / 86400000);
}

function formatDateId(iso) {
  if (!iso) return '-';
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function classifyTemp(maxTempC, isSaturated = false) {
  const t = Number(maxTempC || 0);
  if (isSaturated || t >= MAX_LIMIT_C) return 'HIGH_RISK_MAX';
  if (t >= HIGH_MIN_C) return 'HIGH_RISK';
  if (t >= WARN_MIN_C) return 'WARNING';
  if (t >= 40.0) return 'OBSERVATION';
  return 'NORMAL';
}

function statusLabel(cls, isSaturated = false) {
  if (cls === 'HIGH_RISK_MAX') return isSaturated ? 'SUHU MAX (SAT)' : 'HIGH RISK / MAX ≥70°C';
  if (cls === 'HIGH_RISK') return 'HIGH RISK 60–70°C';
  if (cls === 'WARNING') return 'WARNING 50–60°C';
  return cls;
}

async function fetchSupabase(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Accept: 'application/json'
    }
  });
  if (!res.ok) {
    throw new Error(`Supabase query failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

function buildTelegramMessage(alerts, overdue, upcoming, latestCapture, todayIso) {
  const lines = [
    '<b>🔔 ALERT THERMALGUARD — SEASONING OIL 1</b>',
    `Laporan Otomatis Harian · ${formatDateId(todayIso)} (08:00 WIB)`,
    ''
  ];

  // 1. Hasil foto WARNING & HIGH RISK (50–60°C, 60–70°C, >=70°C MAX)
  if (alerts.length > 0) {
    lines.push(`<b>⚠️ TEMUAN FOTO WARNING &amp; HIGH RISK (${alerts.length})</b>`);
    for (const item of alerts.slice(0, 8)) {
      const icon = item.cls === 'WARNING' ? '🟠' : '🔴';
      const tempVal = `${item.is_saturated ? '>' : ''}${Number(item.max_temp_c).toFixed(1)} °C`;
      const panel = item.panel_name || item.raw_flir_notes || item.file_name;
      lines.push(
        `${icon} <b>${escapeHtml(panel)}</b> — <b>${escapeHtml(tempVal)}</b>\n` +
          `  Status: ${escapeHtml(statusLabel(item.cls, item.is_saturated))}\n` +
          `  File: <code>${escapeHtml(item.file_name)}</code> · ${escapeHtml(item.area_name || item.area_group || '-')}`
      );
    }
    if (alerts.length > 8) {
      lines.push(`  <i>...dan ${alerts.length - 8} temuan lainnya di dashboard.</i>`);
    }
    lines.push('');
  }

  // 2. Jadwal PM yang terlewat (OVERDUE)
  if (overdue.length > 0) {
    lines.push(`<b>🔴 JADWAL PM TERLEWAT / OVERDUE (${overdue.length})</b>`);
    for (const item of overdue) {
      lines.push(
        `• <b>${escapeHtml(item.title)}</b>\n` +
          `  Terlambat <b>${item.diffDays} hari</b> (due ${formatDateId(item.next_due_date)})\n` +
          `  Area: ${escapeHtml(item.area_group)} · PIC: ${escapeHtml(item.pic_role || '-')}`
      );
    }
    lines.push('');
  }

  // 3. Jadwal PM yang akan datang (UPCOMING H-3 s/d H-0)
  if (upcoming.length > 0) {
    lines.push(`<b>🟡 JADWAL AKAN DATANG / UPCOMING (${upcoming.length})</b>`);
    for (const item of upcoming) {
      const countdown = item.diffDays === 0 ? 'Hari ini (H-0)' : `H-${Math.abs(item.diffDays)}`;
      lines.push(
        `• <b>${escapeHtml(item.title)}</b>\n` +
          `  <b>${countdown}</b> (due ${formatDateId(item.next_due_date)})\n` +
          `  Area: ${escapeHtml(item.area_group)} · PIC: ${escapeHtml(item.pic_role || '-')}`
      );
    }
    lines.push('');
  }

  if (latestCapture) {
    const capDate = latestCapture.captured_at ? latestCapture.captured_at.slice(0, 10) : null;
    const tempVal =
      latestCapture.max_temp_c !== null && latestCapture.max_temp_c !== undefined
        ? `${latestCapture.is_saturated ? '>' : ''}${Number(latestCapture.max_temp_c).toFixed(1)} °C`
        : '-';
    lines.push(
      '<b>📸 Foto Aktual Terakhir:</b>\n' +
        `${escapeHtml(latestCapture.file_name)} (${escapeHtml(latestCapture.panel_name || '-')})\n` +
        `Tanggal: ${formatDateId(capDate)} · Suhu Max: <b>${escapeHtml(tempVal)}</b>`,
      ''
    );
  }

  lines.push(`<a href="${escapeHtml(DASHBOARD_URL)}">Buka History Log &amp; Kalender PM →</a>`);
  return lines.join('\n');
}

async function sendTelegramMessage(token, chatId, htmlText) {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: htmlText,
      parse_mode: 'HTML',
      disable_web_page_preview: true
    })
  });
  if (!res.ok) {
    throw new Error(`Telegram sendMessage failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

export const POST = handleSchedule(async (metadata) => {
  console.log(
    `[pm-notify] Triggered ${metadata.name} exec=${metadata.executionId} at=${metadata.scheduledAt.toISOString()}`
  );

  const todayIso = getTodayJakartaISO();
  const [inspections, schedules, latestRows] = await Promise.all([
    fetchSupabase(
      'v_dashboard_inspections?select=id,file_name,panel_name,raw_flir_notes,area_name,area_group,max_temp_c,is_saturated,captured_at&max_temp_c=gte.50&order=max_temp_c.desc'
    ),
    fetchSupabase(
      'pm_schedules?is_active=eq.true&select=schedule_code,title,area_group,interval_days,next_due_date,last_file_name,pic_role,reminder_lead_days,notes&order=next_due_date.asc'
    ),
    fetchSupabase(
      'v_latest_capture?select=file_name,captured_at,panel_name,max_temp_c,is_saturated'
    )
  ]);

  const alerts = (Array.isArray(inspections) ? inspections : [])
    .map((r) => ({ ...r, cls: classifyTemp(r.max_temp_c, r.is_saturated) }))
    .filter((r) => ['WARNING', 'HIGH_RISK', 'HIGH_RISK_MAX'].includes(r.cls));

  const overdue = [];
  const upcoming = [];

  for (const row of Array.isArray(schedules) ? schedules : []) {
    if (!row.next_due_date) continue;
    const diffDays = diffDaysFromToday(row.next_due_date, todayIso);
    const leadDays = Math.max(3, Number(row.reminder_lead_days) || 3);
    if (diffDays > 0) {
      overdue.push({ ...row, diffDays });
    } else if (diffDays >= -leadDays) {
      upcoming.push({ ...row, diffDays });
    }
  }

  if (alerts.length === 0 && overdue.length === 0 && upcoming.length === 0) {
    console.log(`[pm-notify] Normal state (${todayIso}). No Warning/High Risk, Overdue, or Upcoming alerts.`);
    return;
  }

  const latestCapture = Array.isArray(latestRows) ? latestRows[0] || null : null;
  const message = buildTelegramMessage(alerts, overdue, upcoming, latestCapture, todayIso);

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.log(
      '[pm-notify] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID belum diset di Vercel Environment Variables.'
    );
    console.log(`[pm-notify] Preview pesan:\n${message}`);
    return;
  }

  await sendTelegramMessage(token, chatId, message);
  console.log(
    `[pm-notify] Sent Telegram alert (findings=${alerts.length}, overdue=${overdue.length}, upcoming=${upcoming.length}).`
  );
});
