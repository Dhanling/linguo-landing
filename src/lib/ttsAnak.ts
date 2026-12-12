/* [tts-anak-v1] Suara anak dari suara dewasa Google (lihat PERSONA_ANAK di ttsVoice.ts).
 *
 * Google diminta membaca `geser`× lebih lambat dan mengirim PCM pada 24000/geser Hz;
 * sampel yang sama lalu DICAP 24000 Hz. Hasilnya nada + formant naik `geser`×
 * (saluran suara lebih pendek = anak) sementara tempo bicaranya kembali normal.
 * Tak perlu resampling sendiri, tak ada ffmpeg di serverless. */
import { keluarkanPcm, pcmKeMp3 } from "@/lib/ttsGemini";

const RATE = 24000;
/** Sedikit lebih pelan dari bicara biasa — pendengarnya anak yang baru belajar. */
const TEMPO = 0.95;

export function audioConfigAnak(geser: number) {
  return {
    audioEncoding: "LINEAR16",
    sampleRateHertz: Math.round(RATE / geser),
    speakingRate: Number((TEMPO / geser).toFixed(3)),
  };
}

/** base64 WAV/PCM dari Google → base64 mp3 bernada anak. */
export function mp3Anak(base64: string): string {
  const { pcm } = keluarkanPcm(Buffer.from(base64, "base64"), "");
  return pcm.length ? pcmKeMp3(pcm, RATE) : "";
}
