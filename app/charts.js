// charts.js — Grafik SVG buatan sendiri (tanpa library, tanpa jaringan).
// Donat untuk pangsa kategori, batang untuk tren bulanan, bilah untuk
// perbandingan 50/30/20 dan tolok ukur. Semua output berupa string SVG.

import { formatRupiah } from "./data.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Donat: slices = [{label, value, color}]. Diameter 220, lubang tengah untuk total.
export function donutChart(slices, centerLabel, centerValue) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = 110;
  const cy = 110;
  const r = 88;
  const inner = 58;
  let angle = -90;
  const parts = [];
  const legend = [];
  for (const s of slices) {
    if (s.value <= 0) continue;
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * 360;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const rad = (deg) => (deg * Math.PI) / 180;
    const x0 = cx + r * Math.cos(rad(a0));
    const y0 = cy + r * Math.sin(rad(a0));
    const x1 = cx + r * Math.cos(rad(a1));
    const y1 = cy + r * Math.sin(rad(a1));
    const xi1 = cx + inner * Math.cos(rad(a1));
    const yi1 = cy + inner * Math.sin(rad(a1));
    const xi0 = cx + inner * Math.cos(rad(a0));
    const yi0 = cy + inner * Math.sin(rad(a0));
    parts.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${s.color}"/>`
    );
    legend.push(
      `<span class="legend-item"><span class="dot" style="background:${s.color}"></span>${esc(s.label)} <b>${((s.value / total) * 100).toFixed(1).replace(".", ",")}%</b></span>`
    );
  }
  return `<div class="donut-wrap">
    <svg viewBox="0 0 220 220" role="img" aria-label="Diagram donat pengeluaran per kategori" class="donut">
      ${parts.join("")}
      <text x="110" y="104" text-anchor="middle" class="donut-center-label">${esc(centerLabel)}</text>
      <text x="110" y="126" text-anchor="middle" class="donut-center-value">${esc(centerValue)}</text>
    </svg>
    <div class="legend">${legend.join("")}</div>
  </div>`;
}

// Batang vertikal: bars = [{label, value}], highlightIndex = batang terakhir.
export function barChart(bars, highlightIndex = -1) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const w = 560;
  const h = 220;
  const base = 190;
  const slot = w / bars.length;
  const bw = Math.min(64, slot * 0.55);
  const parts = bars.map((b, i) => {
    const bh = Math.max(4, ((b.value / max) * 150));
    const x = i * slot + (slot - bw) / 2;
    const y = base - bh;
    const fill = i === highlightIndex ? "#14532D" : "#4D7C5F";
    return `<g>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}"/>
      <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bar-value">${formatRupiah(b.value)}</text>
      <text x="${(x + bw / 2).toFixed(1)}" y="${base + 18}" text-anchor="middle" class="bar-label">${esc(b.label)}</text>
    </g>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Grafik batang pengeluaran bulanan" class="bars">
    <line x1="0" y1="${base}" x2="${w}" y2="${base}" stroke="#D8D2C4" stroke-width="1"/>
    ${parts.join("")}
  </svg>`;
}

// Bilah perbandingan: rows = [{label, mine, ref, mineLabel, refLabel}]
// mine = % pengguna, ref = % acuan. Dua bilah berdampingan per baris.
export function compareBars(rows) {
  return rows
    .map(
      (r) => `<div class="compare-row">
      <div class="compare-head"><span>${esc(r.label)}</span><span><b>${r.mineLabel}</b> vs acuan <b>${r.refLabel}</b></span></div>
      <div class="compare-track"><div class="compare-fill mine" style="width:${Math.min(100, r.mine)}%"></div></div>
      <div class="compare-track"><div class="compare-fill ref" style="width:${Math.min(100, r.ref)}%"></div></div>
      <div class="compare-note">${esc(r.note)}</div>
    </div>`
    )
    .join("");
}
