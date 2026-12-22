/**
 * [tts-gemini-flash-lite-v1] 23 Des 2026 — TTS baku Linguo untuk audio buatan skrip:
 * Google Gemini `gemini-3.8-flash-lite-tts` (keputusan owner: "selalu pakai Google TTS
 * Flash Lite 3.8"; kredit OpenAI TTS habis 22 Des). Dipakai oleh
 * `scripts/ebook-transkrip-audio.mjs` dan pembangun audio Simulasi Tes.
 *
 * Catatan model:
 *  - Model mendeteksi bahasa dari teksnya sendiri — kirim TEKS POLOS. Instruksi gaya
 *    ("Say slowly: …") kadang ikut DIBACAKAN, jadi tidak dipakai.
 *  - Balasannya kadang WAV utuh (RIFF), kadang PCM mentah L16 24 kHz → keduanya
 *    dinormalkan ke PCM lewat ffmpeg sebelum digabung.
 *
 * Pemakaian sebagai modul:
 *   import { ttsGemini, gabungMp3, SUARA_GEMINI } from "./lib/tts-gemini.mjs";
 * Pemakaian CLI (naskah → satu MP3):
 *   node scripts/lib/tts-gemini.mjs naskah.json keluar.mp3
 *   naskah.json = { "voices": {"Man":"Charon","Woman":"Kore"}, "lines": [{"speaker":"Man","text":"…"}, …],
 *                   "jeda": 0.6, "tempo": 1.0 }
 *   Baris tanpa speaker dibacakan "Narrator". Tempo < 1 memperlambat (ffmpeg atempo).
 * Env: GEMINI_API_KEY (dibaca juga dari .env.local repo landing).
 */
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

export const MODEL_TTS = process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-lite-tts";
const RATE = 24000;

function muatKunci() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  const akar = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
  for (const f of [".env.local", `${process.env.HOME}/linguo-landing/.env.local`]) {
    const p = f.startsWith("/") ? f : `${akar}/${f}`;
    if (!existsSync(p)) continue;
    const m = readFileSync(p, "utf8").match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\n]+)/m);
    if (m) return (process.env.GEMINI_API_KEY = m[1].trim());
  }
  throw new Error("GEMINI_API_KEY tak ditemukan (env atau .env.local)");
}

/** Nama suara lama OpenAI → suara Gemini yang setara (laki/perempuan tetap). */
export const SUARA_GEMINI = {
  alloy: "Leda", nova: "Kore", shimmer: "Zephyr", coral: "Aoede", sage: "Aoede",
  onyx: "Charon", echo: "Orus", ash: "Puck", fable: "Fenrir",
};
/** Suara bawaan penutur generik naskah ujian. */
export const SUARA_PENUTUR_BAKU = {
  man: "Charon", woman: "Kore", speaker: "Aoede", model: "Puck", narrator: "Leda",
  student: "Puck", teacher: "Kore", announcer: "Leda",
};
export const SUARA_VALID = new Set(["Kore", "Aoede", "Leda", "Zephyr", "Puck", "Charon", "Orus", "Fenrir",
  "Achernar", "Achird", "Algenib", "Algieba", "Alnilam", "Autonoe", "Callirrhoe", "Despina", "Enceladus",
  "Erinome", "Gacrux", "Iapetus", "Laomedeia", "Pulcherrima", "Rasalgethi", "Sadachbia", "Sadaltager",
  "Schedar", "Sulafat", "Umbriel", "Vindemiatrix", "Zubenelgenubi"]);
export const suaraGemini = (v) => (SUARA_VALID.has(v) ? v : SUARA_GEMINI[String(v).toLowerCase()] ?? "Kore");

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

