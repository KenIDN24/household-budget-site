// state.js — State rumah tangga: memuat contoh, menyimpan perubahan.
//
// State hidup di memori; localStorage dipakai HANYA sebagai peningkat
// (try/catch — situs tetap berfungsi penuh tanpa localStorage, tanpa cookie,
// tanpa service worker, tanpa jaringan).

import { EXAMPLE_EXPENSES, EXAMPLE_HOUSEHOLD, EXAMPLE_PLAN } from "./data.js";

const STORAGE_KEY = "anggaran-rumah-v1";

function cloneExample() {
  return {
    household: JSON.parse(JSON.stringify(EXAMPLE_HOUSEHOLD)),
    income: EXAMPLE_HOUSEHOLD.income,
    plan: { ...EXAMPLE_PLAN },
    expenses: EXAMPLE_EXPENSES.map((e) => ({ ...e })),
    editingId: null,
  };
}

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.expenses) || typeof parsed.income !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export const state = loadStored() || cloneExample();
if (!state.household) state.household = JSON.parse(JSON.stringify(EXAMPLE_HOUSEHOLD));
if (!state.plan) state.plan = { ...EXAMPLE_PLAN };
if (state.editingId === undefined) state.editingId = null;

export function saveState() {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        income: state.income,
        plan: state.plan,
        expenses: state.expenses,
        goal: state.household.goal,
      })
    );
  } catch {
    // localStorage tidak tersedia — perubahan tetap berlaku di memori.
  }
}

export function resetToExample() {
  const fresh = cloneExample();
  state.household = fresh.household;
  state.income = fresh.income;
  state.plan = fresh.plan;
  state.expenses = fresh.expenses;
  state.editingId = null;
  saveState();
}

// --- Turunan (dihitung dari state, bukan disimpan) ---

export function totalSpent(expenses = state.expenses) {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function spentByCategory(expenses = state.expenses) {
  const totals = {};
  for (const e of expenses) totals[e.category] = (totals[e.category] || 0) + e.amount;
  return totals;
}

export function totalPlanned(plan = state.plan) {
  return Object.values(plan).reduce((sum, v) => sum + v, 0);
}

export function remaining() {
  return state.income - totalSpent();
}

export function savingsRate() {
  return state.income > 0 ? (remaining() / state.income) * 100 : 0;
}

// Kelompok 50/30/20: kebutuhan / keinginan / tabungan, dari data.js (group).
import { CATEGORY_MAP } from "./data.js";

export function rule503020() {
  const byCat = spentByCategory();
  const out = { kebutuhan: 0, keinginan: 0, tabungan: 0 };
  for (const [cat, amount] of Object.entries(byCat)) {
    const group = CATEGORY_MAP[cat] ? CATEGORY_MAP[cat].group : "lainnya";
    if (group === "tabungan") continue; // tabungan dihitung dari sisa, bukan belanja
    out[group] += amount;
  }
  out.tabungan = Math.max(0, remaining());
  const total = state.income || 1;
  return {
    kebutuhan: { amount: out.kebutuhan, pct: (out.kebutuhan / total) * 100, target: 50 },
    keinginan: { amount: out.keinginan, pct: (out.keinginan / total) * 100, target: 30 },
    tabungan: { amount: out.tabungan, pct: (out.tabungan / total) * 100, target: 20 },
  };
}
