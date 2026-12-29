// [ling-lms-quiz-tts-v1] Google Cloud TTS on-demand untuk teks opsi kuis.
// Server-side biar service-account key ga ke-expose ke client. Voice config disamain
// dengan audio vocab (gen-vietnam-audio.mjs): vi-VN, Chirp3-HD (auto-pick / TTS_VOICE), MP3.
//
// Kredensial (urut prioritas):
//   1. process.env.GOOGLE_TTS_CREDENTIALS_JSON  — isi JSON service account (buat deploy/Vercel)
//   2. process.env.GOOGLE_APPLICATION_CREDENTIALS — path ke file JSON
//   3. ~/linguo-audio-gen/linguo-tts-key.json     — fallback dev lokal
//
// [tts-cepat-v1] Dua hal yang bikin rute ini terasa lambat di reader e-book —
// diukur di produksi 21 Agu 2026, balasan CACHE HIT tetap 0,9–2,9 detik:
//   1. token OAuth diambil SEBELUM cache dilihat, jadi tiap kontainer baru
//      membayar satu perjalanan ke Google walau mp3-nya sudah ada;
//   2. tiap ketukan selalu membangunkan fungsi serverless (dingin: 7–20 detik).
// (1) dibereskan di bawah — token baru diambil kalau memang harus menyintesis.
// (2) dibereskan lewat GET yang boleh disimpan CDN + jalur langsung ke Storage
//     di klien (lihat src/lib/ebookTts.ts).
import { batasLaju, ipPemanggil } from "@/lib/rateLimit"; // [rate-limit-v1]
import { NextRequest, NextResponse, after } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";
import { readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  AZURE_FORMAT, AZURE_VOICES, BATAS_TEKS_TTS, BUCKET_TTS, ESPEAK_VOICES, GEMINI_VOICES, bersihkanTeksTts,
  jalurCacheTts, kodeDasarTts, localeAksen, localeChirp, namaVoiceGoogle, namaVoicePersona, penyediaTts, personaSuara, MODEL_KIDS, localeKids, personaKids, voiceKunciTts, pendekKeGoogleTts, personaPendekKeGoogle,
} from "@/lib/ttsVoice";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LANG_CODE = "vi-VN";
const ENCODING = "MP3";
const TOKEN_URI = "https://oauth2.googleapis.com/token";

/* Audio untuk (voice + teks) yang sama tidak pernah berubah, jadi balasannya
   boleh disimpan selamanya — di browser siswa maupun di CDN Vercel. Header
   inilah yang membuat ketukan kedua (siswa mana pun, perangkat mana pun di POP
   yang sama) tak lagi membangunkan fungsi ini. Hanya untuk GET: browser tak
   pernah menyimpan balasan POST. */
const SETAHUN = "public, max-age=31536000, s-maxage=31536000, immutable";
const HEADER_ABADI = {
  "Cache-Control": SETAHUN,
  "CDN-Cache-Control": SETAHUN,
  "Vercel-CDN-Cache-Control": SETAHUN,
};

type SA = { client_email: string; private_key: string; token_uri?: string };

let _sa: SA | null = null;
function loadCreds(): SA {
  if (_sa) return _sa;
  let raw: string | null = null;
  if (process.env.GOOGLE_TTS_CREDENTIALS_JSON) {
    raw = process.env.GOOGLE_TTS_CREDENTIALS_JSON;
  } else {
    const p =
      process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      path.join(os.homedir(), "linguo-audio-gen", "linguo-tts-key.json");
    raw = readFileSync(p, "utf8");
  }
  const j = JSON.parse(raw);
  // private_key dari env bisa punya "\n" literal — normalisasi ke newline asli
  _sa = { client_email: j.client_email, private_key: String(j.private_key).replace(/\\n/g, "\n"), token_uri: j.token_uri };
  return _sa;
}

