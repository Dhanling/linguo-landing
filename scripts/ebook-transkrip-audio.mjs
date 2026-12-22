#!/usr/bin/env node
/* [ebook-transkrip-audio-v1] Naskah Listening di modul persiapan tes → MP3 yang
   benar-benar bisa didengarkan siswa.
 *
 * Kenapa ada: unit Listening 1–4 IELTS Prep memuat naskah lengkapnya, tapi
 * naskah yang cuma DIBACA melatih Reading, bukan Listening — dan PDF yang
 * dicetak Chromium headless tak bisa memuat audio yang bisa diputar. Jadi
 * audionya dibuat sekali di sini, disimpan di bucket PUBLIK `lms-audio`, dan
 * URL-nya ditulis balik ke berkas unit sebagai `audio` pada blok transkripnya.
 * Dari situ perakit (build-ebook-pdf.mjs) menyalinnya ke berkas soal dan reader
 * dashboard memunculkan tombol "Putar audio" (laporan Faujiah 11 Sep 2026).
 *
 * Pipa TTS-nya BUKAN pipa TTS reader (src/lib/ebookTts.ts — satu suara, maks 400
 * karakter per panggilan, buat mengucapkan satu kata yang diketuk), melainkan
 * pipa Simulasi: edge function `simulation-tts` di repo linguo-admin-dashboard
 * (OpenAI gpt-4o-mini-tts → upload ke `lms-audio` → balikin {audio_url}). Itu
 * satu-satunya tempat kunci OpenAI kantor dipegang, dan hasilnya sudah terbukti
 * dipakai audio simulasi IELTS.
 *
 * Kenapa dipanggil SEPOTONG-SEPOTONG, bukan sekali per naskah:
 *  1. `simulation-tts` menolak teks di atas 4.000 karakter, sementara naskah
 *     Part 3 & Part 4 panjangnya 4.4k–4.7k karakter;
 *  2. mode dua suaranya (`voice2` + splitBySpeaker) cuma mengenali penanda
 *     "Speaker 1:/2:", "A:/B:", "S1:" — penutur di naskah kita bernama
 *     ("Receptionist", "Dr Reid"), jadi seluruh naskah akan dibaca satu suara;
 *  3. unit-03 punya TIGA penutur (Dr Reid, Josh, Mina) dan mode dua suara cuma
 *     punya dua. Penutur ketiga tidak boleh diam-diam mewarisi suara yang salah.
 * Jadi: naskah dipecah per GILIRAN bicara, tiap giliran di-TTS dengan suara
 * penuturnya sendiri (mode satu suara), lalu byte MP3-nya digabung berurutan —
 * cara gabung yang sama dengan yang dipakai `simulation-tts` untuk dua suara,
 * dan jeda kecil antar potongan justru membuat percakapannya terdengar wajar.
 * Sisa unggahan sementara di `lms-audio/simulations/` dihapus di ujung.
 *
 * Pakai:
 *   node scripts/ebook-transkrip-audio.mjs ielts-prep            # yang belum ada audionya
 *   node scripts/ebook-transkrip-audio.mjs ielts-prep --unit 3   # satu unit saja
 *   node scripts/ebook-transkrip-audio.mjs ielts-prep --ulang    # timpa audio yang sudah ada
 *   node scripts/ebook-transkrip-audio.mjs ielts-prep --kering   # cuma laporan, tanpa panggilan
 *
 * Env dibaca dari .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const BUCKET = "lms-audio";
const FN = "simulation-tts";
/** Batas aman per panggilan — edge function menolak di 4.000. */
const BATAS_POTONG = 3400;

const argv = process.argv.slice(2);
const slug = argv.find((a) => !a.startsWith("--"));
const ULANG = argv.includes("--ulang");
const KERING = argv.includes("--kering");
const unitPilih = (() => {
  const i = argv.indexOf("--unit");
  return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : null;
})();

