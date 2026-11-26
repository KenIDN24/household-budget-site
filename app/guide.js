// guide.js — Halaman Panduan: cara mulai, aturan 50/30/20 dengan angka,
// dana darurat, dan kesalahan umum. Semua angka dihitung dari data contoh
// supaya konsisten dengan halaman lain.

import { BENCHMARKS, formatRupiah } from "./data.js";
import { state, totalSpent } from "./state.js";

export function renderGuide(root) {
  const total = totalSpent();
  const emergencyLow = total * 3;
  const emergencyHigh = total * 6;
  const need50 = Math.round(state.income * 0.5);
  const want30 = Math.round(state.income * 0.3);
  const save20 = Math.round(state.income * 0.2);

  root.innerHTML = `
  <section class="page-head">
    <p class="eyebrow">Panduan mengatur uang</p>
    <h1>Mulai dari yang paling sederhana</h1>
    <p class="lede">Tidak perlu aplikasi rumit atau spreadsheet 40 kolom. Lima langkah di bawah ini
    cukup untuk keluarga mana pun — termasuk keluarga contoh di situs ini.</p>
  </section>

  <section class="card">
    <h2>Lima langkah pertama</h2>
    <ol class="steps">
      <li><b>Tulis penghasilan yang benar-benar masuk.</b> Bukan gaji kotor, tapi yang sampai ke rekening.
      Contoh ini: ${formatRupiah(state.income)}/bulan untuk 4 orang.</li>
      <li><b>Catat semua pengeluaran selama 30 hari.</b> Jangan dikira-kira. Pakai halaman Pengeluaran —
      tiga detik per belanja, dan polanya langsung terlihat.</li>
      <li><b>Bagi ke tiga keranjang: kebutuhan, keinginan, tabungan.</b> Targetnya 50/30/20.
      Untuk penghasilan ${formatRupiah(state.income)}: kebutuhan ${formatRupiah(need50)}, keinginan ${formatRupiah(want30)}, tabungan ${formatRupiah(save20)}.</li>
      <li><b>Bayar dirimu sendiri dulu.</b> Pindahkan tabungan di tanggal gajian — sebelum uangnya
      sempat dibelanjakan. Otomatis lebih baik daripada mengandalkan kemauan.</li>
      <li><b>Evaluasi tiap akhir bulan.</b> Bandingkan rencana dan kenyataan di Perencana, lalu
      perbaiki satu hal saja bulan depan. Bukan sepuluh hal — satu.</li>
    </ol>
  </section>

  <div class="two-col">
    <section class="card">
      <h2>Aturan 50 / 30 / 20, dengan angka</h2>
      <table class="expenses">
        <thead><tr><th>Keranjang</th><th class="num">Target</th><th class="num">Contoh ini</th></tr></thead>
        <tbody>
          <tr><td>Kebutuhan — makanan, rumah, transport, pendidikan, kesehatan</td><td class="num">50% · ${formatRupiah(need50)}</td><td class="num"><b>${formatRupiah(need50)}</b></td></tr>
          <tr><td>Keinginan — hiburan, makan di luar, langganan</td><td class="num">30% · ${formatRupiah(want30)}</td><td class="num"><b>${formatRupiah(want30)}</b></td></tr>
          <tr><td>Tabungan &amp; dana darurat</td><td class="num">20% · ${formatRupiah(save20)}</td><td class="num"><b>${formatRupiah(save20)}</b></td></tr>
        </tbody>
      </table>
      <p class="hint">Penghasilan di bawah UMP (${formatRupiah(BENCHMARKS.umpJakarta2026)}) membuat 50/30/20
      hampir mustahil penuh. Target realistis di sana: kebutuhan 70%, tabungan 10%, keinginan 20% —
      lalu naikkan tabungan 1% tiap beberapa bulan.</p>
    </section>

    <section class="card">
      <h2>Dana darurat: berapa?</h2>
      <p class="lede">Dana darurat = 3–6 kali pengeluaran bulanan. Untuk contoh ini
      (pengeluaran ${formatRupiah(total)}/bulan):</p>
      <dl class="summary">
        <div><dt>Minimal (3 bulan)</dt><dd>${formatRupiah(emergencyLow)}</dd></div>
        <div><dt>Aman (6 bulan)</dt><dd>${formatRupiah(emergencyHigh)}</dd></div>
        <div><dt>Sudah terkumpul</dt><dd>${formatRupiah(state.household.goal.saved)}</dd></div>
      </dl>
      <p class="hint">Simpan di rekening terpisah yang mudah dicairkan tapi tidak mudah
      diutak-atik — bukan di rekening belanja harian.</p>
    </section>
  </div>

  <section class="card">
    <h2>Lima kesalahan yang paling sering terjadi</h2>
    <ol class="actions">
      <li><b>Menganggarkan dari ingatan, bukan catatan.</b> Orang meremehkan belanja kecil 20–30%.
      Satu bulan mencatat jujur biasanya mengejutkan — dan itu kabar baik, karena sekarang terlihat.</li>
      <li><b>Target tabungan terlalu besar di bulan pertama.</b> Menabung 40% lalu gagal di minggu kedua
      lebih buruk daripada menabung 10% dan bertahan setahun. Mulai kecil, naikkan perlahan.</li>
      <li><b>Tidak ada pos “tidak terduga”.</b> Ban bocor, anak sakit, undangan — selalu ada.
      Sisihkan 5% penghasilan untuk pos ini; kalau tidak terpakai, masuk tabungan.</li>
      <li><b>Mencampur uang usaha dan uang rumah.</b> Kalau ada penghasilan sampingan, pisahkan
      rekeningnya. Uang yang tercampur selalu terasa “ada”, lalu habis tanpa jejak.</li>
      <li><b>Membandingkan diri dengan tetangga.</b> Pengeluaran orang lain bukan patokanmu.
      Patokanmu adalah data nasional (halaman Perbandingan) dan tujuanmu sendiri.</li>
    </ol>
    <p class="source">Angka acuan: BPS, Susenas Maret 2025 dan September 2025; UMP DKI Jakarta 2026,
    Keputusan Gubernur No. 1142 Tahun 2025.</p>
  </section>`;
}
