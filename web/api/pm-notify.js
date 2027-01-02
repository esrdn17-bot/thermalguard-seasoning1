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

function statusLabel(cls, isSaturated = false, maxTempC = 0) {
  if (cls === 'HIGH_RISK_MAX') return isSaturated ? 'MELAMPAUI MAX (SAT)' : (Number(maxTempC) > 70 ? 'MELAMPAUI MAX (>70C)' : 'SUHU MAX (70C)');
  if (cls === 'HIGH_RISK') return 'HIGH RISK 60-70C';
  if (cls === 'WARNING') return 'WARNING 50-60C';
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

// Format bersih bebas-emoji agar terbaca rapi di semua versi WhatsApp Web / HP
function buildWhatsAppMessage(alerts, overdue, upcoming, latestCapture, todayIso) {
  const lines = [
    '*ALERT THERMAL CAMERA CHECKING REPORT*',
    'Seasoning Oil 1 — PSO & PAO',
    `Laporan Otomatis Sen-Sab | ${formatDateId(todayIso)} (09:00 WIB)`,
    ''
  ];

  if (alerts.length > 0) {
    lines.push(`*[TEMUAN] WARNING, HIGH RISK & SUHU MAX (${alerts.length})*`);
    for (const item of alerts.slice(0, 8)) {
      const tag = item.cls === 'WARNING' ? '[WARN]' : (item.cls === 'HIGH_RISK_MAX' ? (item.is_saturated || Number(item.max_temp_c) > 70 ? '[>MAX]' : '[SUHU MAX]') : '[HIGH RISK]');
      const tempVal = `${item.is_saturated ? '>' : ''}${Number(item.max_temp_c).toFixed(1)} C`;
      const panel = item.panel_name || item.raw_flir_notes || item.file_name;
      lines.push(
        `- ${tag} *${panel}* : *${tempVal}*\n` +
          `  Status: ${statusLabel(item.cls, item.is_saturated, item.max_temp_c)}\n` +
          `  File: ${item.file_name} | ${item.area_name || item.area_group || '-'}`
      );
    }
    if (alerts.length > 8) {
      lines.push(`  ...dan ${alerts.length - 8} temuan lainnya di dashboard.`);
    }
    lines.push('');
  }

  if (overdue.length > 0) {
    lines.push(`*[OVERDUE] JADWAL PM TERLEWAT (${overdue.length})*`);
    for (const item of overdue) {
      lines.push(
        `- *${item.title}*\n` +
          `  Terlambat ${item.diffDays} hari (due ${formatDateId(item.next_due_date)})\n` +
          `  Area: ${item.area_group} | PIC: ${item.pic_role || '-'}`
      );
    }
    lines.push('');
  }

  if (upcoming.length > 0) {
    lines.push(`*[UPCOMING] JADWAL AKAN DATANG (${upcoming.length})*`);
    for (const item of upcoming) {
      const countdown = item.diffDays === 0 ? 'Hari ini (H-0)' : `H-${Math.abs(item.diffDays)}`;
      lines.push(
        `- *${item.title}*\n` +
          `  ${countdown} (due ${formatDateId(item.next_due_date)})\n` +
          `  Area: ${item.area_group} | PIC: ${item.pic_role || '-'}`
      );
    }
    lines.push('');
  }

  if (latestCapture) {
    const capDate = latestCapture.captured_at ? latestCapture.captured_at.slice(0, 10) : null;
    const tempVal =
      latestCapture.max_temp_c !== null && latestCapture.max_temp_c !== undefined
        ? `${latestCapture.is_saturated ? '>' : ''}${Number(latestCapture.max_temp_c).toFixed(1)} C`
        : '-';
    lines.push(
      `*[FOTO] Aktual Terakhir:*\n` +
        `${latestCapture.file_name} (${latestCapture.panel_name || '-'})\n` +
        `Tanggal: ${formatDateId(capDate)} | Suhu Max: *${tempVal}*`,
      ''
    );
  }

  lines.push(`Buka Kalender & History Log PM:\n${DASHBOARD_URL}`);
  return lines.join('\n');
}

async function sendFonnteWhatsApp(token, target, message) {
  const body = new URLSearchParams({
    target,
    message,
    countryCode: '62',
    delay: '2'
  });
  const res = await fetch('https://api.fonnte.com/send', {
    method: 'POST',
    headers: {
      Authorization: token,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: body.toString()
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.status === false) {
    const reason = String(payload.reason || payload.message || res.statusText || 'unknown error');
    const isDisconnected = /disconnected/i.test(reason);
    const err = new Error(
      isDisconnected
        ? `Fonnte device DISCONNECTED (${reason}). Silakan buka dashboard fonnte.com -> Device -> reconnect / scan ulang QR WhatsApp.`
        : `Fonnte send failed (${res.status}): ${JSON.stringify(payload)}`
    );
    err.code = isDisconnected ? 'FONNTE_DEVICE_DISCONNECTED' : 'FONNTE_SEND_FAILED';
    err.fonntePayload = payload;
    throw err;
  }
  return payload;
}

async function sendTelegramOptional(token, chatId, plainText) {
  const htmlText = escapeHtml(plainText).replace(/\*(.+?)\*/g, '<b>$1</b>');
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
    if (diffDays > 0) overdue.push({ ...row, diffDays });
    else if (diffDays >= -leadDays) upcoming.push({ ...row, diffDays });
  }

  if (alerts.length === 0 && overdue.length === 0 && upcoming.length === 0) {
    console.log(`[pm-notify] Normal state (${todayIso}). No alerts to send.`);
    return;
  }

  const latestCapture = Array.isArray(latestRows) ? latestRows[0] || null : null;
  const message = buildWhatsAppMessage(alerts, overdue, upcoming, latestCapture, todayIso);

  const fonnteToken = process.env.FONNTE_TOKEN;
  const fonnteTarget = process.env.FONNTE_TARGET;
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;

  let sentCount = 0;
  let deliveryError = null;

  if (fonnteToken && fonnteTarget) {
    try {
      const result = await sendFonnteWhatsApp(fonnteToken, fonnteTarget, message);
      console.log(`[pm-notify] Fonnte WhatsApp sent:`, JSON.stringify(result));
      sentCount += 1;
    } catch (err) {
      deliveryError = err;
      console.error(`[pm-notify] Fonnte gagal kirim [${err.code || 'ERROR'}]: ${err.message}`);
    }
  } else {
    console.log('[pm-notify] FONNTE_TOKEN / FONNTE_TARGET belum diset di Vercel Environment Variables.');
  }

  if (tgToken && tgChatId) {
    try {
      await sendTelegramOptional(tgToken, tgChatId, message);
      console.log('[pm-notify] Optional Telegram alert sent.');
      sentCount += 1;
    } catch (err) {
      if (!deliveryError) deliveryError = err;
      console.error(`[pm-notify] Telegram fallback gagal kirim: ${err.message}`);
    }
  }

  if (sentCount === 0) {
    console.log(`[pm-notify] Preview pesan (belum terkirim):\n${message}`);
    if (deliveryError) {
      // Tetap lempar error deskriptif agar riwayat Vercel Schedules mencatat pengiriman gagal
      throw deliveryError;
    }
  }
});
