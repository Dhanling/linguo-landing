/* [tts-kazakh-gemini-v1] Sintesis Gemini TTS untuk bahasa yang tak punya suara
 * Google Cloud TTS maupun Azure yang hidup (lihat GEMINI_VOICES di ttsVoice.ts).
 * Gemini membalas PCM 16-bit (kadang sudah berbungkus WAV) → dijadikan mp3 di
 * sini supaya bucket `tts-cache` tetap satu tipe berkas dan klien tak berubah. */
import { Mp3Encoder } from "@breezystack/lamejs";
import type { SiapaKids } from "@/lib/ttsVoice";

const KBPS = 64;
const RATE_BAWAAN = 24000;

/** PCM mono 16-bit dari balasan Gemini; header WAV (kalau ada) dibuang. */
export function keluarkanPcm(buf: Buffer, mime: string): { pcm: Int16Array; rate: number } {
  let rate = Number(/rate=(\d+)/.exec(mime)?.[1]) || RATE_BAWAAN;
  let data = buf;
  if (buf.length > 44 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WAVE") {
    let i = 12;
    while (i + 8 <= buf.length) {
      const id = buf.toString("ascii", i, i + 4);
      const n = buf.readUInt32LE(i + 4);
      if (id === "fmt ") rate = buf.readUInt32LE(i + 12);
      if (id === "data") { data = buf.subarray(i + 8, Math.min(buf.length, i + 8 + n)); break; }
      i += 8 + n + (n % 2);
    }
  }
  const salin = Buffer.from(data.subarray(0, data.length - (data.length % 2)));
  return { pcm: new Int16Array(salin.buffer, salin.byteOffset, salin.length / 2), rate };
}

/** PCM mono 16-bit → base64 mp3 (dipakai juga ttsAnak.ts). */
export function pcmKeMp3(pcm: Int16Array, rate: number): string {
  const enc = new Mp3Encoder(1, rate, KBPS);
  const mp3: Uint8Array[] = [];
  const dorong = (b: Int8Array | Uint8Array) => {
    if (b.length) mp3.push(new Uint8Array(b.buffer, b.byteOffset, b.byteLength));
  };
  for (let i = 0; i < pcm.length; i += 1152) dorong(enc.encodeBuffer(pcm.subarray(i, i + 1152)));
  dorong(enc.flush());
  return Buffer.concat(mp3).toString("base64");
}

/** base64 mp3 untuk sepotong teks, atau lempar Error. */
/** @param bahasa nama bahasa Inggris ("Swedish"); @param locale BCP-47 ("sv-SE"). [tts-gemini-bahasa-v1] */
export async function sintesisGemini(model: string, speaker: string, teks: string, bahasa?: string, locale?: string, kata = false): Promise<string> {
  /* [tts-gemini-kata-v1] Kata lepas tanpa konteks ("anne") dibaca Gemini dengan lafal Inggris
     walau languageCode tr-TR — diuji 15 Des 2026. Format AUDIO PROFILE … TRANSCRIPT (aman, tak
     ikut terbaca; lihat Kids) menyebut penutur aslinya. Kadang Gemini MENAMBAH kalimat ("ay" →
     "Ay, çok mutlu oldum") → durasi dipagari; dua kali janggal = jalur polos lama. */
  if (kata && bahasa) {
    const batas = 1.2 + teks.length * 0.15;
    for (let coba = 0; coba < 2; coba++) {
      try {
        const { pcm, rate } = await pcmGemini(model, speaker, promptKata(teks, bahasa), locale);
        const detik = pcm.length / rate;
        if (detik >= 0.2 && detik <= batas) return pcmKeMp3(pcm, rate);
      } catch { /* coba lagi / jalur polos */ }
    }
  }
  /* [tts-gemini-asia-v1] Teks CJK/Hangul pendek kadang ditambahi kalimat karangan → pagari
     durasinya; dua kali kepanjangan = lempar, /api/tts turun ke Google (tak disimpan). */
  const pagar = teks.length <= 12 && /^(ko|ja|cmn)-/.test(locale ?? "") ? 1.5 + teks.length * 0.45 : Infinity;
  for (let coba = 0; coba < 2; coba++) {
    const { pcm, rate } = await pcmGemini(model, speaker, teks, locale);
    if (pcm.length / rate <= pagar) return pcmKeMp3(pcm, rate);
  }
  throw new Error("gemini: durasi janggal");
}

function promptKata(teks: string, bahasa: string): string {
  return `# AUDIO PROFILE: a clear, friendly native ${bahasa} language teacher.

### DIRECTOR'S NOTES
Language and accent: native speaker of ${bahasa}. Pronounce every word the ${bahasa} way, never English.
Pace: natural and clear.
Read ONLY the transcript below, exactly as written, once. Do not add any other words.

#### TRANSCRIPT
${teks}`;
}

