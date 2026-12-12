/* [tts-kazakh-gemini-v1] Sintesis Gemini TTS untuk bahasa yang tak punya suara
 * Google Cloud TTS maupun Azure yang hidup (lihat GEMINI_VOICES di ttsVoice.ts).
 * Gemini membalas PCM 16-bit (kadang sudah berbungkus WAV) → dijadikan mp3 di
 * sini supaya bucket `tts-cache` tetap satu tipe berkas dan klien tak berubah. */
import { Mp3Encoder } from "@breezystack/lamejs";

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
export async function sintesisGemini(model: string, speaker: string, teks: string, _bahasa?: string, locale?: string): Promise<string> {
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
  return pcmKeMp3(pcm, rate);
}