if (!slug) {
  console.error("pakai: node scripts/ebook-transkrip-audio.mjs <slug> [--unit N] [--ulang] [--kering]");
  process.exit(1);
}

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, "");
  }
}
const URL_SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY_SB = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!KERING && (!URL_SB || !KEY_SB)) {
  console.error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum ada di .env.local");
  process.exit(1);
}

const DIR = `content/ebook/${slug}`;
if (!existsSync(DIR)) { console.error(`${DIR} tidak ada`); process.exit(1); }

/* ── suara per penutur ──────────────────────────────────────────────────────
   Pemetaannya DITULIS TANGAN, bukan diputar otomatis dari daftar: yang menentukan
   suara mana yang pas bukan urutan kemunculan, tapi siapa penuturnya — petugas
   front office, mahasiswa laki-laki, dosen. Nama yang belum terdaftar jatuh ke
   rotasi di bawahnya (tetap beda antar penutur dalam satu naskah), dan namanya
   dicetak di log supaya bisa didaftarkan kalau hasilnya kurang pas.
   Suara yang tersedia di simulation-tts: alloy echo fable onyx nova shimmer ash sage coral. */
const SUARA_PENUTUR = {
  // unit-01 — pendaftaran kursus (dua penutur)
  receptionist: "nova",     // petugas perempuan, ramah, tempo tenang
  caller: "onyx",           // penelepon laki-laki
  // unit-02 — monolog ranger di taman
  ranger: "ash",            // pemandu laki-laki, di luar ruangan, lebih bertenaga
  // unit-03 — diskusi tutorial, TIGA penutur: tiap orang dapat suaranya sendiri,
  // jadi tak ada yang mewarisi suara orang lain (mode dua suara edge function
  // tidak dipakai justru karena cuma menyediakan dua).
  "dr reid": "sage",        // tutor perempuan, lebih senior
  josh: "onyx",             // mahasiswa laki-laki
  mina: "shimmer",          // mahasiswa perempuan, beda warna dari tutornya
  // unit-04 — kuliah
  lecturer: "fable",        // dosen, gaya ceramah

  /* [ebook-transkrip-audio-v2] TOEFL ITP Prep — penuturnya generik ("Man",
     "Woman"), jadi tanpa entri di sini rotasi memberi "Man" suara perempuan
     (nova). Aksen Amerika diminta lewat GAYA, bukan lewat pilihan suara. */
  man: "onyx",              // laki-laki, Part A
  woman: "coral",           // perempuan, Part A
  narrator: "alloy",        // pembaca "Conversation 1", judul naskah
  student: "ash",           // bawaan; jenis kelaminnya beda per naskah → lihat SUARA_BLOK
  advisor: "sage",          // penasihat akademik
  technician: "onyx",       // petugas lab (laki-laki: "Why does the man mention…")
  guide: "nova",            // pemandu tur kampus — namanya Renee, perempuan
  professor: "echo",        // dosen laki-laki (fable terlalu British untuk TOEFL)
};
/* [ebook-transkrip-audio-v3] PTE Academic Prep — daftar penutur dikunci di
   content/ebook/pte-prep/SKEMA.md. Berbeda dari TOEFL: "Lecturer" laki-laki dan
   "Professor" perempuan (dua kuliah beruntun tak boleh terdengar orang yang
   sama), jadi petanya dipisah per modul dan dicek lebih dulu. */
