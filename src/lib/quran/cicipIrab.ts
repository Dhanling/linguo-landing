// [quran-irab-gate-v1] Cicip i'rab gratis: daftar kunci ayat yang sudah dibuka,
// disimpan di cookie httpOnly bertanda tangan HMAC supaya tak bisa ditambah
// sendiri dari browser. Menghapus cookie memang memberi cicip baru — sama
// longgarnya dengan cicip Watch & Learn, cukup untuk pengunjung biasa.
import { createHmac, timingSafeEqual } from "crypto";

export const COOKIE_CICIP = "lq_irab_cicip";
const RAHASIA = process.env.QURAN_CICIP_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "linguo-irab";

const tanda = (isi: string) => createHmac("sha256", RAHASIA).update(isi).digest("base64url").slice(0, 32);

export function bacaCicip(nilai?: string | null): string[] {
  if (!nilai) return [];
  const [isi, sig] = nilai.split(".");
  if (!isi || !sig) return [];
  const a = Buffer.from(sig);
  const b = Buffer.from(tanda(isi));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return [];
  return Buffer.from(isi, "base64url").toString().split(",").filter(Boolean);
}

export function tulisCicip(kunci: string[]): string {
  const isi = Buffer.from(kunci.join(",")).toString("base64url");
  return `${isi}.${tanda(isi)}`;
}
