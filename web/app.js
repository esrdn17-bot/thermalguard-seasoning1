const NORM_MAX_C = 30.0;
const OBS_MIN_C = 40.0;
const WARN_MIN_C = 50.0;
const HIGH_MIN_C = 60.0;
const MAX_CRIT_C = 70.0;
const PM_INTERVAL_DAYS = 14;
const SUPABASE_URL = 'https://aknyjqesnufwnoebaovg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_rO94BJKoPfJUEqL4ZoGXVg_98LZNV_5';
const DASHBOARD_URL = 'https://thermalguard-seasoning1.vercel.app/#schedule';

const folders2026 = [
  { ym: '2026-01', src: 'PAO Januari 2026', dst: '2026-01_JAN_PAO_PACKING', grp: 'PAO', files: 133, id: '1M4EhNc0ilqF5EydVUBjWFbyr81nAgMBz', status: 'PENDING' },
  { ym: '2026-04', src: '13 APRIL 2026', dst: '2026-04_APR_13-APRIL_TO_SORT', grp: 'MIXED_TBD', files: 53, id: '1PYhlmMPKp_3Ax9mdLDPaNSCdV7IPVCSw', status: 'PENDING' },
  { ym: '2026-05', src: 'PAO Mei 2026', dst: '2026-05_MAY_PAO_PACKING', grp: 'PAO', files: 280, id: '1hAyXgFYzSkoiwMf5iY_OhOLwCvgaoOZ-', status: 'PENDING' },
  { ym: '2026-06', src: 'JUNI 2026', dst: '2026-06_JUN_JUNI_TO_SORT', grp: 'MIXED_TBD', files: 33, id: '18netfjtUs2G46Ux71h5650NP7xxTkPn_', status: 'PENDING' },
  { ym: '2026-07', src: 'PAO Juli 2026', dst: '2026-07_JUL_PAO_PACKING', grp: 'PAO', files: 518, id: '1dbo4XaD_MuzeOAHD09beFMciVK2Cfdkq', status: 'PENDING' },
  { ym: '2026-08', src: '2026/PSO 1 Agustus 2026', dst: '2026-08_AGU_PSO_PREPROCESS_KAJIWARA', grp: 'PSO', files: 80, id: '15uY8sBukDkLrhg6U7POMmSTxjVa-worW', status: 'PENDING' },
  { ym: '2026-09', src: 'PAO SEPT 2026', dst: '2026-09_SEP_PAO_PACKING', grp: 'PAO', files: 87, id: '1KolgMJFLW16gpJM3DSDbm08wvey8tv8A', status: 'PENDING' },
  { ym: '2026-11', src: 'PAO November 2026', dst: '2026-11_NOV_PAO_PACKING', grp: 'PAO', files: 68, id: '1Bny2Zg8Dy0U0_W1NIFyKAj2xTDh31YpN', status: 'PENDING' },
  { ym: '2026-12', src: 'PSO DESEMBER 2026', dst: '2026-12_DES_PSO_PREPROCESS_KAJIWARA', grp: 'PSO', files: 110, id: '1CWIlGhhyeDsznz9EmH3cIbZBlra8IltI', status: 'SAMPLE SYNCED' }
];
const months = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
let records = [
  { id: 'real-2967', source: 'REAL', file: 'FLIR2967 (1).jpg', panelName: 'Panel Gudang Atas', component: 'Terminal Breaker Schneider', area: 'Pre-Process', notes: 'Panel gudang atas (PSO Des 2026)', capturedAt: '2026-12-01 09:04', uploadedAt: '2026-12-07 08:50', maxTempC: 160.0, saturated: true, spotTempC: 51.8, ambientC: 30.0, emissivity: 1.00, distanceM: 0.0, historyC: [49.2, 54.0, 62.4, 78.1, 108.5, 160.0], pos3d: { x: -1.6, y: 0.92, z: -0.85 }, peakOffset: { x: 0.14, z: 0.08 }, rootCause: 'Saturasi penuh >160°C (melampaui batas suhu max 70°C) mengindikasikan resistansi kontak sangat tinggi pada sambungan kabel/baut terminal bawah breaker Schneider (potensi kendor, oksidasi, atau beban berlebih).', corrective: 'LOTO segera (<24 jam). Buka panel, periksa indikasi gosong/leleh isolasi, kencangkan ulang baut terminal sesuai torsi, ukur arus tiap fasa (clamp meter), ganti breaker/lug bila rusak.', preventive: 'Re-scan thermal setelah perbaikan pada beban ≥70%. Set emissivity ke 0.85–0.90 & jarak 0.5–1.0 m. Lakukan cek mingguan selama 1 bulan.', actionStatus: 'Open', sla: 'Darurat / LOTO (< 24 Jam)' },
  { id: 'sim-kj-01', source: 'SIM', file: 'FLIR3012.jpg', panelName: 'Panel Kajiwara 1', component: 'SSR Heater Zone A', area: 'Main Process (Kajiwara)', notes: 'SSR Zone A panas', capturedAt: '2026-12-04 10:15', uploadedAt: '2026-12-07 09:10', maxTempC: 94.2, saturated: false, spotTempC: 88.4, ambientC: 33.5, emissivity: 0.90, distanceM: 0.8, historyC: [56.0, 60.5, 65.2, 72.8, 84.4, 94.2], pos3d: { x: -0.2, y: 0.55, z: -0.82 }, peakOffset: { x: -0.15, z: 0.1 }, rootCause: 'Panas SSR menembus suhu max 70°C akibat disipasi heatsink menurun (debu/uap minyak) atau arus beban heater tinggi terus-menerus.', corrective: 'Periksa thermal paste heatsink SSR, pastikan cooling fan panel bekerja normal, & kencangkan skun kabel output heater Panel Kajiwara 1.', preventive: 'Bersihkan filter fan panel tiap 2 minggu & siapkan unit SSR cadangan.', actionStatus: 'In Progress', sla: 'Darurat / LOTO (< 24 Jam)' },
  { id: 'real-3058', source: 'REAL', file: 'FLIR3058 (1).jpg', panelName: 'Panel Storage Tank Kajiwara', component: 'Terminal Kontrol', area: 'Pre-Process', notes: 'Panel Storage Tank Kajiwara (PSO Des 2026)', capturedAt: '2026-12-02 08:44', uploadedAt: '2026-12-07 08:50', maxTempC: 78.2, saturated: false, spotTempC: 48.8, ambientC: 30.0, emissivity: 1.00, distanceM: 0.0, historyC: [52.4, 55.1, 60.8, 66.2, 72.5, 78.2], pos3d: { x: -2.4, y: 0.52, z: -0.55 }, peakOffset: { x: 0.04, z: -0.1 }, rootCause: 'Mencapai 78.2°C (≥70°C Suhu Max). Potensi koneksi lug kurang kencang atau oksidasi tembaga pada terminal distribusi kontrol Panel Storage Tank Kajiwara.', corrective: 'Segera jadwalkan torque-check semua terminal Panel Storage Tank Kajiwara (<24 jam). Cek beban arus puncak & kondisi fisik isolasi kabel.', preventive: 'Koreksi emissivity ke 0.85 & jarak 0.8 m saat re-scan. Standarisasi penulisan Notes → kode aset PNL-PSO-STG16.', actionStatus: 'Open', sla: 'Darurat / LOTO (< 24 Jam)' },
  { id: 'sim-kj-02', source: 'SIM', file: 'FLIR3018.jpg', panelName: 'Panel Kajiwara 2', component: 'Kontaktor Scraper', area: 'Main Process (Kajiwara)', notes: 'Kontaktor scraper', capturedAt: '2026-12-04 10:32', uploadedAt: '2026-12-07 09:14', maxTempC: 71.8, saturated: false, spotTempC: 64.5, ambientC: 33.2, emissivity: 0.90, distanceM: 0.7, historyC: [53.2, 55.8, 59.0, 63.4, 67.9, 71.8], pos3d: { x: 0.44, y: 0.55, z: 0.65 }, peakOffset: { x: -0.05, z: 0.14 }, rootCause: 'Kontak internal mulai aus (contact resistance meningkat) akibat siklus start/stop motor scraper yang sering hingga menyentuh batas suhu max 70°C.', corrective: 'Inspeksi permukaan kontak kontaktor motor scraper segera. Bersihkan atau rencanakan penggantian unit bila sudah pitting.', preventive: 'Pantau suhu beban penuh di jadwal PM 2 minggu berikutnya.', actionStatus: 'In Progress', sla: 'Darurat / LOTO (< 24 Jam)' },
  { id: 'sim-pk-02', source: 'SIM', file: 'FLIR3044.jpg', panelName: 'Panel Mesin Packing FT 58', component: 'Inverter Conveyor', area: 'Packing', notes: 'VFD exhaust hangat (PAO)', capturedAt: '2026-12-03 14:20', uploadedAt: '2026-12-07 09:12', maxTempC: 67.4, saturated: false, spotTempC: 61.2, ambientC: 31.0, emissivity: 0.92, distanceM: 0.7, historyC: [49.0, 51.3, 54.0, 58.6, 63.1, 67.4], pos3d: { x: 1.95, y: 0.48, z: 0.82 }, peakOffset: { x: 0.2, z: -0.08 }, rootCause: 'Aliran udara pendingin VFD mulai terhambat residu debu bumbu/minyak pada filter panel sehingga suhu masuk zona High Risk (>60°C, mendekati max 70°C).', corrective: 'Bersihkan filter ventilasi panel & heatsink VFD segera (≤24–48 jam). Cek putaran fan internal inverter.', preventive: 'Masukkan pembersihan filter Panel Mesin Packing FT 58 ke checklist PM rutin per 2 minggu.', actionStatus: 'Open', sla: 'Segera (≤ 48 Jam)' },
  { id: 'sim-pk-03', source: 'SIM', file: 'FLIR3049.jpg', panelName: 'Packing Line 2', component: 'SSR Sealer Vertical', area: 'Packing', notes: 'Sealer L2 (PAO)', capturedAt: '2026-12-03 14:48', uploadedAt: '2026-12-07 09:16', maxTempC: 61.3, saturated: false, spotTempC: 55.2, ambientC: 31.2, emissivity: 0.90, distanceM: 0.7, historyC: [52.0, 53.5, 55.2, 57.1, 59.8, 61.3], pos3d: { x: 2.72, y: 0.48, z: 0.2 }, peakOffset: { x: -0.06, z: -0.06 }, rootCause: 'Suhu melewati batas High Risk (>60°C). Kenaikan bertahap mengindikasikan ventilasi heatsink mulai kotor atau beban sealer meningkat.', corrective: 'Bersihkan sirip heatsink SSR & cek kekencangan terminal heater sealer segera.', preventive: 'Cek ulang suhu pada siklus PM 2 minggu berikutnya agar tidak menyentuh suhu max 70°C.', actionStatus: 'Open', sla: 'Segera (≤ 48 Jam)' },
  { id: 'sim-pp-02', source: 'SIM', file: 'FLIR3061.jpg', panelName: 'Mixer Pre-Process 1', component: 'MCCB Incoming', area: 'Pre-Process', notes: 'MCCB fasa S hangat', capturedAt: '2026-12-02 09:18', uploadedAt: '2026-12-07 09:15', maxTempC: 54.6, saturated: false, spotTempC: 49.0, ambientC: 30.5, emissivity: 0.90, distanceM: 0.8, historyC: [44.2, 46.1, 47.8, 49.5, 52.0, 54.6], pos3d: { x: -1.85, y: 0.48, z: 0.95 }, peakOffset: { x: 0.1, z: 0.04 }, rootCause: 'Memasuki zona Warning (50–60°C). Perlu pengecekan torsi baut terminal & kebersihan ventilasi panel pada jadwal downtime terdekat.', corrective: 'Jadwalkan pemeriksaan koneksi fasa S & pembersihan panel dalam ≤7 hari.', preventive: 'Pantau tren suhu pada siklus PM 2 minggu berikutnya.', actionStatus: 'Open', sla: 'Monitor ≤ 7 Hari' },
  { id: 'sim-kj-03', source: 'SIM', file: 'FLIR3024.jpg', panelName: 'Steam Controller', component: 'Busbar R-S-T', area: 'Main Process (Kajiwara)', notes: 'Observation suhu', capturedAt: '2026-12-04 10:55', uploadedAt: '2026-12-07 09:18', maxTempC: 49.5, saturated: false, spotTempC: 44.1, ambientC: 32.8, emissivity: 0.88, distanceM: 0.9, historyC: [47.2, 46.8, 48.0, 48.6, 49.1, 49.5], pos3d: { x: -0.72, y: 0.48, z: 0.82 }, peakOffset: { x: 0, z: 0 }, rootCause: 'Zona Observation (40–50°C) — masih aman namun perlu dipantau bila tren meningkat.', corrective: 'Catat sebagai baseline & cek keseragaman beban fasa R-S-T saat PM berikutnya.', preventive: 'Lanjutkan PM 2 minggu sekali.', actionStatus: 'Closed', sla: 'Observasi (14 Hari)' },
  { id: 'sim-pp-03', source: 'SIM', file: 'FLIR3066.jpg', panelName: 'Pompa Transfer Minyak', component: 'VFD Pompa', area: 'Pre-Process', notes: 'Observation suhu', capturedAt: '2026-12-02 09:35', uploadedAt: '2026-12-07 09:19', maxTempC: 42.1, saturated: false, spotTempC: 38.6, ambientC: 30.2, emissivity: 0.92, distanceM: 0.8, historyC: [41.5, 42.0, 40.9, 41.8, 42.4, 42.1], pos3d: { x: -2.75, y: 0.48, z: 0.4 }, peakOffset: { x: 0.08, z: -0.08 }, rootCause: 'Zona Observation (40–50°C) — suhu operasi wajar.', corrective: 'Tidak diperlukan tindakan korektif.', preventive: 'Lanjutkan PM 2 minggu sekali.', actionStatus: 'Closed', sla: 'Observasi (14 Hari)' },
  { id: 'sim-pk-04', source: 'SIM', file: 'FLIR3053.jpg', panelName: 'Packing Line 3', component: 'MCB Control', area: 'Packing', notes: 'Normal (PAO)', capturedAt: '2026-12-03 15:10', uploadedAt: '2026-12-07 09:20', maxTempC: 38.4, saturated: false, spotTempC: 35.2, ambientC: 29.8, emissivity: 0.90, distanceM: 0.7, historyC: [37.5, 38.0, 38.2, 37.9, 38.1, 38.4], pos3d: { x: 2.55, y: 0.48, z: 1.25 }, peakOffset: { x: 0, z: 0.08 }, rootCause: 'Di bawah batas Observation (<40°C; catatan: standar Normal tertulis <30°C, rentang 30–39.9°C sementara masuk Normal/transisi).', corrective: 'Tidak diperlukan tindakan korektif.', preventive: 'Lanjutkan PM 2 minggu sekali.', actionStatus: 'Closed', sla: 'Rutin (14 Hari)' }
];

