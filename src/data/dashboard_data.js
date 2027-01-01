/* ==========================================================================
   1. KONFIGURASI UI & METADATA
   Catatan: Saat proyek makin besar, bagian 1 ini bisa dipindah ke
   dashboard_config.js dan bagian 2 (data dummy) diganti respons API backend.
   ========================================================================== */
export const BRAND = {
  name: "MitraPasok",
  tagline: "Agen Pengadaan AI",
};

export const USER_PROFILE = {
  name: "Adib Nugraha",
  role: "Pemilik Usaha",
};

export const SIDEBAR_CTA = {
  title: "Butuh bandingkan harga?",
  desc: "Minta agen cek pemasok vs market online.",
  buttonLabel: "Jalankan Agen",
  targetMenu: "agent",
};

export const SEARCH_PLACEHOLDER = "Cari bahan baku, pemasok, atau PO...";

export const MENU_GROUPS = [
  {
    id: "main",
    label: "Utama",
    items: [
      { id: "overview", label: "Dashboard", icon: "dashboard" },
      { id: "agent", label: "Agen Pengadaan", icon: "bot" },
    ],
  },
  {
    id: "procurement",
    label: "Pengadaan",
    items: [
      { id: "po", label: "PO & Persetujuan", icon: "cart" },
      { id: "suppliers", label: "Pemasok & Katalog", icon: "store" },
      { id: "inventory", label: "Stok Bahan Baku", icon: "package" },
    ],
  },
  {
    id: "finance-audit",
    label: "Keuangan & Audit",
    items: [
      { id: "finance", label: "Akun & Jurnal", icon: "book" },
      { id: "logs", label: "Log Aktivitas", icon: "scroll" },
    ],
  },
];

export const PANEL_TABS = [
  { id: "catalog", label: "Katalog" },
  { id: "history", label: "Riwayat PO" },
  { id: "trend", label: "Tren" },
  { id: "logs", label: "Log Aktivitas" },
];

export const ACCOUNT_TYPE_META = {
  aset: { label: "aset", tone: "primary" },
  utang: { label: "utang", tone: "pending" },
  modal: { label: "modal", tone: "success" },
};

export const APPROVAL_STATUS_META = {
  pending: { label: "Menunggu", color: "var(--mp-warning)" },
  approved: { label: "Disetujui", color: "var(--mp-primary)" },
  rejected: { label: "Ditolak", color: "var(--mp-danger-bright)" },
};

export const APPROVAL_DONUT_ORDER = ["approved", "pending", "rejected"];

export const AGENT_TASK_META = {
  done: {
    label: "Selesai",
    color: "var(--mp-primary)",
    stripeColor: "var(--mp-primary-light)",
  },
  running: {
    label: "Berjalan",
    color: "var(--mp-info)",
    stripeColor: "var(--mp-info-light)",
  },
  failed: {
    label: "Gagal",
    color: "var(--mp-danger-chart)",
    stripeColor: "var(--mp-danger-light)",
  },
};

export const PO_STATUS_META = {
  pending: { label: "Menunggu", tone: "pending" },
  approved: { label: "Disetujui", tone: "success" },
  rejected: { label: "Ditolak", tone: "danger" },
};

export const LOG_ACTOR_META = {
  agen: { label: "Agen AI", tone: "primary" },
  user: { label: "User", tone: "neutral" },
  pengguna: { label: "Pengguna", tone: "neutral" },
};

export const DONUT_CONFIG = {
  approvalRadius: 38,
  approvalStroke: 14,
  agentRadius: 40,
  agentStroke: 9,
  agentGap: 5,
};

/* ==========================================================================
   2. DATA DUMMY SEMENTARA — Ganti dengan hasil fetch API saat terhubung backend
   ========================================================================== */

/* Mengikuti tabel Akun + agregasi Baris Jurnal */
export const INITIAL_ACCOUNTS = [
  { kode: "1101", nama: "Kas", tipe: "aset", saldo: 18500000 },
  { kode: "1201", nama: "Persediaan", tipe: "aset", saldo: 9500000 },
  { kode: "2101", nama: "Utang", tipe: "utang", saldo: 3000000 },
  { kode: "3101", nama: "Modal", tipe: "modal", saldo: 25000000 },
];

