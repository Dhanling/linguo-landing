/* [ai-cache-bersama-v1] Cache bersama untuk hasil panggilan AI (teks JSON & audio).

   Kenapa: beberapa rute memanggil LLM/TTS berbayar dengan masukan yang SANGAT
   berulang — kata yang sama diketuk ratusan siswa di Watch & Learn (word-deep),
   baris transkrip yang sama dirominisasi tiap penonton (translit), anotasi 🔊
   yang sama di artikel blog diputar tiap pembaca (blog-tts, lingbook/tts). Cache
   klien cuma per perangkat; di sini satu jawaban dipakai SEMUA pemanggil.

   Polanya sama dengan [tts-cache-bersama-v1] di /api/tts (bucket `tts-cache`):
   berkas di Supabase Storage, bucket PRIVAT `ai-cache` dibuat otomatis kalau
   belum ada, tanpa tabel / migrasi database.

   Aturan main:
   • Best-effort total. Kredensial kosong, bucket belum ada, Storage lambat atau
     error → anggap MISS dan jalan terus ke AI seperti biasa. Cache yang rusak
     tidak boleh membuat fiturnya ikut rusak.
   • Baca dibatasi BATAS_BACA_MS supaya Storage yang lambat tidak menambah
     latensi berarti; tulis tidak ditunggu lama (fire-and-forget di pemanggil).
   • Kunci = sha256 dari SEMUA hal yang memengaruhi jawaban (fitur, versi prompt,
     bahasa, teks, suara…). Ubah prompt → naikkan versi di pemanggil, cache lama
     otomatis tidak terpakai (tak perlu dihapus).
   • Simpan HANYA jawaban yang sukses & lengkap. Galat/jawaban parsial jangan. */

import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const BUCKET_AI = "ai-cache";
const BATAS_BACA_MS = 1500;

let _sb: SupabaseClient | null | undefined;
function admin(): SupabaseClient | null {
  if (_sb !== undefined) return _sb;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  _sb = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return _sb;
}

/** Jalur berkas cache: `<fitur>/<2 hex>/<sha256>.<ext>` (subfolder biar listing tak raksasa). */
export function kunciAi(fitur: string, bagian: unknown[], ext = "json"): string {
  const h = crypto.createHash("sha256").update(JSON.stringify([fitur, ...bagian])).digest("hex");
  return `${fitur}/${h.slice(0, 2)}/${h}.${ext}`;
}

function denganBatas<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

async function bacaBuffer(jalur: string): Promise<Buffer | null> {
  const sb = admin();
  if (!sb) return null;
  try {
    const hasil = await denganBatas(sb.storage.from(BUCKET_AI).download(jalur), BATAS_BACA_MS);
    if (!hasil || hasil.error || !hasil.data) return null;
    return Buffer.from(await hasil.data.arrayBuffer());
  } catch {
    return null;
  }
}

async function tulisBuffer(jalur: string, isi: Buffer, contentType: string): Promise<void> {
  const sb = admin();
  if (!sb) return;
  const opsi = { contentType, upsert: true, cacheControl: "31536000" };
  try {
    const { error } = await sb.storage.from(BUCKET_AI).upload(jalur, isi, opsi);
    // Bucket belum pernah dibuat (deploy pertama): bikin sekali, PRIVAT, lalu ulang sekali.
    if (error && /bucket/i.test(error.message || "")) {
      await sb.storage.createBucket(BUCKET_AI, { public: false }).catch(() => {});
      await sb.storage.from(BUCKET_AI).upload(jalur, isi, opsi);
    }
  } catch {
    /* diam — sekadar cache */
  }
}

export async function ambilCacheJson<T>(jalur: string): Promise<T | null> {
  const buf = await bacaBuffer(jalur);
  if (!buf) return null;
  try {
    return JSON.parse(buf.toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function simpanCacheJson(jalur: string, nilai: unknown): Promise<void> {
  return tulisBuffer(jalur, Buffer.from(JSON.stringify(nilai), "utf8"), "application/json");
}

/** Audio TTS disimpan sebagai berkas biner asli (mp3/wav), bukan base64 di JSON. */
export async function ambilCacheAudio(jalur: string): Promise<string | null> {
  const buf = await bacaBuffer(jalur);
  // Berkas terlalu kecil = audio rusak/senyap (lihat [tts-senyap-v1]) → anggap miss.
  return buf && buf.length >= 1800 ? buf.toString("base64") : null;
}

export function simpanCacheAudio(jalur: string, base64: string, mimeType: string): Promise<void> {
  const isi = Buffer.from(base64, "base64");
  if (isi.length < 1800) return Promise.resolve();
  return tulisBuffer(jalur, isi, mimeType);
}
