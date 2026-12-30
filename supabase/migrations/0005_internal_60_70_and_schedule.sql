-- =============================================================================
-- ThermalGuard Seasoning Oil 1 — Internal Temp Standard 60/70°C & PM Schedule Log
-- Normal: < 60°C | Warning: 60.0 - 69.9°C | High Risk (CRITICAL): >= 70.0°C
-- =============================================================================

UPDATE public.threshold_standards
SET
  normal_max_c = 59.90,
  warning_min_c = 60.00,
  critical_min_c = 70.00,
  standard_source = 'Standar Internal Seasoning Oil 1 (60°C Warning / 70°C High Risk)',
  updated_at = now();

UPDATE public.thermal_inspections
SET status = CASE
  WHEN is_saturated OR max_temp_c >= 70.0 THEN 'CRITICAL'
  WHEN max_temp_c >= 60.0 THEN 'WARNING'
  ELSE 'NORMAL'
END;

CREATE TABLE IF NOT EXISTS public.pm_schedule_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  area_group text NOT NULL CHECK (area_group IN ('PSO', 'PAO', 'ALL')),
  latest_file_name text NOT NULL,
  latest_captured_at timestamptz NOT NULL,
  latest_uploaded_at timestamptz,
  source_origin text NOT NULL DEFAULT 'FLIR Ignite Library',
  interval_days smallint NOT NULL DEFAULT 14,
  next_due_date date NOT NULL,
  reminder_status text NOT NULL DEFAULT 'SCHEDULED'
    CHECK (reminder_status IN ('SCHEDULED', 'DUE_SOON', 'OVERDUE', 'COMPLETED')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pm_schedule_area_due ON public.pm_schedule_log (area_group, next_due_date DESC);

ALTER TABLE public.pm_schedule_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pm_schedule_select_auth" ON public.pm_schedule_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "pm_schedule_select_anon_ro" ON public.pm_schedule_log FOR SELECT TO anon USING (true);

GRANT SELECT ON public.pm_schedule_log TO authenticated, anon;

INSERT INTO public.pm_schedule_log (area_group, latest_file_name, latest_captured_at, latest_uploaded_at, source_origin, interval_days, next_due_date, reminder_status, notes)
SELECT 'PSO', 'FLIR3058 (1).jpg', '2026-12-02T08:44:00+07:00', '2026-12-07T08:50:00+07:00', 'FLIR Ignite (PSO DESEMBER 2026)', 14, DATE '2026-12-16', 'OVERDUE', 'Foto aktual terakhir dari PSO DESEMBER 2026 (Stg 16 - 78.2°C High Risk)'
WHERE NOT EXISTS (SELECT 1 FROM public.pm_schedule_log WHERE latest_file_name = 'FLIR3058 (1).jpg');

UPDATE public.pm_actions
SET priority = 'P1', sla_label = 'Segera (< 24 Jam)'
WHERE inspection_id IN (SELECT id FROM public.thermal_inspections WHERE max_temp_c >= 70.0);
