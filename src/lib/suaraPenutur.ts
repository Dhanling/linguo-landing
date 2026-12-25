/* [dialog-suara-penutur-v1] Suara TTS per pembicara di slide dialog.
 *
 * Permintaan owner 27 Okt 2026: "Budi harusnya cowok suaranya". Dulu semua
 * baris dialog dibacakan suara bawaan (Kore, wanita), jadi Frau Schneider dan
 * Budi terdengar sama. Kini tiap pembicara dapat persona PERSONA_SUARA
 * (ttsVoice.ts) sesuai gendernya, dan dua pembicara bergender sama tetap
 * dibedakan (wanita → wanita-tua → remaja-pi, pria → pria-tua → remaja-pa).
 *
 * Gender diambil dari:
 *   1. penuturGender.json — label `speaker` di semua dek siap pakai, diklasifikasi
 *      sekali (27 Okt 2026, 3.451 label; yang netral/ambigu tidak dicatat).
 *   2. gelar di depan nama (Herr/Frau, Pak/Bu, Sr./Sra., …) — untuk dek baru
 *      atau dek buatan pengajar yang namanya belum ada di peta.
 *   3. tak ketahuan (Guru, 김 선생님, A/B) → genderDialog: gender yang paling
 *      sedikit di dialog itu. Foto avatar (avatarPenutur.ts) memakai fungsi yang
 *      SAMA, jadi foto pria selalu bersuara pria [dialog-gender-satu-sumber-v1].
 *
 * Dek baru dengan nama baru: tambahkan barisnya ke penuturGender.json.
 * 🔴 KEMBAR di dua repo (landing & admin) — salin utuh, termasuk JSON-nya.
 */
import petaGender from "@/data/penuturGender.json";

type Gender = "m" | "f";

const PETA = petaGender as Record<string, Gender>;

const GELAR_PRIA = /^(herr|mr|sr|señor|senhor|don|dom|seu|signor|sig|monsieur|m|pak|bapak|mas|kang|bang|abang|tuan|encik|pan|domnul|dl|kuya|tito|amca|bey|ustadz|ustaz|kakek|opa|papa|ayah|abu|om)\b\.?\s/iu;
const GELAR_WANITA = /^(frau|mrs|ms|miss|sra|srta|señora|señorita|senhora|doña|dona|signora|sig\.ra|madame|mme|mademoiselle|mlle|bu|ibu|mbak|teh|ceu|nyonya|puan|pani|doamna|dna|ate|tita|teyze|hanım|ustadzah|nenek|oma|mama|umm|tante)\b\.?\s/iu;

/** Gender seorang pembicara; null = tak ketahuan. */
export function genderPenutur(nama?: string | null): Gender | null {
  const n = String(nama ?? "").trim();
  if (!n) return null;
  const ada = PETA[n] ?? PETA[n.replace(/\s*\([^)]*\)\s*$/, "")];
  if (ada) return ada;
  if (GELAR_WANITA.test(n)) return "f";
  if (GELAR_PRIA.test(n)) return "m";
  return null;
}

const rapikan = (nama: (string | null | undefined)[]) =>
  [...new Set(nama.map((s) => String(s ?? "").trim()).filter(Boolean))];

/** [dialog-gender-satu-sumber-v1] Gender SEMUA pembicara sebuah dialog — sumber tunggal
 *  untuk suara DAN foto avatar. Dulu keduanya menebak sendiri-sendiri untuk nama yang tak
 *  dikenal: 김 선생님 berfoto pria tapi bersuara wanita (owner, 25 Des 2026). */
export function genderDialog(nama: (string | null | undefined)[]): Map<string, Gender> {
  const urut = rapikan(nama);
  const tahu = urut.map(genderPenutur);
  const n: Record<Gender, number> = { f: 0, m: 0 };
  tahu.forEach((g) => { if (g) n[g]++; });
  return new Map(urut.map((s, i) => {
    let g = tahu[i];
    if (!g) { g = n.f < n.m ? "f" : "m"; n[g]++; }
    return [s, g] as const;
  }));
}

const KOLAM: Record<Gender, string[]> = {
  f: ["wanita", "wanita-tua", "remaja-pi"],
  m: ["pria", "pria-tua", "remaja-pa"],
};

