// [kelas-detail-page-v1] Helper visual bahasa (bendera, foto stok, glyph) — diekstrak
// dari src/app/akun/page.tsx supaya bisa dipakai bersama oleh beranda akun DAN halaman
// detail kelas /akun/kelas/[id]. Satu sumber: nambah bahasa cukup di sini.
//
// [reguler-english-conversation-v1] registrations.language kelas reguler isinya nama
// KELAS ("English - Conversation", kadang plus level & kode batch), bukan nama bahasa.
// Semua lookup di bawah dinormalkan dulu lewat baseLanguage() — tanpa itu bendera
// jatuh ke "un" & foto stok hilang untuk siswa reguler.
import { baseLanguage } from "./classLanguage";
import { langFlag } from "@/lib/privateLanguages";

export const LANG_FLAGS: Record<string, string> = {
  Arabic:"sa",Arab:"sa",Dutch:"nl",Belanda:"nl",English:"gb",Inggris:"gb",
  Hebrew:"il",Ibrani:"il",Italian:"it",Italia:"it",Japanese:"jp",Jepang:"jp",
  German:"de",Jerman:"de",Korean:"kr",Korea:"kr",Mandarin:"cn",Chinese:"cn",
  French:"fr",Prancis:"fr",Russian:"ru",Rusia:"ru",Spanish:"es",Spanyol:"es",
  Turkish:"tr",Turki:"tr",Thai:"th",Vietnamese:"vn",Hindi:"in",
  Portuguese:"br",Danish:"dk",Swedish:"se",Finnish:"fi",Polish:"pl",Czech:"cz",
  Greek:"gr",Yunani:"gr",Persian:"ir",Persia:"ir",Georgian:"ge",Norwegian:"no",
  Javanese:"id",Jawa:"id",Sundanese:"id",Sunda:"id",BIPA:"id",
  // [linguo-patch:onboarding-lang-catalog-v1] flag bahasa tambahan (lengkapi katalog Kelas Private)
  Hungarian:"hu",Romanian:"ro",Bulgarian:"bg",Ukrainian:"ua",Icelandic:"is",
  Cantonese:"hk",Filipino:"ph",Khmer:"kh",Lao:"la",Burmese:"mm",Urdu:"pk",
  Balinese:"id",Batak:"id","Batak Mandailing":"id",Bugis:"id",Madurese:"id",
  Uzbek:"uz",
  // [ebook-taiwan-101-v1] Katalog Perpustakaan punya baris "Taiwanese Mandarin".
  "Taiwanese Mandarin":"tw", "Mandarin Taiwan":"tw",
  // [lang-flag-bosnia-v1] Bahasa yang ada di katalog /harga tapi belum punya kode
  // bendera di sini — semuanya jatuh ke "un" (bendera PBB) di kartu kelas dashboard
  // siswa. Kasus nyata: kelas Bosnian A1.1 Wendy/Michael.
  Bosnian:"ba",Bosnia:"ba",
  Serbian:"rs",Serbia:"rs",Estonian:"ee",Estonia:"ee",
  Tagalog:"ph",Filipina:"ph",Malay:"my",Melayu:"my",
  Farsi:"ir",Swahili:"tz",Irish:"ie",Irlandia:"ie",Kurdish:"iq",Kurdi:"iq",
  "English British":"gb","Traditional Chinese":"tw",
  Banjar:"id","BIPA (Indonesian for Foreigners)":"id",
  // [lang-foto-brazil-v1] varian nama Portugis Brasil
  "Portuguese - Brazilian":"br","Brazilian Portuguese":"br",
  "Portugis Brasil":"br",Brazil:"br",Brasil:"br",
};
// [bahasa-private-satu-sumber-v1] bahasa yang belum ada di LANG_FLAGS ikut bendera
// LANG_META (pemilih bahasa Private) — hanya kode ISO-2 yang dikenal flagcdn.
const metaFlag = (lang: string): string | null => {
  const f = langFlag(lang) !== "un" ? langFlag(lang) : langFlag(baseLanguage(lang));
  return /^[a-z]{2}$/.test(f) && f !== "un" ? f : null;
};
export const getFlagUrl = (lang: string) => `https://flagcdn.com/w40/${LANG_FLAGS[baseLanguage(lang)] || metaFlag(lang) || "un"}.png`;