const SUARA_PTE = {
  speaker: "sage",          // kalimat lepas: Repeat Sentence, Write from Dictation, Short Question
  lecturer: "onyx",         // kuliah, laki-laki
  professor: "coral",       // kuliah, perempuan
  anna: "nova",             // diskusi kelompok tiga orang
  ben: "ash",
  chloe: "shimmer",
  man: "echo",
  woman: "nova",
  model: "fable",           // model jawaban lisan yang ditiru siswa
  narrator: "alloy",
};
const SUARA_MODUL = /pte/i.test(slug) ? SUARA_PTE : {}; // diisi untuk modul ujian non-Inggris di bawah [ebook-transkrip-audio-v4]
/** Suara per penutur KHUSUS satu naskah — kunci `judul blok|penutur`, huruf kecil.
 *  Perlu karena label yang sama dipakai orang berbeda: "Student" di Conversation 1
 *  unit-03 laki-laki ("He missed…"), di Conversation 2 perempuan ("Why does the
 *  woman go…"). Dicek lebih dulu daripada SUARA_PENUTUR. */
const SUARA_BLOK = {
  "conversation 1: a student visits an academic advisor|student": "ash",
  "conversation 1: a student visits an academic advisor|advisor": "coral",
  "conversation 2: a student borrows equipment from a laboratory|student": "nova",
  "conversation 2: a student borrows equipment from a laboratory|technician": "onyx",
  // dua kuliah beruntun jangan terdengar dosen yang sama
  "talk 3: history lecture on the pony express|professor": "sage",
};
const NARATOR = "Narrator";
const ROTASI = ["nova", "onyx", "sage", "ash", "shimmer", "echo"];

/** Gaya bicara yang diminta ke gpt-4o-mini-tts. Naskah IELTS dibacakan dengan
 *  aksen British, tempo ujian (tidak dramatis, tidak dipercepat).
 *  ⚠️ Teks IELTS JANGAN diubah tanpa alasan — audionya sudah terbit; keluhan
 *  "terlalu pelan" dijawab lewat kontrol kecepatan putar di reader. */
const GAYA_IELTS = {
  dialog: "Read in a natural British English accent, as a real person speaking in a recorded IELTS Listening test. Conversational, steady pace, clear consonants. Do not dramatise.",
  monolog: "Read in a natural British English accent as an IELTS Listening monologue (Part 2/Part 4): measured, informative, slight pauses at commas. Do not dramatise.",
  narator: "Read in a natural British English accent as the neutral announcer of an IELTS Listening recording. Clear and even. Do not dramatise.",
};
/** [ebook-transkrip-audio-v2] TOEFL ITP: aksen Amerika, tempo rekaman ujian asli
 *  yang cenderung cepat (IELTS dilaporkan "terlalu pelan" — jangan diulang). */
const GAYA_TOEFL = {
  dialog: "Read in a natural General American English accent, as a real person speaking in a recorded TOEFL ITP Listening test conversation. Natural pace of a real exam recording, do not slow down, no extra pauses. Casual, conversational. Do not dramatise.",
  monolog: "Read in a natural General American English accent as a TOEFL ITP Listening talk or lecture. Natural pace of a real exam recording, do not slow down, no extra pauses. Informative, fluent. Do not dramatise.",
  narator: "Read in a natural General American English accent as the neutral narrator of a TOEFL test recording. Clear, natural pace of a real exam recording, do not slow down, no extra pauses.",
};
/** [ebook-transkrip-audio-v3] PTE Academic: rekaman tesnya memakai beragam aksen
 *  (Inggris, Australia, Amerika) dengan tempo bicara wajar — tidak diperlambat.
 *  Kalimat lepas (Repeat Sentence, Write from Dictation) dibaca SEKALI dengan
 *  jelas, tanpa jeda dramatis di tengah kalimat. */
const GAYA_PTE = {
  dialog: "Read as a real university student or staff member speaking in a recorded PTE Academic listening item. Natural conversational pace, clear, neutral international English accent. Do not slow down. Do not dramatise.",
  monolog: "Read as a speaker in a recorded PTE Academic test item (an academic lecture excerpt or a single test sentence). Clear, neutral international English accent, natural pace of a real exam recording, do not slow down, no extra pauses inside sentences. Do not dramatise.",
  narator: "Read as the neutral announcer of an English test recording. Clear and even, natural pace. Do not dramatise.",
};
/** [ebook-transkrip-audio-v4] Modul persiapan ujian bahasa NON-Inggris (Des 2026):
 *  HSK/TOCFL (Mandarin), JLPT (Jepang), TOPIK (Korea), Goethe (Jerman), DELF (Prancis).
 *  Bahasanya disebut eksplisit di gaya — tanpa itu gaya IELTS meminta aksen British
 *  dan model membaca hanzi/kana dengan logat Inggris. */
