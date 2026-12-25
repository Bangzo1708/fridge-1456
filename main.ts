// The 2 AM Fridge Excuse — entry pengganti.
//
// Baris terpilih menang karena laugh-nya lahir dari guilt fridge sendiri:
// ia smart enough untuk merekam setiap pencurian snack jam 2 AM, tapi diam
// saja seperti kaki tangan, dan sekarang satu-satunya fungsi yang tersisa
// saat semua snack habis adalah lampunya. "filmed" membuktikan smart,
// "snack theft" membuat topiknya eksplisit, "said nothing" adalah rasa
// bersalahnya, dan "just the light" menutup dengan gambar konkret yang
// hanya bisa diucapkan fridge — bukan pun stok, bukan menyalahkan user.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "I filmed every 2 AM snack theft, said nothing; now I'm just the light.";
const OUTPUT_DIR = "/output";
const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARACTERS = 100;
const MAX_WORDS = 15;

// Gate bounty: satu baris teks UTF-8, 1-100 karakter, tidak hanya spasi,
// dan brief judge membatasi maksimal 15 kata. Validasi di sini memastikan
// program gagal keras daripada menulis entry yang pasti ditolak gate.
function validateLine(raw: string): string {
  const line = raw.trim();
  if (line !== raw) {
    throw new Error("entry line must not have leading or trailing space");
  }
  if (line.length === 0) {
    throw new Error("entry line must not be empty");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry must be exactly one line");
  }
  // Tolak semua control character (termasuk tab) dan DEL: entry adalah
  // satu baris teks polos yang dibaca judge apa adanya.
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("entry line must not contain control characters");
  }
  // Judge membaca teks persis seperti tertulis: spasi ganda membuat baris
  // terlihat ceroboh dan membuang karakter gate tanpa menambah laugh.
  if (/ {2,}/.test(line)) {
    throw new Error("entry line must use single spaces between words");
  }
  const characterCount = [...line].length;
  if (characterCount < 1 || characterCount > MAX_CHARACTERS) {
    throw new Error(
      `entry line must be 1-${MAX_CHARACTERS} characters, got ${characterCount}`,
    );
  }
  const wordCount = line.split(/\s+/).length;
  if (wordCount > MAX_WORDS) {
    throw new Error(
      `entry line must be at most ${MAX_WORDS} words, got ${wordCount}`,
    );
  }
  return line;
}

function main(): void {
  const entry = validateLine(LINE);
  const payload = entry + "\n";

  // /output disediakan grader sebagai mount milik user lain: buat hanya
  // best-effort, dan jangan pernah chmod atau menghapus direktorinya.
  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } catch {
    // Direktori mungkin sudah ada sebagai mount; penulisan di bawah yang
    // menentukan berhasil atau tidak.
  }

  writeFileSync(OUTPUT_PATH, payload, "utf8");
  // chmod hanya file output yang dibuat program ini sendiri.
  chmodSync(OUTPUT_PATH, 0o644);

  // Read-back verification: file di disk harus persis baris terpilih
  // plus satu newline, dan isinya harus lolos gate yang sama.
  const written = readFileSync(OUTPUT_PATH, "utf8");
  if (written !== payload) {
    throw new Error("read-back mismatch: /output/entry.txt is not the entry");
  }
  validateLine(written.trimEnd());

  const words = entry.split(/\s+/).length;
  const characters = [...entry].length;
  console.log(`wrote ${OUTPUT_PATH}: ${words} words, ${characters} characters`);
  console.log(entry);
}

main();
