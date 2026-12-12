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
 *   3. tak ketahuan → gender yang paling sedikit di dialog itu, supaya dua
 *      pembicara tak pernah bersuara sama.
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
  const dewasa = urut.filter((n) => !SUARA_TOKOH_ANAK[n] && DEWASA.test(n));
  const out = new Map<string, string>();
  if (dewasa.length) personaDialog(dewasa).forEach((v, n) => out.set(n, KE_KIDS[v] ?? "kids-ibu"));
  const anak = urut.filter((n) => !out.has(n));
  anak.forEach((n) => { if (SUARA_TOKOH_ANAK[n]) out.set(n, SUARA_TOKOH_ANAK[n]); });
  anak.filter((n) => !out.has(n)).forEach((n) => {
    const dipakai = new Set(out.values());
    const banyak = (g: Gender) => KOLAM_ANAK[g].filter((v) => dipakai.has(v)).length;
    const g = genderPenutur(n) ?? (banyak("f") <= banyak("m") ? "f" : "m");
    out.set(n, KOLAM_ANAK[g].find((v) => !dipakai.has(v)) ?? KOLAM_ANAK[g][0]);
  });
  return out;
}

/** Nama pembicara (urut kemunculan) → id persona suara. `kids` = dek anak. */
export function personaDialog(nama: (string | null | undefined)[], kids = false): Map<string, string> {
  if (kids) return personaDialogAnak([...new Set(nama.map((s) => String(s ?? "").trim()).filter(Boolean))]);
  const out = new Map<string, string>();
  const hitung: Record<Gender, number> = { f: 0, m: 0 };
  const urut = [...new Set(nama.map((s) => String(s ?? "").trim()).filter(Boolean))];
  const tahu = urut.map(genderPenutur);
  // Yang ketahuan dihitung dulu, supaya yang tak ketahuan mengisi gender yang kurang.
  const sisa: Record<Gender, number> = { f: 0, m: 0 };
  tahu.forEach((g) => { if (g) sisa[g]++; });
  urut.forEach((s, i) => {
    let g = tahu[i];
    if (!g) {
      g = sisa.m < sisa.f ? "m" : sisa.f < sisa.m ? "f" : hitung.f <= hitung.m ? "f" : "m";
      sisa[g]++;
    }
    out.set(s, KOLAM[g][hitung[g] % KOLAM[g].length]);
    hitung[g]++;
  });
  return out;
}