const gayaUjian = (bahasa, ujian, tempo) => ({
  dialog: `Speak ONLY in ${bahasa}, with a natural native ${bahasa} accent, as a real person in a recorded ${ujian} listening test conversation. ${tempo} Clear. Do not dramatise. Never switch to English.`,
  monolog: `Speak ONLY in ${bahasa}, with a natural native ${bahasa} accent, as the speaker of a recorded ${ujian} listening item (announcement, short talk or test sentence). ${tempo} Clear. Do not dramatise. Never switch to English.`,
  narator: `Speak ONLY in ${bahasa}, as the neutral announcer of an official ${ujian} listening recording. Clear and even. Never switch to English.`,
});
const PELAN = "Slightly slow, carefully articulated pace suitable for beginner-level exam recordings.";
const WAJAR = "Natural pace of a real exam recording.";
const GAYA_UJIAN_LAIN = [
  [/^hsk[12]-/i, () => gayaUjian("Standard Mandarin Chinese (Putonghua)", "HSK", PELAN)],
  [/^hsk/i, () => gayaUjian("Standard Mandarin Chinese (Putonghua)", "HSK", WAJAR)],
  [/^tocfl-a/i, () => gayaUjian("Taiwanese Mandarin (Taiwan Guoyu accent)", "TOCFL", PELAN)],
  [/^tocfl/i, () => gayaUjian("Taiwanese Mandarin (Taiwan Guoyu accent)", "TOCFL", WAJAR)],
  [/^jlpt-n[45]/i, () => gayaUjian("standard Tokyo Japanese", "JLPT", PELAN)],
  [/^jlpt/i, () => gayaUjian("standard Tokyo Japanese", "JLPT", WAJAR)],
  [/^topik1/i, () => gayaUjian("standard Seoul Korean", "TOPIK I", PELAN)],
  [/^topik/i, () => gayaUjian("standard Seoul Korean", "TOPIK II", WAJAR)],
  [/^goethe-a/i, () => gayaUjian("standard High German", "Goethe-Zertifikat", PELAN)],
  [/^goethe/i, () => gayaUjian("standard High German", "Goethe-Zertifikat", WAJAR)],
  [/^delf/i, () => gayaUjian("standard metropolitan French", "DELF", WAJAR)],
];
const GAYA_LAIN = GAYA_UJIAN_LAIN.find(([pola]) => pola.test(slug))?.[1]();
/* Penutur generik modul ujian non-Inggris (dikunci di brief: Man, Woman, Narrator,
   Speaker, Model) — suaranya tetap supaya pria tak jatuh ke suara perempuan. */
/* [ebook-transkrip-audio-google-v1] 22 Des 2026: kredit OpenAI (simulation-tts) HABIS,
   jadi modul ujian non-Inggris dibunyikan langsung lewat Google Cloud TTS (Chirp 3 HD,
   kunci ~/linguo-audio-gen/linguo-tts-key.json — sama dengan /api/tts). Nama suaranya
   ditaruh langsung di peta penutur. Mandarin Taiwan tak punya Chirp → Wavenet cmn-TW. */
const LOKAL_GOOGLE = [[/^(hsk)/i, "cmn-CN"], [/^tocfl/i, "cmn-TW"], [/^jlpt/i, "ja-JP"], [/^topik/i, "ko-KR"], [/^goethe/i, "de-DE"], [/^delf/i, "fr-FR"]]
  .find(([pola]) => pola.test(slug))?.[1];
