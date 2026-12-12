// [lingcore-beta-intern-v1] Lingcore (Beta) dibuka untuk anak intern yang sedang aktif.
// Aplikasinya hidup di build dashboard (meet.linguo.id/lingcore), bukan di sini — dashboard
// siswa cuma jadi pintu masuk: cek akses → serahkan sesi (edge function `class-handoff`,
// magic link sekali pakai untuk akun SENDIRI) → buka tab Lingcore dalam keadaan sudah login.
import type { SupabaseClient } from "@supabase/supabase-js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Klien = SupabaseClient<any, any, any>;

export const LINGCORE_BETA_URL = "https://meet.linguo.id/lingcore";

export type PengujiLingcore = {
  /** Nama & nomor WA dari data intern — dipakai mengisi profil supaya login pertama
   *  tidak ditahan onboarding / permintaan nomor WA. null kalau barisnya tak terbaca. */
  nama: string | null;
  whatsapp: string | null;
};

const rapikanWa = (raw: string | null | undefined): string | null => {
  const d = (raw || "").replace(/\D/g, "");
  if (d.length < 9) return null;
  if (d.startsWith("0")) return "62" + d.slice(1);
  if (d.startsWith("8")) return "62" + d;
  return d;
};

/** null = bukan penguji. Tidak pernah melempar: gagal cek = dianggap bukan penguji. */
export async function cekPengujiLingcore(supabase: Klien, email: string | null | undefined): Promise<PengujiLingcore | null> {
  const alamat = (email || "").trim();
  if (!alamat) return null;
  // Hasilnya diingat selama tab hidup: dashboard memuat ulang datanya berkali-kali, dan
  // siswa biasa (hampir semua pemanggil) tak perlu ditanya ke server tiap kali.
  const kunci = `linguo_lingcore_beta_${alamat.toLowerCase()}`;
  try {
    const ingat = sessionStorage.getItem(kunci);
    if (ingat) return JSON.parse(ingat) as PengujiLingcore | null;
  } catch { /* lanjut tanya server */ }
  const hasil = await tanyaServer(supabase, alamat);
  if (hasil !== undefined) {
    try { sessionStorage.setItem(kunci, JSON.stringify(hasil)); } catch { /* private mode */ }
  }
  return hasil ?? null;
}

/** undefined = gagal bertanya (jangan diingat); null = bukan penguji. */
async function tanyaServer(supabase: Klien, alamat: string): Promise<PengujiLingcore | null | undefined> {
  try {
    const baris = await supabase
      .from("interns")
      .select("name, phone")
      .ilike("email", alamat.replace(/[\\%_]/g, "\\$&"))
      .eq("status", "active")
      .limit(1);
    const intern = (baris.data as { name?: string | null; phone?: string | null }[] | null)?.[0];
    if (intern) return { nama: (intern.name || "").trim() || null, whatsapp: rapikanWa(intern.phone) };
    // Baris tak terbaca (policy `interns` dirapatkan) → tanya fungsi penentu aksesnya.
    const rpc = await supabase.rpc("lingcore_beta_akses");
    if (!rpc.error && rpc.data === true) return { nama: null, whatsapp: null };
    if (baris.error && rpc.error) return undefined;
    return null;
  } catch { return undefined; }
}

/**
 * Buka Lingcore di tab baru dengan sesi ikut berpindah. Tab DIBUKA DULU (masih di dalam
 * gerakan klik) — window.open sesudah await diblokir popup blocker. Token gagal dicetak →
 * tetap dibuka; halaman Lingcore akan meminta masuk lewat dashboard siswa lagi.
 */
export async function bukaLingcoreBeta(supabase: Klien): Promise<void> {
  const win = window.open("", "_blank");
  const pergi = (url: string) => { if (win) win.location.href = url; else window.location.assign(url); };
  try {
    const { data, error } = await supabase.functions.invoke("class-handoff", { body: {} });
    const token = (data as { token_hash?: string } | null)?.token_hash;
    if (error || !token) throw error ?? new Error("token kosong");
    pergi(`${LINGCORE_BETA_URL}#ho=${encodeURIComponent(token)}`);
  } catch (e) {
    console.warn("[lingcore-beta] penyerahan sesi gagal", e);
    pergi(LINGCORE_BETA_URL);
  }
}
