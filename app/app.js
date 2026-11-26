// app.js — Router hash dan halaman Beranda (dasbor).
// Rute: #/ (Beranda) #/perencana #/pengeluaran #/perbandingan #/panduan.

import { CATEGORIES, formatRupiah, formatPct } from "./data.js";
import { state, totalSpent, spentByCategory, remaining, savingsRate } from "./state.js";
import { donutChart, barChart } from "./charts.js";
import { renderPlanner } from "./planner.js";
import { renderTracker } from "./tracker.js";
import { renderBenchmark } from "./benchmark.js";
import { renderGuide } from "./guide.js";

const ROUTES = {
  "": renderDashboard,
  perencana: renderPlanner,
  pengeluaran: renderTracker,
  perbandingan: renderBenchmark,
  panduan: renderGuide,
};

const NAV = [
  { route: "", label: "Beranda" },
  { route: "perencana", label: "Perencana" },
  { route: "pengeluaran", label: "Pengeluaran" },
  { route: "perbandingan", label: "Perbandingan" },
  { route: "panduan", label: "Panduan" },
];

function renderDashboard(root) {
  const total = totalSpent();
  const byCat = spentByCategory();
  const rest = remaining();
  const goal = state.household.goal;
  const goalPct = Math.min(100, (goal.saved / goal.target) * 100);
  const slices = CATEGORIES.filter((c) => c.id !== "tabungan" && (byCat[c.id] || 0) > 0).map((c) => ({
    label: c.label,
    value: byCat[c.id],
    color: c.color,
  }));
  const recent = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const history = state.household.monthlyHistory;

  root.innerHTML = `
  <section class="hero">
    <div>
      <p class="eyebrow">Contoh · ${state.household.name}, ${state.household.members} orang, ${state.household.city}</p>
      <h1>Uang keluarga, terlihat semua.</h1>
      <p class="lede">Anggaran Rumah mencatat penghasilan, pengeluaran, dan tabungan satu keluarga
      dalam satu tempat — dengan angka nyata, bukan janji. Mulai dari perencana, catat belanja
      harian, lalu bandingkan dengan data nasional.</p>
      <div class="hero-actions">
        <a class="btn primary" href="#/perencana">Buat rencana bulan ini</a>
        <a class="btn ghost" href="#/pengeluaran">Catat pengeluaran</a>
      </div>
    </div>
    <div class="hero-card">
      <p class="hero-card-label">Sisa bulan ini</p>
      <p class="hero-card-value">${formatRupiah(rest)}</p>
      <p class="hero-card-sub">dari penghasilan ${formatRupiah(state.income)} · tabungan ${formatPct(savingsRate())} dari penghasilan</p>
    </div>
  </section>

  <section class="stat-grid">
    <div class="stat"><span class="stat-label">Penghasilan</span><b>${formatRupiah(state.income)}</b><span class="stat-sub">per bulan</span></div>
    <div class="stat"><span class="stat-label">Pengeluaran Nov 2026</span><b>${formatRupiah(total)}</b><span class="stat-sub">${formatPct((total / state.income) * 100)} dari penghasilan</span></div>
    <div class="stat"><span class="stat-label">Tabungan bulan ini</span><b>${formatRupiah(rest)}</b><span class="stat-sub">${formatPct(savingsRate())} · target 20%</span></div>
    <div class="stat"><span class="stat-label">Dana darurat</span><b>${formatPct(goalPct, 0)}</b><span class="stat-sub">${formatRupiah(goal.saved)} dari ${formatRupiah(goal.target)}</span></div>
  </section>

  <div class="two-col">
    <section class="card">
      <h2>Ke mana uang pergi?</h2>
      ${donutChart(slices, "Total belanja", formatRupiah(total))}
      <p class="hint">Makanan paling besar (${formatPct(((byCat.makanan || 0) / total) * 100)}) — di bawah rata-rata
      nasional 49,4% (BPS, Susenas Maret 2025). Lihat perbandingannya di halaman Perbandingan.</p>
    </section>

    <section class="card">
      <h2>Enam bulan terakhir</h2>
      ${barChart(history.map((h) => ({ label: h.month, value: h.spent })), history.length - 1)}
      <p class="hint">Pengeluaran naik perlahan dari Rp6,42 juta (Jun) ke ${formatRupiah(total)} (Nov) —
      sebagian besar dari harga bahan makanan. Rencana bulan depan ada di Perencana.</p>
    </section>
  </div>

  <div class="two-col">
    <section class="card">
      <h2>Target: ${goal.label}</h2>
      <div class="goal-bar"><div class="goal-fill" style="width:${goalPct}%"></div></div>
      <p class="goal-text"><b>${formatRupiah(goal.saved)}</b> terkumpul dari target <b>${formatRupiah(goal.target)}</b>
      — kurang ${formatRupiah(goal.target - goal.saved)} lagi. Dengan tabungan bulan ini
      (${formatRupiah(rest)}), target tercapai dalam ±${Math.max(1, Math.ceil((goal.target - goal.saved) / Math.max(1, rest)))} bulan.</p>
      <a class="btn primary" href="#/perencana">Hitung target tabunganmu</a>
    </section>

    <section class="card">
      <h2>Pengeluaran terakhir</h2>
      <ul class="recent">
        ${recent
          .map((e) => {
            const cat = CATEGORIES.find((c) => c.id === e.category) || { label: e.category, color: "#6B7280" };
            return `<li><span class="dot" style="background:${cat.color}"></span>
              <span class="recent-note">${e.note}</span>
              <span class="recent-date">${e.date}</span>
              <b>${formatRupiah(e.amount)}</b></li>`;
          })
          .join("")}
      </ul>
      <a class="btn ghost" href="#/pengeluaran">Lihat semua pengeluaran</a>
    </section>
  </div>`;
}

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  return ROUTES[hash] ? hash : "";
}

function render() {
  const route = currentRoute();
  const root = document.getElementById("page");
  ROUTES[route](root);
  document.querySelectorAll("nav a").forEach((a) => {
    const r = a.getAttribute("href").replace(/^#\/?/, "");
    a.classList.toggle("active", r === route);
    if (r === route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
