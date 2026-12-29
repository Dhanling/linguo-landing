/* [tts-kunci-bersama-v1] Nama voice + kunci cache TTS — SATU sumber untuk
 * server (/api/tts) dan klien (reader e-book).
 *
 * Kenapa dipisah ke sini: sejak reader boleh mengambil mp3 langsung dari
 * Supabase Storage (tanpa melewati fungsi serverless sama sekali), klien harus
 * bisa menghitung SENDIRI nama berkas yang dipakai server waktu menyimpannya.
 * Kalau peta locale atau pembersih teksnya berbeda seujung kuku, kuncinya beda,
 * dan setiap ketukan jatuh ke jalur lambat tanpa satu pun galat yang kelihatan.
 *
 * ⚠️ Jangan menyalin isi berkas ini ke tempat lain — impor.
 *
 * [tts-azure-minoritas-v1] Dua penyedia, satu peta:
 *   • Google Chirp 3 HD  — bahasa besar (CHIRP_LOCALES).
 *   • Azure Neural       — bahasa yang di katalog Google NIHIL (Irlandia, Lao,
 *     Khmer, Myanmar, Uzbek, Persia, Georgia), cuma punya suara Standard tua
 *     (Islandia, Basque), atau selama ini DIPINJAMKAN ke suara bahasa lain
 *     (Jawa & Sunda → id-ID, Mongolia → ru-RU, Pashto → ur-IN).
 *   Penyedianya ditentukan dari KODE BAHASA, bukan dari env server: klien
 *   menghitung nama berkas cache dari nama voice, jadi nama itu harus sama
 *   di mana pun dihitung. Kalau kunci Azure belum terpasang di server, rute
 *   /api/tts turun ke suara Google lama (kalau ada) dan menyimpan di bawah
 *   nama Google-nya — lebih lambat (lewat rute, bukan CDN), tapi tetap berbunyi.
 */

/** Kode bahasa → locale BCP-47 yang punya voice Chirp 3 HD (diverifikasi live
 *  lewat GET /v1/voices; lihat catatan di /api/tts). Bahasa yang juga ada di
 *  AZURE_VOICES dipakai HANYA sebagai cadangan waktu kunci Azure tak ada. */
export const CHIRP_LOCALES: Record<string, string> = {
  es: "es-ES", fr: "fr-FR", de: "de-DE", it: "it-IT", pt: "pt-BR",
  nl: "nl-NL", ja: "ja-JP", ko: "ko-KR", zh: "cmn-CN", ru: "ru-RU",
  ar: "ar-XA", hi: "hi-IN", th: "th-TH", vi: "vi-VN", tr: "tr-TR",
  en: "en-US",
  da: "da-DK", sv: "sv-SE", no: "nb-NO", nb: "nb-NO", fi: "fi-FI",
  pl: "pl-PL", cs: "cs-CZ", sk: "sk-SK", hu: "hu-HU", ro: "ro-RO",
  bg: "bg-BG", uk: "uk-UA", el: "el-GR", he: "he-IL", id: "id-ID",
  hr: "hr-HR", sr: "sr-RS", sl: "sl-SI", lt: "lt-LT", lv: "lv-LV",
  et: "et-EE", sw: "sw-KE", ur: "ur-IN", bn: "bn-IN", ta: "ta-IN",
  te: "te-IN", gu: "gu-IN", kn: "kn-IN", ml: "ml-IN", mr: "mr-IN",
  pa: "pa-IN", yue: "yue-HK",
  /* [tts-portugis-portugal-v1] Bug Tracker 230a2fb7 (Yez, 8 Des 2026): dek Portugis
     (Portugal) dibacakan suara Brasil karena kedua varian berkode "pt". Varian Eropa
     kini berkode sendiri "pt-pt" (lihat KODE_VARIAN & toLangCode di ebookLang.ts);
     "pt" polos tetap Brasil. Chirp 3 HD belum punya pt-PT → VOICE_OVERRIDE Wavenet. */
  "pt-pt": "pt-PT",
  fil: "fil-PH", tl: "fil-PH",
  ms: "ms-MY",
  /* ── cadangan Google untuk bahasa yang utamanya Azure (lihat AZURE_VOICES) ──
     Dipakai hanya waktu AZURE_SPEECH_KEY tak terpasang di server. */
  eu: "eu-ES",   // eu-ES-Standard-B (VOICE_OVERRIDE)
  is: "is-IS",   // is-IS-Standard-B (VOICE_OVERRIDE), dicek live 8 Sep 2026
  /* Basa Jawa & Sunda tak punya suara di katalog Google (nol voice jv-* dan su-*,
     25 Agu 2026). Dipinjamkan ke id-ID karena ejaannya memakai kesepakatan
     huruf yang sama — nyaris benar kecuali `a` akhir Jawa yang berbunyi `o`,
     pasangan dh/th, dan vokal `eu` Sunda. */
  jv: "id-ID",
  su: "id-ID",
  /* Mongolia: Kiril Mongol = Kiril Rusia + ө/ү; suara Rusia membaca sebagian
     besar katanya, dua huruf khas itu keluar sebagai o/u. Pashto: aksara sama
     persis dengan Urdu; ښ ږ ځ څ ې ۍ keluar sebagai bunyi terdekatnya. */
  mn: "ru-RU",
  ps: "ur-IN",
  /* [tts-bosnia-pinjam-hr-v1] Bosnia: nol voice bs-* di katalog Google. Dipinjamkan
     ke hr-HR — Bosnia beraksara Latin memakai abjad Gaj yang sama persis dengan
     Kroasia (č ć đ š ž, lj nj dž) dan bunyinya nyaris tak terbedakan; pengenal
     caption pun sudah jatuh ke hr-HR (useLiveCaptions). Azure punya suara asli
     bs-BA, tapi kuncinya belum terpasang di server (1 Okt 2026). */
  bs: "hr-HR",
};

