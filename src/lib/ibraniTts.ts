/* [tts-ibrani-niqqud-v1] Laporan owner 27 Nov 2026 (dialog Ibrani A1.1 "Foto
 * keluarga"): "דווי, זאת המשפחה שלך?" ditranslit "shelakh" (Noa bicara ke Dewi,
 * perempuan) tapi TTS membaca "shelkha" (maskulin).
 * [tts-ibrani-konteks-v2] Laporan owner 30 Nov 2026 (kartu sematan Linguo Meet):
 * "אני חולה" ditranslit "ani choleh" / "Saya sakit (laki-laki)" tapi dibaca
 * "chola"; dan את (kamu, perempuan) dibaca "et", seharusnya "at".
 *
 * Ibrani ditulis TANPA vokal, jadi kata yang bentuk maskulin/femininnya sama
 * hurufnya (שלך shelkha/shelakh, חולה chole/chola, למדת lamadta/lamadt, את
 * at/et) ditebak mesin suara. Translit yang TAMPIL sudah benar; di sini translit
 * itu dipakai untuk menaruh niqqud (tanda vokal) HANYA di kata yang ambigu, lalu
 * teks bervokal itulah yang dikirim ke TTS. Teks di layar tidak berubah.
 *
 * Penjajaran kata ↔ potongan translit: pecah per spasi/tanda hubung/maqaf; kalau
 * jumlahnya tak cocok, hanya aturan את (dari susunan kalimat) yang berlaku.
 */

const HURUF = /[א-ת]/;
const TANDA = /[֑-ׇ]/;
const SHEVA = "ְ", HIRIQ = "ִ", TSERE = "ֵ", SEGOL = "ֶ", PATAH = "ַ", QAMATS = "ָ", DAGESH = "ּ";

/** Kode bahasa Ibrani? ("he", "iw", "he-IL") */
export const bahasaIbrani = (lang?: string | null) => /^(he|iw)(-|$)/i.test(lang || "");

/** Buang niqqud — untuk membandingkan teks yang diucapkan dengan teks di layar. */
export const tanpaNiqqud = (s: string) => s.replace(/[֑-ׇֽֿׁׂׅׄ]/g, "");

/** Sisipkan tanda pada huruf Ibrani ke-`dariBelakang` (0 = terakhir) dalam `kata`. */
function tandai(kata: string, dariBelakang: number, tanda: string): string {
  const ch = Array.from(kata);
  let n = -1;
  for (let i = ch.length - 1; i >= 0; i--) {
    if (!HURUF.test(ch[i])) continue;
    if (++n === dariBelakang) { ch[i] += tanda; return ch.join(""); }
  }
  return kata;
}

