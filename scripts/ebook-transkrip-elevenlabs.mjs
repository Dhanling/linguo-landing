// Naskah Listening unit → MP3 bergaya rekaman IELTS: tiap giliran disintesis
// sendiri (eleven_multilingual_v2, tempo diperlambat), lalu disambung dengan jeda
// hening antar penutur. previous_text/next_text menjaga intonasi tetap bersambung.
// pakai: node naskah2.mjs <no-unit> <keluar.mp3> [tempo=0.9] [jeda=1.0]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
const [, , no, keluar, tempoArg, jedaArg] = process.argv;
const TEMPO = Number(tempoArg ?? 0.9), JEDA = Number(jedaArg ?? 1.0);
const env = readFileSync("/Users/muhamadlutfiramadhani/linguo-landing/.env.local", "utf8");
const KEY = env.match(/^ELEVENLABS_API_KEY=(.*)$/m)[1].trim();
const S = { alice: "Xb7hH8MSUJpSbSDYk0k2", lily: "pFZP5JQG7iQjIQuC4Bku", george: "JBFqnCBsd6RMkjVDRZzb", daniel: "onwK4e9ZLuTAKqWW03F9" };
const SUARA = { Receptionist: S.alice, Caller: S.george, Ranger: S.george, "Dr Reid": S.lily, Josh: S.george, Mina: S.alice, Lecturer: S.daniel };
const u = JSON.parse(readFileSync(`/Users/muhamadlutfiramadhani/linguo-landing/content/ebook/ielts-prep/unit-${no.padStart(2, "0")}.json`, "utf8"));
const blok = u.sections.flatMap((s) => s.blocks ?? []).find((b) => b.type === "transkrip" && b.audio);
const giliran = [];
for (const l of blok.lines) {
  const sp = l.speaker, t = String(l.text).trim();
  if (!SUARA[sp]) throw new Error(`penutur tanpa suara: ${sp}`);
  giliran.push({ sp, t });
}
const dir = `u${no}`; mkdirSync(dir, { recursive: true });
const wav = (f) => ["-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le", f];
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", `anullsrc=r=44100:cl=mono`, "-t", String(JEDA), ...wav(`${dir}/jeda.wav`)]);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", `anullsrc=r=44100:cl=mono`, "-t", "1.0", ...wav(`${dir}/awal.wav`)]);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", `anullsrc=r=44100:cl=mono`, "-t", "0.6", ...wav(`${dir}/sama.wav`)]);
console.log(`unit ${no}: ${giliran.length} giliran, tempo ${TEMPO}, jeda ${JEDA} dtk`);
const daftar = [`file 'awal.wav'`];
for (const [i, g] of giliran.entries()) {
  const body = { text: g.t, model_id: "eleven_multilingual_v2",
    previous_text: giliran[i - 1]?.t, next_text: giliran[i + 1]?.t,
    voice_settings: { stability: 0.55, similarity_boost: 0.8, style: 0.1, use_speaker_boost: true, speed: TEMPO } };
  let buf;
  // Giliran yang sudah jadi di percobaan sebelumnya dipakai ulang (hemat kuota).
  if (existsSync(`${dir}/g${i}.mp3`)) buf = readFileSync(`${dir}/g${i}.mp3`);
  else for (let coba = 0; ; coba++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${SUARA[g.sp]}?output_format=mp3_44100_128`, {
      method: "POST", headers: { "xi-api-key": KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    buf = Buffer.from(await r.arrayBuffer());
    if (r.ok) break;
    console.log(`  giliran ${i + 1} gagal ${r.status}: ${buf.toString().slice(0, 200)}`);
    if (coba >= 2) process.exit(1);
    await new Promise((s) => setTimeout(s, 3000));
  }
  writeFileSync(`${dir}/g${i}.mp3`, buf);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", `${dir}/g${i}.mp3`, ...wav(`${dir}/g${i}.wav`)]);
  daftar.push(`file 'g${i}.wav'`, giliran[i + 1]?.sp === g.sp ? `file 'sama.wav'` : `file 'jeda.wav'`);
  process.stdout.write(".");
}
writeFileSync(`${dir}/daftar.txt`, daftar.join("\n"));
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${dir}/daftar.txt`,
  "-af", "loudnorm=I=-16:TP=-1.5", "-ac", "1", "-ar", "44100", "-b:a", "128k", keluar]);
console.log("\ndurasi:", execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", keluar]).toString().trim(), "detik →", keluar);