const PELAN_GOOGLE = /^(hsk[12]|tocfl-a|jlpt-n[45]|topik1|goethe-a)/i.test(slug) ? 0.9 : 1.0;
if (GAYA_LAIN && LOKAL_GOOGLE) {
  const c = (n) => `${LOKAL_GOOGLE}-Chirp3-HD-${n}`;
  Object.assign(SUARA_MODUL, LOKAL_GOOGLE === "cmn-TW"
    ? { man: "cmn-TW-Wavenet-B", woman: "cmn-TW-Wavenet-A", speaker: "cmn-TW-Wavenet-A", model: "cmn-TW-Wavenet-C", narrator: "cmn-TW-Wavenet-C" }
    : { man: c("Charon"), woman: c("Kore"), speaker: c("Aoede"), model: c("Puck"), narrator: c("Leda") });
}
let tokenGoogle = null;
async function aksesGoogle() {
  if (tokenGoogle && tokenGoogle.habis > Date.now()) return tokenGoogle.token;
  const sa = JSON.parse(readFileSync(`${process.env.HOME}/linguo-audio-gen/linguo-tts-key.json`, "utf8"));
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const t = Math.floor(Date.now() / 1000);
  const isi = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/cloud-platform", aud: sa.token_uri, iat: t, exp: t + 3600 })}`;
  const tanda = (await import("node:crypto")).sign("RSA-SHA256", Buffer.from(isi), sa.private_key).toString("base64url");
  const r = await fetch(sa.token_uri, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${isi}.${tanda}` }) });
  const j = await r.json();
  if (!j.access_token) throw new Error(`token Google gagal: ${JSON.stringify(j).slice(0, 200)}`);
  tokenGoogle = { token: j.access_token, habis: Date.now() + 50 * 60 * 1000 };
  return tokenGoogle.token;
}
/** Satu potongan → Buffer MP3 langsung dari Google (tanpa mampir bucket). */
async function ttsGoogle(teks, voice, coba = 0) {
  const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
    method: "POST", headers: { Authorization: `Bearer ${await aksesGoogle()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ input: { text: teks }, voice: { languageCode: LOKAL_GOOGLE, name: voice },
      audioConfig: { audioEncoding: "MP3", sampleRateHertz: 24000, speakingRate: PELAN_GOOGLE } }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.audioContent) {
    if (coba < 6) { console.log(`\n    ↻ Google ${res.status} ${String(j.error?.message ?? "").slice(0, 120)} — ulang`); await new Promise((r) => setTimeout(r, 5000 * (coba + 1))); return ttsGoogle(teks, voice, coba + 1); }
    throw new Error(`Google TTS ${res.status}: ${JSON.stringify(j.error ?? j).slice(0, 300)}`);
  }
  return Buffer.from(j.audioContent, "base64");
}
const GAYA = GAYA_LAIN ?? (/toefl/i.test(slug) ? GAYA_TOEFL : /pte/i.test(slug) ? GAYA_PTE : GAYA_IELTS);

/* ── pembantu ──────────────────────────────────────────────────────────────── */

const sb = KERING ? null : createClient(URL_SB, KEY_SB, { auth: { persistSession: false } });

/** Markdown ringan (`**Conversation 1**`) dibuang supaya bintangnya tak ikut
 *  dibacakan; ujung tanpa tanda baca diberi titik agar TTS berhenti sejenak. */