// Foto stok bahasa (drop file ke public/lang/<slug>.jpg). Alias ID & EN, case-insensitive.
// Kalau bahasa ga ke-map / file belum ada -> getLangPhoto balikin null -> kartu pakai fallback glyph.
export const LANG_PHOTO_SLUG: Record<string, string> = {
  inggris: "english-convo", english: "english-convo", "english conversation": "english-convo",
  jepang: "japanese", japanese: "japanese",
  prancis: "french", perancis: "french", french: "french",
  spanyol: "spanish", spanish: "spanish",
  korea: "korean", korean: "korean",
  jerman: "german", german: "german",
  arab: "arabic", "bahasa arab": "arabic", arabic: "arabic",
  italia: "italian", italian: "italian",
  vietnam: "vietnamese", vietnamese: "vietnamese",
  swahili: "swahili",
  rusia: "russian", russian: "russian",
  portugis: "portuguese", portuguese: "portuguese",
  // [lang-foto-brazil-v1] Portugis Brasil — Pão de Açúcar, Rio de Janeiro (foto kiriman
  // owner 20 Okt 2026). Tadinya "Portuguese - Brazilian" jatuh ke glyph "Aa".
  "portuguese - brazilian": "brazil", "brazilian portuguese": "brazil",
  "portuguese brazil": "brazil", "portuguese - brazil": "brazil",
  "portugis brasil": "brazil", "portugis - brasil": "brazil",
  brazil: "brazil", brasil: "brazil", brazilian: "brazil",
  hungaria: "hungarian", hungarian: "hungarian",
  mandarin: "mandarin", "mandarin (china)": "mandarin", china: "mandarin", chinese: "mandarin",
  hindi: "hindi",
  indonesia: "indonesian", indonesian: "indonesian", "bahasa indonesia": "indonesian",
  // [harga-kartu-banner-v1] Kartu BIPA di /harga — pricelist menyimpannya "BIPA".
  bipa: "indonesian",
  sunda: "sundanese", sundanese: "sundanese", "bahasa sunda": "sundanese",
  ibrani: "hebrew", hebrew: "hebrew",
  "mesir kuno": "ancient-egypt", "ancient egypt": "ancient-egypt", hieroglif: "ancient-egypt",
  // [lang-foto-brazil-v1] nama katalog /harga yang tadinya tak cocok ke foto yang sudah ada
  "ancient egyptian": "ancient-egypt",
  "english british": "english-convo", "english - british": "english-convo",
  "egyptian arabic dialect": "arabic",
  // [kelas-card-foto-v2] Bahasa yang tadinya jatuh ke glyph "Aa" di kartu beranda
  // (kasus nyata: kelas Private Wendy/Michael — Bulgarian, Polish, Georgian).
  bulgaria: "bulgarian", bulgarian: "bulgarian",
  // [lang-foto-pte-polandia-v1] Polandia ganti foto (tepi sungai Gdańsk). Nama
  // berkasnya baru karena /lang/* di-cache immutable setahun — menimpa polish.jpg
  // tidak akan sampai ke browser yang sudah menyimpan foto lama.
  polandia: "polish-gdansk", polish: "polish-gdansk",
  // PTE = tes asal Australia → foto Sydney. registrations.language-nya "PTE prep";
  // pengajar memakai "Test Prep - PTE".
  pte: "pte", "pte prep": "pte", "pte preparation": "pte", "test prep - pte": "pte",
  // [toeic-prep-v1] TOEIC belum punya foto sendiri → pakai foto bahasa Inggris.
  toeic: "english-convo", "toeic prep": "english-convo", "toeic preparation": "english-convo", "test prep - toeic": "english-convo",
  georgia: "georgian", georgian: "georgian",
  kanton: "cantonese", kantonis: "cantonese", cantonese: "cantonese", "hong kong": "cantonese",
  uzbekistan: "uzbek", uzbek: "uzbek",
  // [kelas-card-foto-v3] Islandia — kartu beranda siswa masih jatuh ke glyph "Aa"
  islandia: "icelandic", icelandic: "icelandic", "bahasa islandia": "icelandic",
  // [pustaka-foto-bahasa-v1] Katalog Perpustakaan (digital_products) punya 28 bahasa,
  // 11 di antaranya masih jatuh ke gradien + glyph karena belum ada foto stoknya.
  // Foto baru masuk ke public/lang/<slug>.jpg dengan ukuran seragam 900x900.
  turki: "turkish", turkish: "turkish", turkey: "turkish",
  ukraina: "ukrainian", ukraine: "ukrainian", ukrainian: "ukrainian",
  belanda: "dutch", dutch: "dutch",
  estonia: "estonian", estonian: "estonian",
  norwegia: "norwegian", norway: "norwegian", norwegian: "norwegian",
  swedia: "swedish", swedish: "swedish",
  finlandia: "finnish", finland: "finnish", finnish: "finnish",
  serbia: "serbian", serbian: "serbian",
  yunani: "greek", greek: "greek", greece: "greek",
  thai: "thai", thailand: "thai",
  // [lang-foto-khmer-v1] Angkor Wat — foto kiriman owner 13 Okt 2026.
  khmer: "khmer", kamboja: "khmer", cambodian: "khmer", "khmer (kamboja)": "khmer",
  tagalog: "filipino", filipina: "filipino", filipino: "filipino",
  // [lang-flag-bosnia-v1] Foto: Blagaj Tekija (rumah darwis di mata air Buna,
  // Herzegovina) — sumber Wikimedia Commons, lisensi CC0.
  bosnia: "bosnian", bosnian: "bosnian", bosanski: "bosnian",
  "bosnia dan herzegovina": "bosnian", "bosnia and herzegovina": "bosnian",
  // [lang-foto-imagegen-v1] Foto perjalanan untuk bahasa yang belum punya banner.
  "czech": "czech",
  "ceko": "czech",
  "ceska": "czech",
  "danish": "danish",
  "denmark": "danish",
  "romanian": "romanian",
  "rumania": "romanian",
  "romania": "romanian",
  "croatian": "croatian",
  "kroasia": "croatian",
  "croatia": "croatian",
  "basque": "basque",
  "euskara": "basque",
  "basque country": "basque",
  "irish": "irish",
  "irlandia": "irish",
  "gaeilge": "irish",
  "latin": "latin",
  "bahasa latin": "latin",
  "esperanto": "esperanto",
  "malay": "malay",
  "melayu": "malay",
  "malaysia": "malay",
  "burmese": "burmese",
  "myanmar": "burmese",
  "burma": "burmese",
  "lao": "lao",
  "laos": "lao",
  "urdu": "urdu",
  "pakistan": "urdu",
  "bengali": "bengali",
  "bangla": "bengali",
  "bangladesh": "bengali",
  "tamil": "tamil",
  "punjabi": "punjabi",
  "nepali": "nepali",
  "nepal": "nepali",
  "mongolian": "mongolian",
  "mongolia": "mongolian",
  "kazakh": "kazakh",
  "kazakhstan": "kazakh",
  "armenian": "armenian",
  "armenia": "armenian",
  "persian": "persian",
  "persia": "persian",
  "farsi": "persian",
  "iran": "persian",
  "kurdish": "kurdish",
  "kurdi": "kurdish",
  "traditional chinese": "traditional-chinese",
  "mandarin taiwan": "traditional-chinese",
  "taiwanese mandarin": "traditional-chinese",
  "taiwan": "traditional-chinese",
  "amharic": "amharic",
  "ethiopia": "amharic",
  "yoruba": "yoruba",
  "nigeria": "yoruba",
  "zulu": "zulu",
  "south africa": "zulu",
  "jawa": "javanese",
  "javanese": "javanese",
  "bahasa jawa": "javanese",
  "bali": "balinese",
  "balinese": "balinese",
  "bahasa bali": "balinese",
  "batak": "batak",
  "bahasa batak": "batak",
  "bugis": "bugis",
  "bahasa bugis": "bugis",
  "madura": "madurese",
  "madurese": "madurese",
  "bahasa madura": "madurese",
  "banjar": "banjar",
  "bahasa banjar": "banjar",
  "betawi": "betawi",
  "bahasa betawi": "betawi",
  "minangkabau": "minangkabau",
  "minang": "minangkabau",
  "bahasa minang": "minangkabau",
  "acehnese": "acehnese",
  "aceh": "acehnese",
  "bahasa aceh": "acehnese",
  "sign language": "sign-language",
  "sign language - asl": "sign-language",
  "sign language - bisindo": "sign-language",
  "sign language - sibi": "sign-language",
  "bahasa isyarat": "sign-language",
  "asl": "sign-language",
  "bisindo": "sign-language",
  "sibi": "sign-language",
};
export const getLangPhoto = (lang?: string | null): string | null => {
  if (!lang) return null;
  const slug = LANG_PHOTO_SLUG[baseLanguage(lang).toLowerCase()];
  return slug ? `/lang/${slug}.jpg` : null;
};

// Glyph aksara buat kartu bahasa yang belum punya foto stok.
export const langGlyph = (lang: string): string => {
  const g: Record<string, string> = {
    Jepang: "あ", Japanese: "あ", Korea: "한", Korean: "한",
    Mandarin: "中", Chinese: "中", Arab: "ع", Arabic: "ع",
    Rusia: "Я", Russian: "Я", Thai: "ก", Ibrani: "א", Hebrew: "א",
    Yunani: "Ω", Greek: "Ω", Hindi: "ह", Persia: "ف", Persian: "ف",
  };
  return g[baseLanguage(lang)] || "Aa";
};
