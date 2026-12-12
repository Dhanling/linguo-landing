// [lingcore-beta-intern-v1] Lingcore (Beta) dibuka untuk anak intern yang sedang aktif.
// Aplikasinya hidup di build dashboard (meet.linguo.id/lingcore), bukan di sini — dashboard
// siswa cuma jadi pintu masuk: cek akses → serahkan sesi (edge function `class-handoff`,
// magic link sekali pakai untuk akun SENDIRI) → buka tab Lingcore dalam keadaan sudah login.
import type { SupabaseClient } from "@supabase/supabase-js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Klien = SupabaseClient<any, any, any>;

export const LINGCORE_BETA_URL = "https://meet.linguo.id/lingcore";

export type SiswaPenguji = { id: string; name: string | null; email: string | null; whatsapp: string | null; avatar_url: string | null };

export type PengujiLingcore = {
  /** Baris students yang disiapkan server (lihat /api/lingcore-beta). null = hasil ingatan
   *  tab (tanpa bertanya ulang) atau server gagal menyiapkannya. */
  student: SiswaPenguji | null;
};

/**
 * null = bukan penguji. Tidak pernah melempar: gagal cek = dianggap bukan penguji.
 *
 * Dua tahap supaya siswa biasa (hampir semua pemanggil) tidak membebani server Linguo:
 *  1. tanya Supabase langsung (baris `interns` milik email ini / fungsi penentu akses);
 *  2. HANYA kalau penguji → /api/lingcore-beta menyiapkan baris students-nya (browser tak
 *     boleh membuat baris itu sendiri), supaya login pertama langsung masuk dashboard.
 * Hasil tahap 1 diingat selama tab hidup; `siapkan` memaksa tahap 2 dijalankan lagi.
 */
export async function cekPengujiLingcore(supabase: Klien, email: string | null | undefined, siapkan = false): Promise<PengujiLingcore | null> {
  const alamat = (email || "").trim();
  if (!alamat) return null;
  const kunci = `linguo_lingcore_beta_${alamat.toLowerCase()}`;
  let ingat: string | null = null;
  try { ingat = sessionStorage.getItem(kunci); } catch { /* lanjut tanya server */ }
  if (ingat === "0") return null;
  if (ingat === "1" && !siapkan) return { student: null };
  if (ingat !== "1") {
    const ya = await tanyaSupabase(supabase, alamat);
    if (ya === undefined) return null; // gagal bertanya → jangan diingat
    try { sessionStorage.setItem(kunci, ya ? "1" : "0"); } catch { /* private mode */ }
    if (!ya) return null;
  }
  return { student: await siapkanProfil(supabase) };
}

/** undefined = gagal bertanya. */
async function tanyaSupabase(supabase: Klien, alamat: string): Promise<boolean | undefined> {
  try {
    const baris = await supabase
      .from("interns")
      .select("id")
      .ilike("email", alamat.replace(/[\\%_]/g, "\\$&"))
      .eq("status", "active")
      .limit(1);
    if ((baris.data?.length ?? 0) > 0) return true;
    // Baris tak terbaca (policy `interns` dirapatkan) → tanya fungsi penentu aksesnya.
    const rpc = await supabase.rpc("lingcore_beta_akses");
    if (!rpc.error) return rpc.data === true;
    return baris.error ? undefined : false;
  } catch { return undefined; }
}

async function siapkanProfil(supabase: Klien): Promise<SiswaPenguji | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) return null;
    const res = await fetch("/api/lingcore-beta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: session.access_token }),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { penguji?: boolean; student?: SiswaPenguji | null };
    return j.penguji ? j.student ?? null : null;
  } catch { return null; }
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
