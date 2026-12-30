-- =============================================================================
-- ThermalGuard Seasoning Oil 1 — Initial Database Schema (Fase 1)
-- Target: Supabase (PostgreSQL 15+)
-- Standard Baseline: NETA MTS / NFPA 70B (configurable)
-- Area Mapping:
--   PSO = Pre-Process & Main Process (Kajiwara)
--   PAO = Packing
-- =============================================================================

-- 1. Production Areas
CREATE TABLE IF NOT EXISTS public.areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,           -- 'PRE_PROCESS', 'KAJIWARA', 'PACKING'
  flir_group_code text NOT NULL,       -- 'PSO' or 'PAO'
  name text NOT NULL,
  description text,
  sort_order smallint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. FLIR 2026 Source Folder Registry (chronological monthly master index)
CREATE TABLE IF NOT EXISTS public.flir_folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year_month text NOT NULL,            -- e.g. '2026-01', '2026-12'
  sort_index smallint NOT NULL,
  source_folder_name text NOT NULL UNIQUE,
  drive_folder_name text NOT NULL,
  drive_folder_id text,
  area_group text NOT NULL CHECK (area_group IN ('PSO', 'PAO', 'MIXED_TBD')),
  uploaded_to_flir_at date,
  expected_file_count integer NOT NULL DEFAULT 0,
  synced_file_count integer NOT NULL DEFAULT 0,
  sync_status text NOT NULL DEFAULT 'PENDING'
    CHECK (sync_status IN ('PENDING', 'SYNCING', 'SYNCED', 'VERIFIED')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Threshold Standards (Industry Baseline: NETA MTS / NFPA 70B)
CREATE TABLE IF NOT EXISTS public.threshold_standards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  component_type text NOT NULL UNIQUE,
  normal_max_c numeric(5,2) NOT NULL,
  warning_min_c numeric(5,2) NOT NULL,
  critical_min_c numeric(5,2) NOT NULL,
  delta_t_monitor_c numeric(5,2) NOT NULL DEFAULT 10.0,
  delta_t_warning_c numeric(5,2) NOT NULL DEFAULT 21.0,
  delta_t_critical_c numeric(5,2) NOT NULL DEFAULT 40.0,
  recommended_emissivity_min numeric(3,2) NOT NULL DEFAULT 0.85,
  recommended_emissivity_max numeric(3,2) NOT NULL DEFAULT 0.95,
  standard_source text NOT NULL DEFAULT 'NETA MTS / NFPA 70B (Baseline)',
  notes text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Electrical Panel Assets
CREATE TABLE IF NOT EXISTS public.assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_code text NOT NULL UNIQUE,     -- e.g. 'PNL-PSO-STG16'
  area_id uuid REFERENCES public.areas(id) ON DELETE RESTRICT,
  machine_name text NOT NULL,
  panel_name text NOT NULL,
  component_name text NOT NULL,
  component_type text NOT NULL REFERENCES public.threshold_standards(component_type),
  flir_note_alias text,                -- raw Notes label in FLIR Ignite (e.g. 'Stg 16')
  pos_x numeric(6,2) DEFAULT 0,        -- 3D Digital Twin coordinates
  pos_y numeric(6,2) DEFAULT 0.5,
  pos_z numeric(6,2) DEFAULT 0,
  pm_interval_days smallint NOT NULL DEFAULT 30,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Thermal Inspections (1 row per unique R-JPEG photo)
CREATE TABLE IF NOT EXISTS public.thermal_inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_sha256 text UNIQUE,             -- prevents (1)-(7) duplicate uploads
  file_name text NOT NULL,
  drive_file_id text,
  drive_view_url text,
  flir_folder_id uuid REFERENCES public.flir_folders(id) ON DELETE SET NULL,
  asset_id uuid REFERENCES public.assets(id) ON DELETE SET NULL,
  raw_flir_notes text,
  captured_at timestamptz,
  uploaded_at timestamptz,
  camera_model text NOT NULL DEFAULT 'FLIR C3-X',
  camera_lens text DEFAULT 'FOL2',
  thermal_resolution text DEFAULT '96x128',
  max_temp_c numeric(6,2) NOT NULL,
  min_temp_c numeric(6,2),
  spot_temp_c numeric(6,2),
  ambient_temp_c numeric(6,2) NOT NULL DEFAULT 30.0,
  delta_t_c numeric(6,2) GENERATED ALWAYS AS (max_temp_c - ambient_temp_c) STORED,
  is_saturated boolean NOT NULL DEFAULT false,
  emissivity numeric(3,2) DEFAULT 1.00,
  distance_m numeric(5,2) DEFAULT 0.0,
  humidity_pct numeric(5,2),
  status text NOT NULL DEFAULT 'NORMAL'
    CHECK (status IN ('NORMAL', 'MONITOR', 'WARNING', 'CRITICAL')),
  calibration_flag boolean NOT NULL DEFAULT false,
  is_real_sample boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. PM Corrective & Preventive Action Log
CREATE TABLE IF NOT EXISTS public.pm_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_id uuid NOT NULL REFERENCES public.thermal_inspections(id) ON DELETE CASCADE,
  priority text NOT NULL CHECK (priority IN ('P1', 'P2', 'P3', 'P4')),
  sla_label text NOT NULL,
  corrective_action text NOT NULL,
  preventive_action text NOT NULL,
  pic_role text NOT NULL,
  action_status text NOT NULL DEFAULT 'OPEN'
    CHECK (action_status IN ('OPEN', 'IN_PROGRESS', 'VERIFIED', 'CLOSED')),
  due_date date,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for fast dashboard filtering & trend queries
CREATE INDEX IF NOT EXISTS idx_inspections_captured_at ON public.thermal_inspections (captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_inspections_status ON public.thermal_inspections (status);
CREATE INDEX IF NOT EXISTS idx_inspections_asset_id ON public.thermal_inspections (asset_id);
CREATE INDEX IF NOT EXISTS idx_inspections_folder_id ON public.thermal_inspections (flir_folder_id);
CREATE INDEX IF NOT EXISTS idx_assets_area_id ON public.assets (area_id);
CREATE INDEX IF NOT EXISTS idx_pm_actions_status ON public.pm_actions (action_status, priority);

-- Security-invoker view for dashboard summary (respects RLS!)
CREATE OR REPLACE VIEW public.v_dashboard_inspections
WITH (security_invoker = true) AS
SELECT
  i.id,
  i.file_name,
  i.drive_view_url,
  i.raw_flir_notes,
  i.captured_at,
  i.uploaded_at,
  i.camera_model,
  i.max_temp_c,
  i.min_temp_c,
  i.spot_temp_c,
  i.ambient_temp_c,
  i.delta_t_c,
  i.is_saturated,
  i.emissivity,
  i.distance_m,
  i.status,
  i.calibration_flag,
  i.is_real_sample,
  f.year_month,
  f.area_group,
  f.source_folder_name,
  a.asset_code,
  a.panel_name,
  a.component_name,
  a.component_type,
  ar.code AS area_code,
  ar.name AS area_name
FROM public.thermal_inspections i
LEFT JOIN public.flir_folders f ON f.id = i.flir_folder_id
LEFT JOIN public.assets a ON a.id = i.asset_id
LEFT JOIN public.areas ar ON ar.id = a.area_id;

-- Enable RLS on all exposed public tables
ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flir_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.threshold_standards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thermal_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pm_actions ENABLE ROW LEVEL SECURITY;

-- Read policies (authenticated plant team members)
CREATE POLICY "areas_select_auth" ON public.areas FOR SELECT TO authenticated USING (true);
CREATE POLICY "folders_select_auth" ON public.flir_folders FOR SELECT TO authenticated USING (true);
CREATE POLICY "thresholds_select_auth" ON public.threshold_standards FOR SELECT TO authenticated USING (true);
CREATE POLICY "assets_select_auth" ON public.assets FOR SELECT TO authenticated USING (true);
CREATE POLICY "inspections_select_auth" ON public.thermal_inspections FOR SELECT TO authenticated USING (true);
CREATE POLICY "pm_actions_select_auth" ON public.pm_actions FOR SELECT TO authenticated USING (true);

-- Write policies restricted via app_metadata role (never user_metadata!)
CREATE POLICY "inspections_insert_admin_eng" ON public.thermal_inspections
  FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'engineering'));

CREATE POLICY "pm_actions_update_team" ON public.pm_actions
  FOR UPDATE TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'engineering', 'planner', 'foreman'))
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'engineering', 'planner', 'foreman'));