/** Niqqud seperlunya untuk satu kata Ibrani menurut potongan translitnya. */
export function vokalKataIbrani(kata: string, tr: string): string {
  if (TANDA.test(kata)) {
    // Bervokal penuh → percayai penulisnya. Koreksi caption AI kadang cuma menandai
    // satu huruf ("שלומךְ") — itu tak cukup bagi mesin suara, jadi ditandai ulang.
    const tanda = (kata.match(/[֑-ׇ]/g) || []).length, huruf0 = (kata.match(/[א-ת]/g) || []).length;
    if (tanda > 1 || huruf0 <= 2) return kata;
    const polos = tanpaNiqqud(kata);
    const ulang = vokalKataIbrani(polos, tr);
    return ulang === polos ? kata : ulang;
  }
  const huruf = kata.replace(/[^א-ת]/g, "");
  const t = tr.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z']/g, "");
  if (huruf.length < 2 || !t) return kata;
  const akhir = huruf[huruf.length - 1];

  // Akhiran ganti-diri orang ke-2 (-ך): -kha maskulin, -akh/-ekh/-ikh feminin.
  if (akhir === "ך") {
    if (/(kh|ch|h)a$/.test(t)) return tandai(tandai(kata, 0, QAMATS), 1, SHEVA);
    const v = /a(kh|ch)$/.test(t) ? PATAH : /e(kh|ch)$/.test(t) ? TSERE : /i(kh|ch)$/.test(t) ? HIRIQ : "";
    return v ? tandai(tandai(kata, 0, SHEVA), 1, v) : kata;
  }
  // "את": at (kamu, perempuan) vs et (penanda objek).
  if (huruf === "את") {
    if (/^att?$/.test(t)) return tandai(tandai(kata, 0, DAGESH + SHEVA), 1, PATAH);
    if (t === "et") return tandai(kata, 1, SEGOL);
    return kata;
  }
  // Kata kerja lampau orang ke-2 (-ת): lamadta (lk) vs lamadt (pr).
  if (akhir === "ת" && huruf.length >= 3) {
    if (/tah?$/.test(t)) return tandai(kata, 0, DAGESH + QAMATS);
    if (/[^aeiou']t$/.test(t)) return tandai(kata, 0, DAGESH + SHEVA);
    return kata;
  }
  // Akhiran -ה: -a(h) (feminin: rotza, yafa, chola) vs -e(h) (maskulin: rotze, choleh).
  if (akhir === "ה") {
    if (/ah?$/.test(t)) return tandai(kata, 1, QAMATS);
    if (/eh?$/.test(t)) return tandai(kata, 1, SEGOL);
  }
  return kata;
}

/* Tanpa translit, את masih bisa dipastikan dari susunannya: penanda objek "et"
   SELALU diikuti bendanya, jadi את di ujung kalimat/klausa pasti "at"; begitu
   juga את sesudah kata tanya/sambung atau di awal kalimat, asal kata berikutnya
   tidak berawalan ה (et + benda tertentu). Selain itu dibiarkan. */
const SEBELUM_AT = new Set("גם אם האם כי איך מה מתי למה איפה מאיפה לאן מדוע אז אבל כש".split(" "));
function atDariSusunan(bagian: string[], i: number): boolean {
  const inti = (s: string) => s.replace(/[^א-ת]/g, "");
  if (inti(bagian[i]) !== "את" || TANDA.test(bagian[i])) return false;
  const kata = bagian.map((b, n) => (HURUF.test(b) ? n : -1)).filter((n) => n >= 0);
  const urut = kata.indexOf(i);
  const sesudah = kata[urut + 1], sebelum = kata[urut - 1];
  if (sesudah === undefined) return kata.length > 1 || /[?!.,]/.test(bagian[i]);
  if (/[?!.,;:…]/.test(bagian[i].replace(/^[^א-ת]+/, ""))) return true;
  if (inti(bagian[sesudah]).startsWith("ה")) return false;
  return sebelum === undefined || /[?!.,;:…]$/.test(bagian[sebelum]) || SEBELUM_AT.has(inti(bagian[sebelum]));
}

/** Potongan teks (kata & spasi) yang katanya sudah diberi niqqud seperlunya. */
function bagianBervokal(teks: string, translit?: string | null): string[] {
  const bagian = teks.split(/(\s+)/);
  const asli = [...bagian];
  const idx = bagian.map((b, i) => (HURUF.test(b) ? i : -1)).filter((i) => i >= 0);
  const potong = (translit || "").split(/[\s\-‐–־]+/).map((x) => x.replace(/^[^\p{L}']+|[^\p{L}']+$/gu, "")).filter(Boolean);
  // Maqaf (־) di teks Ibrani menyatukan dua kata yang translitnya dipisah tanda hubung.
  const jumlah = idx.reduce((n, i) => n + bagian[i].split("־").length, 0);
  if (potong.length && jumlah === potong.length) {
    let p = 0;
    for (const i of idx) bagian[i] = bagian[i].split("־").map((k) => vokalKataIbrani(k, potong[p++])).join("־");
  }
  for (const i of idx) if (bagian[i] === asli[i] && atDariSusunan(asli, i)) bagian[i] = vokalKataIbrani(bagian[i], "at");
  return bagian;
}

/** Teks Ibrani + translitnya → teks untuk TTS (niqqud pada kata ambigu). */
export function teksTtsIbrani(teks: string, translit?: string | null): string {
  return HURUF.test(teks) ? bagianBervokal(teks, translit).join("") : teks;
}

/** [tts-ibrani-konteks-v2] Kalimat → teks TTS; bahasa selain Ibrani apa adanya. */
export function lafalKalimat(lang: string | null | undefined, teks: string, translit?: string | null): string {
  return bahasaIbrani(lang) ? teksTtsIbrani(teks, translit) : teks;
}

/**
 * [tts-ibrani-konteks-v2] Satu kata DI DALAM kalimatnya → teks TTS, supaya kata
 * yang diketuk berbunyi sama dengan saat kalimatnya dibacakan ("את" di "מאיפה
 * את?" = at). `ke` = kemunculan ke berapa kata itu di kalimat (0 = pertama).
 */
export function lafalKata(
  lang: string | null | undefined, kata: string, kalimat: string, translit?: string | null, ke = 0,
): string {
  if (!bahasaIbrani(lang) || !HURUF.test(kata)) return kata;
  const inti = (s: string) => s.replace(/^[^א-ת]+|[^א-ת֑-ׇ]+$/g, "");
  const cari = inti(kata);
  const cocok = bagianBervokal(kalimat, translit).flatMap((b) => b.split("־")).map(inti)
    .filter((b) => tanpaNiqqud(b) === tanpaNiqqud(cari));
  return cocok[ke] ?? cocok[0] ?? kata;
}

/* [translit-tanda-tanya-v1] Permintaan owner 27 Nov 2026: translit kalimat
 * tanya ikut bertanda tanya ("devi, zot hamishpakha shelakh?"). Data dek
 * banyak yang membuang tanda baca akhir di translit; ditambahkan saat tampil. */
export function translitBertanya(teks: string, translit: string): string {
  const tr = translit.trimEnd();
  if (!tr || /[?？؟]$/.test(tr)) return translit;
  const akhir = teks.replace(/["'”’»)\s]+$/u, "");
  // ";" (dan U+037E) tanda tanya hanya di Yunani; di aksara lain itu titik koma.
  const tanya = /[?？؟]$/.test(akhir) || (/[;;]$/.test(akhir) && /[Ͱ-Ͽἀ-῿]/.test(akhir));
  return tanya ? tr.replace(/[.!,;:]+$/, "") + "?" : translit;
}
