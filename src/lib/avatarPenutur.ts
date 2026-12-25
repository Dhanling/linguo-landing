/* [dialog-avatar-v1] Foto avatar tiap pembicara di slide Dialog.
 *
 * Permintaan owner 24 Des 2026 (dek Italian A1.1 "Ti presento Sari"): tiap
 * gelembung chat diberi avatar foto orang — pria/wanita sesuai gender
 * pembicara, wajahnya sesuai kewarganegaraan. Foto ada di
 * public/avatar-penutur/<wilayah>-<m|f><1..3>.jpg (Unsplash/Pexels License,
 * daftar sumber di SUMBER.json).
 *
 * Wilayah: nama khas Indonesia (Sari, Budi, Andi …) → "indonesia"; selain itu
 * wilayah bahasa dek. Pembicara bergender sama di satu dialog dapat foto
 * berbeda (nomor 1, 2, 3 menurut urutan muncul).
 *
 * 🔴 KEMBAR di dua repo (landing & admin) — salin utuh, termasuk foto-fotonya.
 */
import { genderDialog } from "./suaraPenutur";

const WILAYAH_BAHASA: Record<string, string> = {
  id: "indonesia", ms: "indonesia", jv: "indonesia", su: "indonesia", ban: "indonesia", bug: "indonesia",
  mad: "indonesia", bew: "indonesia", btk: "indonesia", bbc: "indonesia", btm: "indonesia",
  it: "italia", de: "jerman", fr: "prancis", es: "spanyol", pt: "portugal", "pt-br": "brasil",
  en: "inggris", ga: "inggris",
  nl: "nordik", da: "nordik", no: "nordik", nb: "nordik", sv: "nordik", is: "nordik", fi: "nordik",
  ru: "slavia", uk: "slavia", pl: "slavia", cs: "slavia", bg: "slavia", bs: "slavia", ro: "slavia", hu: "slavia", ka: "slavia",
  el: "yunani", tr: "turki", ar: "arab", fa: "persia", he: "israel", iw: "israel",
  hi: "asia-selatan", ur: "asia-selatan", bn: "asia-selatan",
  zh: "tionghoa", yue: "tionghoa", ja: "jepang", ko: "korea",
  th: "asia-tenggara", vi: "asia-tenggara", km: "asia-tenggara", lo: "asia-tenggara", my: "asia-tenggara",
  tl: "filipina", fil: "filipina", sw: "afrika-timur", kk: "asia-tengah", mn: "asia-tengah",
};

/** Nama depan khas Indonesia — penutur ini berwajah Indonesia di dek bahasa apa pun. */
const NAMA_INDONESIA = new Set(`sari budi andi dewi rina siti ayu putri rizky rizki dimas agus bayu wahyu eko joko
adi ani indah fitri nur nurul dian lestari maya intan citra wulan yuni tika rani dinda nadia nabila aisyah
fajar arif rudi dodi hendra hadi irfan reza bima galih raka dika yoga ilham rahmat taufik yusuf ahmad
bambang slamet tono tini wati yanti ratna sinta santi novi mega puspita kartika melati bunga ningsih
dedi asep ujang cecep neng ucok butet ketut wayan made nyoman komang putu daeng andi kevin
anisa annisa salsa tiara aulia zahra laras gita hana lia lina mira nina nita ria rika vina winda`.split(/\s+/));

const GELAR_INDONESIA = /^(pak|bapak|bu|ibu|mas|mbak|kak|bang|abang|teh|kang|om|tante|dik)\b\.?\s/iu;

function wilayahBahasa(lang?: string | null): string {
  const k = String(lang ?? "").trim().toLowerCase().replace(/_/g, "-");
  if (!k) return "inggris";
  if (/^pt-?br|brazil|brasil/.test(k)) return "brasil";
  return WILAYAH_BAHASA[k] ?? WILAYAH_BAHASA[k.split("-")[0]] ?? "inggris";
}

function wilayahPenutur(nama: string, wilayahDek: string): string {
  if (GELAR_INDONESIA.test(nama)) return "indonesia";
  const depan = nama.replace(/^[\p{L}.]+\.\s+/u, "").split(/[\s,(]/)[0].toLowerCase();
  if (NAMA_INDONESIA.has(depan)) return "indonesia";
  return wilayahDek;
}

/** Peta nama pembicara → URL foto avatar (null untuk label kosong). */
export function avatarDialog(nama: (string | null | undefined)[], lang?: string | null): Map<string, string> {
  const dek = wilayahBahasa(lang);
  const peta = new Map<string, string>();
  const terpakai = new Map<string, number>();
  const gender = genderDialog(nama); // sumber yang sama dengan suara TTS-nya
  for (const mentah of nama) {
    const n = String(mentah ?? "").trim();
    if (!n || peta.has(n)) continue;
    const g = gender.get(n)!;
    const w = wilayahPenutur(n, dek);
    const kunci = `${w}-${g}`;
    const ke = (terpakai.get(kunci) ?? 0) % 3;
    terpakai.set(kunci, ke + 1);
    peta.set(n, `/avatar-penutur/${kunci}${ke + 1}.jpg`);
  }
  return peta;
}
