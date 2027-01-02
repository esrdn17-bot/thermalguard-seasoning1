-- 0006_tccr_rename_and_photo_storage.sql
-- Thermal Camera Checking Report — Seasoning Oil 1
-- Menyiapkan Supabase Storage bucket `thermal-photos` (public read-only),
-- kolom `storage_path` & `photo_url` pada `thermal_inspections`,
-- serta memperbarui view `v_dashboard_inspections` dengan join `pm_actions` dan `risk_tier`.

COMMENT ON SCHEMA public IS 'Thermal Camera Checking Report — Seasoning Oil 1';

ALTER TABLE public.thermal_inspections
  ADD COLUMN IF NOT EXISTS storage_path text,
  ADD COLUMN IF NOT EXISTS photo_url text;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'thermal-photos',
  'thermal-photos',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'thermal_photos_public_read'
  ) THEN
    CREATE POLICY "thermal_photos_public_read"
      ON storage.objects FOR SELECT
      TO anon, authenticated
      USING (bucket_id = 'thermal-photos');
  END IF;
END $$;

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
  ar.name AS area_name,
  i.drive_file_id,
  i.storage_path,
  i.photo_url,
  CASE
    WHEN i.is_saturated OR i.max_temp_c > 70 THEN 'MAX_EXCEEDED'
    WHEN i.max_temp_c = 70 THEN 'MAX_AT_LIMIT'
    WHEN i.max_temp_c >= 60 THEN 'HIGH_RISK'
    WHEN i.max_temp_c >= 50 THEN 'WARNING'
    WHEN i.max_temp_c >= 40 THEN 'OBSERVATION'
    ELSE 'NORMAL'
  END AS risk_tier,
  pa.priority AS action_priority,
  pa.sla_label AS action_sla,
  pa.corrective_action,
  pa.preventive_action,
  pa.action_status,
  pa.pic_role AS action_pic_role,
  pa.due_date AS action_due_date
FROM public.thermal_inspections i
LEFT JOIN public.flir_folders f ON f.id = i.flir_folder_id
LEFT JOIN public.assets a ON a.id = i.asset_id
LEFT JOIN public.areas ar ON ar.id = a.area_id
LEFT JOIN LATERAL (
  SELECT p.priority, p.sla_label, p.corrective_action, p.preventive_action, p.action_status, p.pic_role, p.due_date
  FROM public.pm_actions p
  WHERE p.inspection_id = i.id
  ORDER BY p.updated_at DESC
  LIMIT 1
) pa ON true;

GRANT SELECT ON public.v_dashboard_inspections TO anon, authenticated;