let liveSchedules = [];
let liveLatestCapture = null;
let state = { unit: 'C', area: 'all', status: 'all', search: '', selectedId: 'real-2967', palette: 'iron', renderMode: 'solid', manualOverride: false, calMonth: 11, calYear: 2026, analysisFilter: 'all', analysisArea: 'all', detailId: null };

function areaGroupCode(area) {
  return area === 'Packing' ? 'PAO' : 'PSO';
}

function getPhotoSource(r) {
  if (r.photoUrl) return { url: r.photoUrl, kind: 'storage', label: 'FOTO AKTUAL FLIR' };
  if (r.driveFileId) return { url: `https://drive.google.com/thumbnail?id=${encodeURIComponent(r.driveFileId)}&sz=w1000`, kind: 'drive', label: 'FOTO GOOGLE DRIVE' };
  return { url: null, kind: 'preview', label: 'BELUM UPLOAD FOTO ASLI' };
}

function classifyDetailed(r) {
  if (r.saturated || r.maxTempC > MAX_CRIT_C) return 'MAX_EXCEEDED';
  if (r.maxTempC === MAX_CRIT_C) return 'MAX_AT_LIMIT';
  if (r.maxTempC >= HIGH_MIN_C) return 'HIGH_RISK';
  if (r.maxTempC >= WARN_MIN_C) return 'WARNING';
  if (r.maxTempC >= OBS_MIN_C) return 'OBSERVATION';
  return 'NORMAL';
}

function metaDetailed(det, sat = false) {
  if (det === 'MAX_EXCEEDED') return { label: sat ? 'MELAMPAUI MAX (SAT)' : 'MELAMPAUI MAX >70°', hex: '#ff2e4c' };
  if (det === 'MAX_AT_LIMIT') return { label: 'SUHU MAX 70°', hex: '#ff4d4f' };
  if (det === 'HIGH_RISK') return { label: 'HIGH RISK 60–70°', hex: '#f97316' };
  if (det === 'WARNING') return { label: 'WARNING 50–60°', hex: '#f59e0b' };
  if (det === 'OBSERVATION') return { label: 'OBSERVATION 40–50°', hex: '#38bdf8' };
  return { label: 'NORMAL <30°*', hex: '#22c55e' };
}

function escapeHtml(v) {
  return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function classify(r) {
  if (r.saturated || r.maxTempC >= MAX_CRIT_C) return 'MAX_CRITICAL';
  if (r.maxTempC >= HIGH_MIN_C) return 'HIGH_RISK';
  if (r.maxTempC >= WARN_MIN_C) return 'WARNING';
  if (r.maxTempC >= OBS_MIN_C) return 'OBSERVATION';
  return 'NORMAL';
}
function rank(s) { return { MAX_CRITICAL: 5, HIGH_RISK: 4, WARNING: 3, OBSERVATION: 2, NORMAL: 1 }[s] || 0; }
function meta(s, sat = false) {
  if (s === 'MAX_CRITICAL') return { label: sat ? 'SUHU MAX (SAT)' : 'SUHU MAX ≥70°', hex: '#ff3b4e' };
  if (s === 'HIGH_RISK') return { label: 'HIGH RISK 60–70°', hex: '#f97316' };
  if (s === 'WARNING') return { label: 'WARNING 50–60°', hex: '#f59e0b' };
  if (s === 'OBSERVATION') return { label: 'OBSERVATION 40–50°', hex: '#38bdf8' };
  return { label: 'NORMAL <30°*', hex: '#22c55e' };
}
function tv(c) { return state.unit === 'C' ? c : (c * 9 / 5) + 32; }
function fmtT(c, sat = false) { return `${sat ? '>' : ''}${tv(c).toFixed(1)} °${state.unit}`; }
function fmtD(dc) { return `+${(state.unit === 'C' ? dc : dc * 9 / 5).toFixed(1)} °${state.unit}`; }
function fmtDateId(iso) {
  if (!iso) return '-';
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
function getTodayJakartaISO() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
function palRGB(t, pal) {
  t = Math.max(0, Math.min(1, t));
  const maps = {
    iron: [[0, [8, 5, 42]], [0.25, [90, 14, 128]], [0.52, [206, 44, 72]], [0.78, [252, 138, 22]], [1, [255, 252, 196]]],
    plasma: [[0, [13, 8, 135]], [0.3, [126, 3, 168]], [0.56, [204, 71, 120]], [0.82, [248, 149, 64]], [1, [240, 249, 33]]],
    rainbow: [[0, [16, 26, 165]], [0.28, [16, 185, 220]], [0.52, [52, 211, 110]], [0.76, [250, 204, 21]], [1, [239, 68, 68]]],
    arctic: [[0, [10, 16, 40]], [0.35, [22, 98, 175]], [0.65, [56, 189, 248]], [0.85, [226, 232, 240]], [1, [255, 90, 31]]]
  };
  const st = maps[pal] || maps.iron;
  for (let i = 0; i < st.length - 1; i++) {
    if (t <= st[i + 1][0]) {
      const lt = (t - st[i][0]) / (st[i + 1][0] - st[i][0]);
      return [0, 1, 2].map(k => Math.round(st[i][1][k] + lt * (st[i + 1][1][k] - st[i][1][k])));
    }
  }
  return st[st.length - 1][1];
}
function getFiltered() {
  const q = state.search.trim().toLowerCase();
  return records.map(r => ({ ...r, status: classify(r), deltaT: r.maxTempC - r.ambientC }))
    .filter(r => (state.area === 'all' || r.area === state.area) && (state.status === 'all' || r.status === state.status) && (!q || [r.panelName, r.component, r.notes, r.file, r.area].join(' ').toLowerCase().includes(q)))
    .sort((a, b) => rank(b.status) - rank(a.status) || b.maxTempC - a.maxTempC);
}
async function trySupabaseSync() {
  const headers = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` };
  try {
    const [inspRes, schedRes, latestRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/v_dashboard_inspections?select=*&order=max_temp_c.desc`, { headers }),
      fetch(`${SUPABASE_URL}/rest/v1/pm_schedules?is_active=eq.true&order=next_due_date.asc`, { headers }),
      fetch(`${SUPABASE_URL}/rest/v1/v_latest_capture?select=*`, { headers })
    ]);
    if (inspRes.ok) {
      const rows = await inspRes.json();
      if (Array.isArray(rows) && rows.length > 0) {
        let actualPhotoCount = 0;
        rows.forEach(row => {
          if (row.photo_url || row.drive_file_id) actualPhotoCount += 1;
          const idx = records.findIndex(r => r.file === row.file_name);
          const mappedArea = row.area_name || (row.area_group === 'PAO' ? 'Packing' : 'Pre-Process');
          const cap = row.captured_at ? row.captured_at.slice(0, 16).replace('T', ' ') : '-';
          const patch = {
            photoUrl: row.photo_url || null,
            storagePath: row.storage_path || null,
            driveFileId: row.drive_file_id || null,
            driveViewUrl: row.drive_view_url || null,
            maxTempC: row.max_temp_c != null ? Number(row.max_temp_c) : undefined,
            spotTempC: row.spot_temp_c != null ? Number(row.spot_temp_c) : undefined,
            ambientC: row.ambient_temp_c != null ? Number(row.ambient_temp_c) : undefined,
            saturated: !!row.is_saturated,
            emissivity: row.emissivity != null ? Number(row.emissivity) : undefined,
            distanceM: row.distance_m != null ? Number(row.distance_m) : undefined,
            notes: row.raw_flir_notes || undefined,
            capturedAt: cap,
            cameraModel: row.camera_model || 'FLIR C3-X',
            sla: row.action_sla || undefined,
            corrective: row.corrective_action || undefined,
            preventive: row.preventive_action || undefined,
            actionStatus: row.action_status || undefined,
            priority: row.action_priority || undefined
          };
          if (idx >= 0) {
            Object.entries(patch).forEach(([k, v]) => { if (v !== undefined) records[idx][k] = v; });
          } else {
            const mx = Number(row.max_temp_c || 0);
            records.push({
              id: `db-${row.id}`,
              source: 'REAL',
              file: row.file_name,
              panelName: row.panel_name || row.raw_flir_notes || row.file_name,
              component: row.component_name || row.component_type || 'Komponen Panel',
              area: mappedArea,
              notes: row.raw_flir_notes || '-',
              capturedAt: cap,
              uploadedAt: row.uploaded_at ? row.uploaded_at.slice(0, 16).replace('T', ' ') : '-',
              maxTempC: mx,
              saturated: !!row.is_saturated,
              spotTempC: Number(row.spot_temp_c || Math.max(25, mx - 5)),
              ambientC: Number(row.ambient_temp_c || 30),
              emissivity: Number(row.emissivity || 1.0),
              distanceM: Number(row.distance_m || 0.0),
              historyC: [Math.max(25, mx - 12), Math.max(25, mx - 9), Math.max(25, mx - 7), Math.max(25, mx - 4), Math.max(25, mx - 2), mx].map(v => +v.toFixed(1)),
              pos3d: { x: mappedArea === 'Packing' ? 2.1 : mappedArea === 'Main Process (Kajiwara)' ? 0.1 : -2.0, y: 0.52, z: (Math.random() - 0.5) * 1.2 },
              peakOffset: { x: 0.05, z: 0.05 },
              rootCause: `Data aktual dari database Thermal Camera Checking Report (${row.source_folder_name || '2026'}).`,
              corrective: row.corrective_action || 'Lakukan verifikasi lapangan sesuai standar SLA.',
              preventive: row.preventive_action || 'Re-scan thermal dengan emissivity 0.85–0.90 & jarak 0.5–1.0 m.',
              actionStatus: row.action_status || 'OPEN',
              sla: row.action_sla || 'Segera (< 24 Jam)',
              priority: row.action_priority || 'P1',
              photoUrl: row.photo_url || null,
              driveFileId: row.drive_file_id || null,
              driveViewUrl: row.drive_view_url || null,
              cameraModel: row.camera_model || 'FLIR C3-X'
            });
          }
        });
        document.getElementById('dbStatusBadge').textContent = `LIVE SUPABASE (READ-ONLY) · ${rows.length} DATA RIIL`;
        const note = document.getElementById('photoSyncNote');
        if (note) {
          if (actualPhotoCount > 0) {
            note.className = 'dock rounded-xl px-3.5 py-2 text-[11px] mono text-emerald-300 border border-emerald-500/35 shrink-0';
            note.textContent = `✓ ${actualPhotoCount} foto asli FLIR terhubung langsung`;
          } else {
            note.className = 'dock rounded-xl px-3.5 py-2 text-[11px] mono text-amber-300 border border-amber-500/30 shrink-0';
            note.textContent = `Menunggu upload foto asli FLIR 2026 (${rows.length} record siap)`;
          }
        }
      }
    }
    if (schedRes.ok) {
      const sRows = await schedRes.json();
      if (Array.isArray(sRows)) liveSchedules = sRows;
    }
    if (latestRes.ok) {
      const lRows = await latestRes.json();
      if (Array.isArray(lRows) && lRows.length > 0) liveLatestCapture = lRows[0];
    }
    renderAll();
  } catch (_) {}
}
trySupabaseSync();

const bootStart = performance.now();
(function tb(now) {
  const p = Math.min(1, (now - bootStart) / 900), e = 1 - Math.pow(1 - p, 3);
  document.getElementById('bootTemp').textContent = `${(e * 160).toFixed(1).padStart(5, '0')} °C`;
  document.getElementById('bootBar').style.width = `${e * 100}%`;
  if (p < 1) requestAnimationFrame(tb);
  else { document.getElementById('preloader').classList.add('done'); document.getElementById('top').classList.add('hero-live'); }
})(bootStart);