// ---- OAuth access token via JWT bearer (di-cache sampai mendekati expiry) ----
let _token: { value: string; exp: number } | null = null;
async function getAccessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (_token && _token.exp - 60 > now) return _token.value;
  const sa = loadCreds();
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const header = b64({ alg: "RS256", typ: "JWT" });
  const claim = b64({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/cloud-platform",
    aud: sa.token_uri || TOKEN_URI,
    iat: now,
    exp: now + 3600,
  });
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const sig = signer.sign(sa.private_key).toString("base64url");
  const assertion = `${header}.${claim}.${sig}`;

  const res = await fetch(sa.token_uri || TOKEN_URI, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!res.ok) throw new Error(`token exchange failed: ${res.status}`);
  const j = await res.json();
  _token = { value: j.access_token, exp: now + (j.expires_in || 3600) };
  return _token.value;
}

/* ── Azure Speech (bahasa minoritas) ───────────────────────────────────────
   [tts-azure-minoritas-v1] Google tak punya suara untuk Irlandia/Lao/Khmer/
   Myanmar/Uzbek/Persia/Georgia, dan untuk Islandia/Basque cuma suara Standard
   yang kaku; Jawa/Sunda/Mongolia/Pashto selama ini dipinjamkan ke suara bahasa
   lain. Azure punya suara neural asli untuk semuanya (peta di AZURE_VOICES).

   REST-nya sederhana: kunci langganan langsung di header, tak perlu tukar
   token. Tier gratis F0 = 500 ribu karakter/bulan — jauh di atas pemakaian
   reader yang tiap frasanya cuma disintesis SEKALI seumur hidup (cache bersama
   di bawah). Env: AZURE_SPEECH_KEY + AZURE_SPEECH_REGION (mis. southeastasia).

   Tanpa kunci, bahasa Azure yang punya cadangan Google (CHIRP_LOCALES) tetap
   berbunyi lewat suara lamanya — disimpan di bawah NAMA GOOGLE-nya, supaya
   begitu kunci dipasang cache Azure dimulai bersih. Yang tak punya cadangan
   (ga, lo, km, my, uz, fa, ka) dibalas 503 → klien jatuh ke suara browser. */
const AZURE_KEY = process.env.AZURE_SPEECH_KEY || "";
const AZURE_REGION = process.env.AZURE_SPEECH_REGION || "";
const azureSiap = () => !!(AZURE_KEY && AZURE_REGION);

const escXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** base64 mp3 dari Azure, atau lempar Error berisi status + potongan balasan. */
async function sintesisAzure(locale: string, voice: string, text: string): Promise<string> {
  const ssml =
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${locale}">` +
    `<voice name="${voice}">${escXml(text)}</voice></speak>`;
  const res = await fetch(`https://${AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": AZURE_KEY,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": AZURE_FORMAT,
      "User-Agent": "linguo-tts",
    },
    body: ssml,
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`azure ${res.status}: ${detail.slice(0, 300)}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (!buf.length) throw new Error("azure: balasan kosong");
  return buf.toString("base64");
}

/* [tts-kata-lepas-v1] Suara Google SATU bahasa untuk kata lepas di sebuah locale:
   Neural2 → Wavenet → Standard, perempuan dulu (selaras Kore). Dicari sekali per
   kontainer; null = tak ada (kata tetap pakai Chirp). */
const _voiceKata = new Map<string, Promise<string | null>>();
// [tts-persona-kata-v1] Speaker Chirp berjenis pria → suara satu bahasa PRIA.
const SPEAKER_PRIA = /-Chirp3-HD-(Charon|Puck|Algenib|Fenrir|Orus|Enceladus|Iapetus|Umbriel|Algieba|Alnilam|Rasalgethi|Achird|Zubenelgenubi|Sadachbia|Sadaltager|Schedar)$/;
function voiceKata(locale: string, token: string, pria = false): Promise<string | null> {
  const kunciPeta = pria ? `${locale}|pria` : locale;
  let p = _voiceKata.get(kunciPeta);
  if (!p) {
    p = (async () => {
      const res = await fetch(`https://texttospeech.googleapis.com/v1/voices?languageCode=${encodeURIComponent(locale)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`voices ${res.status}`);
      const j = await res.json().catch(() => ({}));
      const peringkat = (n: string) => (/-Neural2-/.test(n) ? 0 : /-Wavenet-/.test(n) ? 1 : /-Standard-/.test(n) ? 2 : 9);
      const calon = ((j.voices || []) as Array<{ name?: string; ssmlGender?: string; languageCodes?: string[] }>)
        .filter((v) => v.name && (v.languageCodes || []).includes(locale) && peringkat(v.name) < 9)
        .sort((a, b) => peringkat(a.name!) - peringkat(b.name!)
          || (a.ssmlGender === (pria ? "MALE" : "FEMALE") ? 0 : 1) - (b.ssmlGender === (pria ? "MALE" : "FEMALE") ? 0 : 1)
          || a.name!.localeCompare(b.name!));
      return calon[0]?.name ?? null;
    })().catch(() => { _voiceKata.delete(kunciPeta); return null; });
    _voiceKata.set(kunciPeta, p);
  }
  return p;
}

// ---- resolve voice sekali (TTS_VOICE override, atau auto-pick Chirp3-HD pertama) ----
let _voice: string | null = null;
async function resolveVoice(token: string): Promise<string> {
  if (_voice) return _voice;
  if (process.env.TTS_VOICE) {
    _voice = process.env.TTS_VOICE;
    return _voice;
  }
  const res = await fetch(
    `https://texttospeech.googleapis.com/v1/voices?languageCode=${LANG_CODE}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const j = await res.json().catch(() => ({}));
  const voices: any[] = j.voices || [];
  const chirp = voices.find((v) => /Chirp3-HD/i.test(v.name || ""));
  const name: string = (chirp || voices[0])?.name || "vi-VN-Wavenet-A";
  _voice = name;
  return name;
}

/* ── cache bersama (Supabase Storage) ──────────────────────────────────────
   [tts-cache-bersama-v1] Chirp ditagih PER KARAKTER, dan permintaan yang masuk
   ke rute ini sangat berulang: satu kata di modul e-book diketuk berkali-kali
   oleh siswa yang sama, dan modul yang sama dibaca ratusan siswa. Klien punya
   cache sendiri (memori + Cache API), tapi itu per PERANGKAT — siswa berikutnya
   tetap memicu sintesis baru.

   Simpanan di sini dipakai BERSAMA: satu frasa disintesis sekali, lalu semua
   pemanggil berikutnya — kuis, Watch and Learn, reader e-book, siswa mana pun —
   mengambil mp3 yang sama. Kuncinya ikut nama voice, jadi ganti suara tidak
   menyajikan audio lama. Nama berkasnya dihitung di src/lib/ttsVoice.ts karena
   klien pun menghitungnya sendiri.

   Best-effort total: bucket belum ada, kredensial kosong, atau storage error →
   jalan terus ke Google seperti sebelumnya. Cache yang gagal tidak boleh
   membuat suara ikut gagal. */
function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

const jalurCache = (voice: string, text: string) =>
  jalurCacheTts(voice, crypto.createHash("sha256").update(`${voice}|${text}`).digest("hex"));

async function dariCache(jalur: string): Promise<string | null> {
  const sb = admin();
  if (!sb) return null;
  try {
    const { data, error } = await sb.storage.from(BUCKET_TTS).download(jalur);
    if (error || !data) return null;
    return Buffer.from(await data.arrayBuffer()).toString("base64");
  } catch {
    return null;
  }
}

async function keCache(jalur: string, base64: string) {
  const sb = admin();
  if (!sb) return;
  const isi = Buffer.from(base64, "base64");
  const opsi = { contentType: "audio/mpeg", upsert: true, cacheControl: "31536000" };
  try {
    const { error } = await sb.storage.from(BUCKET_TTS).upload(jalur, isi, opsi);
    // Bucket-nya belum pernah dibuat (deploy baru / project lain): bikin sekali,
    // privat, lalu coba sekali lagi. Kalau tetap gagal — biarkan, sekadar cache.
    if (error && /bucket/i.test(error.message || "")) {
      await sb.storage.createBucket(BUCKET_TTS, { public: false }).catch(() => {});
      await sb.storage.from(BUCKET_TTS).upload(jalur, isi, opsi);
    } else if (error) {
      // [tts-cache-kata-v2] Jangan diam: cache yang tak pernah terisi = semua klik lambat.
      console.warn("[tts] gagal simpan cache:", jalur, String(error.message || "").slice(0, 120));
    }
  } catch {
    /* diam */
  }
}

/* [tts-senyap-v1] Chirp SESEKALI membalas kata pendek (Denmark: bil, bog, se)
   dengan mp3 senyap ±0,3–0,4 dtk (1,3–1,5 KB; kata asli terpendek ≥2,4 KB).
   Mintanya diulang biasanya sudah benar. Simpanan sekecil itu dianggap tak ada
   (disintesis ulang & ditimpa), dan hasil senyap tak pernah disimpan/di-CDN-kan. */
const BATAS_SENYAP = 1800;
const senyap = (b64: string) => Buffer.from(b64, "base64").length < BATAS_SENYAP;

/** Balasan rute ini: `abadi` menandai isi yang boleh disimpan CDN/browser. */
type Hasil = { status: number; body: Record<string, unknown>; abadi?: boolean };

async function sintesis(teksMentah: unknown, langMentah: unknown, suaraMentah?: unknown, aksenMentah?: unknown, ip?: string, paksaGoogle = false): Promise<Hasil> {
  const text = bersihkanTeksTts(String(teksMentah || "")).slice(0, BATAS_TEKS_TTS);
  if (!text) return { status: 400, body: { error: "text kosong" } };

  // [watch-tts-chirp-v1] Kalau client kirim `lang` (mis. "es"), pakai voice Chirp
  // 3 HD sesuai bahasa itu. Tanpa `lang` → perilaku lama (kuis vi-VN) tetap utuh.
  const langRaw = typeof langMentah === "string" ? langMentah.trim().toLowerCase() : "";
  // [tts-portugis-portugal-v1] "pt-pt" (Portugis Portugal) tetap utuh, bukan "pt" Brasil.
  const langBase = kodeDasarTts(langRaw);
  let penyedia = langBase ? penyediaTts(langBase) : null;

  // [watch-tts-chirp-v2] Bahasa dikirim tapi tak ada di peta (mis. am):
  // JANGAN jatuh ke voice vi-VN (kedengaran bahasa Vietnam!) — balas 422 supaya
  // client fallback ke Web Speech browser.
  if (langBase && !penyedia) {
    return { status: 422, body: { error: `lang tidak didukung: ${langBase}` } };
  }
  // [tts-anak-v2] Dek Kids → Gemini TTS untuk semua bahasa, sebelum penyedia lain.
  const kids = langBase && !paksaGoogle ? personaKids(typeof suaraMentah === "string" ? suaraMentah : null) : null;
  if (kids) {
    const voiceKids = namaVoicePersona(langBase, kids.id) as string;
    const jalurKids = jalurCache(voiceKids, text);
    const ada = await dariCache(jalurKids);
    if (ada && !senyap(ada)) return { status: 200, body: { audioContent: ada, cached: true }, abadi: true };
    if (ip && !(await batasLaju(`tts:${ip}`, 3600, 400))) {
      return { status: 429, body: { error: "Terlalu banyak permintaan suara — coba lagi nanti." } };
    }
    try {
      const { sintesisGeminiKids } = await import("@/lib/ttsGemini");
      const audioContent = await sintesisGeminiKids(MODEL_KIDS, kids, text, localeKids(langBase) as string);
      after(() => keCache(jalurKids, audioContent));
      return { status: 200, body: { audioContent }, abadi: true };
    } catch (e: any) {
      // Kuota/kredit Gemini habis → suara biasa supaya kelas tak bisu. Tidak disimpan CDN
      // maupun klien (`sementara`), jadi klik berikutnya mencoba Gemini lagi.
      console.warn("[tts] gemini kids gagal, pakai cadangan:", String(e?.message || e).slice(0, 160));
      const h = await sintesis(teksMentah, langMentah, kids.cadangan, aksenMentah);
      return { status: h.status, body: { ...h.body, sementara: true } };
    }
  }
  // Bahasa Azure tapi kuncinya belum terpasang: turun ke suara Google lama
  // kalau ada; kalau tidak, 503 (bukan 422 — bahasanya didukung, servernya
  // yang belum siap) supaya klien tetap jatuh ke suara browser.
  if (penyedia === "azure" && (paksaGoogle || !azureSiap())) {
    if (!localeChirp(langBase)) {
      return { status: 503, body: { error: `AZURE_SPEECH_KEY belum dipasang; ${langBase} butuh Azure` } };
    }
    penyedia = "google";
  }

  // [tts-turki-gemini-v1] Gemini gagal → bahasa yang punya Chirp (tr, sv) turun ke Google.
  const geminiKeGoogle = penyedia === "gemini" && paksaGoogle && !!localeChirp(langBase);
  // [tts-gemini-kata-v2] Kata/frasa pendek tr/sv → suara Google SATU bahasa (lihat voiceKunciTts).
  const kataKeGoogle = penyedia === "gemini" && (!suaraMentah || personaPendekKeGoogle(langBase)) && !!localeChirp(langBase) && pendekKeGoogleTts(langBase, text);
  if (geminiKeGoogle || kataKeGoogle) penyedia = "google";

  // ⚠️ Token OAuth SENGAJA tidak diambil di sini. Untuk bahasa ber-Chirp, nama
  // voice-nya bisa dihitung tanpa memanggil Google sama sekali — dan kalau
  // mp3-nya sudah ada di cache, seluruh perjalanan ke Google jadi mubazir.
  // Jalur lawas (tanpa `lang`) tetap butuh token karena voice-nya ditanyakan.
  const espeak = penyedia === "espeak" ? ESPEAK_VOICES[langBase] : null;
  const azure = penyedia === "azure" ? AZURE_VOICES[langBase] : null;
  const gemini = penyedia === "gemini" ? GEMINI_VOICES[langBase] : null; // [tts-kazakh-gemini-v1]
  // [tts-persona-v1] voice=<persona> (pria/wanita/remaja-pa/…; "2" = Charon lama)
  // + aksen=<us|gb|au|…> → speaker & locale Chirp lain. Tak dikenal → suara biasa.
  const aksen = typeof aksenMentah === "string" ? aksenMentah.slice(0, 8) : null;
  const persona = typeof suaraMentah === "string" ? suaraMentah.slice(0, 16) : null;
  // Cadangan Gemini: namaVoicePersona memberi nama voice Gemini, jadi nama Chirp-nya dirakit di sini.
  const voicePersona = geminiKeGoogle || kataKeGoogle
    ? (personaSuara(persona) ? `${localeChirp(langBase)}-Chirp3-HD-${personaSuara(persona)!.speaker}` : null)
    : penyedia === "google" ? namaVoicePersona(langBase, persona, aksen) : null;
  // [tts-gemini-persona-v1] Gemini: persona pria/remaja → speaker & folder cache sendiri.
  const geminiPersona = gemini ? namaVoicePersona(langBase, persona) : null;
  const geminiSpeaker = geminiPersona ? (personaSuara(persona)?.speaker ?? gemini!.speaker) : gemini?.speaker;
  const chirpLocale = penyedia === "google"
    ? (voicePersona ? localeAksen(langBase, aksen) : localeChirp(langBase))
    : null;
  const languageCode = azure?.locale ?? chirpLocale ?? LANG_CODE;
  const voice = espeak
    ? espeak.voice
    : gemini
      ? (geminiPersona ?? gemini.voice)
    : azure
      ? azure.voice
      : chirpLocale
        ? (voicePersona ?? (namaVoiceGoogle(langBase) as string))
        : await resolveVoice(await getAccessToken());

  // [tts-kata-lepas-v1] Kata lepas → kunci `<voice>-kata` + suara satu bahasa (lihat ttsVoice.ts).
  const kunciVoice = chirpLocale || gemini ? voiceKunciTts(langBase, text, voice) : voice; // gemini: [tts-gemini-kata-v1]
  const kataLepas = kunciVoice !== voice;
  // Sudah pernah disintesis? Balas dari simpanan — nol karakter ditagih.
  const jalur = jalurCache(kunciVoice, text);
  // [tts-klik-pertama-v1] Token Google diminta BERSAMAAN dengan pemeriksaan
  // cache, bukan sesudahnya: cache miss di kontainer yang belum punya token
  // dulu membayar dua perjalanan berurutan (Storage, lalu OAuth) sebelum
  // Chirp disentuh. Kalau cache-nya ternyata ada, token yang telanjur diminta
  // cuma mengisi simpanan kontainer — tak ada yang ditagih.
  const tokenAwal = chirpLocale ? getAccessToken().catch(() => null) : null;
  const tersimpan = await dariCache(jalur);
  if (tersimpan && !(chirpLocale && senyap(tersimpan))) return { status: 200, body: { audioContent: tersimpan, cached: true }, abadi: true };

  /* [rate-limit-v1] Audit 9 Nov 2026: route ini tanpa login & tanpa batas — bot bisa
     menyedot kredit Chirp/Azure (ditagih per karakter). Hanya sintesis BARU (cache
     miss, bukan eSpeak gratis) yang dihitung: 400 per jam per IP. 429 → klien jatuh
     ke suara browser seperti saat server gagal. */
  if (!espeak && ip && !(await batasLaju(`tts:${ip}`, 3600, 400))) {
    return { status: 429, body: { error: "Terlalu banyak permintaan suara — coba lagi nanti." } };
  }

  // [tts-latin-espeak-v1] Disintesis di kontainer ini sendiri — tanpa kunci,
  // tanpa tagihan per karakter. Modulnya dimuat dinamis supaya 23 MB data
  // eSpeak cuma dibaca kontainer yang memang pernah melayani bahasa ini.
  if (espeak) {
    let audioContent: string;
    try {
      const { sintesisEspeak } = await import("@/lib/ttsEspeak");
      audioContent = await sintesisEspeak(espeak.espeak, text);
    } catch (e: any) {
      return { status: 502, body: { error: "tts failed", detail: String(e?.message || e).slice(0, 300) } };
    }
    after(() => keCache(jalur, audioContent));
    return { status: 200, body: { audioContent }, abadi: true };
  }

  // [tts-kazakh-gemini-v1] Bahasa tanpa suara Google/Azure (Kazakh) → Gemini TTS.
  if (gemini) {
    let audioContent: string;
    try {
      const { sintesisGemini, sintesisGeminiPria, speakerPria } = await import("@/lib/ttsGemini");
      if (speakerPria(geminiSpeaker as string)) {
        // [tts-pria-terukur-v1] Nadanya tetap setinggi wanita → suara pria Google (kalau bahasanya punya).
        const pria = await sintesisGeminiPria(gemini.model, geminiSpeaker as string, text, gemini.locale);
        audioContent = pria.audio;
        if (!pria.lolos && localeChirp(langBase)) {
          const h = await sintesis(teksMentah, langMentah, suaraMentah, aksenMentah, undefined, true);
          if (h.status === 200 && h.body.audioContent) audioContent = h.body.audioContent as string;
        }
      } else audioContent = await sintesisGemini(gemini.model, geminiSpeaker as string, text, gemini.locale, kataLepas);
    } catch (e: any) {
      // [tts-turki-gemini-v1] Suara cadangan: diputar, tapi tak disimpan CDN/klien (`sementara`).
      if (localeChirp(langBase)) {
        console.warn("[tts] gemini gagal, turun ke google:", String(e?.message || e).slice(0, 160));
        const h = await sintesis(teksMentah, langMentah, suaraMentah, aksenMentah, undefined, true);
        return { status: h.status, body: { ...h.body, sementara: true } };
      }
      return { status: 502, body: { error: "tts failed", detail: String(e?.message || e).slice(0, 300) } };
    }
    after(() => keCache(jalur, audioContent));
    return { status: 200, body: { audioContent }, abadi: true };
  }

  if (azure) {
    let audioContent: string;
    try {
      audioContent = await sintesisAzure(azure.locale, azure.voice, text);
    } catch (e: any) {
      /* [tts-azure-gagal-ke-google-v1] 23 Nov 2026: kunci Azure prod ditolak (401) →
         Hebrew di kuis siswa & Meet bisu total ("Putar audio" tak bunyi). Bahasa
         Azure yang punya locale Chirp turun ke suara Google, bukan 502. `ip`
         tak diteruskan supaya batas laju tak terhitung dua kali. */
      if (localeChirp(langBase)) {
        console.warn("[tts] azure gagal, turun ke google:", String(e?.message || e).slice(0, 120));
        return sintesis(teksMentah, langMentah, suaraMentah, aksenMentah, undefined, true);
      }
      return { status: 502, body: { error: "tts failed", detail: String(e?.message || e).slice(0, 300) } };
    }
    // Lewat after() — alasannya sama dengan jalur Google di bawah.
    after(() => keCache(jalur, audioContent));
    return { status: 200, body: { audioContent }, abadi: true };
  }

  const token = (await tokenAwal) ?? (await getAccessToken());
  const voiceSintesis = kataLepas ? ((await voiceKata(languageCode, token, SPEAKER_PRIA.test(voice))) ?? voice) : voice;
  // [tts-senyap-v1] Senyap → ulang dengan variasi kecil (kapital, tanda baca):
  // hasil Chirp untuk kata lepas acak — "ja" senyap, "Ja" bersuara, "ja!" bersuara.
  const kapital = text.charAt(0).toLocaleUpperCase() + text.slice(1);
  const coba = [...new Set([text, text, kapital, `${text}!`, `${kapital}.`])];
  let j: { audioContent?: string } = {};
  for (const t of coba) {
    const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text: t },
        voice: { languageCode, name: voiceSintesis },
        audioConfig: { audioEncoding: ENCODING },
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return { status: 502, body: { error: "tts failed", detail: detail.slice(0, 300) } };
    }
    j = await res.json();
    if (!chirpLocale || !j.audioContent || !senyap(j.audioContent)) break;
  }
  // Tetap senyap sesudah semua percobaan: kirim apa adanya, tapi jangan disimpan.
  if (j.audioContent && chirpLocale && senyap(j.audioContent)) return { status: 200, body: { audioContent: j.audioContent } };
  // [tts-klik-pertama-v1] Unggahan ke cache bersama TIDAK lagi ditunggu di
  // depan balasan: siswa yang mengetuk tak perlu ikut menanti Storage (0,2–0,6
  // detik). Dulu sengaja ditunggu karena fungsi serverless bisa dimatikan
  // begitu balasan terkirim, dan unggahan yang terpotong = cache yang tak
  // pernah isi — `after()` dari next/server persis menutup celah itu: Vercel
  // menahan kontainernya sampai pekerjaan di dalamnya selesai.
  if (j.audioContent) { const isi = j.audioContent as string; after(() => keCache(jalur, isi)); }
  // [ling-lms-quiz-tts-v2] balikin base64 apa adanya dari Google → client decode (atob→Uint8Array→Blob).
  // Lebih robust dari body biner di Next route handler, dan match pola decode di client.
  return { status: 200, body: { audioContent: j.audioContent }, abadi: true };
}

/* [pustaka-pengajar-tts-v1] Dashboard pengajar (teach.linguo.id) itu SPA Vite di
   repo lain — ia tak punya rute TTS sendiri, jadi reader modulnya memanggil rute
   ini lintas asal. Yang diizinkan cuma asal milik Linguo: rute ini menagih Chirp
   per karakter, jadi membukanya untuk semua orang sama dengan membuka tagihan.
   Ketukan yang mp3-nya sudah ada tak pernah sampai ke sini — klien mengambilnya
   langsung dari CDN Storage (lihat dariCdn di src/lib/ebookTts.ts). */
const ASAL_BOLEH = [
  /^https:\/\/teach\.linguo\.id$/,
  /^https:\/\/([a-z0-9-]+\.)?linguo\.id$/,
  /^https:\/\/linguo-admin-dashboard[a-z0-9-]*\.vercel\.app$/,
  /^http:\/\/localhost:\d+$/,
];

function headerAsal(req: NextRequest): Record<string, string> {
  const asal = req.headers.get("origin") || "";
  if (!asal || !ASAL_BOLEH.some((p) => p.test(asal))) return {};
  // Vary WAJIB: tanpa itu CDN bisa menyajikan balasan ber-ACAO satu asal kepada
  // asal lain (atau sebaliknya, balasan tanpa ACAO ke pemanggil lintas asal).
  return { "Access-Control-Allow-Origin": asal, Vary: "Origin" };
}

function balas(h: Hasil, boleh_cdn: boolean, cors: Record<string, string> = {}) {
  return NextResponse.json(h.body, {
    status: h.status,
    headers: {
      ...(h.abadi && boleh_cdn ? HEADER_ABADI : { "Cache-Control": "no-store" }),
      ...cors,
    },
  });
}

export async function OPTIONS(req: NextRequest) {
  const cors = headerAsal(req);
  return new NextResponse(null, {
    status: 204,
    headers: Object.keys(cors).length
      ? { ...cors, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Access-Control-Max-Age": "86400" }
      : {},
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    // POST tak pernah disimpan browser/CDN — headernya sekadar tak menghalangi.
    return balas(await sintesis(body?.text, body?.lang, body?.voice, body?.aksen, ipPemanggil(req.headers)), false, headerAsal(req));
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "internal error" }, { status: 500 });
  }
}

/* [tts-cepat-v1] Bentuk GET dari rute yang sama: satu-satunya bedanya, balasan
   yang berhasil boleh disimpan CDN Vercel + cache browser selama setahun. Kata
   yang sudah pernah diketuk siapa pun di POP yang sama tak lagi membangunkan
   fungsi ini — 1,5 detik jadi puluhan milidetik. */
/* [tts-klik-pertama-v1] Pemanasan. Klik pertama di reader yang mp3-nya belum
   ada di cache bersama dulu menanggung TIGA hal berurutan: membangunkan
   kontainer Vercel yang dingin (7–20 detik), menukar JWT jadi token OAuth
   Google, baru Chirp. Reader kini memanggil `?warm=1` begitu dibuka (dan
   tiap beberapa menit selama terbuka, lihat jagaHangatTts di ebookTts.ts):
   kontainernya sudah bangun DAN tokennya sudah di tangan sebelum kata pertama
   diketuk. Tanpa teks, tanpa sintesis, tanpa karakter yang ditagih. Balasannya
   204 no-store — jangan sampai CDN menyajikannya dan pemanasannya tak pernah
   sampai ke fungsi. */
async function hangatkan(): Promise<void> {
  await Promise.allSettled([
    getAccessToken(),
    // Membangunkan klien Storage sekalian — bukan permintaan jaringan, cuma
    // supaya modul supabase-js sudah termuat di kontainer ini.
    Promise.resolve(admin()),
  ]);
}

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams;
    if (q.get("warm")) {
      await hangatkan();
      return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store", ...headerAsal(req) } });
    }
    return balas(await sintesis(q.get("text"), q.get("lang"), q.get("voice"), q.get("aksen"), ipPemanggil(req.headers)), true, headerAsal(req));
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "internal error" }, { status: 500 });
  }
}