/* Mengikuti tabel Persetujuan (tanpa styling CSS di dalam data) */
export const INITIAL_APPROVALS = [
  { key: "pending", label: "Menunggu", count: 3 },
  { key: "approved", label: "Disetujui", count: 6 },
  { key: "rejected", label: "Ditolak", count: 1 },
];

/* Mengikuti tabel Tugas Agen (tanpa styling CSS di dalam data) */
export const INITIAL_AGENT_TASKS = [
  { key: "done", label: "Selesai", count: 14 },
  { key: "running", label: "Berjalan", count: 4 },
  { key: "failed", label: "Gagal", count: 2 },
];

export const SUPPLIER_STATS = { aktif: 4, webhook: 3 };

/* Katalog Pemasok + Produk; marketOnline bersifat opsional */
export const INITIAL_PRICE_COMPARISON = [
  {
    id: "tepung",
    nama: "Tepung",
    namaLengkap: "Tepung Terigu",
    satuan: "kg",
    pemasokA: { nama: "CV Sumber Jaya", harga: 11500, lamaKirim: 2 },
    pemasokB: { nama: "UD Makmur", harga: 12800, lamaKirim: 1 },
    marketOnline: 14000,
  },
  {
    id: "gula",
    nama: "Gula",
    namaLengkap: "Gula Pasir",
    satuan: "kg",
    pemasokA: { nama: "CV Sumber Jaya", harga: 16200, lamaKirim: 2 },
    pemasokB: { nama: "UD Makmur", harga: 15500, lamaKirim: 1 },
    marketOnline: 17800,
  },
  {
    id: "minyak",
    nama: "Minyak",
    namaLengkap: "Minyak Goreng",
    satuan: "L",
    pemasokA: { nama: "CV Sumber Jaya", harga: 17000, lamaKirim: 2 },
    pemasokB: { nama: "UD Makmur", harga: 18200, lamaKirim: 1 },
    marketOnline: 19500,
  },
  {
    id: "mentega",
    nama: "Mentega",
    namaLengkap: "Mentega",
    satuan: "kg",
    pemasokA: { nama: "CV Sumber Jaya", harga: 32000, lamaKirim: 2 },
    pemasokB: { nama: "UD Makmur", harga: 34500, lamaKirim: 1 },
    marketOnline: 37000,
  },
  {
    id: "cokelat",
    nama: "Cokelat",
    namaLengkap: "Cokelat Bubuk",
    satuan: "kg",
    pemasokA: { nama: "CV Sumber Jaya", harga: 44000, lamaKirim: 2 },
    pemasokB: { nama: "UD Makmur", harga: 41500, lamaKirim: 1 },
    marketOnline: 46000,
  },
];

/* Mengikuti tabel PO, Item PO, dan Persetujuan (field diseragamkan: pemasok) */
export const INITIAL_PO_QUEUE = [
  {
    id: "po-41",
    nomor: "PO-2026-041",
    pemasok: "CV Sumber Jaya",
    metodeBayar: "Tempo 14 Hari",
    alasan: "Stok Tepung di bawah minimum; harga lebih hemat dari UD Makmur.",
    status: "pending",
    dibuatPada: "28 Des 2026, 09:15",
    items: [
      {
        id: "it-41-1",
        nama: "Tepung Terigu",
        satuan: "kg",
        qty: 25,
        harga: 11500,
      },
      {
        id: "it-41-2",
        nama: "Minyak Goreng",
        satuan: "L",
        qty: 10,
        harga: 17000,
      },
    ],
  },
  {
    id: "po-42",
    nomor: "PO-2026-042",
    pemasok: "UD Makmur",
    metodeBayar: "Transfer Bank",
    alasan: "Penawaran terendah & estimasi kirim paling cepat (1 hari).",
    status: "pending",
    dibuatPada: "28 Des 2026, 13:40",
    items: [
      {
        id: "it-42-1",
        nama: "Gula Pasir",
        satuan: "kg",
        qty: 20,
        harga: 15500,
      },
      {
        id: "it-42-2",
        nama: "Cokelat Bubuk",
        satuan: "kg",
        qty: 5,
        harga: 41500,
      },
    ],
  },
  {
    id: "po-43",
    nomor: "PO-2026-043",
    pemasok: "CV Sumber Jaya",
    metodeBayar: "Transfer Bank",
    alasan: "Restok rutin mingguan; selisih Rp2.500/kg lebih murah.",
    status: "pending",
    dibuatPada: "28 Des 2026, 16:05",
    items: [
      { id: "it-43-1", nama: "Mentega", satuan: "kg", qty: 8, harga: 32000 },
    ],
  },
];