const polos = (t) => {
  const s = String(t ?? "").replace(/[*_`#]+/g, "").replace(/\s+/g, " ").trim();
  return s && !/[.!?:;]$/.test(s) ? s + "." : s;
};

/** Giliran bicara: baris berurutan dari penutur yang sama digabung jadi satu.
 *  Baris TANPA penutur (pemisah "Conversation N") dibacakan narator. */
function giliran(lines) {
  const out = [];
  for (const l of lines ?? []) {
    const penutur = String(l.speaker ?? "").trim() || NARATOR;
    const teks = penutur === NARATOR ? polos(l.text) : String(l.text ?? "").trim();
    if (!teks) continue;
    const akhir = out[out.length - 1];
    if (akhir && akhir.penutur === penutur) akhir.teks += " " + teks;
    else out.push({ penutur, teks });
  }
  return out;
}

/** Giliran yang lebih panjang dari batas dipecah di ujung kalimat. */
function potong(teks, batas = BATAS_POTONG) {
  if (teks.length <= batas) return [teks];
  // [ebook-transkrip-audio-v4] tanda akhir kalimat CJK (。！？) ikut jadi titik potong
  const kalimat = teks.match(/[^.!?。！？]+[.!?。！？]*\s*/g) ?? [teks];
  const out = [];
  let kini = "";
  for (const k of kalimat) {
    if (kini && (kini + k).length > batas) { out.push(kini.trim()); kini = ""; }
    // Satu kalimat yang sendirian sudah melewati batas dipotong keras per kata.
    if (k.length > batas) {
      // Aksara tanpa spasi (hanzi/kana) dipotong per koma CJK, lalu per huruf.
      const satuan = /\s/.test(k) ? k.split(/\s+/) : (k.match(/[^，、；]+[，、；]?/g) ?? [k]).flatMap((x) => x.length > batas ? x.match(new RegExp(`[\\s\\S]{1,${batas}}`, "g")) : [x]);
      for (const kata of satuan) {
        if ((kini + " " + kata).length > batas) { out.push(kini.trim()); kini = ""; }
        kini += (kini ? " " : "") + kata;
      }
      continue;
    }
    kini += k;
  }
  if (kini.trim()) out.push(kini.trim());
  return out;
}

/** Satu panggilan ke edge function → URL publik MP3 potongan. */
async function ttsPotong(teks, voice, instructions, coba = 0) {
  const res = await fetch(`${URL_SB}/functions/v1/${FN}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KEY_SB}`,
      apikey: KEY_SB,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text: teks, voice, instructions }),
  });
  const isi = await res.json().catch(() => ({}));
  if (!res.ok || !isi?.audio_url) {
    const pesan = `${FN} ${res.status}: ${isi?.error ?? "tanpa audio_url"}`;
    // Sekali ulang: kuota/ketimpangan jaringan sering sembuh di percobaan kedua.
    if (coba < 1) {
      console.log(`    ↻ ${pesan} — ulang`);
      await new Promise((r) => setTimeout(r, 2500));
      return ttsPotong(teks, voice, instructions, coba + 1);
    }
    throw new Error(pesan);
  }
  return isi.audio_url;
}

const unduh = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`unduh ${url} → ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};

/** `…/object/public/lms-audio/simulations/tts-x.mp3` → `simulations/tts-x.mp3` */
const jalurBucket = (url) => url.split(`/object/public/${BUCKET}/`)[1] ?? null;

/* ── penulisan balik ke berkas unit ────────────────────────────────────────
   Yang ditulis cuma SATU kunci di dalam baris blok transkripnya, lewat sulih teks
   pada berkas mentahnya — bukan JSON.parse → JSON.stringify. Berkas unit ditulis
   tangan dengan susunan baris yang rapat (satu baris per baris dialog); round-trip
   JSON akan merapikan ulang seluruh berkas dan membuat diff-nya tak terbaca. */
function tulisAudio(berkas, url, judul) {
  const raw = readFileSync(berkas, "utf8");
  /* [ebook-transkrip-audio-v2] Unit dengan beberapa blok transkrip: yang ditulisi
     adalah blok yang judulnya cocok (bukan sekadar blok pertama = cuplikan). */
  if (judul) {
    const jd = JSON.stringify(judul).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const polaJudul = new RegExp(`(\\{\\s*"type":\\s*"transkrip",)(\\s*)(?:"audio":\\s*"[^"]*",\\s*)?(?="title":\\s*${jd})`);
    if (polaJudul.test(raw)) {
      writeFileSync(berkas, raw.replace(polaJudul, (_, kepala, jeda) =>
        `${kepala}${jeda}"audio": ${JSON.stringify(url)},${jeda || " "}`), "utf8");
      return;
    }
    // Menulis ke blok pertama bisa salah alamat (cuplikan) — lebih baik gagal.
    throw new Error(`blok transkrip berjudul ${JSON.stringify(judul)} tak ditemukan di ${berkas}`);
  }
  /* Blok bisa ditulis rapat (`{"type": "transkrip", "title": …` — unit 1, 3, 4) ATAU
     bertingkat dengan `"type"` di baris sendiri (unit 2). Pola lama cuma kenal yang
     rapat, jadi unit 2 sempat gagal SESUDAH MP3-nya terunggah. Spasi/baris baru di
     antara kunci dipertahankan apa adanya — `jeda` dipakai ulang sebagai pemisah. */
  const pola = /(\{\s*"type":\s*"transkrip",)(\s*)(?:"audio":\s*"[^"]*",\s*)?/;
  if (!pola.test(raw)) throw new Error(`blok transkrip tak ditemukan di ${berkas}`);
  writeFileSync(berkas, raw.replace(pola, (_, kepala, jeda) =>
    `${kepala}${jeda}"audio": ${JSON.stringify(url)},${jeda || " "}`), "utf8");
}

/* ── jalan ─────────────────────────────────────────────────────────────────── */

const berkasUnit = readdirSync(DIR).filter((f) => /^unit-\d+\.json$/.test(f)).sort();
const sampah = [];
let dibuat = 0;
let dilewati = 0;

for (const f of berkasUnit) {
  const no = Number(f.match(/\d+/)[0]);
  if (unitPilih && no !== unitPilih) continue;
  const u = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8"));
  /* [ebook-transkrip-audio-v2] Semua naskah latihan unit digabung jadi SATU MP3
     (u03 TOEFL: dua percakapan, u04: tiga kuliah). Blok "Cuplikan…" hanyalah
     contoh di bagian pembahasan — tidak diberi audio. Audio ditulis ke blok
     naskah pertama; IELTS cuma punya satu blok, jadi hasilnya tak berubah. */
  const semuaBlok = (u.sections ?? []).flatMap((s) => s.blocks ?? [])
    .filter((b) => b.type === "transkrip" && !/^\s*cuplikan\b/i.test(b.title ?? ""));
  const blok = semuaBlok[0];
  if (!blok) continue;
  const banyak = semuaBlok.length > 1;

  // Giliran per blok; `kunci` = pemilik suara (blok + penutur), `gaya` per blok.
  const turn = semuaBlok.flatMap((b, bi) => {
    const t = giliran(b.lines);
    // Beberapa naskah dalam satu MP3: narator membacakan judulnya sebagai penanda.
    if (banyak && b.title) t.unshift({ penutur: NARATOR, teks: polos(b.title) });
    const bicara = new Set(t.map((x) => x.penutur).filter((p) => p !== NARATOR));
    const g = bicara.size > 1 ? GAYA.dialog : GAYA.monolog;
    return t.map((x) => ({
      ...x,
      kunci: x.penutur === NARATOR ? NARATOR : `${bi}|${x.penutur}`,
      judul: String(b.title ?? "").toLowerCase(),
      gaya: x.penutur === NARATOR ? GAYA.narator : g,
    }));
  });
  const penutur = [...new Set(turn.map((t) => t.penutur).filter(Boolean))];
  const huruf = turn.reduce((a, t) => a + t.teks.length, 0);
  console.log(`\n${f} · ${turn.length} giliran · ${huruf} huruf · penutur: ${penutur.join(", ") || "(tanpa nama)"}`);

  if (blok.audio && !ULANG) {
    console.log(`  → sudah ada audio (${blok.audio}) — lewati, pakai --ulang untuk menimpa`);
    dilewati++;
    continue;
  }

  // Suara per (blok, penutur): peta blok → peta penutur → rotasi yang belum terpakai.
  const suara = new Map();
  const pemilik = [...new Map(turn.map((t) => [t.kunci, t])).values()];
  for (const t of pemilik) {
    const pilih = SUARA_BLOK[`${t.judul}|${t.penutur.toLowerCase()}`] ?? SUARA_MODUL[t.penutur.toLowerCase()] ?? SUARA_PENUTUR[t.penutur.toLowerCase()];
    if (pilih) suara.set(t.kunci, pilih);
  }
  for (const t of pemilik) {
    if (suara.has(t.kunci)) continue;
    const sisa = ROTASI.find((v) => ![...suara.values()].includes(v)) ?? ROTASI[0];
    suara.set(t.kunci, sisa);
    console.log(`  ⚠️  penutur "${t.penutur}" belum ada di SUARA_PENUTUR — dipakai "${sisa}"`);
  }
  for (const t of pemilik) console.log(`  ${banyak && t.penutur !== NARATOR ? `[${t.kunci.split("|")[0]}] ` : ""}${t.penutur} → ${suara.get(t.kunci)}`);

  const potongan = turn.flatMap((t) => potong(t.teks).map((teks) => ({ teks, voice: suara.get(t.kunci) ?? ROTASI[0], gaya: t.gaya })));
  console.log(`  ${potongan.length} panggilan TTS`);
  if (KERING) continue;

  const bagian = [];
  for (const [i, p] of potongan.entries()) {
    if (LOKAL_GOOGLE && GAYA_LAIN) { bagian.push(await ttsGoogle(p.teks, p.voice)); process.stdout.write(`\r  TTS ${i + 1}/${potongan.length}`); continue; }
    const url = await ttsPotong(p.teks, p.voice, p.gaya);
    const jalur = jalurBucket(url);
    if (jalur) sampah.push(jalur);
    bagian.push(await unduh(url));
    process.stdout.write(`\r  TTS ${i + 1}/${potongan.length}`);
  }
  const mp3 = Buffer.concat(bagian);
  const jalurAkhir = `ebook/${slug}/unit-${String(no).padStart(2, "0")}.mp3`;
  const { error } = await sb.storage.from(BUCKET)
    .upload(jalurAkhir, mp3, { contentType: "audio/mpeg", upsert: true, cacheControl: "3600" });
  if (error) throw new Error(`unggah ${jalurAkhir} gagal: ${error.message}`);
  const publik = `${URL_SB}/storage/v1/object/public/${BUCKET}/${jalurAkhir}`;
  tulisAudio(`${DIR}/${f}`, publik, blok.title);
  console.log(`\n  ✓ ${jalurAkhir} (${Math.round(mp3.length / 1024)} KB) → ${f} dapat "audio"`);
  dibuat++;
}

/* Potongan mentahnya sudah ikut tergabung di berkas akhir — yang tertinggal di
   `simulations/` cuma sisa kerja, dan bucket audio LMS dipakai bersama fitur
   lain. Dibersihkan sebaik-bisa: gagal hapus bukan alasan menggagalkan hasil. */
if (sampah.length && sb) {
  const { error } = await sb.storage.from(BUCKET).remove(sampah);
  console.log(error ? `⚠️  ${sampah.length} potongan sementara gagal dibersihkan: ${error.message}`
    : `✓ ${sampah.length} potongan sementara dibersihkan`);
}

console.log(`\n${dibuat} naskah dapat audio · ${dilewati} dilewati${KERING ? " · (kering: tak ada panggilan)" : ""}`);
if (dibuat) console.log("Rakit ulang modulnya: node scripts/build-ebook-pdf.mjs " + slug);
