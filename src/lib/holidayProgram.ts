// [holiday-program-v1] Holiday Program English Kids (libur sekolah Des 2026–Jan 2027).
// Kelas GRUP anak (beda dengan Kelas Kids yang private/semi-private).
// Satu sumber angka untuk halaman /holiday-program dan kartu produk beranda.
// Mirror manual: dashboard src/components/wainbox/quickReplyData.ts (HOLIDAY_*),
// suggest-reply KNOWLEDGE, faq.md bot, landing chat route.ts.

export const HOLIDAY = {
  language: "English",
  sessions: 12,
  durationMin: 45,
  days: "Senin–Kamis",
  startDate: "2026-12-21",
  endDate: "2027-01-07",
  startLabel: "Senin, 21 Desember 2026",
  endLabel: "Kamis, 7 Januari 2027",
  regCloseLabel: "Sabtu, 19 Desember 2026",
  minKids: 3,
  maxKids: 6,
  priceEarly: 399_000,
  priceNormal: 450_000,
  /** Early bird berlaku s.d. akhir hari ini (WIB). */
  earlyUntil: "2026-12-16",
  earlyUntilLabel: "16 Desember 2026",
  siblingDiscountPct: 10,
  classes: [
    { key: "junior", name: "Junior", age: "6–8 tahun", time: "10.00–10.45 WIB" },
    { key: "explorer", name: "Explorer", age: "9–12 tahun", time: "16.00–16.45 WIB" },
  ],
} as const;

function todayWIB(now = new Date()): string {
  return new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}

export function holidayIsEarly(now = new Date()): boolean {
  return todayWIB(now) <= HOLIDAY.earlyUntil;
}

export function holidayPrice(now = new Date()): number {
  return holidayIsEarly(now) ? HOLIDAY.priceEarly : HOLIDAY.priceNormal;
}

export const rp = (n: number) => "Rp " + n.toLocaleString("id-ID");
