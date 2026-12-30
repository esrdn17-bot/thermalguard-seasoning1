-- =============================================================================
-- ThermalGuard Seasoning Oil 1 — Seed Data (Fase 1)
-- Includes:
--   - 3 Production Areas (PSO = Pre-Process & Kajiwara, PAO = Packing)
--   - NETA MTS / NFPA 70B baseline component thresholds
--   - All 9 FLIR Ignite folders from 2026 (sorted chronologically by month)
--   - 2 Real FLIR C3-X sample records observed from PSO DESEMBER 2026
-- =============================================================================

-- Areas
INSERT INTO public.areas (code, flir_group_code, name, description, sort_order) VALUES
  ('PRE_PROCESS', 'PSO', 'Pre-Process', 'Area persiapan bahan baku, storage tank, mixer, dan pompa transfer minyak', 1),
  ('KAJIWARA', 'PSO', 'Main Process (Kajiwara)', 'Area pemasakan utama kettle Kajiwara, kontrol steam, dan panel SSR heater', 2),
  ('PACKING', 'PAO', 'Packing', 'Area lini pengemasan (PAO) seasoning oil, sealer, conveyor, dan inverter', 3)
ON CONFLICT (code) DO NOTHING;

-- Baseline Threshold Standards (NETA MTS / NFPA 70B)
INSERT INTO public.threshold_standards
  (component_type, normal_max_c, warning_min_c, critical_min_c, delta_t_monitor_c, delta_t_warning_c, delta_t_critical_c, recommended_emissivity_min, recommended_emissivity_max, notes)
VALUES
  ('MCB / MCCB',        59.9, 60.0, 80.0, 10.0, 21.0, 40.0, 0.85, 0.90, 'Housing PVC/ABS ~0.90, terminal baut ~0.85'),
  ('Kontaktor',         64.9, 65.0, 85.0, 10.0, 21.0, 40.0, 0.88, 0.92, 'Periksa keseragaman suhu fasa R-S-T'),
  ('Busbar / Terminal', 64.9, 65.0, 90.0, 10.0, 21.0, 40.0, 0.80, 0.90, 'Hindari tembaga mengkilap; bidik bagian cat/oksida/isolasi'),
  ('VFD / Inverter',    54.9, 55.0, 70.0, 10.0, 21.0, 40.0, 0.90, 0.95, 'Fokus heatsink & exhaust fan'),
  ('SSR / Heater',      69.9, 70.0, 90.0, 10.0, 21.0, 40.0, 0.85, 0.92, 'Periksa heatsink paste & kekencangan skun output')
ON CONFLICT (component_type) DO NOTHING;

-- 2026 FLIR Ignite Source Folders (1,362 total files across 9 folders, sorted by month)
INSERT INTO public.flir_folders
  (year_month, sort_index, source_folder_name, drive_folder_name, area_group, uploaded_to_flir_at, expected_file_count, notes)
VALUES
  ('2026-01', 1, 'PAO Januari 2026',          '2026-01_JAN_PAO_PACKING',              'PAO',       '2026-07-30', 133, 'Area Packing (PAO) - Januari 2026'),
  ('2026-04', 2, '13 APRIL 2026',             '2026-04_APR_13-APRIL_TO_SORT',         'MIXED_TBD', '2026-07-30',  53, 'Perlu verifikasi area (PSO/PAO) dari field Notes'),
  ('2026-05', 3, 'PAO Mei 2026',              '2026-05_MAY_PAO_PACKING',              'PAO',       '2026-07-30', 280, 'Area Packing (PAO) - Mei 2026'),
  ('2026-06', 4, 'JUNI 2026',                 '2026-06_JUN_JUNI_TO_SORT',             'MIXED_TBD', '2026-07-30',  33, 'Perlu verifikasi area (PSO/PAO) dari field Notes'),
  ('2026-07', 5, 'PAO Juli 2026',             '2026-07_JUL_PAO_PACKING',              'PAO',       '2026-07-30', 518, 'Area Packing (PAO) - Juli 2026 (volume tertinggi)'),
  ('2026-08', 6, '2026/PSO 1 Agustus 2026',   '2026-08_AGU_PSO_PREPROCESS_KAJIWARA',  'PSO',       '2026-08-01',  80, 'Area Pre-Process & Kajiwara (PSO) - Agustus 2026'),
  ('2026-09', 7, 'PAO SEPT 2026',             '2026-09_SEP_PAO_PACKING',              'PAO',       '2026-09-08',  87, 'Area Packing (PAO) - September 2026'),
  ('2026-11', 8, 'PAO November 2026',         '2026-11_NOV_PAO_PACKING',              'PAO',       '2026-11-16',  68, 'Area Packing (PAO) - November 2026'),
  ('2026-12', 9, 'PSO DESEMBER 2026',         '2026-12_DES_PSO_PREPROCESS_KAJIWARA',  'PSO',       '2026-12-01', 110, 'Area Pre-Process & Kajiwara (PSO) - Desember 2026')
