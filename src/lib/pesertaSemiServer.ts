// [peserta-semi-akun-v1] Bagian server dari lib/pesertaSemi (butuh klien service role).
import type { SupabaseClient } from "@supabase/supabase-js";
import { cariPeserta, kelasPesertaAktif, type PesertaLain } from "@/lib/pesertaSemi";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Admin = SupabaseClient<any, any, any>;

/** Registrasi (id) tempat email ini tercatat sebagai peserta tambahan. Melempar kalau gagal baca. */
export async function regPesertaDariEmail(admin: Admin, email: string): Promise<{ id: string; peserta: PesertaLain }[]> {
  // Hanya puluhan baris yang punya peserta tambahan; disaring di sini supaya huruf besar/
  // spasi di isian lama tetap cocok.
  const { data, error } = await admin
    .from("registrations")
    .select("id, additional_students, payment_status, pipeline_status, status, archived_at")
    .not("additional_students", "is", null)
    .in("payment_status", ["Lunas", "Cicilan"])
    .is("archived_at", null)
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw error;
  return (data ?? []).flatMap((r) => {
    const peserta = kelasPesertaAktif(r) ? cariPeserta(r.additional_students, email) : null;
    return peserta ? [{ id: r.id as string, peserta }] : [];
  });
}
