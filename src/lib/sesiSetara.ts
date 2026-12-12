// [sertifikat-setara-60-v1] Syarat sertifikat 1 sublevel = 16 sesi × 60 menit (arahan owner 6 Nov 2026).
// Sesi Private yang durasinya tercatat < 60 menit dihitung setara: 30 menit = ½ sesi, 45 menit = ¾ sesi.
// Kembaran: dashboard src/components/wainbox/classProgress.ts (bobotSesi), linguo-app suggest-reply,
// dan job DB job_class_done_notify (sql/20261116_sertifikat_setara_60_menit.sql di repo dashboard).

/** Menit per sesi dari kolom `registrations.duration` ("30", "45 menit"); null = tak tercatat. */
export function menitSesi(r: { duration?: string | number | null }): number | null {
  const m = Number(String(r?.duration ?? "").match(/\d+/)?.[0]);
  return Number.isFinite(m) && m > 0 ? m : null;
}

/** Bobot 1 sesi terhadap standar 60 menit. Hanya Private < 60 menit yang dikurangi; sisanya 1. */
export function bobotSesi(r: { product_type?: string | null; duration?: string | number | null }): number {
  const m = menitSesi(r);
  return r?.product_type === "Private" && m != null && m < 60 ? m / 60 : 1;
}

/**
 * [sertifikat-reguler-8-v1] 12 Des 2026 (keputusan owner): sertifikat Kelas Reguler = 1 batch tuntas
 * (8 sesi), BUKAN 16 sesi seperti Private, dengan kehadiran minimal 75% (6 dari 8).
 * Pertemuan tanpa tanda alpa/izin/sakit dihitung hadir (presensi lama sering kosong).
 * Kembaran: dashboard classProgress.ts, linguo-app suggest-reply, DB sertifikat_reguler_progres().
 */
export const REGULER_MIN_HADIR = 0.75;
const TIDAK_HADIR = new Set(["alpa", "izin", "sakit"]);
export function progresReguler(
  total: number | null | undefined,
  used: number | null | undefined,
  jadwal: { status?: string | null; attendance_status?: string | null }[],
): { total: number; jalan: number; hadir: number; minHadir: number; tuntas: boolean; terbit: boolean } {
  const tot = Number(total) > 0 ? Number(total) : 8;
  const selesai = jadwal.filter((s) => s.status === "completed");
  const absen = selesai.filter((s) => TIDAK_HADIR.has(String(s.attendance_status || "").toLowerCase())).length;
  const jalan = Math.min(tot, Math.max(Number(used) || 0, selesai.length));
  const hadir = Math.max(0, Math.min(tot, Math.max(Number(used) || 0, selesai.length) - absen));
  const minHadir = Math.ceil(tot * REGULER_MIN_HADIR);
  const tuntas = jalan >= tot;
  return { total: tot, jalan, hadir, minHadir, tuntas, terbit: tuntas && hadir >= minHadir };
}
