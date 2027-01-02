// Supabase Edge Function: pm-alert-telegram
// Trigger otomatis via HTTP POST / Cron untuk mengirim alert:
//   - Foto WARNING (50–60°C) & HIGH RISK (>=60°C / >=70°C MAX)
//   - Jadwal PM 2 minggu OVERDUE / UPCOMING SCHEDULE
// Secrets yang perlu diset di Supabase Dashboard -> Edge Functions -> Secrets:
//   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SUPABASE_URL, SUPABASE_ANON_KEY

Deno.serve(async () => {
  const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const chatId = Deno.env.get("TELEGRAM_CHAT_ID");
  const sbUrl = Deno.env.get("SUPABASE_URL");
  const sbKey = Deno.env.get("SUPABASE_ANON_KEY");

  if (!botToken || !chatId || !sbUrl || !sbKey) {
    return new Response(
      JSON.stringify({ error: "Missing TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SUPABASE_URL, or SUPABASE_ANON_KEY" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const headers = { apikey: sbKey, Authorization: `Bearer ${sbKey}` };
  const [insRes, schRes] = await Promise.all([
    fetch(`${sbUrl}/rest/v1/v_dashboard_inspections?select=*&order=max_temp_c.desc`, { headers }),
    fetch(`${sbUrl}/rest/v1/pm_schedule_log?select=*&order=next_due_date.desc&limit=1`, { headers }),
  ]);

  const inspections = await insRes.json();
  const schedules = await schRes.json();
  const highRisk = inspections.filter((r: any) => r.is_saturated || Number(r.max_temp_c) >= 60);
  const warnings = inspections.filter((r: any) => !r.is_saturated && Number(r.max_temp_c) >= 50 && Number(r.max_temp_c) < 60);

  const lines: string[] = [
    "<b>THERMAL CAMERA CHECKING REPORT — SEASONING OIL 1</b>",
    "Standar: &lt;30 Normal | 40–50 Obs | 50–60 Warn | 60–70 High | ≥70 MAX",
    "",
  ];

  if (schedules.length > 0) {
    const due = new Date(`${schedules[0].next_due_date}T00:00:00Z`);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - due.getTime()) / 86400000);
    if (diffDays > 0) lines.push(`🔴 <b>PM OVERDUE (${diffDays} hari)</b> — target ${schedules[0].next_due_date}`);
    else if (diffDays >= -3) lines.push(`🟠 <b>UPCOMING PM</b> — jatuh tempo ${schedules[0].next_due_date}`);
    else lines.push(`🟢 <b>PM TERJADWAL</b> — berikutnya ${schedules[0].next_due_date}`);
    lines.push("");
  }

  if (highRisk.length > 0) {
    lines.push(`🚨 <b>HIGH RISK (≥60°C): ${highRisk.length}</b>`);
    for (const r of highRisk.slice(0, 6)) {
      const label = r.is_saturated || Number(r.max_temp_c) >= 70 ? "MAX ≥70°C" : "60–70°C";
      lines.push(`• <b>${r.panel_name ?? r.file_name}</b>: ${r.is_saturated ? "&gt;" : ""}${Number(r.max_temp_c).toFixed(1)}°C [${label}]`);
    }
    lines.push("");
  }

  if (warnings.length > 0) {
    lines.push(`⚠️ <b>WARNING (50–60°C): ${warnings.length}</b>`);
    for (const r of warnings.slice(0, 6)) {
      lines.push(`• <b>${r.panel_name ?? r.file_name}</b>: ${Number(r.max_temp_c).toFixed(1)}°C`);
    }
    lines.push("");
  }

  lines.push("https://thermalguard-seasoning1.vercel.app");

  const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines.join("\n"),
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  const data = await tgRes.json();
  return new Response(JSON.stringify({ ok: tgRes.ok, telegram: data }), {
    status: tgRes.ok ? 200 : 502,
    headers: { "Content-Type": "application/json" },
  });
});