/** Bytes audio (WAV atau PCM mentah) → PCM s16le mono 24 kHz, opsional diperlambat. */
function kePcm(buf, tempo = 1) {
  const wav = buf.subarray(0, 4).toString("latin1") === "RIFF";
  const args = ["-v", "error", ...(wav ? [] : ["-f", "s16le", "-ar", String(RATE), "-ac", "1"]), "-i", "pipe:0",
    ...(tempo !== 1 ? ["-filter:a", `atempo=${tempo}`] : []), "-f", "s16le", "-ar", String(RATE), "-ac", "1", "pipe:1"];
  const r = spawnSync("ffmpeg", args, { input: buf, maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg kePcm: ${r.stderr}`);
  return r.stdout;
}

/** Satu teks → PCM s16le 24 kHz. Ulang bertahap untuk 429/5xx/tanpa-audio. */
export async function ttsGemini(teks, voice = "Kore", { tempo = 1, coba = 7 } = {}) {
  const kunci = muatKunci();
  const body = JSON.stringify({
    contents: [{ parts: [{ text: String(teks) }] }],
    generationConfig: { responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: suaraGemini(voice) } } } },
  });
  let akhir;
  for (let i = 0; i < coba; i++) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL_TTS}:generateContent?key=${kunci}`,
        { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(90000) });
      const j = await res.json().catch(() => ({}));
      const data = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
      if (res.ok && data) return kePcm(Buffer.from(data, "base64"), tempo);
      akhir = new Error(`Gemini TTS ${res.status}: ${JSON.stringify(j.error ?? j).slice(0, 200)}`);
      if (res.status >= 400 && res.status < 500 && res.status !== 429) throw akhir;
    } catch (e) {
      akhir = e;
      if (/Gemini TTS 4(?!29)/.test(String(e.message))) throw e;
    }
    await tidur(4000 * (i + 1));
  }
  throw akhir;
}

/** Daftar PCM → satu MP3 (jeda hening di antara potongan). */
export function gabungMp3(pcmList, { jeda = 0.5, kbps = 64 } = {}) {
  const hening = Buffer.alloc(Math.round(RATE * jeda) * 2);
  const semua = Buffer.concat(pcmList.flatMap((p, i) => (i ? [hening, p] : [p])));
  const r = spawnSync("ffmpeg", ["-v", "error", "-f", "s16le", "-ar", String(RATE), "-ac", "1", "-i", "pipe:0",
    "-codec:a", "libmp3lame", "-b:a", `${kbps}k`, "-f", "mp3", "pipe:1"], { input: semua, maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg mp3: ${r.stderr}`);
  return r.stdout;
}

/** Potong teks panjang di ujung kalimat (termasuk tanda CJK) agar tiap panggilan pendek. */
export function potongTeks(teks, batas = 1200) {
  if (teks.length <= batas) return [teks];
  const kalimat = teks.match(/[^.!?。！？]+[.!?。！？]*\s*/g) ?? [teks];
  const out = [];
  let kini = "";
  for (const k of kalimat) {
    if (kini && (kini + k).length > batas) { out.push(kini.trim()); kini = ""; }
    kini += k;
  }
  if (kini.trim()) out.push(kini.trim());
  return out;
}

/* ── CLI ── */
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [masuk, keluar] = process.argv.slice(2);
  if (!masuk || !keluar) { console.error("pakai: node scripts/lib/tts-gemini.mjs naskah.json keluar.mp3"); process.exit(1); }
  const n = JSON.parse(readFileSync(masuk, "utf8"));
  const peta = Object.fromEntries(Object.entries(n.voices ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  const pcm = [];
  for (const [i, l] of (n.lines ?? []).entries()) {
    const sp = String(l.speaker ?? "Narrator").toLowerCase();
    const v = peta[sp] ?? SUARA_PENUTUR_BAKU[sp] ?? "Kore";
    for (const t of potongTeks(String(l.text ?? "").replace(/[*_`#]+/g, "").trim())) {
      if (t) pcm.push(await ttsGemini(t, v, { tempo: n.tempo ?? 1 }));
    }
    process.stdout.write(`\r  TTS ${i + 1}/${n.lines.length}`);
  }
  writeFileSync(keluar, gabungMp3(pcm, { jeda: n.jeda ?? 0.6 }));
  console.log(`\n✓ ${keluar}`);
}