const cur = document.getElementById('thermalCursor'); let cx = 0, cy = 0, tx = 0, ty = 0;
window.addEventListener('pointermove', e => {
  tx = e.clientX; ty = e.clientY;
  cur.classList.toggle('active', !!e.target.closest('a, button, select, input, canvas'));
  const c = e.target.closest('.panel-glass');
  if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--sx', `${e.clientX - r.left}px`); c.style.setProperty('--sy', `${e.clientY - r.top}px`); }
});
(function ac() { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(ac); })();
document.querySelectorAll('.magnetic').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.14}px,${(e.clientY - r.top - r.height / 2) * 0.14}px)`; });
  b.addEventListener('pointerleave', () => { b.style.transform = 'translate(0,0)'; });
});

const hf = document.getElementById('heroField'), hfCtx = hf.getContext('2d');
const stars = Array.from({ length: 58 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.00028, vy: -0.00025 - Math.random() * 0.00035, r: 1 + Math.random() * 2, c: ['#ff5a1f', '#fbbf24', '#38bdf8', '#ff3b4e'][Math.floor(Math.random() * 4)] }));
(function dhf() {
  const dpr = window.devicePixelRatio || 1, w = hf.clientWidth, h = hf.clientHeight;
  if (hf.width !== Math.round(w * dpr) || hf.height !== Math.round(h * dpr)) { hf.width = Math.round(w * dpr); hf.height = Math.round(h * dpr); }
  hfCtx.setTransform(dpr, 0, 0, dpr, 0, 0); hfCtx.clearRect(0, 0, w, h);
  stars.forEach(s => {
    s.x += s.vx; s.y += s.vy; if (s.y < -0.02) { s.y = 1.02; s.x = Math.random(); }
    const g = hfCtx.createRadialGradient(s.x * w, s.y * h, 0, s.x * w, s.y * h, s.r * 5);
    g.addColorStop(0, s.c + 'aa'); g.addColorStop(1, s.c + '00');
    hfCtx.fillStyle = g; hfCtx.beginPath(); hfCtx.arc(s.x * w, s.y * h, s.r * 5, 0, Math.PI * 2); hfCtx.fill();
  });
  requestAnimationFrame(dhf);
})();

function attachSurfaceRenderer(canvasEl, getRec, speed, camState) {
  const ctx = canvasEl.getContext('2d');
  canvasEl.addEventListener('pointerdown', e => { camState.drag = true; camState.lx = e.clientX; camState.ly = e.clientY; canvasEl.setPointerCapture(e.pointerId); });
  canvasEl.addEventListener('pointermove', e => { if (!camState.drag) return; camState.yaw += (e.clientX - camState.lx) * 0.01; camState.pitch = Math.max(0.18, Math.min(1.22, camState.pitch + (e.clientY - camState.ly) * 0.008)); camState.lx = e.clientX; camState.ly = e.clientY; });
  canvasEl.addEventListener('pointerup', () => { camState.drag = false; });
  (function loop(ts) {
    const dpr = window.devicePixelRatio || 1, w = Math.max(240, canvasEl.clientWidth), h = Math.max(220, canvasEl.clientHeight);
    if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) { canvasEl.width = Math.round(w * dpr); canvasEl.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const rec = getRec(); if (!camState.drag) camState.yaw += speed;
    const N = 22, amp = Math.min(1, Math.max(0.18, (rec.maxTempC - rec.ambientC) / 115)), ox = rec.peakOffset?.x || 0, oz = rec.peakOffset?.z || 0;
    const cls = classify(rec);
    const breath = 1 + Math.sin(ts * 0.004) * (cls === 'MAX_CRITICAL' || cls === 'HIGH_RISK' ? 0.05 : 0.015), grid = [];
    for (let i = 0; i <= N; i++) {
      const row = [];
      for (let j = 0; j <= N; j++) {
        const u = (i / N) * 2 - 1, v = (j / N) * 2 - 1;
        const ht = Math.max(0, Math.min(1, Math.exp(-(((u - ox) ** 2) / 0.16 + ((v - oz) ** 2) / 0.16)) * amp * breath + Math.exp(-(((u + 0.45) ** 2) / 0.24 + ((v + 0.35) ** 2) / 0.28)) * amp * 0.42 + 0.035 * Math.sin(u * 5.5) * Math.cos(v * 5.5) + 0.05));
        const x = u * 1.9, z = v * 1.9, y = ht * 2.15 - 0.38, cY = Math.cos(camState.yaw), sY = Math.sin(camState.yaw);
        const x1 = x * cY - z * sY, z1 = x * sY + z * cY, cP = Math.cos(camState.pitch), sP = Math.sin(camState.pitch);
        const y1 = y * cP - z1 * sP, z2 = y * sP + z1 * cP, k = Math.min(w, h) * 0.88 / (6.7 + z2);
        row.push({ sx: w * 0.5 + x1 * k, sy: h * 0.58 - y1 * k, z: z2, t: ht });
      }
      grid.push(row);
    }
    const q = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
      q.push({ pts: [a, b, c, d], t: (a.t + b.t + c.t + d.t) / 4, d: (a.z + b.z + c.z + d.z) / 4 });
    }
    q.sort((a, b) => b.d - a.d).forEach(fc => {
      const rgb = palRGB(fc.t, state.palette);
      ctx.beginPath(); fc.pts.forEach((p, k) => k ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy)); ctx.closePath();
      if (state.renderMode !== 'wire') { ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.93)`; ctx.fill(); }
      if (state.renderMode === 'wire') { ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.95)`; ctx.lineWidth = 1.1; ctx.stroke(); }
      else if (state.renderMode === 'hybrid') { ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 0.6; ctx.stroke(); }
    });
    let peak = grid[0][0]; grid.forEach(r => r.forEach(p => { if (p.t > peak.t) peak = p; }));
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(peak.sx, peak.sy); ctx.lineTo(peak.sx, peak.sy - 22); ctx.stroke();
    const lbl = `PEAK ${fmtT(rec.maxTempC, rec.saturated)}`;
    ctx.font = 'bold 11px ui-monospace, monospace'; const lw = ctx.measureText(lbl).width + 14;
    ctx.fillStyle = 'rgba(6,9,18,0.88)'; ctx.strokeStyle = meta(cls, rec.saturated).hex;
    ctx.beginPath(); ctx.roundRect(peak.sx - lw / 2, peak.sy - 44, lw, 21, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(lbl, peak.sx, peak.sy - 30);
    requestAnimationFrame(loop);
  })(0);
}
attachSurfaceRenderer(document.getElementById('heroMini3D'), () => records[0], 0.0045, { yaw: -0.6, pitch: 0.56, drag: false, lx: 0, ly: 0 });
attachSurfaceRenderer(document.getElementById('surface3DCanvas'), () => records.find(r => r.id === state.selectedId) || records[0], 0.0025, { yaw: -0.68, pitch: 0.62, drag: false, lx: 0, ly: 0 });

const plantCanvas = document.getElementById('plant3DCanvas'), pCtx = plantCanvas.getContext('2d');
const cam = { yaw: 0.65, pitch: 0.52, zoom: 0.96, cx: 0, cz: 0, tYaw: 0.65, tPitch: 0.52, tZoom: 0.96, tCx: 0, tCz: 0, dragging: false, lx: 0, ly: 0, dx: 0, dy: 0 };
let hitNodes = [];
const heatP = Array.from({ length: 42 }, (_, i) => ({ ni: i % 4, x: (Math.random() - 0.5) * 0.25, y: Math.random() * 1.4, z: (Math.random() - 0.5) * 0.25, sp: 0.35 + Math.random() * 0.45 }));
const chapters = [
  { max: 0.25, code: '01 / 04', badge: '01 // PLANT DIGITAL TWIN', col: '#38bdf8', title: '1.362 file thermal 2026 dalam ruang 3D.', body: 'Seluruh inspeksi tahun 2026 tersortir per bulan — standar suhu baru: <30°C Normal, 40–50°C Observation, 50–60°C Warning, >60°C High Risk, 70°C Suhu Max.', yaw: 0.62, pitch: 0.56, zoom: 0.95, cx: 0, cz: 0, sel: 'real-2967' },
  { max: 0.54, code: '02 / 04', badge: '02 // PSO · PANEL STORAGE TANK KAJIWARA (SUHU MAX ≥70°C)', col: '#ff3b4e', title: 'Panel Storage Tank Kajiwara mencapai 78.2 °C!', body: 'Melebihi batas suhu max 70°C. Panel Storage Tank Kajiwara (FLIR3058 / PNL-PSO-STG16) wajib tindakan segera (<24 jam).', yaw: 0.38, pitch: 0.44, zoom: 1.45, cx: -1.6, cz: -0.35, sel: 'real-3058' },
  { max: 0.80, code: '03 / 04', badge: '03 // PSO · PANEL GUDANG ATAS', col: '#ff3b4e', title: 'Saturasi Penuh >160 °C!', body: 'Foto aktual FLIR2967 (1).jpg dari PSO DESEMBER 2026 membutuhkan verifikasi LOTO segera di terminal bawah breaker Schneider.', yaw: 0.55, pitch: 0.40, zoom: 1.65, cx: -1.6, cz: -0.85, sel: 'real-2967' },
  { max: 1.01, code: '04 / 04', badge: '04 // PAO · PANEL MESIN PACKING FT 58', col: '#f97316', title: 'High Risk >60°C di Lini Packing.', body: 'Inverter Conveyor Panel Mesin Packing FT 58 (67.4°C) dan SSR Sealer Packing Line 2 (61.3°C) dijadwalkan pembersihan filter sebelum menyentuh suhu max 70°C.', yaw: -0.52, pitch: 0.52, zoom: 1.42, cx: 2.2, cz: 0.2, sel: 'sim-pk-02' }
];
let lastChap = -1;
window.addEventListener('scroll', () => {
  const st = window.scrollY, dh = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById('scrollLaser').style.width = `${Math.min(100, (st / Math.max(1, dh)) * 100)}%`;
  const sec = document.getElementById('story'), rect = sec.getBoundingClientRect();
  const prog = Math.max(0, Math.min(1, -rect.top / Math.max(1, sec.offsetHeight - window.innerHeight)));
  document.getElementById('storyProgBar').style.width = `${prog * 100}%`;
  document.getElementById('storyPct').textContent = `${Math.round(prog * 100)}%`;
  const ci = chapters.findIndex(c => prog <= c.max), ch = chapters[ci === -1 ? 3 : ci];
  if (!state.manualOverride && !cam.dragging) { cam.tYaw = ch.yaw + prog * 0.2; cam.tPitch = ch.pitch; cam.tZoom = ch.zoom; cam.tCx = ch.cx; cam.tCz = ch.cz; }
  if (ci !== lastChap) {
    lastChap = ci;
    document.getElementById('chapterCode').textContent = ch.code;
    document.getElementById('storyBadge').textContent = ch.badge; document.getElementById('storyBadge').style.color = ch.col;
    document.getElementById('storyTitle').textContent = ch.title; document.getElementById('storyBody').textContent = ch.body;
    if (!state.manualOverride) { state.selectedId = ch.sel; renderAll(); }
  }
}, { passive: true });
function p3(x, y, z, w, h) {
  const rx = x - cam.cx, rz = z - cam.cz, cY = Math.cos(cam.yaw), sY = Math.sin(cam.yaw);
  const x1 = rx * cY - rz * sY, z1 = rx * sY + rz * cY, cP = Math.cos(cam.pitch), sP = Math.sin(cam.pitch);
  const y1 = y * cP - z1 * sP, z2 = y * sP + z1 * cP, sc = Math.min(w, h) * 0.92 / (9.0 / cam.zoom + z2);
  return { sx: w * 0.5 + x1 * sc, sy: h * 0.56 - y1 * sc, z: z2 };
}
function box3(x, y, z, dx, dy, dz, f, st, w, h) {
  const hx = dx / 2, hz = dz / 2;
  const pts = [[x - hx, y, z - hz], [x + hx, y, z - hz], [x + hx, y, z + hz], [x - hx, y, z + hz], [x - hx, y + dy, z - hz], [x + hx, y + dy, z - hz], [x + hx, y + dy, z + hz], [x - hx, y + dy, z + hz]].map(p => p3(p[0], p[1], p[2], w, h));
  const faces = [{ i: [4, 5, 6, 7], c: f.t }, { i: [0, 1, 5, 4], c: f.a }, { i: [1, 2, 6, 5], c: f.b }, { i: [2, 3, 7, 6], c: f.a }, { i: [3, 0, 4, 7], c: f.b }];
  faces.forEach(fc => fc.d = fc.i.reduce((s, idx) => s + pts[idx].z, 0) / 4);
  faces.sort((a, b) => b.d - a.d).forEach(fc => {
    pCtx.beginPath(); fc.i.forEach((idx, k) => k ? pCtx.lineTo(pts[idx].sx, pts[idx].sy) : pCtx.moveTo(pts[idx].sx, pts[idx].sy)); pCtx.closePath();
    pCtx.fillStyle = fc.c; pCtx.fill(); if (st) { pCtx.strokeStyle = st; pCtx.lineWidth = 1; pCtx.stroke(); }
  });
}
function cyl3(x, y, z, r, ht, ct, cs, w, h) {
  const S = 14, bot = [], top = [];
  for (let i = 0; i < S; i++) { const a = (i / S) * Math.PI * 2; bot.push(p3(x + Math.cos(a) * r, y, z + Math.sin(a) * r, w, h)); top.push(p3(x + Math.cos(a) * r, y + ht, z + Math.sin(a) * r, w, h)); }
  const q = []; for (let i = 0; i < S; i++) { const ni = (i + 1) % S; q.push({ pts: [bot[i], bot[ni], top[ni], top[i]], d: (bot[i].z + bot[ni].z + top[ni].z + top[i].z) / 4 }); }
  q.sort((a, b) => b.d - a.d).forEach(fc => { pCtx.beginPath(); fc.pts.forEach((p, k) => k ? pCtx.lineTo(p.sx, p.sy) : pCtx.moveTo(p.sx, p.sy)); pCtx.closePath(); pCtx.fillStyle = cs; pCtx.fill(); pCtx.strokeStyle = 'rgba(255,255,255,0.08)'; pCtx.lineWidth = 0.6; pCtx.stroke(); });
  pCtx.beginPath(); top.forEach((p, k) => k ? pCtx.lineTo(p.sx, p.sy) : pCtx.moveTo(p.sx, p.sy)); pCtx.closePath(); pCtx.fillStyle = ct; pCtx.fill(); pCtx.strokeStyle = 'rgba(255,255,255,0.22)'; pCtx.lineWidth = 1; pCtx.stroke();
}
(function drawPlant(ts) {
  const dpr = window.devicePixelRatio || 1, w = Math.max(300, plantCanvas.clientWidth), h = Math.max(300, plantCanvas.clientHeight);
  if (plantCanvas.width !== Math.round(w * dpr) || plantCanvas.height !== Math.round(h * dpr)) { plantCanvas.width = Math.round(w * dpr); plantCanvas.height = Math.round(h * dpr); }
  pCtx.setTransform(dpr, 0, 0, dpr, 0, 0); pCtx.clearRect(0, 0, w, h);
  cam.yaw += (cam.tYaw - cam.yaw) * 0.08; cam.pitch += (cam.tPitch - cam.pitch) * 0.08; cam.zoom += (cam.tZoom - cam.zoom) * 0.08; cam.cx += (cam.tCx - cam.cx) * 0.08; cam.cz += (cam.tCz - cam.cz) * 0.08;
  for (let i = -4.5; i <= 4.5; i += 0.9) { const a = p3(i, 0, -2.7, w, h), b = p3(i, 0, 2.7, w, h); pCtx.strokeStyle = 'rgba(148,163,184,0.10)'; pCtx.lineWidth = 1; pCtx.beginPath(); pCtx.moveTo(a.sx, a.sy); pCtx.lineTo(b.sx, b.sy); pCtx.stroke(); }
  for (let j = -2.7; j <= 2.7; j += 0.9) { const a = p3(-4.5, 0, j, w, h), b = p3(4.5, 0, j, w, h); pCtx.strokeStyle = 'rgba(148,163,184,0.10)'; pCtx.beginPath(); pCtx.moveTo(a.sx, a.sy); pCtx.lineTo(b.sx, b.sy); pCtx.stroke(); }
  const scanX = Math.sin(ts * 0.00055) * 3.4, sa = p3(scanX, 0.02, -2.1, w, h), sb = p3(scanX, 0.02, 2.1, w, h);
  pCtx.strokeStyle = 'rgba(255,95,35,0.45)'; pCtx.lineWidth = 2; pCtx.beginPath(); pCtx.moveTo(sa.sx, sa.sy); pCtx.lineTo(sb.sx, sb.sy); pCtx.stroke();
  [
    { x: -2.3, dx: 2.3, fill: 'rgba(56,189,248,0.10)', st: 'rgba(56,189,248,0.45)', lbl: 'PRE-PROCESS (PSO)' },
    { x: 0.0, dx: 2.0, fill: 'rgba(255,90,31,0.10)', st: 'rgba(255,90,31,0.48)', lbl: 'KAJIWARA (PSO)' },
    { x: 2.3, dx: 2.3, fill: 'rgba(34,197,94,0.08)', st: 'rgba(34,197,94,0.42)', lbl: 'PACKING (PAO)' }
  ].forEach(z => {
    const pp = [p3(z.x - z.dx / 2, 0.01, -1.7, w, h), p3(z.x + z.dx / 2, 0.01, -1.7, w, h), p3(z.x + z.dx / 2, 0.01, 1.7, w, h), p3(z.x - z.dx / 2, 0.01, 1.7, w, h)];
    pCtx.beginPath(); pp.forEach((pt, k) => k ? pCtx.lineTo(pt.sx, pt.sy) : pCtx.moveTo(pt.sx, pt.sy)); pCtx.closePath(); pCtx.fillStyle = z.fill; pCtx.fill(); pCtx.strokeStyle = z.st; pCtx.lineWidth = 1.4; pCtx.stroke();
    const lp = p3(z.x, 0.03, 1.5, w, h); pCtx.fillStyle = 'rgba(255,255,255,0.78)'; pCtx.font = 'bold 11px ui-monospace, monospace'; pCtx.textAlign = 'center'; pCtx.fillText(z.lbl, lp.sx, lp.sy);
  });
  [
    { d: p3(-2.3, 0.4, 0, w, h).z, fn: () => { cyl3(-2.35, 0, -0.05, 0.44, 1.08, 'rgba(56,189,248,0.4)', 'rgba(14,116,144,0.32)', w, h); cyl3(-1.95, 0, 0.46, 0.34, 0.82, 'rgba(56,189,248,0.35)', 'rgba(14,116,144,0.26)', w, h); } },
    { d: p3(-1.6, 0.5, -0.85, w, h).z, fn: () => { box3(-1.6, 0.4, -0.85, 0.96, 0.12, 0.82, { t: 'rgba(255,46,76,0.32)', a: 'rgba(127,29,29,0.55)', b: 'rgba(153,27,27,0.46)' }, 'rgba(248,113,113,0.55)', w, h); } },
    { d: p3(0, 0.4, 0, w, h).z, fn: () => { cyl3(-0.15, 0, -0.1, 0.52, 0.96, 'rgba(255,90,31,0.46)', 'rgba(154,52,18,0.35)', w, h); cyl3(0.45, 0, 0.16, 0.42, 0.82, 'rgba(251,146,60,0.4)', 'rgba(154,52,18,0.28)', w, h); } },
    { d: p3(2.3, 0.4, 0.4, w, h).z, fn: () => { box3(2.2, 0, 0.55, 1.48, 0.28, 0.42, { t: 'rgba(148,163,184,0.3)', a: 'rgba(71,85,105,0.4)', b: 'rgba(51,65,85,0.42)' }, 'rgba(255,255,255,0.12)', w, h); } }
  ].sort((a, b) => b.d - a.d).forEach(e => e.fn());
  const pulse = (Math.sin(ts * 0.0065) + 1) / 2; hitNodes = [];
  records.map(r => ({ r, st: classify(r), m: meta(classify(r), r.saturated), p: p3(r.pos3d.x, r.pos3d.y, r.pos3d.z, w, h) }))
    .sort((a, b) => b.p.z - a.p.z)
    .forEach(({ r, st, m }) => {
      const isSel = r.id === state.selectedId, by = r.id === 'real-2967' ? 0.52 : 0.02, ch = (st === 'MAX_CRITICAL' || st === 'HIGH_RISK') ? 0.6 : 0.42;
      box3(r.pos3d.x, by, r.pos3d.z, isSel ? 0.34 : 0.25, ch, isSel ? 0.26 : 0.2, { t: m.hex, a: m.hex + 'cc', b: m.hex + '99' }, isSel ? '#fff' : 'rgba(255,255,255,0.35)', w, h);
      const tip = p3(r.pos3d.x, by + ch + 0.14, r.pos3d.z, w, h);
      if (st !== 'NORMAL' || isSel) {
        const rad = (st === 'MAX_CRITICAL' ? 22 : st === 'HIGH_RISK' ? 17 : 11) + pulse * (st === 'MAX_CRITICAL' ? 18 : 10);
        const g = pCtx.createRadialGradient(tip.sx, tip.sy, 2, tip.sx, tip.sy, rad); g.addColorStop(0, m.hex + 'dd'); g.addColorStop(1, m.hex + '00');
        pCtx.fillStyle = g; pCtx.beginPath(); pCtx.arc(tip.sx, tip.sy, rad, 0, Math.PI * 2); pCtx.fill();
      }
      if (isSel || r.source === 'REAL') {
        const txt = `${r.panelName} · ${fmtT(r.maxTempC, r.saturated)}`;
        pCtx.font = 'bold 11px ui-monospace, monospace'; const tw = pCtx.measureText(txt).width + 14;
        pCtx.fillStyle = isSel ? 'rgba(255,90,31,0.92)' : 'rgba(8,12,22,0.86)'; pCtx.strokeStyle = isSel ? '#fff' : m.hex; pCtx.lineWidth = 1;
        pCtx.beginPath(); pCtx.roundRect(tip.sx - tw / 2, tip.sy - 29, tw, 21, 6); pCtx.fill(); pCtx.stroke();
        pCtx.fillStyle = '#fff'; pCtx.textAlign = 'center'; pCtx.fillText(txt, tip.sx, tip.sy - 15);
      }
      hitNodes.push({ id: r.id, sx: tip.sx, sy: tip.sy });
    });
  const hot = records.filter(r => rank(classify(r)) >= 3);
  if (hot.length) heatP.forEach(pt => {
    const host = hot[pt.ni % hot.length]; pt.y += 0.014 * pt.sp; if (pt.y > 1.4) pt.y = 0;
    const pos = p3(host.pos3d.x + pt.x, host.pos3d.y + pt.y, host.pos3d.z + pt.z, w, h);
    const a = Math.max(0, 1 - pt.y / 1.4) * 0.8;
    pCtx.fillStyle = classify(host) === 'MAX_CRITICAL' ? `rgba(255,59,78,${a})` : `rgba(251,146,60,${a})`;
    pCtx.beginPath(); pCtx.arc(pos.sx, pos.sy, 2.2, 0, Math.PI * 2); pCtx.fill();
  });
  requestAnimationFrame(drawPlant);
})(0);
plantCanvas.addEventListener('pointerdown', e => { cam.dragging = true; state.manualOverride = true; cam.lx = e.clientX; cam.ly = e.clientY; cam.dx = e.clientX; cam.dy = e.clientY; plantCanvas.setPointerCapture(e.pointerId); });
plantCanvas.addEventListener('pointermove', e => { if (!cam.dragging) return; cam.tYaw += (e.clientX - cam.lx) * 0.008; cam.tPitch = Math.max(0.24, Math.min(1.18, cam.tPitch + (e.clientY - cam.ly) * 0.006)); cam.lx = e.clientX; cam.ly = e.clientY; });
plantCanvas.addEventListener('pointerup', e => {
  cam.dragging = false;
  if (Math.hypot(e.clientX - cam.dx, e.clientY - cam.dy) < 6) {
    const r = plantCanvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    let hit = null, best = 34; hitNodes.forEach(n => { const d = Math.hypot(n.sx - mx, n.sy - my); if (d < best) { best = d; hit = n.id; } });
    if (hit) { state.selectedId = hit; renderAll(); }
  }
});
document.querySelectorAll('.zone-btn').forEach(b => b.addEventListener('click', () => {
  const z = b.dataset.zone; state.manualOverride = z !== 'all';
  if (z === 'Pre-Process') { cam.tCx = -2.1; cam.tCz = -0.3; cam.tZoom = 1.48; cam.tYaw = 0.55; }
  else if (z === 'Main Process (Kajiwara)') { cam.tCx = 0; cam.tCz = 0; cam.tZoom = 1.5; cam.tYaw = 0.3; }
  else if (z === 'Packing') { cam.tCx = 2.25; cam.tCz = 0.25; cam.tZoom = 1.45; cam.tYaw = -0.52; }
  else { cam.tCx = 0; cam.tCz = 0; cam.tZoom = 0.96; cam.tYaw = 0.62; cam.tPitch = 0.52; }
}));

let termTimer = null;
function runTerminal(rec) {
  clearInterval(termTimer); const box = document.getElementById('terminalLog'); box.innerHTML = '';
  const st = classify(rec), m = meta(st, rec.saturated);
  const lines = [
    `<span class="text-slate-500">$</span> python parse_flir_rjpeg.py "${escapeHtml(rec.file)}"`,
    `<span class="text-sky-400">[HASH]</span> SHA-256 unique verified`,
    `<span class="text-slate-400">[STD]</span> &lt;30 Norm · 40–50 Obs · 50–60 Warn · &gt;60 High · 70 Max`,
    `<span class="text-slate-400">[NOTES]</span> <span class="text-amber-200">"${escapeHtml(rec.notes)}"</span>`,
    `<span class="${rec.emissivity >= 0.99 ? 'text-amber-400' : 'text-emerald-400'}">[CAL]</span> Emissivity=${rec.emissivity.toFixed(2)} Dist=${rec.distanceM.toFixed(1)}m`,
    `<span class="text-slate-400">[TEMP]</span> Max=<span class="font-bold text-white">${fmtT(rec.maxTempC, rec.saturated)}</span> | ΔT=${fmtD(rec.maxTempC - rec.ambientC)}`,
    `<span style="color:${m.hex};" class="font-bold">[RESULT]</span> ${m.label} · ${escapeHtml(rec.sla)}`,
    `<span class="text-emerald-400">[PM]</span> Jadwal +14 hari otomatis diperbarui ✓`
  ];
  let i = 0; termTimer = setInterval(() => { if (i >= lines.length) { clearInterval(termTimer); return; } const d = document.createElement('div'); d.innerHTML = lines[i++]; box.appendChild(d); box.scrollTop = box.scrollHeight; }, 320);
}

const wc = document.getElementById('waveCanvas'), wCtx = wc.getContext('2d');
(function dw(ts) {
  const dpr = window.devicePixelRatio || 1, w = Math.max(200, wc.clientWidth), h = Math.max(100, wc.clientHeight);
  if (wc.width !== Math.round(w * dpr) || wc.height !== Math.round(h * dpr)) { wc.width = Math.round(w * dpr); wc.height = Math.round(h * dpr); }
  wCtx.setTransform(dpr, 0, 0, dpr, 0, 0); wCtx.clearRect(0, 0, w, h);
  wCtx.strokeStyle = 'rgba(245,158,11,0.45)'; wCtx.setLineDash([4, 4]); wCtx.beginPath(); wCtx.moveTo(0, h * 0.64); wCtx.lineTo(w, h * 0.64); wCtx.stroke();
  wCtx.strokeStyle = 'rgba(249,115,22,0.55)'; wCtx.beginPath(); wCtx.moveTo(0, h * 0.48); wCtx.lineTo(w, h * 0.48); wCtx.stroke();
  wCtx.strokeStyle = 'rgba(255,59,78,0.7)'; wCtx.beginPath(); wCtx.moveTo(0, h * 0.30); wCtx.lineTo(w, h * 0.30); wCtx.stroke(); wCtx.setLineDash([]);
  wCtx.beginPath(); for (let x = 0; x <= w; x += 3) { const y = h * 0.52 - Math.sin(x * 0.032 - ts * 0.004) * 20 - Math.cos(x * 0.07 + ts * 0.002) * 8; x ? wCtx.lineTo(x, y) : wCtx.moveTo(x, y); }
  wCtx.strokeStyle = '#ff5a1f'; wCtx.lineWidth = 2.5; wCtx.stroke(); wCtx.lineTo(w, h); wCtx.lineTo(0, h); wCtx.closePath();
  const g = wCtx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,90,31,0.34)'); g.addColorStop(1, 'rgba(255,90,31,0)'); wCtx.fillStyle = g; wCtx.fill();
  requestAnimationFrame(dw);
})(0);

document.getElementById('emissSlider').addEventListener('input', e => {
  const em = parseFloat(e.target.value);
  document.getElementById('calEmissVal').textContent = em.toFixed(2);
  document.getElementById('calTempVal').textContent = fmtT(78.2 + (1.0 - em) * 42);
  const adv = document.getElementById('calAdvice');
  adv.textContent = em >= 0.96 ? 'Default 1.00 → pembacaan terminal logam dapat meleset!' : em <= 0.80 ? 'Cocok untuk logam mengkilap tanpa isolasi/cat.' : 'Ideal untuk PVC kabel, housing MCB & cat panel!';
  adv.style.color = em >= 0.96 ? '#fbbf24' : '#4ade80';
});

function computePmReminder() {
  const realDates = records.filter(r => r.source === 'REAL').map(r => r.capturedAt.slice(0, 10)).sort();
  const latestStr = (liveLatestCapture?.captured_at ? liveLatestCapture.captured_at.slice(0, 10) : null) || realDates[realDates.length - 1] || '2026-12-02';
  const latestFile = liveLatestCapture?.file_name || 'FLIR3058 (1).jpg';
  const latestPanel = liveLatestCapture?.panel_name || 'Panel Storage Tank Kajiwara';
  const latestTemp = liveLatestCapture?.max_temp_c != null ? `${liveLatestCapture.is_saturated ? '>' : ''}${Number(liveLatestCapture.max_temp_c).toFixed(1)} °C` : '78.2 °C';
  const latestDate = new Date(latestStr + 'T00:00:00');
  const nextDue = new Date(latestDate.getTime() + PM_INTERVAL_DAYS * 86400000);
  const todayIso = getTodayJakartaISO();
  const todayMs = new Date(`${todayIso}T00:00:00Z`).getTime();
  const diffDays = Math.round((todayMs - new Date(`${nextDue.toISOString().slice(0, 10)}T00:00:00Z`).getTime()) / 86400000);
  const status = diffDays > 0 ? 'OVERDUE' : diffDays >= -3 ? 'DUE_SOON' : 'SCHEDULED';

  const schedules = liveSchedules.length > 0 ? liveSchedules : [
    { schedule_code: 'PM-THERM-PAO-PCK', title: 'Inspeksi Thermal Rutin — Packing (PAO)', area_group: 'PAO', next_due_date: '2026-11-30', pic_role: 'Foreman Packing', reminder_lead_days: 3 },
    { schedule_code: 'PM-THERM-PSO-PRE', title: 'Inspeksi Thermal Rutin — Pre-Process (PSO)', area_group: 'PSO', next_due_date: '2026-12-16', pic_role: 'Foreman Process', reminder_lead_days: 3 },
    { schedule_code: 'PM-THERM-PSO-KAJ', title: 'Inspeksi Thermal Rutin — Main Process Kajiwara (PSO)', area_group: 'PSO', next_due_date: '2026-12-16', pic_role: 'Foreman Process', reminder_lead_days: 3 }
  ];

  const overdueList = [];
  const upcomingList = [];
  const scheduledList = [];
  schedules.forEach(s => {
    if (!s.next_due_date) return;
    const d = Math.round((todayMs - new Date(`${s.next_due_date}T00:00:00Z`).getTime()) / 86400000);
    const lead = Math.max(3, Number(s.reminder_lead_days) || 3);
    if (d > 0) overdueList.push({ ...s, diffDays: d });
    else if (d >= -lead) upcomingList.push({ ...s, diffDays: d });
    else scheduledList.push({ ...s, diffDays: d });
  });

  const upcomingSlots = [];
  for (let k = 1; k <= 6; k++) {
    const dt = new Date(latestDate.getTime() + k * PM_INTERVAL_DAYS * 86400000);
    const iso = dt.toISOString().slice(0, 10);
    if (iso >= todayIso) upcomingSlots.push(iso);
  }

  return {
    latestStr, latestFile, latestPanel, latestTemp, latestDate, nextDue, todayIso, diffDays, status,
    actualSet: new Set(realDates), overdueList, upcomingList, scheduledList, upcomingSlots
  };
}

function buildPlainNotificationMessage(pm) {
  const alertFindings = records
    .map(r => ({ ...r, st: classify(r) }))
    .filter(r => ['WARNING', 'HIGH_RISK', 'MAX_CRITICAL'].includes(r.st))
    .sort((a, b) => rank(b.st) - rank(a.st) || b.maxTempC - a.maxTempC);

  const lines = [
    '*ALERT THERMAL CAMERA CHECKING REPORT*',
    'Seasoning Oil 1 — PSO & PAO',
    `Laporan Otomatis Sen-Sab | ${fmtDateId(pm.todayIso)} (09:00 WIB)`,
    ''
  ];
  if (alertFindings.length > 0) {
    lines.push(`*[TEMUAN] WARNING, HIGH RISK & SUHU MAX (${alertFindings.length})*`);
    alertFindings.slice(0, 6).forEach(r => {
      const det = classifyDetailed(r);
      const tag = det === 'WARNING' ? '[WARN]' : (det === 'MAX_EXCEEDED' ? '[>MAX]' : (det === 'MAX_AT_LIMIT' ? '[SUHU MAX]' : '[HIGH RISK]'));
      lines.push(`- ${tag} *${r.panelName}* : ${fmtT(r.maxTempC, r.saturated)}\n  Status: ${metaDetailed(det, r.saturated).label} | File: ${r.file} (${r.area})`);
    });
    if (alertFindings.length > 6) lines.push(`  ...dan ${alertFindings.length - 6} temuan lainnya di dashboard.`);
    lines.push('');
  }
  if (pm.overdueList.length > 0) {
    lines.push(`*[OVERDUE] JADWAL PM TERLEWAT (${pm.overdueList.length})*`);
    pm.overdueList.forEach(item => {
      lines.push(`- *${item.title}*\n  Terlambat ${item.diffDays} hari (due ${fmtDateId(item.next_due_date)})\n  Area: ${item.area_group} | PIC: ${item.pic_role || '-'}`);
    });
    lines.push('');
  }
  if (pm.upcomingList.length > 0) {
    lines.push(`*[UPCOMING] JADWAL AKAN DATANG (${pm.upcomingList.length})*`);
    pm.upcomingList.forEach(item => {
      const cd = item.diffDays === 0 ? 'Hari ini (H-0)' : `H-${Math.abs(item.diffDays)}`;
      lines.push(`- *${item.title}*\n  ${cd} (due ${fmtDateId(item.next_due_date)})\n  Area: ${item.area_group} | PIC: ${item.pic_role || '-'}`);
    });
    lines.push('');
  }
  if (alertFindings.length === 0 && pm.overdueList.length === 0 && pm.upcomingList.length === 0) {
    lines.push('[AMAN] Semua temuan suhu dan jadwal PM thermal camera saat ini aman.');
    lines.push('');
  }
  lines.push(`*[FOTO] Aktual Terakhir:*\n${pm.latestFile} (${pm.latestPanel})\nTanggal: ${fmtDateId(pm.latestStr)} | Suhu Max: ${pm.latestTemp}`);
  if (pm.upcomingSlots[0]) lines.push(`[SIKLUS] +14 hr berikutnya: ${fmtDateId(pm.upcomingSlots[0])}`);
  lines.push('', `Buka Kalender & History Log PM:\n${DASHBOARD_URL}`);
  return lines.join('\n');
}

function downloadIcsCalendar(pm) {
  const events = [];
  const startBase = pm.latestDate;
  for (let k = 1; k <= 6; k++) {
    const dt = new Date(startBase.getTime() + k * PM_INTERVAL_DAYS * 86400000);
    const nextDt = new Date(dt.getTime() + 86400000);
    const ds = dt.toISOString().slice(0, 10).replace(/-/g, '');
    const de = nextDt.toISOString().slice(0, 10).replace(/-/g, '');
    events.push([
      'BEGIN:VEVENT',
      `UID:tccr-pm-${ds}@seasoning1`,
      `DTSTART;VALUE=DATE:${ds}`,
      `DTEND;VALUE=DATE:${de}`,
      'SUMMARY:PM Thermal Camera (FLIR C3-X) — Seasoning Oil 1',
      `DESCRIPTION:Inspeksi rutin 2 mingguan PSO & PAO. Cek Panel Gudang Atas, Panel Storage Tank Kajiwara, Panel Kajiwara 1 & 2, Panel Mesin Packing FT 58. ${DASHBOARD_URL}`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      'DESCRIPTION:Besok jadwal pengecekan Thermal Camera Seasoning Oil 1',
      'END:VALARM',
      'END:VEVENT'
    ].join('\r\n'));
  }
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Thermal Camera Checking Report Seasoning Oil 1//PM Schedule//ID',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:PM Thermal Camera Checking Report',
    ...events,
    'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'thermal-camera-checking-report-pm-2minggu.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

function renderReminderAndCalendar() {
  const pm = computePmReminder();
  const dueLabel = fmtDateId(pm.nextDue.toISOString().slice(0, 10));
  const latestLabel = fmtDateId(pm.latestStr);
  const banner = document.getElementById('pmReminderBanner');
  if (pm.status === 'OVERDUE') {
    banner.style.background = 'rgba(255, 59, 78, 0.12)'; banner.style.borderColor = 'rgba(255, 59, 78, 0.55)';
    banner.innerHTML = `<div class="flex items-start sm:items-center gap-2.5"><span class="w-2.5 h-2.5 mt-1 sm:mt-0 rounded-full bg-red-500 ping-red shrink-0"></span><div><strong class="text-red-300">PENGINGAT PM 2 MINGGU — LEWAT JADWAL (${pm.diffDays} HARI):</strong><span class="text-slate-200"> Foto aktual terakhir <strong>${latestLabel}</strong> (<code>${escapeHtml(pm.latestFile)}</code> · ${escapeHtml(pm.latestPanel)}). Jadwal berikutnya seharusnya <strong>${dueLabel}</strong>.</span></div></div><a href="#schedule" class="shrink-0 font-bold text-red-300 hover:underline">Lihat Kalender &amp; Notifikasi →</a>`;
  } else {
    banner.style.background = 'rgba(34, 197, 94, 0.12)'; banner.style.borderColor = 'rgba(34, 197, 94, 0.45)';
    banner.innerHTML = `<span class="text-emerald-300">✓ Jadwal PM 2 minggu berikutnya: <strong>${dueLabel}</strong> (foto terakhir ${latestLabel}).</span><a href="#schedule" class="font-bold text-emerald-300">Kalender →</a>`;
  }
  const ndb = document.getElementById('nextDueBadge');
  ndb.textContent = pm.status === 'OVERDUE' ? `OVERDUE · ${dueLabel}` : `DUE: ${dueLabel}`;
  ndb.style.color = pm.status === 'OVERDUE' ? '#ff3b4e' : '#f59e0b';
  ndb.style.background = pm.status === 'OVERDUE' ? 'rgba(255,59,78,0.18)' : 'rgba(245,158,11,0.18)';

  const yr = state.calYear, mo = state.calMonth;
  const monthNames = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  document.getElementById('calMonthTitle').textContent = `${monthNames[mo]} ${yr}`;
  const firstDay = new Date(yr, mo, 1).getDay(), daysInMonth = new Date(yr, mo + 1, 0).getDate();
  const scheduledSet = new Set();
  for (let k = 1; k <= 6; k++) scheduledSet.add(new Date(pm.latestDate.getTime() + k * 14 * 86400000).toISOString().slice(0, 10));
  const todayIso = pm.todayIso;
  let html = '';
  for (let i = 0; i < firstDay; i++) html += `<div></div>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isActual = pm.actualSet.has(iso), isSched = scheduledSet.has(iso), isToday = iso === todayIso, isOver = isSched && iso < todayIso;
    let cls = 'bg-white/[0.03] text-slate-300 border-white/5', tip = '';
    if (isActual) { cls = 'bg-sky-500/25 text-sky-200 border-sky-400 font-bold'; tip = 'Cek Thermal Aktual FLIR'; }
    else if (isOver) { cls = 'bg-red-500/25 text-red-200 border-red-400 font-bold'; tip = 'Jadwal PM Lewat!'; }
    else if (isSched) { cls = 'bg-amber-500/25 text-amber-200 border-amber-400 font-bold'; tip = 'Jadwal PM 2 Minggu'; }
    html += `<div title="${tip}" class="h-9 rounded-lg border flex items-center justify-center relative ${cls}" style="${isToday ? 'outline: 2px solid #ffffff; outline-offset: 1px;' : ''}">${day}</div>`;
  }
  document.getElementById('calendarGrid').innerHTML = html;

  // Tampilkan foto AKTUAL terlebih dahulu, diikuti foto terbaru lainnya
  const hist = [...records]
    .sort((a, b) => (b.source === 'REAL' ? 1 : 0) - (a.source === 'REAL' ? 1 : 0) || (b.capturedAt || '').localeCompare(a.capturedAt || ''))
    .slice(0, 6);
  document.getElementById('historyLogBody').innerHTML = hist.map(r => {
    const det = classifyDetailed(r), m = metaDetailed(det, r.saturated);
    return `<tr onclick="openPhotoDetail('${r.id}')" class="hover:bg-white/[0.04] cursor-pointer"><td class="p-3 mono text-slate-300 whitespace-nowrap">${escapeHtml(r.capturedAt || '-')}</td><td class="p-3"><span class="font-semibold text-white">${escapeHtml(r.file)}</span> ${r.source === 'REAL' ? '<span class="text-[10px] mono px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">AKTUAL</span>' : ''}</td><td class="p-3 text-slate-300">${escapeHtml(r.panelName)}<div class="text-[11px] text-slate-500">${escapeHtml(r.notes)}</div></td><td class="p-3 text-right mono font-bold tabular-nums whitespace-nowrap" style="color:${m.hex};">${fmtT(r.maxTempC, r.saturated)}</td><td class="p-3"><span class="px-2 py-0.5 rounded-full text-[11px] mono font-bold whitespace-nowrap" style="color:${m.hex}; background:${m.hex}22;">${m.label}</span></td></tr>`;
  }).join('');

  // Render ringkasan trigger notifikasi Section 04 (4 kartu: Temuan, Overdue, Upcoming, Siklus +14 hr)
  const nGrid = document.getElementById('notifySummaryGrid');
  if (nGrid) {
    const warnHigh = records.map(r => ({ ...r, st: classify(r) })).filter(r => ['WARNING', 'HIGH_RISK', 'MAX_CRITICAL'].includes(r.st));
    const maxCntAlert = warnHigh.filter(r => r.st === 'MAX_CRITICAL').length;
    const highCntAlert = warnHigh.filter(r => r.st === 'HIGH_RISK').length;
    const warnCntAlert = warnHigh.filter(r => r.st === 'WARNING').length;
    const overItems = pm.overdueList.slice(0, 2).map(i => `<div class="truncate text-red-200/90">• ${escapeHtml(i.area_group)}: -${i.diffDays} hr (${fmtDateId(i.next_due_date)})</div>`).join('');
    const upItems = pm.upcomingList.length
      ? pm.upcomingList.slice(0, 2).map(i => `<div class="truncate text-amber-200/90">• ${escapeHtml(i.area_group)}: ${i.diffDays === 0 ? 'H-0' : 'H-' + Math.abs(i.diffDays)}</div>`).join('')
      : `<div class="text-slate-400">Belum ada jadwal H-3 dari DB</div>`;
    nGrid.innerHTML = [
      `<div class="p-3.5 rounded-xl border border-orange-500/35 bg-orange-500/[0.08] space-y-1.5"><div class="flex items-center justify-between"><span class="mono font-bold text-orange-300">⚠️ WARN / HIGH RISK</span><span class="text-lg font-black tabular-nums text-orange-400">${warnHigh.length}</span></div><div class="text-slate-200 text-[11px]">${maxCntAlert} Max ≥70° · ${highCntAlert} High 60–70°</div><div class="text-amber-200/90 text-[11px]">${warnCntAlert} Warning 50–60°</div></div>`,
      `<div class="p-3.5 rounded-xl border border-red-500/35 bg-red-500/[0.08] space-y-1.5"><div class="flex items-center justify-between"><span class="mono font-bold text-red-300">🔴 OVERDUE</span><span class="text-lg font-black tabular-nums text-red-400">${pm.overdueList.length}</span></div>${overItems || '<div class="text-emerald-300">Tidak ada yang lewat jadwal</div>'}</div>`,
      `<div class="p-3.5 rounded-xl border border-amber-500/35 bg-amber-500/[0.08] space-y-1.5"><div class="flex items-center justify-between"><span class="mono font-bold text-amber-300">🟡 UPCOMING (H-3)</span><span class="text-lg font-black tabular-nums text-amber-400">${pm.upcomingList.length}</span></div>${upItems}</div>`,
      `<div class="p-3.5 rounded-xl border border-sky-500/35 bg-sky-500/[0.08] space-y-1.5"><div class="flex items-center justify-between"><span class="mono font-bold text-sky-300">📅 SIKLUS +14 HR</span><span class="text-xs mono text-sky-200">${pm.upcomingSlots[0] ? fmtDateId(pm.upcomingSlots[0]) : '-'}</span></div><div class="text-slate-300 truncate">Acuan: <strong>${escapeHtml(pm.latestFile)}</strong></div><div class="text-[11px] text-slate-400 truncate">${escapeHtml(pm.latestPanel)} (${escapeHtml(pm.latestTemp)})</div></div>`
    ].join('');
  }

  const plainMsg = buildPlainNotificationMessage(pm);
  const waUrl = `https://wa.me/?text=${encodeURIComponent(plainMsg)}`;
  const waBtn = document.getElementById('waShareBtn');
  if (waBtn) waBtn.href = waUrl;
  const mWaBtn = document.getElementById('modalWaBtn');
  if (mWaBtn) mWaBtn.href = waUrl;
  const prevText = document.getElementById('notifyPreviewText');
  if (prevText) prevText.textContent = plainMsg;
}

