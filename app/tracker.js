// tracker.js — Halaman Pengeluaran: tambah, ubah, hapus, dan saring
// pengeluaran. Semua perubahan tersimpan (localStorage bila tersedia)
// dan langsung mengubah total, grafik, dan halaman Perbandingan.

import { CATEGORIES, CATEGORY_MAP, formatRupiah } from "./data.js";
import { state, saveState, totalSpent, spentByCategory } from "./state.js";

function optionList(selectedId) {
  return CATEGORIES.filter((c) => c.id !== "tabungan")
    .map((c) => `<option value="${c.id}" ${c.id === selectedId ? "selected" : ""}>${c.label}</option>`)
    .join("");
}

export function renderTracker(root) {
  root.innerHTML = `
  <section class="page-head">
    <p class="eyebrow">Pencatat pengeluaran</p>
    <h1>Setiap rupiah tercatat</h1>
    <p class="lede">Catat pengeluaran begitu terjadi — tiga detik saja. Daftar di bawah ini contoh bulan
    November 2026 untuk keluarga 4 orang; tambah, ubah, atau hapus sesukamu.</p>
  </section>

  <div class="two-col">
    <section class="card">
      <h2 id="form-title">Tambah pengeluaran</h2>
      <form id="expense-form">
        <label class="field"><span>Jumlah (Rp)</span>
          <input id="exp-amount" type="number" min="1000" step="1000" placeholder="mis. 150000" required></label>
        <label class="field"><span>Kategori</span>
          <select id="exp-category">${optionList("makanan")}</select></label>
        <label class="field"><span>Tanggal</span>
          <input id="exp-date" type="date" value="2026-11-27" required></label>
        <label class="field"><span>Catatan</span>
          <input id="exp-note" type="text" maxlength="80" placeholder="mis. Belanja mingguan di pasar" required></label>
        <div class="form-actions">
          <button type="submit" class="btn primary" id="exp-submit">Simpan pengeluaran</button>
          <button type="button" class="btn ghost" id="exp-cancel" hidden>Batalkan ubahan</button>
        </div>
      </form>
      <p class="hint">Mengubah baris lama: klik “Ubah” pada barisnya, formulir terisi otomatis,
      lalu simpan — baris lama diganti.</p>
    </section>

    <section class="card">
      <h2>Total per kategori</h2>
      <div id="cat-totals"></div>
      <dl class="summary">
        <div><dt>Total pengeluaran bulan ini</dt><dd id="tracker-total">—</dd></div>
        <div><dt>Sisa dari penghasilan</dt><dd id="tracker-rest">—</dd></div>
      </dl>
    </section>
  </div>

  <section class="card">
    <div class="list-head">
      <h2>Daftar pengeluaran</h2>
      <label class="field inline"><span>Saring kategori</span>
        <select id="filter-category">
          <option value="all">Semua kategori</option>
          ${optionList("")}
        </select></label>
    </div>
    <div id="expense-list"></div>
  </section>`;

  wireTracker(root);
}

function renderTotals() {
  const byCat = spentByCategory();
  const total = totalSpent();
  document.getElementById("cat-totals").innerHTML = CATEGORIES.filter((c) => c.id !== "tabungan")
    .map((c) => {
      const amount = byCat[c.id] || 0;
      const pct = total > 0 ? (amount / total) * 100 : 0;
      return `<div class="cat-total-row">
        <span><span class="dot" style="background:${c.color}"></span>${c.label}</span>
        <span class="cat-total-bar"><span style="width:${Math.min(100, pct)}%;background:${c.color}"></span></span>
        <span><b>${formatRupiah(amount)}</b> · ${pct.toFixed(1).replace(".", ",")}%</span>
      </div>`;
    })
    .join("");
  document.getElementById("tracker-total").textContent = formatRupiah(total);
  document.getElementById("tracker-rest").textContent = formatRupiah(state.income - total);
}

function renderList() {
  const filter = document.getElementById("filter-category").value;
  const rows = [...state.expenses]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .filter((e) => filter === "all" || e.category === filter);
  const list = document.getElementById("expense-list");
  if (rows.length === 0) {
    list.innerHTML = `<p class="empty">Belum ada pengeluaran untuk kategori ini. Tambahkan lewat formulir di atas.</p>`;
    return;
  }
  list.innerHTML = `<table class="expenses">
    <thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
    <tbody>${rows
      .map((e) => {
        const cat = CATEGORY_MAP[e.category] || { label: e.category, color: "#6B7280" };
        return `<tr>
          <td>${e.date}</td>
          <td>${e.note}</td>
          <td><span class="dot" style="background:${cat.color}"></span>${cat.label}</td>
          <td class="num">${formatRupiah(e.amount)}</td>
          <td class="row-actions">
            <button type="button" class="btn tiny" data-edit="${e.id}">Ubah</button>
            <button type="button" class="btn tiny danger" data-del="${e.id}">Hapus</button>
          </td>
        </tr>`;
      })
      .join("")}</tbody></table>`;
}

function fillForm(e) {
  document.getElementById("exp-amount").value = e.amount;
  document.getElementById("exp-category").value = e.category;
  document.getElementById("exp-date").value = e.date;
  document.getElementById("exp-note").value = e.note;
  document.getElementById("form-title").textContent = "Ubah pengeluaran";
  document.getElementById("exp-submit").textContent = "Simpan ubahan";
  document.getElementById("exp-cancel").hidden = false;
}

function clearForm() {
  document.getElementById("expense-form").reset();
  document.getElementById("exp-date").value = "2026-11-27";
  document.getElementById("form-title").textContent = "Tambah pengeluaran";
  document.getElementById("exp-submit").textContent = "Simpan pengeluaran";
  document.getElementById("exp-cancel").hidden = true;
  state.editingId = null;
}

function wireTracker(root) {
  const form = document.getElementById("expense-form");
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const amount = Math.max(0, Number(document.getElementById("exp-amount").value) || 0);
    const category = document.getElementById("exp-category").value;
    const date = document.getElementById("exp-date").value;
    const note = document.getElementById("exp-note").value.trim();
    if (!amount || !date || !note) return;
    if (state.editingId) {
      const idx = state.expenses.findIndex((e) => e.id === state.editingId);
      if (idx >= 0) state.expenses[idx] = { id: state.editingId, date, category, note, amount };
    } else {
      state.expenses.push({
        id: "e" + Date.now().toString(36),
        date,
        category,
        note,
        amount,
      });
    }
    saveState();
    clearForm();
    renderTotals();
    renderList();
  });
  document.getElementById("exp-cancel").addEventListener("click", clearForm);
  document.getElementById("filter-category").addEventListener("change", renderList);
  document.getElementById("expense-list").addEventListener("click", (ev) => {
    const editBtn = ev.target.closest("[data-edit]");
    const delBtn = ev.target.closest("[data-del]");
    if (editBtn) {
      const e = state.expenses.find((x) => x.id === editBtn.dataset.edit);
      if (e) {
        state.editingId = e.id;
        fillForm(e);
        document.getElementById("exp-amount").focus();
      }
    } else if (delBtn) {
      state.expenses = state.expenses.filter((x) => x.id !== delBtn.dataset.del);
      if (state.editingId === delBtn.dataset.del) clearForm();
      saveState();
      renderTotals();
      renderList();
    }
  });
  renderTotals();
  renderList();
}
