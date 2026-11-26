// planner.js — Halaman Perencana: slider anggaran per kategori,
// perbandingan 50/30/20, dan kalkulator target tabungan.

import { CATEGORIES, formatRupiah, formatPct } from "./data.js";
import { state, saveState, totalPlanned, rule503020 } from "./state.js";

function sliderRow(cat) {
  const value = state.plan[cat.id] || 0;
  return `<div class="slider-row" data-cat="${cat.id}">
    <div class="slider-head">
      <span><span class="dot" style="background:${cat.color}"></span>${cat.label}</span>
      <span class="slider-value" id="plan-val-${cat.id}">${formatRupiah(value)}</span>
    </div>
    <input type="range" min="0" max="3000000" step="50000" value="${value}"
      data-cat="${cat.id}" aria-label="Anggaran ${cat.label} per bulan">
    <div class="slider-scale"><span>Rp0</span><span>Rp3 jt</span></div>
  </div>`;
}

export function renderPlanner(root) {
  root.innerHTML = `
  <section class="page-head">
    <p class="eyebrow">Perencana anggaran</p>
    <h1>Rencanakan bulan ini sebelum uangnya habis</h1>
    <p class="lede">Geser tiap kategori sampai totalnya pas dengan penghasilan. Aturan 50/30/20 di bawah
    menunjukkan apakah rencanamu sudah seimbang — kebutuhan 50%, keinginan 30%, tabungan 20%.</p>
  </section>

  <section class="card">
    <h2>Penghasilan bulanan</h2>
    <label class="field">
      <span>Penghasilan keluarga per bulan</span>
      <span class="money-input"><span>Rp</span><input id="income-input" type="number" min="0" step="50000" value="${state.income}"></span>
    </label>
    <p class="hint">Contoh ini memakai penghasilan Rp8.000.000/bulan. Ganti dengan penghasilanmu sendiri —
    semua angka di situs ikut berubah.</p>
  </section>

  <div class="two-col">
    <section class="card">
      <h2>Anggaran per kategori</h2>
      <div id="planner-sliders">${CATEGORIES.map(sliderRow).join("")}</div>
    </section>

    <section class="card sticky">
      <h2>Ringkasan rencana</h2>
      <dl class="summary">
        <div><dt>Penghasilan</dt><dd id="sum-income">${formatRupiah(state.income)}</dd></div>
        <div><dt>Total rencana</dt><dd id="sum-plan">${formatRupiah(totalPlanned())}</dd></div>
        <div><dt>Sisa belum dialokasikan</dt><dd id="sum-rest">${formatRupiah(state.income - totalPlanned())}</dd></div>
        <div><dt>Tabungan direncanakan</dt><dd id="sum-save">${formatRupiah(state.plan.tabungan || 0)}</dd></div>
      </dl>
      <p id="plan-verdict" class="verdict"></p>

      <h3>Aturan 50 / 30 / 20</h3>
      <div id="rule-bars"></div>

      <h3>Kalkulator target tabungan</h3>
      <div class="goal-calc">
        <label class="field"><span>Target tabungan (Rp)</span>
          <input id="goal-target" type="number" min="0" step="100000" value="${state.household.goal.target}"></label>
        <label class="field"><span>Dalam berapa bulan?</span>
          <input id="goal-months" type="number" min="1" max="60" value="18"></label>
        <p class="goal-result">Sisihkan <b id="goal-monthly">—</b> per bulan untuk mencapai target tepat waktu.</p>
        <p class="hint">Dana darurat ideal: 3–6 kali pengeluaran bulanan. Untuk contoh ini
        (pengeluaran ±Rp7.035.000/bulan), dana daruratnya Rp21–42 juta.</p>
      </div>
    </section>
  </div>`;

  wirePlanner(root);
}

function ruleBar(label, pct, target, note) {
  const over = pct > target + 5;
  const under = pct < target - 5;
  const verdict = over ? "di atas target" : under ? "di bawah target" : "pas target";
  return `<div class="rule-row">
    <div class="rule-head"><span>${label}</span><span><b>${formatPct(pct)}</b> · target ${target}% · ${verdict}</span></div>
    <div class="compare-track"><div class="compare-fill ${over ? "over" : "mine"}" style="width:${Math.min(100, pct)}%"></div></div>
    <div class="compare-track thin"><div class="compare-fill ref" style="width:${target}%"></div></div>
    <p class="compare-note">${note}</p>
  </div>`;
}

function renderRule() {
  const r = rule503020();
  document.getElementById("rule-bars").innerHTML =
    ruleBar(
      "Kebutuhan — makanan, rumah, transport, pendidikan, kesehatan",
      r.kebutuhan.pct,
      50,
      "Keluarga berpenghasilan Rp8 juta wajar di atas 50%: kebutuhan pokok memang porsi terbesar."
    ) +
    ruleBar(
      "Keinginan — hiburan dan lain-lain",
      r.keinginan.pct,
      30,
      "Ruang keinginan masih longgar — ini bantalan kalau ada kebutuhan mendadak."
    ) +
    ruleBar(
      "Tabungan — sisa penghasilan",
      r.tabungan.pct,
      20,
      "Di bawah 20% berarti target tabungan belum tercapai; kurangi satu pos keinginan dulu."
    );
}

function renderSummary() {
  const planned = totalPlanned();
  const rest = state.income - planned;
  document.getElementById("sum-income").textContent = formatRupiah(state.income);
  document.getElementById("sum-plan").textContent = formatRupiah(planned);
  document.getElementById("sum-rest").textContent = formatRupiah(rest);
  document.getElementById("sum-save").textContent = formatRupiah(state.plan.tabungan || 0);
  const verdict = document.getElementById("plan-verdict");
  if (rest < 0) {
    verdict.textContent = "Rencana melebihi penghasilan " + formatRupiah(-rest) + ". Turunkan satu atau dua kategori.";
    verdict.className = "verdict bad";
  } else if (rest === 0) {
    verdict.textContent = "Pas: seluruh penghasilan sudah dialokasikan, termasuk tabungan.";
    verdict.className = "verdict good";
  } else {
    verdict.textContent = "Sisa " + formatRupiah(rest) + " belum dialokasikan — pindahkan ke tabungan supaya tidak habis tanpa jejak.";
    verdict.className = "verdict warn";
  }
}

function renderGoal() {
  const target = Number(document.getElementById("goal-target").value) || 0;
  const months = Math.max(1, Number(document.getElementById("goal-months").value) || 1);
  const saved = state.household.goal.saved;
  const need = Math.max(0, target - saved);
  document.getElementById("goal-monthly").textContent =
    formatRupiah(Math.ceil(need / months)) + " (kurang " + formatRupiah(need) + " dari " + formatRupiah(saved) + " yang sudah terkumpul)";
}

function wirePlanner(root) {
  root.querySelectorAll("input[type=range]").forEach((input) => {
    input.addEventListener("input", () => {
      const cat = input.dataset.cat;
      state.plan[cat] = Number(input.value);
      document.getElementById("plan-val-" + cat).textContent = formatRupiah(state.plan[cat]);
      saveState();
      renderSummary();
    });
  });
  document.getElementById("income-input").addEventListener("input", (e) => {
    state.income = Math.max(0, Number(e.target.value) || 0);
    saveState();
    renderSummary();
    renderRule();
  });
  document.getElementById("goal-target").addEventListener("input", renderGoal);
  document.getElementById("goal-months").addEventListener("input", renderGoal);
  renderSummary();
  renderRule();
  renderGoal();
}