function drawThermalPreviewCanvas(canvasEl, rec) {
  if (!canvasEl) return;
  const w = canvasEl.width || 480, h = canvasEl.height || 300;
  const ctx = canvasEl.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const ox = 0.5 + (rec.peakOffset?.x || 0) * 0.65;
  const oy = 0.48 + (rec.peakOffset?.z || 0) * 0.65;
  const amp = Math.min(1.0, Math.max(0.28, (rec.maxTempC - rec.ambientC) / 110));
  const step = 2;
  for (let y = 0; y < h; y += step) {
    const ny = y / h;
    for (let x = 0; x < w; x += step) {
      const nx = x / w;
      const dx1 = (nx - ox) * 2.1, dy1 = (ny - oy) * 1.9;
      const dx2 = (nx - (1 - ox * 0.72)) * 2.4, dy2 = (ny - 0.62) * 2.1;
      const base = 0.08 + 0.05 * Math.sin(nx * 10) * Math.cos(ny * 8);
      const hot1 = Math.exp(-(dx1 * dx1 + dy1 * dy1) * 4.5) * amp;
      const hot2 = Math.exp(-(dx2 * dx2 + dy2 * dy2) * 3.8) * amp * 0.45;
      const t = Math.max(0, Math.min(1, base + hot1 + hot2));
      const rgb = palRGB(t, state.palette || 'iron');
      for (let yy = 0; yy < step && y + yy < h; yy++) {
        for (let xx = 0; xx < step && x + xx < w; xx++) {
          const idx = ((y + yy) * w + (x + xx)) * 4;
          d[idx] = rgb[0]; d[idx + 1] = rgb[1]; d[idx + 2] = rgb[2]; d[idx + 3] = 255;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  // Subtle thermal frame grid + crosshair at peak
  const px = ox * w, py = oy * h;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(w * 0.08, h * 0.14, w * 0.84, h * 0.72);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px - 10, py); ctx.lineTo(px - 3, py);
  ctx.moveTo(px + 3, py); ctx.lineTo(px + 10, py);
  ctx.moveTo(px, py - 10); ctx.lineTo(px, py - 3);
  ctx.moveTo(px, py + 3); ctx.lineTo(px, py + 10);
  ctx.stroke();

  // Mini color bar on right
  const barX = w - 22, barY = 34, barH = h - 72;
  const grad = ctx.createLinearGradient(0, barY + barH, 0, barY);
  [0, 0.25, 0.5, 0.75, 1].forEach(s => grad.addColorStop(s, `rgb(${palRGB(s, state.palette || 'iron').join(',')})`));
  ctx.fillStyle = grad;
  ctx.fillRect(barX, barY, 8, barH);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.strokeRect(barX, barY, 8, barH);

  // FLIR C3-X overlay corner text
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(10, h - 28, Math.min(w - 20, 175), 20);
  ctx.fillStyle = '#fef08a';
  ctx.textAlign = 'left';
  ctx.fillText(`PREVIEW · ${rec.file}`, 16, h - 14);
}

function getActionablePhotos() {
  return records
    .map(r => ({ ...r, status: classify(r), detailed: classifyDetailed(r), deltaT: r.maxTempC - r.ambientC }))
    .filter(r => r.detailed !== 'NORMAL')
    .filter(r => state.analysisArea === 'all' || r.area === state.analysisArea)
    .filter(r => state.analysisFilter === 'all' || r.detailed === state.analysisFilter)
    .sort((a, b) => (b.saturated ? 1 : 0) - (a.saturated ? 1 : 0) || b.maxTempC - a.maxTempC);
}

function getChecklistItems(rec) {
  const det = classifyDetailed(rec);
  const items = [];
  if (det === 'MAX_EXCEEDED' || det === 'MAX_AT_LIMIT') {
    items.push('LOTO & isolasi beban panel sebelum pembukaan cover (<24 jam)');
    items.push('Periksa tanda gosong/leleh & kencangkan torsi baut terminal');
    items.push('Ukur arus beban fasa R-S-T dengan clamp meter');
  } else if (det === 'HIGH_RISK') {
    items.push('Bersihkan filter ventilasi panel & sirip heatsink (<=48 jam)');
    items.push('Cek koneksi lug/terminal dan putaran cooling fan');
    items.push('Ukur arus beban operasi dibanding nameplate');
  } else {
    items.push('Jadwalkan pengecekan torsi terminal pada downtime terdekat');
    items.push('Bersihkan residu debu/uap minyak area panel');
    items.push('Catat baseline suhu untuk pembandingan siklus berikutnya');
  }
  items.push('Re-scan thermal dengan Emissivity 0.85–0.90 & jarak 0.5–1.0 m');
  return items;
}

function buildSinglePhotoWa(rec) {
  const det = classifyDetailed(rec), dm = metaDetailed(det, rec.saturated);
  const grp = areaGroupCode(rec.area);
  return [
    '*LAPORAN FOTO THERMAL — THERMAL CAMERA CHECKING REPORT*',
    `Panel: *${rec.panelName}* (${grp} · ${rec.area})`,
    `File: ${rec.file} | Tanggal: ${rec.capturedAt || '-'}`,
    `Suhu Max: *${fmtT(rec.maxTempC, rec.saturated)}* | ΔT: ${fmtD(rec.maxTempC - rec.ambientC)}`,
    `Indikator: *${dm.label}*`,
    `SLA Target: ${rec.sla}`,
    '',
    `Penyebab: ${rec.rootCause}`,
    `Tindakan Segera: ${rec.corrective}`,
    `Pencegahan: ${rec.preventive}`,
    '',
    `Detail Web: ${DASHBOARD_URL.replace('#schedule', '#analysis')}`
  ].join('\n');
}

function renderDetailTrendSvg(rec) {
  const vals = rec.historyC.map(tv), oV = tv(OBS_MIN_C), wV = tv(WARN_MIN_C), hV = tv(HIGH_MIN_C), mV = tv(MAX_CRIT_C);
  const maxY = Math.max(...vals, mV) * 1.12, minY = Math.min(...vals, tv(rec.ambientC), tv(NORM_MAX_C)) * 0.88;
  const W = 520, H = 165, PL = 38, PR = 14, PT = 12, PB = 22;
  const xp = i => PL + (i / (vals.length - 1)) * (W - PL - PR);
  const yp = v => PT + (1 - (v - minY) / (maxY - minY || 1)) * (H - PT - PB);
  const line = vals.map((v, i) => `${i ? 'L' : 'M'}${xp(i).toFixed(1)},${yp(v).toFixed(1)}`).join(' ');
  const dm = metaDetailed(classifyDetailed(rec), rec.saturated);
  return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto">` +
    [0, 0.5, 1].map(f => { const v = minY + f * (maxY - minY), y = yp(v); return `<line x1="${PL}" y1="${y}" x2="${W - PR}" y2="${y}" stroke="rgba(255,255,255,0.08)" /><text x="${PL - 6}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="10">${v.toFixed(0)}</text>`; }).join('') +
    `<line x1="${PL}" y1="${yp(wV)}" x2="${W - PR}" y2="${yp(wV)}" stroke="#f59e0b" stroke-width="1" stroke-dasharray="3 3" />` +
    `<line x1="${PL}" y1="${yp(hV)}" x2="${W - PR}" y2="${yp(hV)}" stroke="#f97316" stroke-width="1" stroke-dasharray="4 3" />` +
    `<line x1="${PL}" y1="${yp(mV)}" x2="${W - PR}" y2="${yp(mV)}" stroke="#ff3b4e" stroke-width="1.3" stroke-dasharray="4 3" />` +
    `<path d="${line}" fill="none" stroke="${dm.hex}" stroke-width="2.5" stroke-linecap="round" />` +
    vals.map((v, i) => `<circle cx="${xp(i)}" cy="${yp(v)}" r="${i === vals.length - 1 ? 5 : 3}" fill="${dm.hex}" stroke="#fff" stroke-width="1.2" /><text x="${xp(i)}" y="${H - 6}" text-anchor="middle" fill="#94a3b8" font-size="10">${months[i]}</text>`).join('') +
    `</svg>`;
}

function renderChecklist(rec) {
  const key = `tccr_chk_${rec.id}`;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (_) {}
  const items = getChecklistItems(rec);
  const doneCount = items.filter((_, i) => saved[i]).length;
  document.getElementById('pdCheckCount').textContent = `${doneCount}/${items.length}`;
  document.getElementById('pdChecklist').innerHTML = items.map((txt, i) => `
    <label class="flex items-start gap-2 cursor-pointer text-[11px] ${saved[i] ? 'text-emerald-300 line-through opacity-80' : 'text-slate-200'}">
      <input type="checkbox" data-chk-idx="${i}" ${saved[i] ? 'checked' : ''} class="mt-0.5 accent-emerald-500 cursor-pointer" />
      <span>${escapeHtml(txt)}</span>
    </label>`).join('');
  document.querySelectorAll('#pdChecklist input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', e => {
      saved[e.target.dataset.chkIdx] = e.target.checked;
      try { localStorage.setItem(key, JSON.stringify(saved)); } catch (_) {}
      renderChecklist(rec);
    });
  });
}

window.openPhotoDetail = id => {
  const rec = records.find(r => r.id === id);
  if (!rec) return;
  state.detailId = id;
  state.selectedId = id;
  const det = classifyDetailed(rec), dm = metaDetailed(det, rec.saturated);
  const grp = areaGroupCode(rec.area);
  const src = getPhotoSource(rec);
  const pool = getActionablePhotos();
  const idx = pool.findIndex(r => r.id === id);
  document.getElementById('pdCounter').textContent = idx >= 0 ? `${idx + 1} / ${pool.length}` : '1 / 1';
  document.getElementById('pdAreaBadge').textContent = `${grp} · ${rec.area}`;
  document.getElementById('pdAreaBadge').style.background = grp === 'PAO' ? 'rgba(34,197,94,0.2)' : 'rgba(56,189,248,0.2)';
  document.getElementById('pdAreaBadge').style.color = grp === 'PAO' ? '#4ade80' : '#38bdf8';
  const sb = document.getElementById('pdStatusBadge');
  sb.textContent = dm.label; sb.style.color = dm.hex; sb.style.background = `${dm.hex}24`;
  document.getElementById('pdSourceBadge').textContent = rec.source === 'REAL' ? 'DATA RIIL FLIR' : 'DATA REFERENSI';
  document.getElementById('pdTitle').textContent = rec.panelName;
  document.getElementById('pdSubtitle').textContent = `${rec.file} · ${rec.component}`;
  document.getElementById('pdCapturedAt').textContent = rec.capturedAt || '-';
  document.getElementById('pdCamera').textContent = rec.cameraModel || 'FLIR C3-X';
  document.getElementById('pdEmiss').textContent = rec.emissivity.toFixed(2);
  document.getElementById('pdEmiss').style.color = rec.emissivity >= 0.99 ? '#fbbf24' : '#4ade80';
  document.getElementById('pdDist').textContent = `${rec.distanceM.toFixed(1)} m`;
  document.getElementById('pdDist').style.color = rec.distanceM === 0 ? '#fbbf24' : '#4ade80';
  document.getElementById('pdNotes').textContent = `Notes: ${rec.notes || '-'}`;
  document.getElementById('pdTempOverlay').textContent = fmtT(rec.maxTempC, rec.saturated);
  document.getElementById('pdTempOverlay').style.color = dm.hex;
  document.getElementById('pdPeakLabel').textContent = `${fmtT(rec.maxTempC, rec.saturated)} · ${dm.label}`;
  document.getElementById('pdPeakLabel').style.color = dm.hex;

  const gaugePct = Math.max(4, Math.min(98, ((rec.maxTempC - 20) / 70) * 100));
  document.getElementById('pdGaugePin').style.left = `${gaugePct}%`;
  document.getElementById('pdGaugePin').style.borderColor = dm.hex;

  const imgEl = document.getElementById('pdRealImg');
  const cvEl = document.getElementById('pdThermalCanvas');
  const pill = document.getElementById('pdPhotoSourcePill');
  const notice = document.getElementById('pdPhotoNotice');
  const openOrig = document.getElementById('pdOpenOriginalBtn');
  document.getElementById('pdPhotoWrap').classList.remove('zoomed');

  if (src.url) {
    imgEl.src = src.url;
    imgEl.classList.remove('hidden');
    cvEl.classList.add('hidden');
    pill.textContent = src.label;
    pill.style.color = '#4ade80';
    notice.className = 'text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-3 py-2';
    notice.textContent = 'Menampilkan foto thermal aktual dari penyimpanan sistem. Klik gambar untuk zoom.';
    openOrig.href = rec.driveViewUrl || src.url;
    openOrig.classList.remove('hidden');
  } else {
    imgEl.classList.add('hidden');
    cvEl.classList.remove('hidden');
    cvEl.width = 640; cvEl.height = 480;
    drawThermalPreviewCanvas(cvEl, rec);
    pill.textContent = 'PREVIEW SIMULASI';
    pill.style.color = '#fbbf24';
    notice.className = 'text-[11px] text-amber-200 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2';
    notice.textContent = 'Foto asli dari FLIR Ignite belum di-upload ke Storage. Setelah file 2026 diunduh & disinkronkan via sync_to_supabase.py, gambar asli otomatis tampil di sini.';
    openOrig.classList.add('hidden');
  }

  document.getElementById('pdRootCause').textContent = rec.rootCause;
  document.getElementById('pdCorrective').textContent = rec.corrective;
  document.getElementById('pdPreventive').textContent = rec.preventive;
  document.getElementById('pdSla').textContent = rec.sla;
  document.getElementById('pdActionStatus').textContent = rec.actionStatus || 'OPEN';
  document.getElementById('pdCopyStatus').textContent = '';

  const waTxt = buildSinglePhotoWa(rec);
  document.getElementById('pdSendWaBtn').href = `https://wa.me/?text=${encodeURIComponent(waTxt)}`;
  renderChecklist(rec);

  // Parameter & Trend tab
  const deltaT = rec.maxTempC - rec.ambientC;
  document.getElementById('pdParamGrid').innerHTML = [
    { l: 'SUHU MAX', v: fmtT(rec.maxTempC, rec.saturated), c: dm.hex },
    { l: 'SPOT TEMP', v: fmtT(rec.spotTempC), c: '#e2e8f0' },
    { l: 'AMBIENT', v: fmtT(rec.ambientC), c: '#38bdf8' },
    { l: 'DELTA-T (ΔT)', v: fmtD(deltaT), c: deltaT >= 30 ? '#ff3b4e' : '#f59e0b' },
    { l: 'EMISSIVITY', v: rec.emissivity.toFixed(2), c: rec.emissivity >= 0.99 ? '#fbbf24' : '#4ade80' },
    { l: 'JARAK UKUR', v: `${rec.distanceM.toFixed(1)} m`, c: rec.distanceM === 0 ? '#fbbf24' : '#4ade80' }
  ].map(k => `<div class="p-3 rounded-xl bg-white/[0.03] border border-white/10"><div class="text-[10px] mono text-slate-400">${k.l}</div><div class="text-base font-black tabular-nums mt-0.5" style="color:${k.c};">${k.v}</div></div>`).join('');

  const calWarn = document.getElementById('pdCalWarning');
  if (rec.emissivity >= 0.99 || rec.distanceM === 0) {
    calWarn.classList.remove('hidden');
    calWarn.innerHTML = '<strong>⚠ Peringatan Kalibrasi:</strong> Emissivity masih default <code>1.00</code> atau jarak <code>0.0 m</code>. Saat re-scan, ubah ke emissivity <code>0.85–0.90</code> dan jarak <code>0.5–1.0 m</code> agar pembacaan lebih akurat.';
  } else {
    calWarn.classList.add('hidden');
  }
  document.getElementById('pdTrendChart').innerHTML = renderDetailTrendSvg(rec);
  document.getElementById('photoDetailModal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
};

function closePhotoDetail() {
  document.getElementById('photoDetailModal')?.classList.add('hidden');
  document.body.style.overflow = '';
  state.detailId = null;
}

function stepPhotoDetail(dir) {
  const pool = getActionablePhotos();
  if (!pool.length) return;
  const idx = pool.findIndex(r => r.id === state.detailId);
  const next = idx < 0 ? 0 : (idx + dir + pool.length) % pool.length;
  openPhotoDetail(pool[next].id);
}

function renderAll() {
  const list = getFiltered();
  const sel = records.find(r => r.id === state.selectedId) || list[0] || records[0];
  const maxCnt = list.filter(r => r.status === 'MAX_CRITICAL').length;
  const highCnt = list.filter(r => r.status === 'HIGH_RISK').length;
  const warnCnt = list.filter(r => r.status === 'WARNING').length;
  const obsCnt = list.filter(r => r.status === 'OBSERVATION').length;
  const normCnt = list.filter(r => r.status === 'NORMAL').length;
  const peak = list.length ? list.reduce((a, b) => a.maxTempC > b.maxTempC ? a : b) : records[0];
  document.getElementById('unitC').className = `px-2 py-1 rounded-lg cursor-pointer ${state.unit === 'C' ? 'bg-orange-500 text-white' : 'text-slate-400'}`;
  document.getElementById('unitF').className = `px-2 py-1 rounded-lg cursor-pointer ${state.unit === 'F' ? 'bg-orange-500 text-white' : 'text-slate-400'}`;
  document.getElementById('heroStats').innerHTML = [
    { l: 'TOTAL PANEL', v: list.length, c: '#38bdf8' },
    { l: 'SUHU MAX ≥70°', v: maxCnt, c: '#ff3b4e' },
    { l: 'HIGH RISK >60°', v: highCnt, c: '#f97316' },
    { l: 'PEAK TEMP', v: fmtT(peak.maxTempC, peak.saturated), c: '#fb7185' }
  ].map(k => `<div class="panel-glass p-3"><div class="text-[11px] mono text-slate-400">${k.l}</div><div class="text-lg sm:text-xl font-black tabular-nums" style="color:${k.c};">${k.v}</div></div>`).join('');
  document.getElementById('distBadges').innerHTML =
    `<div class="text-red-400">● ${maxCnt} Max ≥70°</div>` +
    `<div class="text-orange-400">● ${highCnt} High &gt;60°</div>` +
    `<div class="text-amber-400">● ${warnCnt} Warn 50–60°</div>` +
    `<div class="text-sky-400">● ${obsCnt} Obs 40–50°</div>` +
    `<div class="text-emerald-400">● ${normCnt} Normal</div>`;
  const r0 = records[0], r0m = metaDetailed(classifyDetailed(r0), r0.saturated);
  document.getElementById('heroHotLabel').textContent = `${r0.file} · ${areaGroupCode(r0.area)}`;
  document.getElementById('heroMiniHud').innerHTML = `<div><div class="font-bold text-white">${escapeHtml(r0.panelName)}</div><div class="text-slate-400">ΔT ${fmtD(r0.maxTempC - r0.ambientC)} · ${escapeHtml(r0.area)}</div></div><span class="px-2.5 py-1 rounded-lg font-black tabular-nums" style="color:${r0m.hex}; background:${r0m.hex}24;">${fmtT(r0.maxTempC, r0.saturated)}</span>`;
  const sm = metaDetailed(classifyDetailed(sel), sel.saturated);
  document.getElementById('floatingNodeHud').innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-white truncate">${escapeHtml(sel.panelName)}</span><span class="px-2 py-0.5 rounded-full font-bold text-[11px]" style="color:${sm.hex}; background:${sm.hex}24;">${sm.label}</span></div><div class="flex items-center justify-between text-slate-300 mono tabular-nums"><span>${escapeHtml(sel.file)}</span><strong class="text-white">${fmtT(sel.maxTempC, sel.saturated)}</strong></div><div class="text-slate-400">ΔT ${fmtD(sel.maxTempC - sel.ambientC)} · ${escapeHtml(sel.area)}</div>`;
  document.getElementById('surfaceTag').innerHTML = `<span class="w-2 h-2 rounded-full" style="background:${sm.hex};"></span><span>${escapeHtml(sel.panelName)}</span><span class="text-slate-400">· ${fmtT(sel.maxTempC, sel.saturated)}</span>`;
  document.getElementById('legMin').textContent = `${tv(sel.ambientC).toFixed(0)}°`;
  document.getElementById('legMax').textContent = `${sel.saturated ? '>' : ''}${tv(sel.maxTempC).toFixed(0)}°`;
  document.getElementById('legBar').style.background = `linear-gradient(90deg, ${[0, 0.25, 0.5, 0.75, 1].map(t => `rgb(${palRGB(t, state.palette).join(',')})`).join(',')})`;
  document.getElementById('surfaceStrip').innerHTML = list.map(r => {
    const rm = metaDetailed(classifyDetailed(r), r.saturated), active = r.id === sel.id;
    return `<button onclick="pickRec('${r.id}')" type="button" class="shrink-0 px-2.5 py-1 rounded-lg text-xs border cursor-pointer flex items-center gap-1.5" style="border-color:${active ? rm.hex : 'rgba(255,255,255,0.12)'}; background:${active ? rm.hex + '28' : 'transparent'}; color:#f4f6fb;"><span class="w-2 h-2 rounded-full" style="background:${rm.hex};"></span>${escapeHtml(r.panelName)}</button>`;
  }).join('');

  const vals = sel.historyC.map(tv), oV = tv(OBS_MIN_C), wV = tv(WARN_MIN_C), hV = tv(HIGH_MIN_C), mV = tv(MAX_CRIT_C);
  const maxY = Math.max(...vals, mV) * 1.12, minY = Math.min(...vals, tv(sel.ambientC), tv(NORM_MAX_C)) * 0.88, W = 640, H = 220, PL = 42, PR = 18, PT = 14, PB = 26;
  const xp = i => PL + (i / (vals.length - 1)) * (W - PL - PR), yp = v => PT + (1 - (v - minY) / (maxY - minY || 1)) * (H - PT - PB);
  const line = vals.map((v, i) => `${i ? 'L' : 'M'}${xp(i).toFixed(1)},${yp(v).toFixed(1)}`).join(' ');
  document.getElementById('trendSub').textContent = `${sel.panelName} — ${sel.component} (${sel.area})`;
  document.getElementById('trendBox').innerHTML =
    `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto"><defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff5a1f" stop-opacity="0.4" /><stop offset="100%" stop-color="#ff5a1f" stop-opacity="0" /></linearGradient></defs>` +
    [0, 0.33, 0.66, 1].map(f => { const v = minY + f * (maxY - minY), y = yp(v); return `<line x1="${PL}" y1="${y}" x2="${W - PR}" y2="${y}" stroke="rgba(255,255,255,0.08)" /><text x="${PL - 6}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11">${v.toFixed(0)}</text>`; }).join('') +
    `<line x1="${PL}" y1="${yp(oV)}" x2="${W - PR}" y2="${yp(oV)}" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="4 4" />` +
    `<line x1="${PL}" y1="${yp(wV)}" x2="${W - PR}" y2="${yp(wV)}" stroke="#f59e0b" stroke-width="1.3" stroke-dasharray="4 4" />` +
    `<line x1="${PL}" y1="${yp(hV)}" x2="${W - PR}" y2="${yp(hV)}" stroke="#f97316" stroke-width="1.3" stroke-dasharray="5 4" />` +
    `<line x1="${PL}" y1="${yp(mV)}" x2="${W - PR}" y2="${yp(mV)}" stroke="#ff3b4e" stroke-width="1.4" stroke-dasharray="5 4" />` +
    `<path d="${line} L${xp(vals.length - 1)},${H - PB} L${xp(0)},${H - PB} Z" fill="url(#tg)" /><path d="${line}" fill="none" stroke="#ff5a1f" stroke-width="3" stroke-linecap="round" />` +
    vals.map((v, i) => `<circle cx="${xp(i)}" cy="${yp(v)}" r="${i === vals.length - 1 ? 6 : 3.5}" fill="${i === vals.length - 1 ? sm.hex : '#040509'}" stroke="${i === vals.length - 1 ? '#fff' : '#ff5a1f'}" stroke-width="2"><title>${months[i]}: ${v.toFixed(1)}°${state.unit}</title></circle><text x="${xp(i)}" y="${H - 7}" text-anchor="middle" fill="#64748b" font-size="11">${months[i]}</text>`).join('') +
    `</svg>`;

  const top = [...list].sort((a, b) => b.maxTempC - a.maxTempC).slice(0, 5), maxVal = Math.max(...top.map(r => r.maxTempC), 80);
  document.getElementById('deltaList').innerHTML = top.map(r => {
    const rm = metaDetailed(classifyDetailed(r), r.saturated);
    return `<div onclick="openPhotoDetail('${r.id}')" class="cursor-pointer space-y-1 hover:opacity-90"><div class="flex justify-between text-xs"><span class="text-slate-200 truncate">${escapeHtml(r.panelName)}</span><span class="mono font-bold" style="color:${rm.hex};">${fmtT(r.maxTempC, r.saturated)}</span></div><div class="h-2 rounded-full bg-white/8 overflow-hidden"><div class="h-full rounded-full" style="width:${Math.min(100, (r.maxTempC / maxVal) * 100)}%; background:${rm.hex};"></div></div></div>`;
  }).join('');

  // Dedicated per-photo cards in Section 05
  const actionable = getActionablePhotos();
  document.getElementById('analysisGrid').innerHTML = actionable.length ? actionable.map(r => {
    const rm = metaDetailed(r.detailed, r.saturated);
    const grp = areaGroupCode(r.area);
    const src = getPhotoSource(r);
    const mediaHtml = src.url
      ? `<img src="${escapeHtml(src.url)}" alt="${escapeHtml(r.panelName)} — ${escapeHtml(r.file)}" loading="lazy" />`
      : `<canvas class="photo-preview-cv" data-rec-id="${escapeHtml(r.id)}" width="480" height="300"></canvas>`;
    return `<article onclick="openPhotoDetail('${r.id}')" class="photo-card panel-glass cursor-pointer border flex flex-col justify-between" style="border-color:${rm.hex}44;">
      <div>
        <div class="photo-frame">
          ${mediaHtml}
          <div class="absolute inset-0 bg-gradient-to-t from-[#080b14] via-transparent to-black/45 pointer-events-none"></div>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] mono font-bold backdrop-blur" style="color:${grp === 'PAO' ? '#4ade80' : '#38bdf8'}; background:rgba(4,6,12,0.78); border:1px solid ${grp === 'PAO' ? 'rgba(74,222,128,0.4)' : 'rgba(56,189,248,0.4)'};">${grp}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] mono font-bold backdrop-blur" style="color:${src.url ? '#4ade80' : '#fbbf24'}; background:rgba(4,6,12,0.78);">${src.url ? 'FOTO AKTUAL' : 'SIMULASI PREVIEW'}</span>
          </div>
          <div class="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
            <span class="text-[10px] mono font-bold px-2 py-0.5 rounded-full" style="color:#fff; background:${rm.hex};">${rm.label}</span>
            <span class="text-xl font-black tabular-nums text-white drop-shadow">${fmtT(r.maxTempC, r.saturated)}</span>
          </div>
        </div>
        <div class="p-4 space-y-2">
          <div>
            <h3 class="text-base font-bold text-white leading-snug">${escapeHtml(r.panelName)}</h3>
            <p class="text-[11px] mono text-slate-400 truncate">${escapeHtml(r.file)} · ${escapeHtml(r.area)}</p>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed line-clamp-2">${escapeHtml(r.corrective)}</p>
        </div>
      </div>
      <div class="px-4 pb-4 pt-2 border-t border-white/8 flex items-center justify-between gap-2 text-[11px]">
        <span class="mono text-slate-400 truncate">SLA: <strong class="text-white">${escapeHtml(r.sla)}</strong></span>
        <span class="font-bold whitespace-nowrap" style="color:${rm.hex};">Buka Analisis →</span>
      </div>
    </article>`;
  }).join('') : `<div class="md:col-span-2 xl:col-span-3 panel-glass p-10 text-center text-xs text-slate-400">Tidak ada foto yang cocok dengan filter area/status ini.</div>`;

  // Render thermal preview canvases for cards without uploaded actual photos yet
  document.querySelectorAll('.photo-preview-cv').forEach(cv => {
    const rec = records.find(r => r.id === cv.dataset.recId);
    if (rec) drawThermalPreviewCanvas(cv, rec);
  });

  document.getElementById('archiveTableBody').innerHTML = folders2026.map(f => {
    const gc = f.grp === 'PSO' ? '#38bdf8' : f.grp === 'PAO' ? '#22c55e' : '#f59e0b';
    const gl = f.grp === 'PSO' ? 'PSO · Pre-Proc/Kajiwara' : f.grp === 'PAO' ? 'PAO · Packing' : 'Perlu Sortir Notes';
    return `<tr class="hover:bg-white/[0.03]"><td class="p-3.5 mono font-bold text-white">${f.ym}</td><td class="p-3.5 text-slate-300">${f.src}</td><td class="p-3.5 mono text-slate-400">${f.dst}</td><td class="p-3.5"><span class="px-2 py-0.5 rounded-full font-semibold" style="color:${gc}; background:${gc}20;">${gl}</span></td><td class="p-3.5 text-right mono tabular-nums text-white font-bold">${f.files}</td><td class="p-3.5"><span class="text-[11px] mono px-2 py-0.5 rounded-md border border-white/10 text-slate-300">${f.status}</span></td><td class="p-3.5 text-right"><a href="https://drive.google.com/drive/folders/${f.id}" target="_blank" rel="noopener" class="text-orange-400 hover:underline font-semibold">Buka ↗</a></td></tr>`;
  }).join('');
  renderReminderAndCalendar();
}

window.pickRec = id => { state.selectedId = id; renderAll(); runTerminal(records.find(r => r.id === id)); };
document.getElementById('unitC').addEventListener('click', () => { state.unit = 'C'; renderAll(); });
document.getElementById('unitF').addEventListener('click', () => { state.unit = 'F'; renderAll(); });
document.getElementById('paletteSelect').addEventListener('change', e => { state.palette = e.target.value; renderAll(); });
document.getElementById('renderModeSelect').addEventListener('change', e => { state.renderMode = e.target.value; });
document.getElementById('areaFilter').addEventListener('change', e => { state.area = e.target.value; renderAll(); });
document.getElementById('statusFilter').addEventListener('change', e => { state.status = e.target.value; renderAll(); });
document.getElementById('searchInput').addEventListener('input', e => { state.search = e.target.value; renderAll(); });
document.getElementById('replayTermBtn').addEventListener('click', () => runTerminal(records.find(r => r.id === state.selectedId) || records[0]));
document.getElementById('calPrevBtn').addEventListener('click', () => { state.calYear = 2026; state.calMonth = 11; renderReminderAndCalendar(); });
document.getElementById('calNextBtn').addEventListener('click', () => { state.calYear = 2027; state.calMonth = 0; renderReminderAndCalendar(); });
document.querySelectorAll('.aa-btn').forEach(b => b.addEventListener('click', () => {
  state.analysisArea = b.dataset.aa;
  document.querySelectorAll('.aa-btn').forEach(x => {
    const active = x.dataset.aa === state.analysisArea;
    x.className = `aa-btn px-3 py-1.5 rounded-xl cursor-pointer ${active ? 'bg-sky-500 text-white font-semibold' : 'bg-white/5 border border-white/10 text-slate-300'}`;
  });
  renderAll();
}));
document.querySelectorAll('.af-btn').forEach(b => b.addEventListener('click', () => {
  state.analysisFilter = b.dataset.af;
  document.querySelectorAll('.af-btn').forEach(x => {
    const active = x.dataset.af === state.analysisFilter;
    x.className = `af-btn px-3 py-1.5 rounded-xl cursor-pointer ${active ? 'bg-orange-500 text-white font-semibold' : 'bg-white/5 border border-white/10 text-slate-300'}`;
  });
  renderAll();
}));

// Photo Detail Modal bindings
document.getElementById('pdCloseBtn')?.addEventListener('click', closePhotoDetail);
document.getElementById('pdPrevBtn')?.addEventListener('click', () => stepPhotoDetail(-1));
document.getElementById('pdNextBtn')?.addEventListener('click', () => stepPhotoDetail(1));
document.getElementById('photoDetailModal')?.addEventListener('click', e => { if (e.target.id === 'photoDetailModal') closePhotoDetail(); });
document.getElementById('pdPhotoWrap')?.addEventListener('click', e => e.currentTarget.classList.toggle('zoomed'));
document.getElementById('pdTabAction')?.addEventListener('click', () => {
  document.getElementById('pdPaneAction').classList.remove('hidden');
  document.getElementById('pdPaneParam').classList.add('hidden');
  document.getElementById('pdTabAction').className = 'px-3.5 py-1.5 rounded-lg font-bold bg-orange-500 text-white cursor-pointer';
  document.getElementById('pdTabParam').className = 'px-3.5 py-1.5 rounded-lg font-semibold text-slate-300 hover:text-white cursor-pointer';
});
document.getElementById('pdTabParam')?.addEventListener('click', () => {
  document.getElementById('pdPaneAction').classList.add('hidden');
  document.getElementById('pdPaneParam').classList.remove('hidden');
  document.getElementById('pdTabParam').className = 'px-3.5 py-1.5 rounded-lg font-bold bg-orange-500 text-white cursor-pointer';
  document.getElementById('pdTabAction').className = 'px-3.5 py-1.5 rounded-lg font-semibold text-slate-300 hover:text-white cursor-pointer';
});
document.getElementById('pdCopyWaBtn')?.addEventListener('click', async () => {
  const rec = records.find(r => r.id === state.detailId);
  if (!rec) return;
  try {
    await navigator.clipboard.writeText(buildSinglePhotoWa(rec));
    document.getElementById('pdCopyStatus').textContent = '✓ Laporan foto ini disalin ke clipboard!';
  } catch (_) {
    document.getElementById('pdCopyStatus').textContent = 'Gagal menyalin otomatis.';
  }
});
document.getElementById('pdFocus3dBtn')?.addEventListener('click', () => {
  const id = state.detailId;
  closePhotoDetail();
  if (id) {
    state.selectedId = id;
    state.manualOverride = true;
    renderAll();
    document.getElementById('bento').scrollIntoView({ behavior: 'smooth' });
  }
});

const modal = document.getElementById('uploadModal');
function calcPrev() {
  const mx = parseFloat(document.getElementById('fMax').value) || 0;
  const st = classify({ maxTempC: mx, saturated: mx >= 160 }), m = meta(st, mx >= 160);
  document.getElementById('calcBox').innerHTML = `<span class="text-slate-300">Klasifikasi (5 Tingkat):</span><span class="px-2 py-0.5 rounded-full font-bold mono" style="color:${m.hex}; background:${m.hex}22;">${m.label}</span>`;
}
document.getElementById('openUploadBtn').addEventListener('click', () => { modal.classList.remove('hidden'); calcPrev(); });
['closeUploadBtn', 'cancelUploadBtn'].forEach(id => document.getElementById(id).addEventListener('click', () => modal.classList.add('hidden')));
document.getElementById('fMax').addEventListener('input', calcPrev);
document.getElementById('uploadForm').addEventListener('submit', e => {
  e.preventDefault();
  const mx = parseFloat(document.getElementById('fMax').value) || 40, area = document.getElementById('fArea').value, st = classify({ maxTempC: mx, saturated: mx >= 160 }), id = 'sim-' + Date.now();
  const slaMap = { MAX_CRITICAL: 'Darurat / LOTO (< 24 Jam)', HIGH_RISK: 'Segera (≤ 48 Jam)', WARNING: 'Monitor ≤ 7 Hari', OBSERVATION: 'Observasi (14 Hari)', NORMAL: 'Rutin (14 Hari)' };
  const causeMap = {
    MAX_CRITICAL: 'Mencapai/melebihi batas suhu max (≥70°C).',
    HIGH_RISK: 'Melebihi batas High Risk (>60°C).',
    WARNING: 'Memasuki zona Warning (50–60°C).',
    OBSERVATION: 'Memasuki zona Observation (40–50°C).',
    NORMAL: 'Kondisi normal.'
  };
  records.unshift({
    id, source: 'SIM', file: document.getElementById('fFile').value.trim(), panelName: document.getElementById('fPanel').value.trim(),
    component: 'Uji Komponen', area, notes: 'Simulasi uji suhu lokal', capturedAt: new Date().toISOString().slice(0, 16).replace('T', ' '), uploadedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    maxTempC: mx, saturated: mx >= 160, spotTempC: Math.max(25, mx - 5), ambientC: 30, emissivity: 0.90, distanceM: 0.8,
    historyC: [mx - 15, mx - 12, mx - 9, mx - 6, mx - 3, mx].map(v => Math.max(25, +v.toFixed(1))),
    pos3d: { x: area === 'Pre-Process' ? -2.1 : area === 'Packing' ? 2.1 : 0.1, y: 0.52, z: (Math.random() - 0.5) * 1.4 }, peakOffset: { x: 0.1, z: 0.1 },
    rootCause: causeMap[st],
    corrective: st === 'MAX_CRITICAL' ? 'Segera LOTO & torque-check (<24 jam).' : st === 'HIGH_RISK' ? 'Inspeksi & pembersihan segera (≤48 jam).' : st === 'WARNING' ? 'Jadwalkan pengecekan koneksi (≤7 hari).' : 'Catat & pantau pada PM berikutnya.',
    preventive: 'Re-scan thermal dengan emissivity 0.85–0.92.', actionStatus: st === 'NORMAL' || st === 'OBSERVATION' ? 'Closed' : 'Open', sla: slaMap[st]
  });
  state.selectedId = id; state.manualOverride = true; modal.classList.add('hidden');
  renderAll(); runTerminal(records[0]);
  document.getElementById('analysis').scrollIntoView({ behavior: 'smooth' });
});

const notifyModal = document.getElementById('notifyModal');
document.getElementById('previewNotifyBtn')?.addEventListener('click', () => {
  document.getElementById('copyStatus').textContent = '';
  renderReminderAndCalendar();
  notifyModal.classList.remove('hidden');
});
document.getElementById('closeNotifyBtn')?.addEventListener('click', () => notifyModal.classList.add('hidden'));
notifyModal?.addEventListener('click', e => { if (e.target === notifyModal) notifyModal.classList.add('hidden'); });
document.getElementById('copyNotifyBtn')?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.getElementById('notifyPreviewText').textContent);
    document.getElementById('copyStatus').textContent = '✓ Pesan disalin ke clipboard!';
  } catch (_) {
    document.getElementById('copyStatus').textContent = 'Gagal menyalin otomatis, pilih & salin manual.';
  }
});
document.getElementById('downloadIcsBtn')?.addEventListener('click', () => downloadIcsCalendar(computePmReminder()));
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    modal.classList.add('hidden');
    notifyModal?.classList.add('hidden');
    closePhotoDetail();
  } else if (state.detailId && e.key === 'ArrowRight') {
    stepPhotoDetail(1);
  } else if (state.detailId && e.key === 'ArrowLeft') {
    stepPhotoDetail(-1);
  }
});

const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) en.target.classList.add('in'); }), { threshold: 0.1 });
document.querySelectorAll('.sr').forEach(el => io.observe(el));

renderAll();
runTerminal(records[0]);
