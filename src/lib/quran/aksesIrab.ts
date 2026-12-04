// [quran-irab-gate-v1] Siapa yang boleh membuka i'rab AI di /alquran.
//
// Terbuka untuk:
//   1. pembeli produk digital `alquran-irab` (Lunas, belum kedaluwarsa, bukan pratinjau);
//   2. siswa AKTIF kelas Bahasa Arab / Arab Al-Qur'an (bukan cermin e-book/e-learning);
//   3. staf (profiles.role owner/admin).
// Selain itu dapat CICIP_IRAB ayat gratis — dihitung di cookie bertanda tangan
// (lihat cicipIrab.ts), jadi pengunjung dingin sempat merasakan nilainya dulu.
import { createClient } from "@supabase/supabase-js";
import { toLangCode } from "@/lib/quiz/language";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

/** Slug baris `digital_products` yang dijual di /toko/alquran-irab. */
export const SLUG_IRAB = "alquran-irab";
export const CICIP_IRAB = 3;

export type AksesIrab =
  | { login: false; akses: false }
  | { login: true; akses: boolean; alasan?: "beli" | "siswa" | "staf" };

// Token yang sama ditanya berulang (pindah ayat) → cache singkat per instance.
const memo = new Map<string, { t: number; v: AksesIrab }>();
const MEMO_MS = 5 * 60_000;

const kelasArab = (r: { language?: string | null; product?: string | null }) =>
  toLangCode(r.language) === "ar" || /\barab/i.test(`${r.language ?? ""} ${r.product ?? ""}`);

export async function cekAksesIrab(token: string | null): Promise<AksesIrab> {
  if (!token) return { login: false, akses: false };
  const m = memo.get(token);
  if (m && Date.now() - m.t < MEMO_MS) return m.v;

  const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const {
    data: { user },
  } = await userClient.auth.getUser();
  if (!user?.email) return { login: false, akses: false };

  const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const email = user.email.toLowerCase();

  const [beli, siswa, profil] = await Promise.all([
    // Banyak baris lama auth_user_id-nya NULL → cocokkan email juga.
    admin
      .from("digital_purchases")
      .select("expires_at, source, digital_products!inner(slug)")
      .eq("digital_products.slug", SLUG_IRAB)
      .eq("payment_status", "Lunas")
      .neq("access_granted", false)
      .or(`auth_user_id.eq.${user.id},buyer_email.ilike.${email}`),
    admin.from("students").select("id").ilike("email", email),
    admin.from("profiles").select("role").eq("id", user.id).maybeSingle(),
  ]);

  const sekarang = Date.now();
  let v: AksesIrab = { login: true, akses: false };
  if (profil.data?.role === "owner" || profil.data?.role === "admin") {
    v = { login: true, akses: true, alasan: "staf" };
  } else if (
    (beli.data ?? []).some(
      (p: { expires_at: string | null; source: string | null }) =>
        p.source !== "preview" && (!p.expires_at || new Date(p.expires_at).getTime() > sekarang),
    )
  ) {
    v = { login: true, akses: true, alasan: "beli" };
  } else {
    const ids = (siswa.data ?? []).map((s: { id: string }) => s.id);
    if (ids.length) {
      const { data: regs } = await admin
        .from("registrations")
        .select("language, product, product_type, notes")
        .in("student_id", ids)
        .eq("status", "Aktif")
        .is("archived_at", null);
      // Cermin pembelian digital (e-book/e-learning Arab) BUKAN siswa kelas.
      const kelas = (regs ?? []).filter(
        (r: { product_type?: string | null; notes?: string | null }) =>
          r.product_type !== "digital" && r.notes !== "Synced from digital_purchases",
      );
      if (kelas.some(kelasArab)) v = { login: true, akses: true, alasan: "siswa" };
    }
  }
  memo.set(token, { t: sekarang, v });
  if (memo.size > 500) memo.delete(memo.keys().next().value!);
  return v;
}