ON CONFLICT (source_folder_name) DO NOTHING;

-- Initial Real Assets mapped from PSO DESEMBER 2026 (PSO = Pre-Process & Kajiwara)
INSERT INTO public.assets (asset_code, area_id, machine_name, panel_name, component_name, component_type, flir_note_alias, pos_x, pos_y, pos_z)
VALUES
  (
    'PNL-PSO-GDA',
    (SELECT id FROM public.areas WHERE code = 'PRE_PROCESS'),
    'Gudang Atas PSO',
    'Panel Gudang Atas',
    'Kabel / Terminal Breaker Schneider',
    'MCB / MCCB',
    'Panel gudang atas',
    -1.60, 0.90, -0.85
  ),
  (
    'PNL-PSO-STG16',
    (SELECT id FROM public.areas WHERE code = 'PRE_PROCESS'),
    'Storage Tank Oil 16',
    'Panel Stg 16',
    'Terminal Kontrol & Distribusi',
    'Busbar / Terminal',
    'Stg 16',
    -2.40, 0.52, -0.55
  )
ON CONFLICT (asset_code) DO NOTHING;

-- 2 Verified Real FLIR C3-X Sample Inspections from PSO DESEMBER 2026
INSERT INTO public.thermal_inspections (
  file_sha256, file_name, flir_folder_id, asset_id, raw_flir_notes,
  captured_at, uploaded_at, max_temp_c, min_temp_c, spot_temp_c,
  ambient_temp_c, is_saturated, emissivity, distance_m, humidity_pct,
  status, calibration_flag, is_real_sample
) VALUES
  (
    'sample-real-flir2967-20261201',
    'FLIR2967 (1).jpg',
    (SELECT id FROM public.flir_folders WHERE year_month = '2026-12'),
    (SELECT id FROM public.assets WHERE asset_code = 'PNL-PSO-GDA'),
    'Panel gudang atas',
    '2026-12-01T09:04:00+07:00',
    '2026-12-07T08:50:00+07:00',
    160.00, 35.30, 51.80, 30.00, true, 1.00, 0.00, 45.00,
    'CRITICAL', true, true
  ),
  (
    'sample-real-flir3058-20261202',
    'FLIR3058 (1).jpg',
    (SELECT id FROM public.flir_folders WHERE year_month = '2026-12'),
    (SELECT id FROM public.assets WHERE asset_code = 'PNL-PSO-STG16'),
    'Stg 16',
    '2026-12-02T08:44:00+07:00',
    '2026-12-07T08:50:00+07:00',
    78.20, 40.90, 48.80, 30.00, false, 1.00, 0.00, 45.00,
    'WARNING', true, true
  )
ON CONFLICT (file_sha256) DO NOTHING;

-- Initial Corrective & Preventive Actions for the 2 real findings
INSERT INTO public.pm_actions (inspection_id, priority, sla_label, corrective_action, preventive_action, pic_role, action_status)
SELECT
  id, 'P1', '< 24 Jam',
  'Segera verifikasi lapangan & LOTO. Periksa torsi baut terminal bawah breaker Schneider, tanda gosong/leleh, dan ukur arus fasa dengan clamp meter.',
  'Re-scan thermal setelah perbaikan (beban >= 70%). Koreksi emissivity kamera ke 0.85-0.90 & jarak 0.5-1.0 m. Naikkan inspeksi menjadi mingguan selama 1 bulan.',
  'Foreman Process', 'OPEN'
FROM public.thermal_inspections WHERE file_name = 'FLIR2967 (1).jpg'
AND NOT EXISTS (
  SELECT 1 FROM public.pm_actions p WHERE p.inspection_id = thermal_inspections.id
);

INSERT INTO public.pm_actions (inspection_id, priority, sla_label, corrective_action, preventive_action, pic_role, action_status)
SELECT
  id, 'P2', '<= 7 Hari',
  'Jadwalkan torque-check semua terminal di panel Stg 16 saat downtime produksi. Verifikasi beban arus puncak & oksidasi pada lug kabel.',
  'Koreksi setting emissivity ke 0.85 & jarak 0.8 m saat re-scan. Standarisasi Notes menjadi kode aset PNL-PSO-STG16.',
  'Foreman Process', 'OPEN'
FROM public.thermal_inspections WHERE file_name = 'FLIR3058 (1).jpg'
AND NOT EXISTS (
  SELECT 1 FROM public.pm_actions p WHERE p.inspection_id = thermal_inspections.id
);
