// main.ts — Entrypoint Anggaran Rumah.
//
// Menyerahkan situs ke make.fun: menyalin app/ dan screenshots/ dari repositori
// ke direktori output, lalu menulis dossier.json dengan buildDossier dari
// vendor/makefun-frontend.ts (salinan kit, tidak diubah).
//
// Dijalankan dua kali oleh grader; kedua run harus menulis byte yang sama —
// program ini deterministik: tidak ada jam, tidak ada acak, tidak ada jaringan.
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = process.cwd();
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`Anggaran Rumah: dossier ditulis ke ${join(outDir, "dossier.json")} (${dossier.length} byte)`);
