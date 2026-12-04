// Cadangkan MP3 lama ke lama-20261014/, lalu timpa unit-NN.mp3 dengan versi ElevenLabs.
import { readFileSync } from "node:fs";
const env = readFileSync("/Users/muhamadlutfiramadhani/linguo-landing/.env.local", "utf8");
const ambil = (k) => env.match(new RegExp(`^${k}=(.*)$`, "m"))[1].trim().replace(/^["']|["']$/g, "");
const URL = ambil("NEXT_PUBLIC_SUPABASE_URL"), KEY = ambil("SUPABASE_SERVICE_ROLE_KEY");
const h = { Authorization: `Bearer ${KEY}`, apikey: KEY };
const B = "lms-audio", D = "ebook/ielts-prep";
for (const n of process.argv.slice(2)) {
  const nn = n.padStart(2, "0");
  // 1. cadangan (sekali saja — jangan menimpa cadangan yang sudah ada)
  const lama = await fetch(`${URL}/storage/v1/object/public/${B}/${D}/unit-${nn}.mp3`);
  const cad = await fetch(`${URL}/storage/v1/object/${B}/${D}/lama-20261014/unit-${nn}.mp3`, {
    method: "POST", headers: { ...h, "Content-Type": "audio/mpeg", "x-upsert": "false" }, body: Buffer.from(await lama.arrayBuffer()) });
  console.log(`unit ${nn} cadangan: ${cad.status} ${cad.ok ? "" : (await cad.text()).slice(0, 120)}`);
  if (!cad.ok && cad.status !== 409 && !/exists|Duplicate/i.test(await cad.clone?.().text?.() ?? "")) { /* lanjut cek di bawah */ }
  const ada = await fetch(`${URL}/storage/v1/object/public/${B}/${D}/lama-20261014/unit-${nn}.mp3`, { method: "HEAD" });
  if (!ada.ok) { console.log(`  cadangan tidak ada — batal`); process.exit(1); }
  // 2. timpa
  const baru = readFileSync(`/Users/muhamadlutfiramadhani/Downloads/ielts-unit-${nn}-${n === "1" ? "BARU-v2-jeda-pelan" : "BARU"}.mp3`);
  const up = await fetch(`${URL}/storage/v1/object/${B}/${D}/unit-${nn}.mp3`, {
    method: "PUT", headers: { ...h, "Content-Type": "audio/mpeg", "x-upsert": "true", "cache-control": "max-age=300" }, body: baru });
  console.log(`unit ${nn} timpa: ${up.status} ${baru.length} byte ${up.ok ? "" : (await up.text()).slice(0, 160)}`);
}
