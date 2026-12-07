// [etp-jan27-harga-v1] SUMBER TUNGGAL harga kelas GRUP TOEFL/IELTS (batch ETP).
//
// Keputusan owner 7 Des 2026 untuk gelombang Januari 2027 (16 sesi × 90 menit,
// 2x/minggu, ±2 bulan), polanya sama dengan Reguler ([reguler-jan27-harga-v1]):
//   - EARLY BIRD Rp500.000 sampai 20 Des 2026 23:59 WIB
//   - NORMAL     Rp600.000 mulai 21 Des 2026 00:00 WIB
//   - Batch dibuka minimal 4 peserta, maksimal 15. Tidak tercapai → refund
//     penuh atau kredit ke Private/Semi-Private.
//   - Harga lama Rp300.000 hanya untuk pendaftar batch lama (s.d. Nov 2026).
//
// Peralihan EB → normal OTOMATIS berdasar tanggal (tanpa deploy ulang). Zona
// waktu WIB ditulis eksplisit (+07:00) karena server Vercel jalan di UTC.
// Nominal yang DITAGIH selalu dihitung di server — angka dari klien tidak
// pernah dipakai. File ini tanpa dependensi: aman untuk route & komponen klien.

export const ETP_EB_PRICE = 500000;
export const ETP_NORMAL_PRICE = 600000;
export const ETP_EB_END = new Date("2026-12-20T23:59:59+07:00");
export const ETP_MIN_PESERTA = 4;
export const ETP_MAX_PESERTA = 15;
export const ETP_TOTAL_SESI = 16;
/** Batch yang mulai pada/after tanggal ini memakai harga baru (EB/normal). */
export const ETP_NEW_PRICING_FROM = "2027-01-01";

const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export function isEtpEarlyBird(now: Date = new Date()): boolean {
  return now.getTime() <= ETP_EB_END.getTime();
}

/** Harga kelas grup TOEFL/IELTS yang berlaku saat `now` (Rp). */
export function getEtpPrice(now: Date = new Date()): number {
  return isEtpEarlyBird(now) ? ETP_EB_PRICE : ETP_NORMAL_PRICE;
}

/** "Rp500.000 (early bird s.d. 20 Des, normal Rp600.000)" / "Rp600.000". */
export function getEtpPriceLabel(now: Date = new Date()): string {
  return isEtpEarlyBird(now)
    ? `${rp(ETP_EB_PRICE)} (early bird s.d. 20 Des, normal ${rp(ETP_NORMAL_PRICE)})`
    : rp(ETP_NORMAL_PRICE);
}

/**
 * Harga satu baris batch ETP. Batch Januari 2027 ke atas ikut harga EB/normal
 * berdasar tanggal (kolom price di DB tidak berubah sendiri tanggal 21 Des);
 * batch lama tetap memakai angka di DB.
 */
export function etpBatchPrice(
  batch: { start_date?: string | null; price?: number | null },
  now: Date = new Date(),
): number {
  const start = String(batch.start_date || "").slice(0, 10);
  if (!start || start >= ETP_NEW_PRICING_FROM) return getEtpPrice(now);
  return Number(batch.price) || getEtpPrice(now);
}
