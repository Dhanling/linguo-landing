// [sim-ujian-bahasa-v1] Daftar level Simulasi Tes yang SUDAH terbit
// (test_simulations.is_published = true), dibaca dengan service role.
//
// Kenapa di server: RLS test_simulations hanya memperlihatkan paket terbit ke
// pemilik entitlement, jadi calon pembeli (bahkan anon) tak bisa tahu level mana
// yang sudah ada. Endpoint publik /api/simulasi/tersedia + guard checkout
// (create-invoice, create-cart-invoice, redeem-promo) memakai fungsi ini supaya
// "Segera" terbuka OTOMATIS begitu admin mem-publish paketnya — tanpa deploy.
//
// Hanya mengembalikan pasangan (test_type, test_variant); tak ada isi soal.
import { isSimTestType, testTypeHasAvailable } from "@/lib/simulasiPakets";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

/** Kunci "<test_type>:<test_variant>"; null bila gagal dibaca (pemanggil pakai cadangan statis). */
export async function fetchPublishedSimKeys(): Promise<Set<string> | null> {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) return null;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/test_simulations?select=test_type,test_variant&is_published=eq.true`,
      {
        headers: { apikey: SERVICE_ROLE_KEY, Authorization: `Bearer ${SERVICE_ROLE_KEY}` },
        // Cache data Next 60 dtk: cukup segar untuk "baru di-publish", tanpa
        // memukul DB tiap kunjungan halaman.
        next: { revalidate: 60 },
      },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as { test_type: string | null; test_variant: string | null }[];
    const keys = new Set<string>();
    for (const r of rows) {
      if (r.test_type && r.test_variant) keys.add(`${r.test_type}:${r.test_variant}`);
    }
    return keys;
  } catch {
    return null;
  }
}

/**
 * Jenis tes ini boleh DIJUAL? Ya bila termasuk produk simulasi DAN minimal satu
 * levelnya terbit. Gagal membaca DB → cadangan flag statis `soon` di PAKET.
 */
export async function simTestTypeSellable(testType: string): Promise<boolean> {
  if (!isSimTestType(testType)) return false;
  const live = await fetchPublishedSimKeys();
  if (!live) return testTypeHasAvailable(testType);
  for (const k of live) if (k.startsWith(`${testType}:`)) return true;
  return false;
}
