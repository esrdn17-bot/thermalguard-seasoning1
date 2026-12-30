-- Advisor performance optimizations (Fase 1)
CREATE INDEX IF NOT EXISTS idx_assets_component_type ON public.assets (component_type);
CREATE INDEX IF NOT EXISTS idx_pm_actions_inspection_id ON public.pm_actions (inspection_id);

ALTER POLICY "inspections_insert_admin_eng" ON public.thermal_inspections
  WITH CHECK (((select auth.jwt()) -> 'app_metadata' ->> 'role') IN ('admin', 'engineering'));

ALTER POLICY "pm_actions_update_team" ON public.pm_actions
  USING (((select auth.jwt()) -> 'app_metadata' ->> 'role') IN ('admin', 'engineering', 'planner', 'foreman'))
  WITH CHECK (((select auth.jwt()) -> 'app_metadata' ->> 'role') IN ('admin', 'engineering', 'planner', 'foreman'));