/* [tts-anak-v1] Dek Kids: tokoh anak bersuara anak (PERSONA_KIDS di ttsVoice.ts), orang
   dewasa tetap dewasa — semuanya Gemini TTS [tts-anak-v2]. Tokoh tetap punya suara TETAP di semua sesi; maskot (Koko, Buzzy,
   Galo) memakai suara ketiga supaya tak tertukar dengan Bima/Leo/Ben. */
const SUARA_TOKOH_ANAK: Record<string, string> = {
  Sari: "anak-pi", Mia: "anak-pi", Rita: "anak-pi", Lucy: "anak-pi-2", Ana: "anak-pi-2",
  Bima: "anak-pa", Ben: "anak-pa", "Tomás": "anak-pa", Leo: "anak-pa-2",
  Koko: "anak-pa-3", Buzzy: "anak-pa-3", Galo: "anak-pa-3",
  // [dek-kids-a1-4bahasa-v1] Mandarin, Jepang, Belanda, Prancis.
  Meimei: "anak-pi", Yuki: "anak-pi", Noor: "anak-pi", "Chloé": "anak-pi",
  Lele: "anak-pa", Haru: "anak-pa", Daan: "anak-pa", Hugo: "anak-pa",
  Tuantuan: "anak-pa-3", Shiro: "anak-pa-3", Bolle: "anak-pa-3", Coco: "anak-pa-3",
};
const DEWASA = /^(ayah|ibu|bapak|pak|bu|mama|mami|papa|papi|mbak|mas|teh|uni|uda|bang|abang|cak|daeng|om|tante|paman|bibi|kakek|nenek|opa|oma|guru|polisi|petugas|penjual|dokter|perawat|sopir|kasir|pelayan|nona|tuan|nyonya|buaya|raja|ratu|mr|mrs|ms|miss|sir|teacher|mom|mum|mummy|mommy|dad|daddy|grandma|grandpa|granny|uncle|aunt|doctor|nurse|police|waiter|waitress|driver|man|woman|shopkeeper|seller|professora?|senhora?|m[ãa]e|pai|av[óô]|tio|tia|dona|seu|baba|wang laoshi|okaasan|otousan|tanaka-sensei|maman|madame|monsieur|juf|meneer|mevrouw)(?![\p{L}])/iu;
const KOLAM_ANAK: Record<Gender, string[]> = { f: ["anak-pi", "anak-pi-2"], m: ["anak-pa", "anak-pa-2", "anak-pa-3"] };

/** Suara dek Kids di luar dialog (kartu kosakata, kuis, contoh). */
export const SUARA_BAWAAN_KIDS = "anak-pi";
const KE_KIDS: Record<string, string> = {
  wanita: "kids-ibu", "wanita-tua": "kids-ibu-2", "remaja-pi": "kids-ibu-2",
  pria: "kids-bapak", "pria-tua": "kids-bapak-2", "remaja-pa": "kids-bapak-2",
};

function personaDialogAnak(urut: string[]): Map<string, string> {
  const gender = genderDialog(urut);
  const dewasa = urut.filter((n) => !SUARA_TOKOH_ANAK[n] && DEWASA.test(n));
  const out = new Map<string, string>();
  if (dewasa.length) bagiSuara(dewasa, gender).forEach((v, n) => out.set(n, KE_KIDS[v] ?? "kids-ibu"));
  const anak = urut.filter((n) => !out.has(n));
  anak.forEach((n) => { if (SUARA_TOKOH_ANAK[n]) out.set(n, SUARA_TOKOH_ANAK[n]); });
  anak.filter((n) => !out.has(n)).forEach((n) => {
    const dipakai = new Set(out.values());
    const g = gender.get(n)!;
    out.set(n, KOLAM_ANAK[g].find((v) => !dipakai.has(v)) ?? KOLAM_ANAK[g][0]);
  });
  return out;
}

function bagiSuara(urut: string[], gender: Map<string, Gender>): Map<string, string> {
  const hitung: Record<Gender, number> = { f: 0, m: 0 };
  return new Map(urut.map((s) => {
    const g = gender.get(s)!;
    return [s, KOLAM[g][hitung[g]++ % KOLAM[g].length]] as const;
  }));
}

/** Nama pembicara (urut kemunculan) → id persona suara. `kids` = dek anak. */
export function personaDialog(nama: (string | null | undefined)[], kids = false): Map<string, string> {
  const urut = rapikan(nama);
  return kids ? personaDialogAnak(urut) : bagiSuara(urut, genderDialog(urut));
}
