// data.js — Data contoh dan angka acuan Anggaran Rumah.
//
// Angka nasional di sini TERVERIFIKASI dari sumber live (26 Nov 2026):
// - Susenas Maret 2025 (BPS): pengeluaran rata-rata per kapita Rp1,57 juta/bulan
//   (makanan Rp775,5 ribu, bukan makanan Rp793,6 ribu; pangsa makanan 49,4%).
// - Garis kemiskinan Maret 2025 (BPS): Rp609.160 per kapita/bulan
//   (makanan Rp454.299 = 74,58%, bukan makanan Rp154.861).
// - Susenas September 2025 (BPS): per kapita Rp1.584.473/bulan; pangsa makanan
//   menurut kuintil: Q1 64,96% - Q2 61,47% - Q3 58,83% - Q4 55,34% - Q5 40,70%.
// - UMP DKI Jakarta 2026 (Pemprov DKI, Kepgub No. 1142/2025): Rp5.729.876/bulan,
//   naik 6,17% dari Rp5.396.761 (2025); berlaku 1 Januari 2026.
// Semua angka lain di situs ini adalah CONTOH rumah tangga (dilabeli "Contoh").

export const CATEGORIES = [
  { id: "makanan",     label: "Makanan",       color: "#DC2626", group: "kebutuhan" },
  { id: "tinggal",     label: "Tempat Tinggal", color: "#2563EB", group: "kebutuhan" },
  { id: "transport",   label: "Transportasi",  color: "#D97706", group: "kebutuhan" },
  { id: "pendidikan",  label: "Pendidikan",   color: "#7C3AED", group: "kebutuhan" },
  { id: "kesehatan",   label: "Kesehatan",    color: "#059669", group: "kebutuhan" },
  { id: "hiburan",     label: "Hiburan",      color: "#DB2777", group: "keinginan" },
  { id: "tabungan",    label: "Tabungan",     color: "#14532D", group: "tabungan" },
  { id: "lainnya",     label: "Lainnya",      color: "#6B7280", group: "keinginan" },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// Angka acuan nasional (BPS / Pemprov DKI) — ditampilkan di halaman Perbandingan.
export const BENCHMARKS = {
  perCapitaMonthly: 1570000, // Rp/kapita/bulan, Susenas Maret 2025 (BPS)
  foodShareNational: 49.4, // %, pangsa makanan, Susenas Maret 2025 (BPS)
  povertyLine: 609160, // Rp/kapita/bulan, garis kemiskinan Maret 2025 (BPS)
  foodShareQuintile: [
    { q: "Termiskin (Q1)", share: 64.96 },
    { q: "Q2", share: 61.47 },
    { q: "Q3", share: 58.83 },
    { q: "Q4", share: 55.34 },
    { q: "Terkaya (Q5)", share: 40.7 },
  ], // Susenas September 2025 (BPS)
  umpJakarta2026: 5729876, // Rp/bulan, UMP DKI Jakarta 2026 (Kepgub No. 1142/2025)
  umpJakarta2025: 5396761,
};

// Rumah tangga contoh — semua angka di situs berangkat dari data ini.
// Dilabeli "Contoh" di setiap halaman supaya jelas ini bukan data pengguna.
export const EXAMPLE_HOUSEHOLD = {
  name: "Keluarga Budi & Sari",
  members: 4,
  city: "Jakarta",
  income: 8000000, // Rp/bulan
  goal: { label: "Dana darurat", target: 20000000, saved: 8400000 },
  monthlyHistory: [
    { month: "Jun 2026", spent: 6420000 },
    { month: "Jul 2026", spent: 6680000 },
    { month: "Agu 2026", spent: 6540000 },
    { month: "Sep 2026", spent: 6910000 },
    { month: "Okt 2026", spent: 6760000 },
    { month: "Nov 2026", spent: 7035000 },
  ],
};

// Pengeluaran November 2026 (total Rp7.035.000 — cocok dengan monthlyHistory).
export const EXAMPLE_EXPENSES = [
  { id: "e01", date: "2026-11-01", category: "tinggal", note: "Sewa rumah", amount: 1500000 },
  { id: "e02", date: "2026-11-02", category: "makanan", note: "Belanja mingguan di pasar", amount: 450000 },
  { id: "e03", date: "2026-11-03", category: "transport", note: "Bensin motor", amount: 120000 },
  { id: "e04", date: "2026-11-05", category: "pendidikan", note: "SPP anak", amount: 600000 },
  { id: "e05", date: "2026-11-07", category: "makanan", note: "Belanja mingguan di pasar", amount: 420000 },
  { id: "e06", date: "2026-11-08", category: "hiburan", note: "Nonton bioskop sekeluarga", amount: 180000 },
  { id: "e07", date: "2026-11-10", category: "kesehatan", note: "Obat dan vitamin", amount: 150000 },
  { id: "e08", date: "2026-11-12", category: "makanan", note: "Belanja mingguan di pasar", amount: 480000 },
  { id: "e09", date: "2026-11-13", category: "transport", note: "Servis motor", amount: 250000 },
  { id: "e10", date: "2026-11-15", category: "lainnya", note: "Pulsa dan internet", amount: 200000 },
  { id: "e11", date: "2026-11-16", category: "makanan", note: "Makan di luar", amount: 220000 },
  { id: "e12", date: "2026-11-18", category: "tinggal", note: "Listrik dan air", amount: 350000 },
  { id: "e13", date: "2026-11-19", category: "makanan", note: "Belanja mingguan di pasar", amount: 460000 },
  { id: "e14", date: "2026-11-20", category: "pendidikan", note: "Buku dan alat tulis", amount: 175000 },
  { id: "e15", date: "2026-11-22", category: "transport", note: "Bensin motor", amount: 120000 },
  { id: "e16", date: "2026-11-23", category: "hiburan", note: "Langganan streaming", amount: 65000 },
  { id: "e17", date: "2026-11-24", category: "makanan", note: "Belanja mingguan di pasar", amount: 440000 },
  { id: "e18", date: "2026-11-25", category: "kesehatan", note: "Periksa gigi anak", amount: 300000 },
  { id: "e19", date: "2026-11-26", category: "lainnya", note: "Perbaikan kipas angin", amount: 125000 },
  { id: "e20", date: "2026-11-27", category: "makanan", note: "Belanja mingguan di pasar", amount: 430000 },
];

// Anggaran rencana awal perencana (jumlah per kategori, Rp/bulan).
export const EXAMPLE_PLAN = {
  makanan: 2900000,
  tinggal: 1850000,
  transport: 500000,
  pendidikan: 800000,
  kesehatan: 450000,
  hiburan: 250000,
  tabungan: 1000000,
  lainnya: 250000, // total rencana = Rp8.000.000, pas dengan penghasilan contoh
};

export function formatRupiah(n) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

export function formatPct(n, digits = 1) {
  return n.toFixed(digits).replace(".", ",") + "%";
}