export const INITIAL_CATALOG = [
  {
    id: "prd-tepung",
    nama: "Tepung Terigu",
    satuan: "kg",
    stok: 8,
    stokMin: 15,
    hargaTermurah: 11500,
    pemasok: "CV Sumber Jaya",
    lamaKirim: 2,
  },
  {
    id: "prd-gula",
    nama: "Gula Pasir",
    satuan: "kg",
    stok: 6,
    stokMin: 10,
    hargaTermurah: 15500,
    pemasok: "UD Makmur",
    lamaKirim: 1,
  },
  {
    id: "prd-minyak",
    nama: "Minyak Goreng",
    satuan: "L",
    stok: 18,
    stokMin: 10,
    hargaTermurah: 17000,
    pemasok: "CV Sumber Jaya",
    lamaKirim: 2,
  },
  {
    id: "prd-mentega",
    nama: "Mentega",
    satuan: "kg",
    stok: 12,
    stokMin: 8,
    hargaTermurah: 32000,
    pemasok: "CV Sumber Jaya",
    lamaKirim: 2,
  },
  {
    id: "prd-cokelat",
    nama: "Cokelat Bubuk",
    satuan: "kg",
    stok: 9,
    stokMin: 5,
    hargaTermurah: 41500,
    pemasok: "UD Makmur",
    lamaKirim: 1,
  },
];

export const INITIAL_PO_HISTORY = [
  {
    id: "h-41",
    nomor: "PO-2026-041",
    pemasok: "CV Sumber Jaya",
    metodeBayar: "Tempo 14 Hari",
    total: 457500,
    tanggal: "28 Des 2026",
    status: "pending",
  },
  {
    id: "h-40",
    nomor: "PO-2026-040",
    pemasok: "UD Makmur",
    metodeBayar: "Transfer Bank",
    total: 395000,
    tanggal: "26 Des 2026",
    status: "approved",
  },
  {
    id: "h-39",
    nomor: "PO-2026-039",
    pemasok: "CV Sumber Jaya",
    metodeBayar: "Tempo 14 Hari",
    total: 512000,
    tanggal: "23 Des 2026",
    status: "approved",
  },
  {
    id: "h-38",
    nomor: "PO-2026-038",
    pemasok: "UD Makmur",
    metodeBayar: "Transfer Bank",
    total: 280000,
    tanggal: "20 Des 2026",
    status: "rejected",
  },
  {
    id: "h-37",
    nomor: "PO-2026-037",
    pemasok: "CV Sumber Jaya",
    metodeBayar: "Transfer Bank",
    total: 640000,
    tanggal: "17 Des 2026",
    status: "approved",
  },
];

export const INITIAL_TREND_SERIES = [
  { label: "30 Nov", total: 980000 },
  { label: "7 Des", total: 1240000 },
  { label: "14 Des", total: 1080000 },
  { label: "21 Des", total: 1520000 },
  { label: "28 Des", total: 1380000 },
];

export const INITIAL_ACTIVITY_LOGS = [
  {
    id: "log-5",
    pelaku: "agen",
    aksi: "Buat draf PO",
    detail: "PO-2026-043 untuk Mentega (8 kg) dari CV Sumber Jaya",
    waktu: "28 Des, 16:05",
  },
  {
    id: "log-4",
    pelaku: "agen",
    aksi: "Bandingkan harga",
    detail: "Cek 5 bahan baku: CV Sumber Jaya vs UD Makmur",
    waktu: "28 Des, 13:38",
  },
  {
    id: "log-3",
    pelaku: "user",
    aksi: "Setujui PO",
    detail: "Adib Nugraha menyetujui PO-2026-040 (UD Makmur)",
    waktu: "26 Des, 10:12",
  },
  {
    id: "log-2",
    pelaku: "user",
    aksi: "Tolak PO",
    detail: "Adib Nugraha menolak PO-2026-038 (harga di atas batas)",
    waktu: "20 Des, 14:45",
  },
  {
    id: "log-1",
    pelaku: "agen",
    aksi: "Deteksi stok menipis",
    detail: "Tepung Terigu (8/15 kg) & Gula Pasir (6/10 kg)",
    waktu: "19 Des, 08:20",
  },
];
