-- =============================================================================
-- ThermalGuard Seasoning Oil 1 — Standar Suhu 5 Tingkat & Log Notifikasi
--   < 30.0 °C       : NORMAL (30.0–39.9 °C transisi Aman/Normal)
--   40.0 – 49.9 °C  : MONITOR (Observation)
--   50.0 – 59.9 °C  : WARNING
--   60.0 – 69.9 °C  : CRITICAL (High Risk)
--   >= 70.0 °C      : CRITICAL (High Risk / Suhu Max — LOTO segera)
-- =============================================================================

UPDATE public.threshold_standards
SET
  normal_max_c = 30.00,
  warning_min_c = 50.00,
  critical_min_c = 60.00,
  standard_source = 'Standar Internal Seasoning Oil 1 (<30 Normal | 40-50 Observation | 50-60 Warning | 60-70 High Risk | >=70 Suhu Max)',
  notes = 'Under 30°C Normal | 40-50°C Observation | 50-60°C Warning | 60-70°C High Risk | 70°C Suhu Max. Rentang 30-39.9°C sementara dikelompokkan Normal.',
  updated_at = now();

UPDATE public.thermal_inspections
SET status = CASE
  WHEN is_saturated OR max_temp_c >= 60.0 THEN 'CRITICAL'
  WHEN max_temp_c >= 50.0 THEN 'WARNING'
  WHEN max_temp_c >= 40.0 THEN 'MONITOR'
  ELSE 'NORMAL'
END;

-- Pastikan keterangan 4 panel sudah sesuai standar terbaru
UPDATE public.assets
SET
  panel_name = 'Panel Storage Tank Kajiwara',
  machine_name = 'Storage Tank Kajiwara',
  updated_at = now()
WHERE asset_code = 'PNL-PSO-STG16';

-- Tabel audit log notifikasi Telegram / WhatsApp
CREATE TABLE IF NOT EXISTS public.notification_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel text NOT NULL CHECK (channel IN ('TELEGRAM', 'WHATSAPP', 'ICS')),
  trigger_type text NOT NULL CHECK (trigger_type IN ('FINDING_WARNING', 'FINDING_HIGH_RISK', 'SCHEDULE_OVERDUE', 'SCHEDULE_UPCOMING', 'DAILY_DIGEST')),
  reference_id text,
  summary text NOT NULL,
  delivery_status text NOT NULL DEFAULT 'SENT' CHECK (delivery_status IN ('SENT', 'PREVIEW', 'FAILED')),
  sent_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notification_logs_sent_at ON public.notification_logs (sent_at DESC);

ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notification_logs_select_auth" ON public.notification_logs;
DROP POLICY IF EXISTS "notification_logs_select_anon_ro" ON public.notification_logs;
CREATE POLICY "notification_logs_select_auth" ON public.notification_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "notification_logs_select_anon_ro" ON public.notification_logs FOR SELECT TO anon USING (true);

REVOKE ALL ON public.notification_logs FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.notification_logs TO authenticated, anon;
