// =============================================================================
// [bahasa-private-satu-sumber-v1] SUMBER TUNGGAL daftar bahasa Kelas Private.
//
// Dulu tiap pintu punya salinan daftarnya sendiri:
//   - Trial Class (TrialWizard)      → semua bahasa di pricelist (70+, ada Irish)
//   - /daftar (langkah 1 funnel)     → ±40 bahasa (tanpa Irish, Latin, Kanton, …)
//   - wizard "Daftar Kelas" di /akun → ±50 bahasa lain lagi ("Filipino", bukan "Tagalog")
//   - form klaim diskon di beranda   → salinan ke-4
// Akibatnya siswa melihat pilihan bahasa yang berbeda tergantung dari tombol mana
// ia masuk (laporan siswa 10 Des 2026: "di HP ada Irish, di laptop tidak ada").
//
// Sekarang semuanya membaca PRIVATE_LANGS di file ini, yang diturunkan dari
// pricelist (PRICE_CATEGORIES di lib/trial-pricing). Bahasa baru cukup ditambah
// di pricelist + LANG_META di bawah — otomatis muncul di trial, daftar langsung,
// wizard akun, dan form beranda sekaligus.
// =============================================================================

import { TRIAL_LANGUAGES, wajibCekPengajar } from "@/lib/trial-pricing";

export type LangRegion =
  | "eropa"
  | "asia"
  | "timur-tengah"
  | "nusantara"
  | "afrika"
  | "amerika"
  | "lainnya";

export const LANG_FEATURED = new Set<string>([
  "English",
  "Japanese",
  "Korean",
  "Mandarin",
  "Arabic",
  "French",
  "German",
  "Spanish",
]);

// flag = kode ISO buat flagcdn (w80 png, datar), atau path lokal "/flags/…" utk yg tak
// punya negara (Esperanto, Kurdi), atau "sign" (ikon tangan). region = grup chip.
// "lainnya" HANYA utk bahasa tanpa negara/benua (Sign Language, Esperanto).
export const LANG_META: Record<string, { flag: string; region: LangRegion }> = {
  // Kategori C (populer inti)
  Arabic: { flag: "sa", region: "timur-tengah" },
  English: { flag: "gb", region: "eropa" },
  Japanese: { flag: "jp", region: "asia" },
  German: { flag: "de", region: "eropa" },
  Korean: { flag: "kr", region: "asia" },
  Mandarin: { flag: "cn", region: "asia" },
  French: { flag: "fr", region: "eropa" },
  // Kategori B
  Russian: { flag: "ru", region: "eropa" },
  Dutch: { flag: "nl", region: "eropa" },
  Italian: { flag: "it", region: "eropa" },
  Spanish: { flag: "es", region: "eropa" },
  Thai: { flag: "th", region: "asia" },
  "Sign Language": { flag: "sign", region: "lainnya" },
  "Sign Language - BISINDO": { flag: "sign", region: "lainnya" },
  "Sign Language - SIBI": { flag: "sign", region: "lainnya" },
  "Sign Language - ASL": { flag: "sign", region: "lainnya" },
  // Kategori A
  Swahili: { flag: "ke", region: "afrika" },
  Greek: { flag: "gr", region: "eropa" },
  Hindi: { flag: "in", region: "asia" },
  Turkish: { flag: "tr", region: "asia" },
  Norwegian: { flag: "no", region: "eropa" },
  Tagalog: { flag: "ph", region: "asia" },
  Vietnamese: { flag: "vn", region: "asia" },
  Swedish: { flag: "se", region: "eropa" },
  Urdu: { flag: "pk", region: "asia" },
  Kurdish: { flag: "/flags/kurdistan.svg", region: "timur-tengah" },
  Hebrew: { flag: "il", region: "timur-tengah" },
  Polish: { flag: "pl", region: "eropa" },
  Portuguese: { flag: "pt", region: "eropa" },
  Finnish: { flag: "fi", region: "eropa" },
  Czech: { flag: "cz", region: "eropa" },
  "Traditional Chinese": { flag: "tw", region: "asia" },
  Cantonese: { flag: "hk", region: "asia" },
  Hungarian: { flag: "hu", region: "eropa" },
  Esperanto: { flag: "/flags/esperanto.svg", region: "lainnya" },
  Farsi: { flag: "ir", region: "timur-tengah" },
  "English British": { flag: "gb", region: "eropa" },
  Romanian: { flag: "ro", region: "eropa" },
  Khmer: { flag: "kh", region: "asia" },
  Danish: { flag: "dk", region: "eropa" },
  Uzbek: { flag: "uz", region: "asia" },
  Serbian: { flag: "rs", region: "eropa" },
  Estonian: { flag: "ee", region: "eropa" },
  Latin: { flag: "va", region: "eropa" },
  "Ancient Egyptian": { flag: "eg", region: "timur-tengah" },
  Georgian: { flag: "ge", region: "asia" },
  Irish: { flag: "ie", region: "eropa" },
  Bosnian: { flag: "ba", region: "eropa" },
  Persian: { flag: "ir", region: "timur-tengah" },
  Bengali: { flag: "bd", region: "asia" },
  // Kategori D (Nusantara)
  Javanese: { flag: "id", region: "nusantara" },
  Sundanese: { flag: "id", region: "nusantara" },
  Madurese: { flag: "id", region: "nusantara" },
  Batak: { flag: "id", region: "nusantara" },
  "Batak Mandailing": { flag: "id", region: "nusantara" },
  Banjar: { flag: "id", region: "nusantara" },
  Balinese: { flag: "id", region: "nusantara" },
  Malay: { flag: "my", region: "asia" },
  Bugis: { flag: "id", region: "nusantara" },
  // Kategori E
  BIPA: { flag: "id", region: "nusantara" },
  // Sebelumnya tanpa entri (jatuh ke bendera "un" + tab Lainnya)
  Acehnese: { flag: "id", region: "nusantara" },
  Betawi: { flag: "id", region: "nusantara" },
  Minangkabau: { flag: "id", region: "nusantara" },
  Amharic: { flag: "et", region: "afrika" },
  Armenian: { flag: "am", region: "asia" },
  Burmese: { flag: "mm", region: "asia" },
  Kazakh: { flag: "kz", region: "asia" },
  Lao: { flag: "la", region: "asia" },
  Mongolian: { flag: "mn", region: "asia" },
  Nepali: { flag: "np", region: "asia" },
  Basque: { flag: "es", region: "eropa" },
  Bulgarian: { flag: "bg", region: "eropa" },
  Croatian: { flag: "hr", region: "eropa" },
  Icelandic: { flag: "is", region: "eropa" },
  Ukrainian: { flag: "ua", region: "eropa" },
  "English - British": { flag: "gb", region: "eropa" },
  "English - Conversation": { flag: "gb", region: "eropa" },
  "Egyptian Arabic Dialect": { flag: "eg", region: "timur-tengah" },
  "Levantine Arabic": { flag: "lb", region: "timur-tengah" },
  "Gulf Arabic": { flag: "ae", region: "timur-tengah" },
  "Moroccan Arabic": { flag: "ma", region: "timur-tengah" },
  "Hijazi Arabic": { flag: "sa", region: "timur-tengah" },
  "Portuguese - Brazilian": { flag: "br", region: "amerika" },
};

