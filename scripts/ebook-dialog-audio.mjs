#!/usr/bin/env node
/* [ebook-dialog-audio-v1] Dialog (会話) modul bahasa → satu MP3 per unit, suara
   ElevenLabs per tokoh, lalu URL-nya ditulis ke `dialogs[0].audio` berkas unit.

   Kenapa ada: modul bahasa (mis. 日本語 102) punya dua dialog per unit, tapi
   satu-satunya suara selama ini TTS ketuk-per-kalimat (Google Chirp, satu suara
   untuk semua tokoh). Rekaman utuh dengan suara berbeda per tokoh melatih
   menyimak percakapan, bukan cuma pelafalan.

   Peta suara ada di meta.json modul, bukan di sini — supaya B1/B2/bahasa lain
   cukup menambah peta tanpa menyentuh skrip:
     "dialog_audio": {
       "model": "eleven_multilingual_v2", "tempo": 0.9,
       "voices": { "アニ": "<voice_id>", "健太": "<voice_id>", ... }
     }
   Kunci peta = nama penutur tanpa titik dua dan tanpa cara baca ruby
   ("[佐藤|Satō]:" → "佐藤").

   Satu MP3 per unit (dialog 1 + jeda + dialog 2) karena reader memang memutar
   satu audio per unit (pemutar naskah Listening, [ebook-transkrip-audio-v1]).
   build-ebook-pdf.mjs membaca `dialogs[*].audio` dan mencari halaman dialog
   pertama s.d. terakhir supaya tombol "Putar audio" muncul di halaman itu.

   Pakai:
     node scripts/ebook-dialog-audio.mjs <slug> [no-unit ...] [--tanpa-unggah]
   Berkas kerja (potongan per baris, dipakai ulang supaya hemat kuota) di
   $DIALOG_AUDIO_KERJA atau ~/linguo-audio-gen/dialog/<slug>. */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { homedir } from "node:os";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--") && !/^\d+$/.test(a));
const pilih = args.filter((a) => /^\d+$/.test(a)).map(Number);
const unggah = !args.includes("--tanpa-unggah");
if (!slug) { console.error("pakai: node scripts/ebook-dialog-audio.mjs <slug> [no-unit ...] [--tanpa-unggah]"); process.exit(1); }

const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n")
  .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean)
  .map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const XI = env.ELEVENLABS_API_KEY, SB = env.NEXT_PUBLIC_SUPABASE_URL, SR = env.SUPABASE_SERVICE_ROLE_KEY;
if (!XI || !SB || !SR) { console.error("ELEVENLABS_API_KEY / NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum ada di .env.local"); process.exit(1); }

const DIR = `content/ebook/${slug}`;
const meta = JSON.parse(readFileSync(`${DIR}/meta.json`, "utf8"));
const cfg = meta.dialog_audio;
if (!cfg?.voices) { console.error(`${DIR}/meta.json belum punya dialog_audio.voices`); process.exit(1); }
const MODEL = cfg.model ?? "eleven_multilingual_v2";
const TEMPO = cfg.tempo ?? 0.9;
const JEDA = cfg.jeda ?? 0.8;            // antar giliran penutur berbeda
const JEDA_SAMA = cfg.jeda_sama ?? 0.4;  // penutur yang sama bicara lagi
const JEDA_DIALOG = cfg.jeda_dialog ?? 2.5;

const KERJA = process.env.DIALOG_AUDIO_KERJA ?? `${homedir()}/linguo-audio-gen/dialog/${slug}`;
mkdirSync(KERJA, { recursive: true });

const RUBY = /\[([^\[\]|]+)\|([^\[\]|]+)\]/g;
/** Teks yang diucapkan: aksara asli saja (cara baca ruby dibuang), tanpa penanda tebal/miring. */
const ucap = (s) => String(s ?? "").replace(RUBY, "$1").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").trim();
const namaPenutur = (s) => ucap(s).replace(/[:：]\s*$/, "").trim();

const wav = (f) => ["-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le", f];
const hening = (dtk) => {
  const f = `${KERJA}/hening-${dtk}.wav`;
  if (!existsSync(f)) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(dtk), ...wav(f)]);
  return f;
};

