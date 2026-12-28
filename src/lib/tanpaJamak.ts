// [tts-tanpa-jamak-v1] Owner 28 Des 2026 (Meet German, "Was hast du?"): tombol suara membaca
// "der Durst kein Plural" dan bentuk jamak di kanan koma. Yang dibaca cukup kata tunggalnya; keterangan
// jumlah & jamak tetap TAMPIL. 🔴 KEMBAR src/lib/tanpaJamak.ts di linguo-landing & linguo-admin-dashboard.

/** Keterangan dalam kurung yang bukan bagian kata: "(f.)", "(kein Plural)", "(nur Sg.)", "(f, jamak)", "(pl. as mãos)".
 *  Kurung yang menempel huruf ("eine(n)") bukan penanda. Grup 1 = karakter sebelum kurung. */
export const PENANDA = new RegExp(
  "(^|[^\\p{L}])\\((?:" +
    "\\s*(?:(?:m|f|n|c|nt|mf|pl|sg|sing|plur|masc|fem|neut|inv)\\.?\\s*[/,;&]?\\s*)+" +
    "|\\s*(?:[^(),;]{1,12}[,;]\\s*)?(?:[\\p{L}./+]{1,5}\\s+)?" +
    "(?:(?:hier\\s+)?(?:nur|kein|ohne|meist|meistens|alleen|geen|selalu|hanya|tanpa|biasanya|sering)\\s+)?" +
    "(?:plural|pl|singular|sg|jamak|tunggal|meervoud|enkelvoud|mn)(?!\\p{L})[^()]*" +
  ")\\)", "giu");

const polos = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** "die Firma, Firmen" / "der Bär, die Bären" / "das Brötchen, -" → hanya bentuk tunggal. Teks lain apa adanya.
 *  Hanya kata benda berartikel Jerman/Belanda yang bentuk kanannya seakar: "der Vater, die Mutter" tetap utuh. */
export function tanpaJamak(teks: string, lang?: string | null): string {
  const kode = String(lang || "").toLowerCase().split("-")[0];
  if (kode !== "de" && kode !== "nl") return teks;
  // Pasangan "der Arzt, ¨-e / die Ärztin, -nen" diproses per bagian.
  return teks.split(/(\s+\/\s+|\s*·\s*)/).map((t, i) => (i % 2 ? t : satu(t, kode))).join("");
}

function satu(teks: string, kode: string): string {
  const m = /^\s*((der|die|das|de|het)\s+([^,;()]+?))\s*,\s*([^,;()]+?)(\s*\([^()]*\))?\s*$/iu.exec(teks);
  if (!m) return teks;
  const [, kata, , inti, kanan, kurung = ""] = m;
  const tunggal = kata + kurung; // "der Anspruch, ¨-e (auf + Akk.)"
  if (/^[-¨"\u0308~]+['’]?\s*\(?\p{L}{0,4}\)?\p{L}{0,4}$/u.test(kanan)) return tunggal; // notasi kamus: -, -en, ¨-er
  const artikel = /^(?:die|de)\s+/iu.exec(kanan);
  const jamak = kanan.slice(artikel?.[0].length ?? 0);
  if (/^(?:der|die|das|de|het)\s/iu.test(jamak) || jamak.split(/\s+/).length !== inti.split(/\s+/).length) return teks;
  const a = polos(inti), b = polos(jamak);
  // Pasangan gender, bukan jamak: der Lehrer, die Lehrerin.
  if (kode === "de" && b.endsWith("in") && !a.endsWith("in")) return teks;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i >= Math.max(2, Math.ceil(a.length / 2)) ? tunggal : teks;
}