/** Kore = suara Chirp 3 HD bawaan (ada di semua locale di peta atas). */
export const CHIRP_SPEAKER = "Kore";

/** Locale yang belum punya Chirp 3 HD → voice Google terbaik yang tersedia. */
export const VOICE_OVERRIDE: Record<string, string> = {
  "fil-PH": "fil-ph-Neural2-A",
  // Euskara & Íslenska belum punya Chirp 3 HD; satu-satunya suara di katalog Google.
  "eu-ES": "eu-ES-Standard-B",
  "is-IS": "is-IS-Standard-B",
  /* [tts-ibrani-wavenet-v1] 30 Nov 2026: kunci Azure prod ditolak (401) sehingga
     Ibrani diam-diam dibaca Chirp — yang MENGABAIKAN niqqud dan menebak vokal akhir
     secara acak ("חוֹלֶה" jadi chola, "רוצֶה" jadi rotza). Diukur lewat formant
     vokal akhir: Wavenet-A mematuhi niqqud 15/15 dan hasilnya tetap. Pasangannya
     src/lib/ibraniTts.ts (niqqud dari translit yang tampil). */
  "he-IL": "he-IL-Wavenet-A",
  /* [tts-portugis-portugal-v1] Chirp 3 HD hanya pt-BR; Portugal pakai Wavenet pt-PT. */
  "pt-PT": "pt-PT-Wavenet-A",
  "ms-MY": "ms-MY-Wavenet-A", // tak ada Chirp ms-MY; cadangan bila Gemini gagal
};

/** [tts-ibrani-wavenet-v1] Persona (lihat PERSONA_SUARA) untuk locale yang tak
 *  memakai Chirp tapi punya beberapa suara — dialog listening tetap pria/wanita. */
const PERSONA_OVERRIDE: Record<string, Record<string, string>> = {
  "he-IL": {
    wanita: "he-IL-Wavenet-A", pria: "he-IL-Wavenet-B",
    "remaja-pi": "he-IL-Wavenet-C", "remaja-pa": "he-IL-Wavenet-D",
    "wanita-tua": "he-IL-Wavenet-C", "pria-tua": "he-IL-Wavenet-D",
  },
  // [tts-gemini-gender-v1] Filipina: Neural2 A wanita, D pria; Wavenet B wanita, C pria.
  "fil-PH": {
    wanita: "fil-ph-Neural2-A", pria: "fil-ph-Neural2-D",
    "remaja-pi": "fil-PH-Wavenet-B", "remaja-pa": "fil-PH-Wavenet-C",
    "wanita-tua": "fil-PH-Wavenet-B", "pria-tua": "fil-PH-Wavenet-C",
  },
  /* [tts-portugis-portugal-v1] pt-PT Wavenet: A & D wanita, B & C pria. */
  "pt-PT": {
    wanita: "pt-PT-Wavenet-A", pria: "pt-PT-Wavenet-B",
    "remaja-pi": "pt-PT-Wavenet-D", "remaja-pa": "pt-PT-Wavenet-C",
    "wanita-tua": "pt-PT-Wavenet-D", "pria-tua": "pt-PT-Wavenet-C",
  },
};

/** [tts-ibrani-wavenet-v1] Suara sebuah bahasa diganti → naikkan versinya di sini.
 *  Ikut di kunci Cache API & URL /api/tts (disimpan browser setahun, immutable),
 *  supaya rekaman suara lama di perangkat tak terputar lagi. */
/* [tts-gemini-kata-v1] versi naik → kata lepas Gemini lama (lafal Inggris) tak dipakai lagi dari cache perangkat. */
const VERSI_SUARA: Record<string, string> = { he: "wavenet1", sv: "gemini5p", kk: "gemini3p", tr: "gemini3p", ga: "gemini1p", sq: "gemini1p", lv: "gemini1p", lt: "gemini1p", et: "gemini1p", sl: "gemini1p", sk: "gemini1p", ko: "gemini1p", ja: "gemini1p", zh: "gemini1p", vi: "gemini1p", ms: "gemini1p", fa: "gemini1p", ka: "gemini1p", uz: "gemini1p", lo: "gemini1p", km: "gemini1p", my: "gemini1p", eu: "gemini1p", is: "gemini1p" }; // sv: [tts-swedish-gemini-v1] + [tts-gemini-bahasa-v1]
export function versiSuara(kode?: string | null): string {
  return VERSI_SUARA[String(kode || "").trim().toLowerCase().split(/[-@]/)[0]] ?? "";
}

/* [tts-azure-minoritas-v1] Bahasa yang suara neural-nya ada di Azure Speech.
   Nama voice = nama resmi Azure (`<locale>-<Nama>Neural`), dipakai APA ADANYA
   sebagai folder cache di bucket `tts-cache` — jadi mengganti suara di sini
   otomatis memisahkan cache lama. Semua suara perempuan supaya warnanya
   seragam dengan Kore di jalur Google. Daftar ini hanya bahasa yang ADA di
   katalog e-book; verifikasi nama voice live pakai `scripts/cek-azure-tts.mjs`
   sebelum menambah baris. */
