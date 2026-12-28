// [peserta-semi-akun-v1] Klien /api/akun-peserta: kelas Semi Private yang diikuti sebagai
// peserta tambahan. Tak pernah melempar — gagal = null (pemanggil jangan menyimpulkan "bukan").
import type { SupabaseClient } from "@supabase/supabase-js";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Klien = SupabaseClient<any, any, any>;
export type KelasPeserta = { regs: any[]; student: any | null };

/** Hampir semua siswa bukan peserta tambahan → jawaban kosong diingat selama tab hidup. */
export async function ambilKelasPeserta(supabase: Klien): Promise<KelasPeserta | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) return null;
    const kunci = `linguo_bukan_peserta_${session.user.id}`;
    try { if (sessionStorage.getItem(kunci)) return { regs: [], student: null }; } catch { /* private mode */ }
    const res = await fetch("/api/akun-peserta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: session.access_token }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const j = await res.json();
    if (!Array.isArray(j?.regs)) return null;
    if (!j.regs.length) { try { sessionStorage.setItem(kunci, "1"); } catch { /* private mode */ } }
    return { regs: j.regs, student: j.student ?? null };
  } catch { return null; }
}

/** Jadwal satu kelas lewat server (RLS `schedules` tak mengenal peserta tambahan). */
export async function jadwalKelasPeserta(supabase: Klien, regId: string): Promise<any[] | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) return null;
    const res = await fetch("/api/akun-jadwal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: session.access_token }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const j = await res.json();
    return Array.isArray(j?.schedules) ? j.schedules.filter((s: any) => s.registration_id === regId) : null;
  } catch { return null; }
}