// Ada di pricelist tapi TIDAK ditawarkan di pemilih bahasa Private:
//  - Punjabi/Tamil/Yoruba/Zulu : belum ada pengajarnya.
//  - "Sign Language" polos     : siswa memilih BISINDO atau ASL [sign-variant-v1].
//  - "Farsi"                   : kembaran "Persian" (yang dipakai funnel & registrasi).
//  - "English British"         : kembaran "English - British".
//  - "English - Conversation"  : nama kelas REGULER bahasa Inggris, bukan Private.
//  - "Portuguese - Brazilian"  : kembaran "Portuguese" (yang memang varian Brasil).
// Nama-nama ini tetap sah di pricelist untuk data lama / alur lain.
const PRIVATE_HIDDEN_LANGS = new Set<string>([
  "Punjabi", "Tamil", "Yoruba", "Zulu", "Sign Language",
  "Farsi", "English British", "English - Conversation", "Portuguese - Brazilian",
]);

/** Semua bahasa yang bisa didaftar sebagai Kelas Private (trial MAUPUN langsung), urut A–Z. */
export const PRIVATE_LANGS: string[] = TRIAL_LANGUAGES.filter(
  (l) => !PRIVATE_HIDDEN_LANGS.has(l) && !wajibCekPengajar(l), // [isyarat-sibi-v1]
);

export const langFlag = (name: string): string => LANG_META[name]?.flag || "un";
export const langRegion = (name: string): LangRegion => LANG_META[name]?.region || "lainnya";

export const PRIVATE_LANG_FEATURED: string[] = [
  "English", "Japanese", "Korean", "Mandarin", "Arabic", "French", "German", "Spanish",
];

const urutPopulerDulu = (langs: string[]): string[] => [
  ...PRIVATE_LANG_FEATURED.filter((l) => langs.includes(l)),
  ...langs.filter((l) => !PRIVATE_LANG_FEATURED.includes(l)),
];

const REGION_LABEL: { key: LangRegion; label: string }[] = [
  { key: "eropa", label: "Eropa" },
  { key: "asia", label: "Asia" },
  { key: "timur-tengah", label: "Timur Tengah" },
  { key: "nusantara", label: "Nusantara" },
  { key: "afrika", label: "Afrika" },
  { key: "amerika", label: "Amerika" },
  { key: "lainnya", label: "Lainnya" },
];

/** PRIVATE_LANGS dikelompokkan per wilayah (bahasa populer di depan), grup kosong dibuang. */
export const PRIVATE_LANG_GROUPS: { region: string; langs: string[] }[] = REGION_LABEL
  .map((r) => ({
    region: r.label,
    langs: urutPopulerDulu(PRIVATE_LANGS.filter((l) => langRegion(l) === r.key)),
  }))
  .filter((g) => g.langs.length > 0);
