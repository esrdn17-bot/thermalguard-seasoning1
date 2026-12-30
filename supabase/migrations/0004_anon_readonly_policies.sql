-- =============================================================================
-- ThermalGuard Seasoning Oil 1 — Public Read-Only Dashboard Access (Fase 2)
-- Allows anyone with the dashboard URL to READ monitoring views/tables.
-- INSERT / UPDATE / DELETE remain strictly locked to authenticated roles.
-- =============================================================================

CREATE POLICY "areas_select_anon_ro" ON public.areas FOR SELECT TO anon USING (true);
CREATE POLICY "folders_select_anon_ro" ON public.flir_folders FOR SELECT TO anon USING (true);
CREATE POLICY "thresholds_select_anon_ro" ON public.threshold_standards FOR SELECT TO anon USING (true);
CREATE POLICY "assets_select_anon_ro" ON public.assets FOR SELECT TO anon USING (true);
CREATE POLICY "inspections_select_anon_ro" ON public.thermal_inspections FOR SELECT TO anon USING (true);
CREATE POLICY "pm_actions_select_anon_ro" ON public.pm_actions FOR SELECT TO anon USING (true);

GRANT SELECT ON
  public.areas,
  public.flir_folders,
  public.threshold_standards,
  public.assets,
  public.thermal_inspections,
  public.pm_actions,
  public.v_dashboard_inspections
TO anon;