async function pcmGemini(model: string, speaker: string, teks: string, locale?: string): Promise<{ pcm: Int16Array; rate: number }> {
  const kunci = process.env.GEMINI_API_KEY || "";
  if (!kunci) throw new Error("gemini: GEMINI_API_KEY belum dipasang");
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": kunci, "Content-Type": "application/json" },
    body: JSON.stringify({
      // 🔴 JANGAN beri prefiks instruksi ("Read aloud in Swedish: …") — 9 Des 2026 ikut
      // TERBACA di Meet. Bahasa cukup lewat speechConfig.languageCode (lihat bawah).
      contents: [{ parts: [{ text: teks }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: speaker } }, ...(locale ? { languageCode: locale } : {}) },
      },
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`gemini ${res.status}: ${detail.slice(0, 300)}`);
  }
  const j = await res.json();
  const inline = j?.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData?.data)?.inlineData;
  if (!inline?.data) throw new Error("gemini: balasan tanpa audio");
  const { pcm, rate } = keluarkanPcm(Buffer.from(inline.data, "base64"), String(inline.mimeType || ""));
  if (!pcm.length) throw new Error("gemini: audio kosong");
  return { pcm, rate };
}

/* ── [tts-anak-v2] Dek Kids ────────────────────────────────────────────────
   Gaya "anak" hanya aman lewat format AUDIO PROFILE … TRANSCRIPT: diuji 13 Des 2026,
   "Say in the voice of …: teks" SELALU ikut terbaca, systemInstruction ditolak 400. */
const PROFIL: Record<SiapaKids, string> = {
  girl: "an 8-year-old girl. A real little girl in primary school, not an adult. Very high-pitched, small, thin, bright child's voice.",
  boy: "an 8-year-old boy. A real little boy in primary school, not an adult. Very high-pitched, small, thin, bright child's voice.",
  mascot: "a playful little cartoon animal boy. High-pitched, silly, bouncy child's voice, not an adult.",
  woman: "a warm, friendly adult woman talking to children.",
  man: "a warm, friendly adult man talking to children.",
};

function promptKids(siapa: SiapaKids, teks: string, locale: string): string {
  let bahasa = locale;
  try { bahasa = new Intl.DisplayNames(["en"], { type: "language" }).of(locale) || locale; } catch { /* pakai kode */ }
  return `# AUDIO PROFILE: ${PROFIL[siapa]}

### DIRECTOR'S NOTES
Style: playful, natural, cheerful.
Language and accent: native speaker of ${bahasa}.
Pace: slow and clear, for children learning the language.

#### TRANSCRIPT
${teks}`;
}

/** Naikkan nada + formant `k`× (tempo ikut naik sedikit): baca sampel k× lebih rapat,
 *  dengan sinc berjendela supaya frekuensi di atas batas tak melipat balik. */
function geserNada(pcm: Int16Array, k: number): Int16Array {
  if (k === 1) return pcm;
  const N = 12, out = new Int16Array(Math.floor(pcm.length / k));
  for (let i = 0; i < out.length; i++) {
    const x = i * k, c = Math.floor(x);
    let jml = 0, bobot = 0;
    for (let n = c - N + 1; n <= c + N; n++) {
      if (n < 0 || n >= pcm.length) continue;
      const d = x - n, z = (Math.PI * d) / k;
      const w = (Math.abs(d) < 1e-9 ? 1 : Math.sin(z) / z) * (0.5 + 0.5 * Math.cos((Math.PI * d) / (N + 1)));
      jml += pcm[n] * w; bobot += w;
    }
    out[i] = Math.max(-32768, Math.min(32767, Math.round(bobot ? jml / bobot : 0)));
  }
  return out;
}

/** base64 mp3 suara tokoh Kids. Audio yang jauh kepanjangan = instruksinya ikut terbaca → ulang, lalu gagal. */
export async function sintesisGeminiKids(
  model: string, p: { speaker: string; geser: number; siapa: SiapaKids }, teks: string, locale: string,
): Promise<string> {
  const batas = 2.4 + teks.length * 0.17;
  for (let coba = 0; coba < 2; coba++) {
    const { pcm, rate } = await pcmGemini(model, p.speaker, promptKids(p.siapa, teks, locale), locale);
    const detik = pcm.length / rate;
    if (detik >= 0.25 && detik <= batas) return pcmKeMp3(geserNada(pcm, p.geser), rate);
  }
  throw new Error("gemini kids: durasi janggal");
}