export const AZURE_VOICES: Record<string, { locale: string; voice: string }> = {
  is: { locale: "is-IS", voice: "is-IS-GudrunNeural" },
  ga: { locale: "ga-IE", voice: "ga-IE-OrlaNeural" },
  eu: { locale: "eu-ES", voice: "eu-ES-AinhoaNeural" },
  lo: { locale: "lo-LA", voice: "lo-LA-KeomanyNeural" },
  km: { locale: "km-KH", voice: "km-KH-SreymomNeural" },
  my: { locale: "my-MM", voice: "my-MM-NilarNeural" },
  mn: { locale: "mn-MN", voice: "mn-MN-YesuiNeural" },
  ps: { locale: "ps-AF", voice: "ps-AF-LatifaNeural" },
  jv: { locale: "jv-ID", voice: "jv-ID-SitiNeural" },
  su: { locale: "su-ID", voice: "su-ID-TutiNeural" },
  uz: { locale: "uz-UZ", voice: "uz-UZ-MadinaNeural" },
  fa: { locale: "fa-IR", voice: "fa-IR-DilaraNeural" },
  ka: { locale: "ka-GE", voice: "ka-GE-EkaNeural" },
  /* [tts-melayu-azure-v1] Bug Tracker 38e2b62f (Intan, 21 Nov 2026): Google TIDAK punya
     ms-MY-Chirp3-HD-* ("Voice does not exist") dan Gemini kreditnya habis, jadi 🔊 Melayu
     di blog & /api/tts selalu gagal. Azure punya suara neural Melayu asli. */
  ms: { locale: "ms-MY", voice: "ms-MY-YasminNeural" },
};

/** Format keluaran Azure — mp3 supaya satu bucket, satu tipe berkas. */
export const AZURE_FORMAT = "audio-24khz-48kbitrate-mono-mp3";

/* [tts-latin-espeak-v1] Bahasa yang TAK punya suara di penyedia komersial mana
   pun — Google, Azure, ElevenLabs, Narakeet, dan daftar resmi OpenAI semuanya
   nihil untuk Latin (dicek 13 Sep 2026). Disintesis di dalam /api/tts sendiri
   pakai eSpeak NG (WebAssembly, lihat src/lib/ttsEspeak.ts): robotik, tapi
   lafalnya KLASIK (c=k, v=w, ae=ai), sama dengan kolom cara baca modul.
   `voice` adalah nama buatan kita dan jadi folder cache di `tts-cache` — versinya
   ikut di nama: kamus macron (tekanan kata) diperbaiki = NAIKKAN versinya,
   kalau tidak mp3 lama bertekanan salah terus disajikan dari CDN. */
export const ESPEAK_VOICES: Record<string, { voice: string; espeak: string }> = {
  la: { voice: "la-espeak-ng-v1", espeak: "la" },
};

/* [tts-kazakh-gemini-v1] 9 Des 2026 (owner, dek Kazakh A1.1 di Meet): bahasa yang
   TAK punya suara Google (katalog Cloud TTS nihil kk-*, dicek 9 Des) dan Azure-nya
   mati (kunci prod 401) → disintesis Gemini TTS. Dicek lewat whisper: "Ол мұғалім.
   Сәлеметсіз бе!" terbaca dengan ұ ғ ә yang benar. `voice` = nama buatan kita dan
   jadi folder cache di `tts-cache` — ganti model/suara = NAIKKAN versinya. */
/* [tts-gemini-bahasa-v1] `locale` dikirim ke Gemini sebagai languageCode (prefiks "Read aloud in X:" DIBUANG — ikut terbaca).
   Tanpanya Gemini menebak bahasa sendiri: kata lepas Swedia "hon" dibaca bahasa Inggris (diuji 9 Des 2026). */