async function sintesis(voice, text, prev, next) {
  const body = {
    text, model_id: MODEL, previous_text: prev, next_text: next,
    voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true, speed: TEMPO },
  };
  const h = createHash("sha1").update(JSON.stringify([voice, body])).digest("hex").slice(0, 16);
  const mp3 = `${KERJA}/g-${h}.mp3`, out = `${KERJA}/g-${h}.wav`;
  if (!existsSync(out)) {
    for (let coba = 0; ; coba++) {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
        method: "POST", headers: { "xi-api-key": XI, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const buf = Buffer.from(await r.arrayBuffer());
      if (r.ok) { writeFileSync(mp3, buf); break; }
      console.log(`\n  gagal ${r.status}: ${buf.toString().slice(0, 200)}`);
      if (coba >= 2) process.exit(1);
      await new Promise((s) => setTimeout(s, 3000 * (coba + 1)));
    }
    // Hening di ujung potongan ElevenLabs dipangkas supaya jedanya kita yang atur.
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-af",
      "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
      ...wav(out)]);
  }
  return out;
}

async function unggahMp3(no, berkas) {
  const jalur = `ebook/${slug}/dialog-unit-${String(no).padStart(2, "0")}.mp3`;
  const r = await fetch(`${SB}/storage/v1/object/lms-audio/${jalur}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${SR}`, apikey: SR, "Content-Type": "audio/mpeg", "x-upsert": "true", "cache-control": "max-age=300" },
    body: readFileSync(berkas) });
  if (!r.ok) throw new Error(`unggah ${jalur}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return `${SB}/storage/v1/object/public/lms-audio/${jalur}`;
}

const nomor = (pilih.length ? pilih : Array.from({ length: 99 }, (_, i) => i + 1))
  .filter((n) => existsSync(`${DIR}/unit-${String(n).padStart(2, "0")}.json`));
let karakter = 0;
for (const no of nomor) {
  const berkasUnit = `${DIR}/unit-${String(no).padStart(2, "0")}.json`;
  const mentah = readFileSync(berkasUnit, "utf8");
  const u = JSON.parse(mentah);
  if (!u.dialogs?.length) { console.log(`unit ${no}: tanpa dialog — dilewati`); continue; }

  const daftar = [`file '${hening(1)}'`];
  for (const [di, d] of u.dialogs.entries()) {
    const baris = d.lines.map((l) => ({ sp: namaPenutur(l.speaker), t: ucap(l.text) })).filter((b) => b.t);
    for (const b of baris) if (!cfg.voices[b.sp]) { console.error(`unit ${no}: penutur "${b.sp}" belum ada di dialog_audio.voices`); process.exit(1); }
    process.stdout.write(`unit ${no} dialog ${di + 1}: `);
    for (const [i, b] of baris.entries()) {
      karakter += b.t.length;
      const f = await sintesis(cfg.voices[b.sp], b.t, baris[i - 1]?.t, baris[i + 1]?.t);
      daftar.push(`file '${f}'`);
      if (i < baris.length - 1) daftar.push(`file '${hening(baris[i + 1].sp === b.sp ? JEDA_SAMA : JEDA)}'`);
      process.stdout.write(".");
    }
    daftar.push(`file '${hening(di < u.dialogs.length - 1 ? JEDA_DIALOG : 1)}'`);
    process.stdout.write("\n");
  }
  const txt = `${KERJA}/unit-${no}.txt`, keluar = `${KERJA}/dialog-unit-${String(no).padStart(2, "0")}.mp3`;
  writeFileSync(txt, daftar.join("\n"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", txt,
    "-af", "loudnorm=I=-16:TP=-1.5", "-ac", "1", "-ar", "44100", "-b:a", "128k", keluar]);
  const durasi = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", keluar]).toString().trim();
  console.log(`  → ${keluar} (${Math.round(Number(durasi))} dtk)`);

  if (unggah) {
    const url = await unggahMp3(no, keluar);
    if (u.dialogs[0].audio !== url) {
      u.dialogs[0].audio = url;
      // Lekukan berkas aslinya dipertahankan (modul ditulis dengan indent 1).
      const indent = mentah.match(/^\{\n( +)"/)?.[1].length ?? 1;
      writeFileSync(berkasUnit, JSON.stringify(u, null, indent) + (mentah.endsWith("\n") ? "\n" : ""));
    }
    console.log(`  ↑ ${url}`);
  }
}
console.log(`selesai — ${karakter} karakter dikirim (potongan yang sudah ada tidak ditagih ulang)`);
