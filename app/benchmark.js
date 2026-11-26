// benchmark.js — Halaman Perbandingan: pengeluaran keluarga contoh
// dibandingkan dengan angka nasional BPS yang terverifikasi.

import { BENCHMARKS, CATEGORIES, formatRupiah, formatPct } from "./data.js";
import { state, totalSpent, spentByCategory } from "./state.js";
import { compareBars } from "./charts.js";

export function renderBenchmark(root) {
  const total = totalSpent();
  const byCat = spentByCategory();
  const members = state.household.members || 4;
  const perCapita = total / members;
  const foodShare = total > 0 ? ((byCat.makanan || 0) / total) * 100 : 0;
  const incomeVsUmp = (state.income / BENCHMARKS.umpJakarta2026) * 100;

  const foodNote =
    foodShare < BENCHMARKS.foodShareNational
      ? `Pangsa makanan contoh ini ${formatPct(foodShare)} — di bawah rata-rata nasional ${formatPct(BENCHMARKS.foodShareNational)}. Wajar: makin besar penghasilan, makin kecil porsi makanan (hukum Engel).`
      : `Pangsa makanan contoh ini ${formatPct(foodShare)} — di atas rata-rata nasional ${formatPct(BENCHMARKS.foodShareNational)}. Periksa pos belanja harian: sering jajan dan makan di luar cepat menaikkan angka ini.`;

  root.innerHTML = `
  <section class="page-head">
    <p class="eyebrow">Perbandingan dengan data nasional</p>
    <h1>Pengeluaranmu dibanding Indonesia</h1>
    <p class="lede">Angka acuan di bawah ini dari Survei Sosial Ekonomi Nasional (Susenas) BPS —
    bukan tebakan. Bandingkan dengan pengeluaran contoh, lalu ganti datanya dengan datamu sendiri
    di halaman Pengeluaran.</p>
  </section>

  <section class="stat-grid">
    <div class="stat"><span class="stat-label">Pengeluaran per orang (contoh)</span>
      <b>${formatRupiah(perCapita)}</b><span class="stat-sub">per bulan · ${members} anggota keluarga</span></div>
    <div class="stat"><span class="stat-label">Rata-rata nasional (BPS)</span>
      <b>${formatRupiah(BENCHMARKS.perCapitaMonthly)}</b><span class="stat-sub">per kapita/bulan · Susenas Maret 2025</span></div>
    <div class="stat"><span class="stat-label">Garis kemiskinan (BPS)</span>
      <b>${formatRupiah(BENCHMARKS.povertyLine)}</b><span class="stat-sub">per kapita/bulan · Maret 2025</span></div>
    <div class="stat"><span class="stat-label">UMP DKI Jakarta 2026</span>
      <b>${formatRupiah(BENCHMARKS.umpJakarta2026)}</b><span class="stat-sub">naik 6,17% dari Rp5.396.761 (2025)</span></div>
  </section>

  <section class="card">
    <h2>Pangsa makanan: kamu vs nasional</h2>
    ${compareBars([
      {
        label: "Makanan dari total pengeluaran",
        mine: foodShare,
        ref: BENCHMARKS.foodShareNational,
        mineLabel: formatPct(foodShare),
        refLabel: formatPct(BENCHMARKS.foodShareNational),
        note: foodNote,
      },
      {
        label: "Penghasilan contoh vs UMP Jakarta 2026",
        mine: Math.min(100, incomeVsUmp),
        ref: 100,
        mineLabel: formatPct(incomeVsUmp, 0),
        refLabel: "100%",
        note: `Penghasilan contoh ${formatRupiah(state.income)}/bulan = ${formatPct(incomeVsUmp, 0)} UMP Jakarta 2026 (${formatRupiah(BENCHMARKS.umpJakarta2026)}). UMP adalah upah minimum — bukan patokan hidup layak (KHL Kemenaker ±Rp5,89 juta).`,
      },
    ])}
    <p class="source">Sumber: BPS, Susenas Maret 2025 dan September 2025; Pemprov DKI Jakarta,
    Keputusan Gubernur No. 1142 Tahun 2025 tentang UMP 2026.</p>
  </section>

  <section class="card">
    <h2>Pangsa makanan menurut kelompok pengeluaran</h2>
    <p class="lede">Makin rendah pengeluaran seseorang, makin besar porsi yang habis untuk makanan.
    Inilah mengapa anggaran makanan keluarga kecil terasa berat.</p>
    <table class="expenses">
      <thead><tr><th>Kelompok pengeluaran</th><th class="num">Pangsa makanan</th><th>Artinya</th></tr></thead>
      <tbody>
        ${BENCHMARKS.foodShareQuintile
          .map(
            (row) => `<tr><td>${row.q}</td><td class="num"><b>${formatPct(row.share)}</b></td>
            <td>${row.share >= 60 ? "Hampir dua pertiga uang habis untuk makan." : row.share >= 50 ? "Setengah lebih untuk makan; ruang menabung sempit." : "Porsi makan di bawah setengah; ada ruang untuk tabungan dan hiburan."}</td></tr>`
          )
          .join("")}
      </tbody>
    </table>
    <p class="source">Sumber: BPS, Susenas September 2025 — pangsa makanan per kuintil pengeluaran.</p>
  </section>

  <section class="card">
    <h2>Apa yang bisa dilakukan dari angka ini?</h2>
    <ol class="actions">
      <li><b>Kalau pangsa makananmu di atas 60%</b> — kamu hidup seperti kuintil terbawah. Prioritasnya bukan menabung besar, tapi menaikkan penghasilan dan memangkas bocor kecil (jajan, langganan tak terpakai).</li>
      <li><b>Kalau per kapita keluargamu di bawah garis kemiskinan (${formatRupiah(BENCHMARKS.povertyLine)})</b> — cek bantuan yang berhak kamu terima: cek bansos di cekbansos.kemensos.go.id dan program daerahmu.</li>
      <li><b>Kalau penghasilanmu di sekitar UMP</b> — aturan 50/30/20 hampir mustahil penuh; target realistis: kebutuhan 70%, tabungan 10%, keinginan 20%. Naikkan tabungan bertahap, bukan sekaligus.</li>
      <li><b>Kalau sudah di atas rata-rata nasional</b> — tantangannya bukan bertahan, tapi disiplin: otomatiskan transfer tabungan di tanggal gajian, sebelum uangnya sempat dibelanjakan.</li>
    </ol>
  </section>`;
}
