/* [tts-ibrani-niqqud-v1] Laporan owner 27 Nov 2026 (dialog Ibrani A1.1 "Foto
 * keluarga"): "דווי, זאת המשפחה שלך?" ditranslit "shelakh" (Noa bicara ke Dewi,
 * perempuan) tapi TTS membaca "shelkha" (maskulin).
 *
 * Ibrani ditulis TANPA vokal, jadi kata yang bentuk maskulin/femininnya sama
 * hurufnya (שלך shelkha/shelakh, לך lekha/lakh, יפה yafe/yafa, את at/et)
 * ditebak Chirp — hampir selalu maskulin. Slide sudah punya translit yang
 * benar; di sini translit itu dipakai untuk menaruh niqqud (tanda vokal) HANYA
 * di kata yang ambigu, lalu teks bervokal itulah yang dikirim ke TTS. Teks
 * yang tampil di slide tidak berubah.
 *
 * Diuji 27 Nov 2026 lewat /api/tts (he-IL Chirp 3 HD, spektrogram ujung kata):
 * "שלך" → berakhir vokal (shelkha); "שלַךְ" → vokal lalu desis kh (shelakh);
 * "שלְךָ" → kh lalu vokal (shelkha). Niqqud parsial (cukup 2 huruf) dihormati.
 *
 * Penjajaran kata ↔ potongan translit sama dengan tooltip slide
 * ([slide-tooltip-translit-sinkron-v1]): pecah per spasi/tanda hubung/maqaf;
 * kalau jumlahnya tak cocok, teks dikirim apa adanya.
 */

const HURUF = /[א-ת]/;
const TANDA = /[֑-ׇ]/;
const SHEVA = "ְ", HIRIQ = "ִ", TSERE = "ֵ", SEGOL = "ֶ", PATAH = "ַ", QAMATS = "ָ", DAGESH = "ּ";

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
  if (TANDA.test(kata)) return kata; // sudah bervokal — percayai penulisnya
  const huruf = kata.replace(/[^א-ת]/g, "");
  const t = tr.toLowerCase().replace(/[^a-z']/g, "");
  if (huruf.length < 2 || !t) return kata;
  const akhir = huruf[huruf.length - 1];

  // Akhiran ganti-diri orang ke-2 (-ך): -kha maskulin, -akh/-ekh/-ikh feminin.
  if (akhir === "ך") {
    if (/(kha|cha)$/.test(t)) return tandai(tandai(kata, 0, QAMATS), 1, SHEVA);
    const v = /(akh|ach)$/.test(t) ? PATAH : /(ekh|ech)$/.test(t) ? TSERE : /(ikh|ich)$/.test(t) ? HIRIQ : "";
    return v ? tandai(tandai(kata, 0, SHEVA), 1, v) : kata;
  }
  // "את": at (kamu, perempuan) vs et (penanda objek).
  if (huruf === "את") {
    if (t === "at") return tandai(tandai(kata, 0, SHEVA + DAGESH), 1, PATAH);
    if (t === "et") return tandai(kata, 1, SEGOL);
    return kata;
  }
  // Akhiran -ה: -a (feminin: rotza, yafa, gdola) vs -e (maskulin: rotze, yafe).
  if (akhir === "ה") {
    if (/[^aeiou]a$/.test(t)) return tandai(kata, 1, QAMATS);
    if (/[^aeiou]e$/.test(t)) return tandai(kata, 1, SEGOL);
  }
  return kata;
}

/** Teks Ibrani + translitnya → teks untuk TTS (niqqud pada kata ambigu). */
export function teksTtsIbrani(teks: string, translit?: string | null): string {
  if (!translit || !HURUF.test(teks)) return teks;
  const bagian = teks.split(/(\s+)/);
  const idx = bagian.map((b, i) => (HURUF.test(b) ? i : -1)).filter((i) => i >= 0);
  const potong = translit.split(/[\s\-‐–־]+/).map((x) => x.replace(/^[^\p{L}']+|[^\p{L}']+$/gu, "")).filter(Boolean);
  // Maqaf (־) di teks Ibrani menyatukan dua kata yang translitnya dipisah tanda hubung.
  const pecahMaqaf = idx.flatMap((i) => bagian[i].split("־").length);
  const jumlah = pecahMaqaf.reduce((a, b) => a + b, 0);
  if (jumlah !== potong.length) return teks;
  let p = 0;
  for (const i of idx) {
    bagian[i] = bagian[i].split("־").map((k) => vokalKataIbrani(k, potong[p++])).join("־");
  }
  return bagian.join("");
}

/** Kode bahasa Ibrani? ("he", "iw", "he-IL") */
export const bahasaIbrani = (lang?: string | null) => /^(he|iw)(-|$)/i.test(lang || "");

/* [translit-tanda-tanya-v1] Permintaan owner 27 Nov 2026: translit kalimat
 * tanya ikut bertanda tanya ("devi, zot hamishpakha shelakh?"). Data dek
 * banyak yang membuang tanda baca akhir di translit; ditambahkan saat tampil. */
export function translitBertanya(teks: string, translit: string): string {
  const tr = translit.trimEnd();
  if (!tr || /[?？؟]$/.test(tr)) return translit;
  const akhir = teks.replace(/["'”’»)\s]+$/u, "");
  // ";" (dan U+037E) tanda tanya hanya di Yunani; di aksara lain itu titik koma.
  const tanya = /[?？؟]$/.test(akhir) || (/[;\u037E]$/.test(akhir) && /[\u0370-\u03FF\u1F00-\u1FFF]/.test(akhir));
  return tanya ? tr.replace(/[.!,;:]+$/, "") + "?" : translit;
}