export const GEMINI_VOICES: Record<string, { voice: string; model: string; speaker: string; bahasa: string; locale: string }> = {
  kk: { voice: "kk-gemini-flashlite38-kore-v2", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Kazakh", locale: "kk-KZ" },
  /* [tts-swedish-gemini-v1] 9 Des 2026: owner menilai Chirp sv-SE jelek di Bahas Kuis Meet
     → Swedish pindah ke Gemini flash-lite 3.8 (folder cache baru, Chirp lama tak terpakai). */
  sv: { voice: "sv-gemini-flashlite38-kore-v3", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Swedish", locale: "sv-SE" },
  /* [tts-turki-gemini-v1] 14 Des 2026 (owner, dek Turki A1.1 di Meet): Chirp tr-TR → Gemini
     flash-lite 3.8. Kalau Gemini gagal, /api/tts turun ke Chirp tr-TR (tak disimpan). */
  tr: { voice: "tr-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Turkish", locale: "tr-TR" },
  /* [tts-irlandia-gemini-v1] 23 Des 2026 (owner, dek Irish A1.1): Azure ga-IE-OrlaNeural di prod 401
     (semua tombol suara Irlandia bisu) → Gemini flash-lite 3.8, diuji ga-IE 23 Des. KEMBAR 2 repo. */
  ga: { voice: "ga-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Irish", locale: "ga-IE" },
  /* [tts-gemini-6bahasa-v1] 24 Des 2026 (owner, dek baru Albania/Latvia/Lithuania/Estonia/Slovenia/Slovakia):
     semua pakai Gemini flash-lite 3.8. Albania tak punya suara Google sama sekali; lv/lt/et/sl/sk
     pindah dari Chirp (folder cache baru). Kata/frasa pendek lv/lt/et/sl/sk tetap suara Google satu
     bahasa ([tts-gemini-kata-v2]); Albania kata pendek tetap Gemini. KEMBAR 2 repo. */
  sq: { voice: "sq-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Albanian", locale: "sq-AL" },
  lv: { voice: "lv-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Latvian", locale: "lv-LV" },
  lt: { voice: "lt-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Lithuanian", locale: "lt-LT" },
  et: { voice: "et-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Estonian", locale: "et-EE" },
  sl: { voice: "sl-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Slovenian", locale: "sl-SI" },
  sk: { voice: "sk-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Slovak", locale: "sk-SK" },
  /* [tts-gemini-asia-v1] 25 Des 2026 (owner, dek Korea A1.1): Korea/Jepang/Mandarin/Vietnam
     Chirp → Gemini flash-lite 3.8. Teks terlalu pendek tetap suara Google satu bahasa,
     lihat pendekKeGoogleTts. KEMBAR 2 repo. */
  ko: { voice: "ko-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Korean", locale: "ko-KR" },
  ja: { voice: "ja-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Japanese", locale: "ja-JP" },
  zh: { voice: "zh-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Mandarin Chinese", locale: "cmn-CN" },
  vi: { voice: "vi-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Vietnamese", locale: "vi-VN" },
  /* [tts-gemini-gender-v1] 25 Des 2026 (owner: suara dialog harus sesuai gender di SEMUA bahasa).
     Kunci Azure prod 401 → ms/fa/ka/uz/lo/km/my bisu di server, eu & is cuma punya satu suara
     Google (wanita). Gemini punya pria & wanita untuk semuanya. KEMBAR 2 repo. */
  ms: { voice: "ms-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Malay", locale: "ms-MY" },
  fa: { voice: "fa-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Persian", locale: "fa-IR" },
  ka: { voice: "ka-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Georgian", locale: "ka-GE" },
  uz: { voice: "uz-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Uzbek", locale: "uz-UZ" },
  lo: { voice: "lo-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Lao", locale: "lo-LA" },
  km: { voice: "km-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Khmer", locale: "km-KH" },
  my: { voice: "my-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Burmese", locale: "my-MM" },
  eu: { voice: "eu-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Basque", locale: "eu-ES" },
  is: { voice: "is-gemini-flashlite38-kore-v1", model: "gemini-3.8-flash-lite-tts", speaker: "Kore", bahasa: "Icelandic", locale: "is-IS" },
};

/** Semua kode bahasa yang bisa dibunyikan lewat /api/tts (Google ∪ Azure ∪ eSpeak ∪ Gemini). */
export const KODE_TTS: ReadonlySet<string> = new Set([
  ...Object.keys(CHIRP_LOCALES), ...Object.keys(AZURE_VOICES), ...Object.keys(ESPEAK_VOICES), ...Object.keys(GEMINI_VOICES),
]);

export const BUCKET_TTS = "tts-cache";

/** [tts-portugis-portugal-v1] Kode varian yang punya suara SENDIRI dan tak boleh
 *  dipotong ke kode dasarnya ("pt-pt" ≠ "pt" Brasil). */
const KODE_VARIAN: ReadonlySet<string> = new Set(["pt-pt"]);

/** Kode bahasa → kunci peta suara: "es-MX" → "es", tapi varian di KODE_VARIAN utuh.
 *  Dipakai juga oleh rute /api/tts (dulu `split("-")[0]`). */
export function kodeDasarTts(kode?: string | null): string {
  const k = String(kode || "").trim().toLowerCase();
  return KODE_VARIAN.has(k) ? k : k.split("-")[0];
}
const kodeDasar = kodeDasarTts;

/** Penyedia untuk sebuah kode bahasa; null = tak ada suaranya sama sekali. */
export function penyediaTts(kode?: string | null): "azure" | "google" | "espeak" | "gemini" | null {
  const k = kodeDasar(kode);
  if (!k) return null;
  if (ESPEAK_VOICES[k]) return "espeak";
  if (GEMINI_VOICES[k]) return "gemini";
  if (AZURE_VOICES[k]) return "azure";
  return CHIRP_LOCALES[k] ? "google" : null;
}

/** Locale Chirp (Google) untuk sebuah kode bahasa; null = tak ada suaranya. */
export function localeChirp(kode?: string | null): string | null {
  const k = kodeDasar(kode);
  return (k && CHIRP_LOCALES[k]) || null;
}

/** Nama voice GOOGLE persis seperti yang dipakai /api/tts waktu menyimpan ke
 *  cache — juga jadi cadangan bahasa Azure waktu kuncinya belum ada. */
export function namaVoiceGoogle(kode?: string | null): string | null {
  const locale = localeChirp(kode);
  if (!locale) return null;
  return VOICE_OVERRIDE[locale] ?? `${locale}-Chirp3-HD-${CHIRP_SPEAKER}`;
}

/** Nama voice persis seperti yang dipakai /api/tts waktu menyimpan ke cache. */
export function namaVoice(kode?: string | null): string | null {
  const es = ESPEAK_VOICES[kodeDasar(kode)];
  if (es) return es.voice;
  const gm = GEMINI_VOICES[kodeDasar(kode)];
  if (gm) return gm.voice;
  const az = AZURE_VOICES[kodeDasar(kode)];
  return az ? az.voice : namaVoiceGoogle(kode);
}

/** [tts-dua-suara-v1] Suara Chirp 3 HD kedua (pria) untuk pembicara B dialog listening
 *  Kelas Video — null kalau locale-nya tak ber-Chirp. Kembar di repo admin. */
export const CHIRP_SPEAKER_2 = "Charon";
export function namaVoiceGoogle2(kode?: string | null): string | null {
  const locale = localeChirp(kode);
  if (locale && PERSONA_OVERRIDE[locale]) return PERSONA_OVERRIDE[locale].pria;
  if (!locale || VOICE_OVERRIDE[locale]) return null;
  return `${locale}-Chirp3-HD-${CHIRP_SPEAKER_2}`;
}

/* ── [tts-persona-v1] Pilihan suara pembicara listening (Kelas Video) ─────────
   Permintaan owner 23 Okt 2026: pengajar memilih SIAPA yang berbicara di audio
   listening — pria, wanita, remaja — dan aksennya (Amerika, Inggris, …).
   Semua masih Google Chirp 3 HD: speaker yang sama tersedia di tiap locale, jadi
   "aksen" cukup mengganti locale-nya (en-US → en-GB) dan "persona" mengganti
   nama speaker-nya. Nama voice yang dihasilkan tetap `<locale>-Chirp3-HD-<Nama>`
   dan langsung jadi folder cache di `tts-cache` — persona baru = cache sendiri.
   Bahasa tanpa Chirp (Azure/eSpeak/override) mengabaikan persona & aksen.
   Persona "pria" = Charon, sama persis dengan suara 2 lama → cache-nya dipakai
   bersama. 🔴 KEMBAR di dua repo (landing & admin) — salin utuh. */
export const PERSONA_SUARA: { id: string; label: string; speaker: string }[] = [
  { id: "wanita", label: "Wanita", speaker: "Kore" },
  { id: "pria", label: "Pria", speaker: "Charon" },
  { id: "remaja-pi", label: "Remaja putri", speaker: "Leda" },
  { id: "remaja-pa", label: "Remaja putra", speaker: "Puck" },
  { id: "wanita-tua", label: "Wanita dewasa", speaker: "Gacrux" },
  { id: "pria-tua", label: "Pria dewasa", speaker: "Algenib" },
];

/* [tts-anak-v2] Suara dek KIDS = Gemini TTS, bukan Chirp (owner, 13 Des 2026: "jangan
   chirp yang kids, pake gemini tts aja"). Berlaku untuk SEMUA bahasa & semua suara di dek
   Kids: tokoh anak, maskot, dan orang dewasa. Aksen ikut locale bahasanya (BIPA = id-ID).
   `siapa` = profil suara yang dikirim ke Gemini (lihat ttsGemini.ts di landing), `geser` =
   nada dinaikkan tipis sesudahnya supaya warnanya benar-benar anak, `cadangan` = persona
   biasa kalau Gemini gagal (balasannya tak disimpan). Ganti speaker/geser/profil/model →
   NAIKKAN VERSI_KIDS (folder cache + URL). 🔴 KEMBAR di dua repo (landing & admin). */
export const VERSI_KIDS = "g38f2";
export const MODEL_KIDS = "gemini-3.8-flash-tts";
export type SiapaKids = "girl" | "boy" | "mascot" | "woman" | "man";
export const PERSONA_KIDS: { id: string; speaker: string; geser: number; siapa: SiapaKids; cadangan: string }[] = [
  { id: "anak-pi", speaker: "Leda", geser: 1.15, siapa: "girl", cadangan: "remaja-pi" },
  { id: "anak-pi-2", speaker: "Zephyr", geser: 1.1, siapa: "girl", cadangan: "remaja-pi" },
  { id: "anak-pa", speaker: "Iapetus", geser: 1.08, siapa: "boy", cadangan: "remaja-pa" },
  { id: "anak-pa-2", speaker: "Umbriel", geser: 1.2, siapa: "boy", cadangan: "remaja-pa" },
  { id: "anak-pa-3", speaker: "Puck", geser: 1.25, siapa: "mascot", cadangan: "remaja-pa" },
  { id: "kids-ibu", speaker: "Kore", geser: 1, siapa: "woman", cadangan: "wanita" },
  { id: "kids-ibu-2", speaker: "Gacrux", geser: 1, siapa: "woman", cadangan: "wanita-tua" },
  { id: "kids-bapak", speaker: "Charon", geser: 1, siapa: "man", cadangan: "pria" },
  { id: "kids-bapak-2", speaker: "Algenib", geser: 1, siapa: "man", cadangan: "pria-tua" },
];
export const personaKids = (id?: string | null) =>
  PERSONA_KIDS.find((p) => p.id === String(id ?? "").trim().toLowerCase()) ?? null;
/** Locale untuk Gemini Kids; null = bahasa tak dikenal. */
export function localeKids(kode?: string | null): string | null {
  const k = kodeDasar(kode);
  return GEMINI_VOICES[k]?.locale ?? AZURE_VOICES[k]?.locale ?? localeChirp(kode);
}
function namaVoiceKids(kode: string | null | undefined, id?: string | null): string | null {
  const p = personaKids(id), loc = localeKids(kode);
  return p && loc ? `kids-${VERSI_KIDS}-${loc}-${p.id}` : null;
}

/** Aksen per bahasa → locale Chirp 3 HD. Yang pertama = bawaan (sama dengan CHIRP_LOCALES). */
export const AKSEN_SUARA: Record<string, { id: string; label: string; locale: string }[]> = {
  en: [
    { id: "us", label: "Amerika", locale: "en-US" },
    { id: "gb", label: "Inggris (British)", locale: "en-GB" },
    { id: "au", label: "Australia", locale: "en-AU" },
    { id: "in", label: "India", locale: "en-IN" },
  ],
  es: [
    { id: "es", label: "Spanyol", locale: "es-ES" },
    { id: "us", label: "Amerika Latin", locale: "es-US" },
  ],
  fr: [
    { id: "fr", label: "Prancis", locale: "fr-FR" },
    { id: "ca", label: "Kanada", locale: "fr-CA" },
  ],
};

/** Persona yang dikenal (selain itu → null). "2" = nama lama pembicara kedua (Charon). */
export function personaSuara(id?: string | null) {
  const k = String(id ?? "").trim().toLowerCase();
  if (k === "2") return PERSONA_SUARA[1];
  return PERSONA_SUARA.find((p) => p.id === k) ?? null;
}

/** Locale untuk aksen pilihan; aksen tak dikenal → locale bawaan bahasa itu. */
export function localeAksen(kode?: string | null, aksen?: string | null): string | null {
  const dasar = localeChirp(kode);
  if (!dasar) return null;
  const a = AKSEN_SUARA[kodeDasar(kode)]?.find((x) => x.id === String(aksen ?? "").trim().toLowerCase());
  return a?.locale ?? dasar;
}

/**
 * Nama voice Google untuk persona + aksen; null = pakai suara biasa
 * (bahasa tanpa Chirp, persona tak dikenal). Persona bawaan (wanita) dengan
 * aksen bawaan sengaja menghasilkan nama yang SAMA dengan namaVoiceGoogle,
 * supaya cache lama tetap kena.
 */
export function namaVoicePersona(kode?: string | null, persona?: string | null, aksen?: string | null): string | null {
  // [tts-anak-v2] Persona Kids → Gemini, apa pun penyedia bahasanya.
  if (personaKids(persona)) return namaVoiceKids(kode, persona);
  const p = personaSuara(persona);
  /* [tts-gemini-persona-v1] Bahasa Gemini (sv, kk): speaker prebuilt Gemini bernama sama
     dengan Chirp (Kore/Charon/Puck/…) → dialog tetap pria/wanita. Persona bawaan
     (wanita = Kore) → null = voice Gemini biasa, kunci cache lama tak bergeser.
     🔴 KEMBAR landing & dashboard — klien menghitung folder cache CDN dari sini. */
  // `p2` = rekaman pria yang sudah lolos uji nada [tts-pria-terukur-v1] (yang lama kadang setinggi wanita).
  const gm = GEMINI_VOICES[String(kode || "").trim().toLowerCase().split("-")[0]];
  if (gm) return p && p.speaker !== gm.speaker ? `${gm.voice}-p2-${p.speaker}` : null;
  const locale = localeAksen(kode, aksen);
  if (locale && PERSONA_OVERRIDE[locale]) return p ? PERSONA_OVERRIDE[locale][p.id] ?? null : null;
  if (!locale || VOICE_OVERRIDE[localeChirp(kode) as string] || VOICE_OVERRIDE[locale]) return null;
  if (!p && !aksen) return null;
  return `${locale}-Chirp3-HD-${(p ?? PERSONA_SUARA[0]).speaker}`;
}

/** Sama seperti cleanText di gen-vietnam-audio.mjs — buang anotasi "(...)" & "·".
 *  Teks yang MASUK ke kunci cache adalah hasil fungsi ini, bukan teks mentah. */
export function bersihkanTeksTts(s: string): string {
  const t = String(s || "").replace(/\s*\([^)]*\)/g, "").replace(/\s*·\s*/g, ", ").trim();
  return lafalTts(buangIsianRumpang(buangPanah(buangLabelAkhiran(t))));
}

/* [tts-lafal-niqqud-v1] Kata tanpa tanda vokal yang salah ditebak mesin suara.
   Diukur 16 Nov 2026 (Azure he-IL-HilaNeural, F1 vokal): "ביי" (bye) dibaca
   "bei" (F1 280 Hz), "בַּיי" dengan patah dibaca "bai" (734 Hz ≈ רב 762 Hz).
   Hanya teks TTS yang diganti — tulisan di slide tetap tanpa niqqud. Teks yang
   tak memuat kata di daftar dikembalikan apa adanya supaya kunci cache tak
   bergeser. Tambah baris HANYA untuk kata yang lafalnya tak bergantung konteks
   (mis. שלומך shlomekh/shlomkha tergantung lawan bicara → jangan di sini).
   🔴 KEMBAR dengan ttsVoice.ts di repo landing/dashboard. */
const HURUF_IBRANI = "\u0590-\u05FF";
const LAFAL_TTS: [RegExp, string][] = [
  [new RegExp(`(^|[^${HURUF_IBRANI}])ביי(?=$|[^${HURUF_IBRANI}])`, "gu"), "$1בַּיי"],
];
function lafalTts(t: string): string {
  if (!/[\u05D0-\u05EA]/u.test(t)) return t;
  return LAFAL_TTS.reduce((s, [re, ganti]) => s.replace(re, ganti), t);
}

/* [tts-tanpa-akhiran-v1] Owner 18 Des 2026 (slide "Lima cara membentuk Plural"):
   "-e: der Tag → die Tage" dibacakan "minus e, der Tag…". Penanda akhiran
   ("-e:", "-(e)n:", "¨-er", "tanpa akhiran:") cuma label untuk mata → dibuang
   dari TTS. Teks TANPA penanda dikembalikan apa adanya (kunci cache tetap).
   🔴 KEMBAR dengan ttsVoice.ts di repo landing/dashboard. */
const LABEL_AKHIRAN = /^\s*(?:(?:[^:\n]{0,24}?\s)?[-¨]{1,2}(?=\(?\p{L})\(?\p{L}{0,4}\)?\p{L}{0,4}|tanpa akhiran|no ending)\s*:\s*/iu;
const TOKEN_AKHIRAN = /(^|[\s,;(·])[-¨]{1,2}(?=\(?\p{L})\(?\p{L}{0,4}\)?\p{L}{0,4}(?=$|[\s,;.:)·])/gu;
function buangLabelAkhiran(t: string): string {
  const a = t.replace(LABEL_AKHIRAN, "");
  const b = a.replace(TOKEN_AKHIRAN, "$1");
  if (b === t) return t;
  return b.replace(/\s+([,.;:!?])/g, "$1").replace(/,\s*,/g, ",").replace(/^[\s,]+|[\s,]+$/g, "").replace(/\s{2,}/g, " ").trim();
}

/* [tts-tanpa-panah-v1] Panah penanda intonasi ("Jesteś z Polski? ↗") cuma
   petunjuk visual — dibacakan mesin suara jadi "panah kanan atas". Panah
   mendatar (→ ← ⇒) dibaca jeda koma; panah lain (↗ ↘ ↑ ↓ ⤴ ⤵ …) dibuang.
   Teks TANPA panah dikembalikan apa adanya supaya kunci cache tak bergeser.
   🔴 KEMBAR dengan ttsVoice.ts di repo landing/dashboard. */
const PANAH = /[\u2190-\u21FF\u27F0-\u27FF\u2900-\u297F\u2B00-\u2B11\u2B60-\u2BFF]/u;
function buangPanah(t: string): string {
  if (!PANAH.test(t)) return t;
  return t
    .replace(/\s*[\u2192\u2190\u21D2\u21D0\u27F6\u27F5\u27F9]\s*/gu, ", ")
    .replace(/[\u2190-\u21FF\u27F0-\u27FF\u2900-\u297F\u2B00-\u2B11\u2B60-\u2BFF]\uFE0F?/gu, " ")
    .replace(/^[\s,]+|[\s,]+$/g, "")
    .replace(/\s+([,.;:!?…。！？])/gu, "$1")
    .replace(/,\s*,/g, ",")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/* [tts-tanpa-isian-v1] Latihan isian rumpang "Я ____ кофе." — garis bawahnya
   bukan bagian kalimat; dibacakan mesin suara ia jadi jeda aneh atau malah
   dieja "underscore". Garisnya dibuang, sisa spasi & spasi sebelum tanda baca
   dirapikan ("Ты ____ есть?" → "Ты есть?"). Teks TANPA garis isian dikembalikan
   apa adanya supaya kunci cache audio yang sudah tersimpan tidak bergeser.
   🔴 KEMBAR dengan src/lib/ttsVoice.ts di linguo-admin-dashboard — kunci cache
   klien & rute /api/tts harus sama. */
const ISIAN_RUMPANG = /[_＿‗]{2,}/u;
function buangIsianRumpang(t: string): string {
  if (!ISIAN_RUMPANG.test(t)) return t;
  return t
    .replace(/[_＿‗]{2,}/gu, " ")
    .replace(/\s+([,.;:!?…。！？])/gu, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Batas panjang yang dipakai rute TTS — ikut disalin klien supaya kuncinya sama. */
export const BATAS_TEKS_TTS = 400;

/** Jalur objek di bucket `tts-cache`. `sha` = sha256(`${voice}|${teks}`) hex. */
export function jalurCacheTts(voice: string, sha: string): string {
  return `${voice}/${sha.slice(0, 40)}.mp3`;
}

/* [tts-kata-lepas-v1] Laporan owner 16 Nov 2026 (Polish A1, "moi" dibaca "mwa"
   ala Prancis). Diuji Whisper: mp3 Chirp pl-PL untuk "moi" terdeteksi Prancis,
   "moi." Belanda, sedangkan kalimat utuhnya Polandia. Chirp 3 HD multibahasa —
   kata lepas yang juga kata bahasa lain bisa "pindah bahasa". Kata tunggal
   (bahasa ber-spasi) karena itu disintesis dengan suara Google SATU bahasa
   (Neural2/Wavenet/Standard) di locale yang sama; kalimat tetap Chirp. Kunci
   cache-nya diberi akhiran `-kata` supaya rekaman lama yang melenceng tak
   terpakai lagi. 🔴 KEMBAR: ttsVoice.ts landing & dashboard + /api/tts. */
const TANPA_SPASI_TTS = /[\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u3040-\u30FF\u3400-\u9FFF\uF900-\uFAFF]/u;
/* [tts-cache-kata-v2] 29 Des 2026 (owner, dek Kazakh lambat): akhiran lama "~kata" DITOLAK
   Supabase Storage (400 InvalidKey), jadi kata/frasa pendek SEMUA bahasa tak pernah tersimpan
   di cache bersama dan selalu disintesis ulang. 🔴 Nama folder: hanya huruf/angka/-/_ . KEMBAR 2 repo. */
export const SUFIKS_KATA_TTS = "-kata";
/* [tts-frasa-pendek-v1] Laporan owner 24 Nov 2026 (dek Italia, Dialog "A tavola
   dalla signora Rossi"): "Dewi, hai fame?" dibaca Chirp it-IT dengan lafal
   Inggris — Whisper mendengarnya "Devi, hi fame!" (en), sedangkan 5 kalimat
   lain di slide yang sama terdeteksi Italia. Frasa pendek + nama orang + kata
   mirip bahasa lain ("hai" ≈ "hi") sama rawannya dengan kata lepas, jadi frasa
   ≤ 3 kata (≤ 30 huruf) ikut memakai suara SATU bahasa. Kalimat lebih panjang
   tetap Chirp — konteksnya cukup untuk menahan bahasanya. */
const MAKS_KATA_FRASA_TTS = 3;
export function kataLepasTts(teksBersih: string): boolean {
  const t = String(teksBersih || "").trim();
  if (!t || t.length > 30 || !/\p{L}/u.test(t) || TANPA_SPASI_TTS.test(t)) return false;
  return t.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length <= MAKS_KATA_FRASA_TTS;
}
/* [tts-gemini-asia-v1] Bahasa Gemini: teks yang harus lewat suara Google SATU bahasa. Diuji
   25 Des 2026: Gemini membaca 水 lepas ala Mandarin di ja-JP, 八 & ㅏ meleset, dan "em"/"anh"
   Vietnam berlafal Inggris; mulai dua karakter Hangul/Kana/Hanzi hasilnya benar. Karena itu
   ko/ja/zh hanya SATU karakter yang ke Google (teks Latin mis. pinyin ikut aturan kata lepas);
   bahasa lain tetap aturan ≤3 kata. 🔴 KEMBAR landing & dashboard + /api/tts. */
const AKSARA_ASIA = /[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
export function pendekKeGoogleTts(kode: string | null | undefined, teksBersih: string): boolean {
  if (/^(ko|ja|zh)$/.test(kodeDasar(kode)) && AKSARA_ASIA.test(teksBersih)) {
    return (teksBersih.match(/\p{L}/gu) ?? []).length <= 1;
  }
  return kataLepasTts(teksBersih);
}
/** Bahasa yang suara persona-nya (pria/remaja) juga pindah ke Google untuk teks pendek. */
export const personaPendekKeGoogle = (kode?: string | null) => /^(ko|ja|zh|vi|ms)$/.test(kodeDasar(kode));

/** Nama "voice" untuk KUNCI cache (bukan untuk Google): suara bawaan Google +
 *  kata lepas → `<voice>-kata`. Persona/suara 2/Azure/eSpeak tak berubah. */
export function voiceKunciTts(kode: string | null | undefined, teksBersih: string, voice: string): string {
  /* [tts-gemini-kata-v1] 15 Des 2026 (owner, Alfabet Turki di Meet): kata lepas "anne" dibaca
     Gemini sebagai nama Inggris "Anne" walau languageCode tr-TR. Kata/frasa pendek suara
     Gemini bawaan → kunci `-kata` (lihat ttsGemini.ts). */
  /* [tts-gemini-kata-v2] 21 Des 2026 (owner, dek Turki A1.1 di Meet: "adam", "ev", "göz", "Japonca"
     berlafal Inggris): prompt penutur asli v1 IKUT DIBACAKAN Gemini (audio 20–40 dtk, diuji 21 Des
     pada flash-lite & flash) → ditolak pagar durasi → jalur polos tanpa konteks = lafal Inggris.
     Kata/frasa pendek bahasa Gemini yang punya locale Google (tr, sv) kini memakai suara Google
     SATU bahasa (jalur [tts-kata-lepas-v1]); kunci = `<voice Google>-kata`. Kazakh tetap Gemini. */
  if (penyediaTts(kode) === "gemini") {
    if (!pendekKeGoogleTts(kode, teksBersih)) return voice;
    const google = namaVoiceGoogle(kode);
    // [tts-gemini-asia-v1] Persona: `<voice gemini>-Charon` / `<locale>-Chirp3-HD-Charon` → kunci Chirp persona.
    if (google && personaPendekKeGoogle(kode) && voice !== namaVoice(kode) && voice !== google) {
      const speaker = PERSONA_SUARA.find((p) => voice.endsWith(`-${p.speaker}`) && !voice.startsWith("kids-"))?.speaker;
      if (speaker) return `${localeChirp(kode)}-Chirp3-HD-${speaker}${SUFIKS_KATA_TTS}`;
    }
    if (google && (voice === namaVoice(kode) || voice === google)) return google + SUFIKS_KATA_TTS;
    return voice === namaVoice(kode) ? voice + SUFIKS_KATA_TTS : voice;
  }
  /* [tts-persona-kata-v1] 21 Des 2026 (owner, dialog Finlandia di Meet: Juha "Ai, eno!" dieja
     "A-I-E-N-O"). Suara PERSONA Chirp (pria/remaja/…) pun mengeja frasa pendek huruf per huruf —
     diuji Whisper pada fi-FI-Chirp3-HD-Charon. Frasa ≤3 kata suara persona Chirp kini juga ke
     suara Google SATU bahasa (gender sesuai persona); kunci `<voice persona>-kata`. */
  if (penyediaTts(kode) === "google" && /-Chirp3-HD-/.test(voice) && voice !== namaVoiceGoogle(kode) && kataLepasTts(teksBersih)) {
    return voice + SUFIKS_KATA_TTS;
  }
  if (penyediaTts(kode) !== "google" || voice !== namaVoiceGoogle(kode) || !kataLepasTts(teksBersih)) return voice;
  return voice + SUFIKS_KATA_TTS;
}
