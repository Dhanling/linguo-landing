"use client";
// [promo-paket-level-v1] Promo percobaan 8 Des 2026 – 31 Jan 2027 (keputusan owner):
// Private, Semi-Private & Kids semua bahasa. Ambil level CEFR penuh sekaligus + bayar
// lunas → 1 level 10% · 2 level 11% · 3 level 13% · 4+ level 14%. Kartu ini
// menyembunyikan diri sendiri sesudah tanggal akhir. Aturan yang sama ada di
// api/chat (Minling), suggest-reply & faq bot WA, serta wizard Pembayaran WA Inbox.

export const PROMO_PAKET_LEVEL_TIERS = [
  { levels: "1 level", pct: 10 },
  { levels: "2 level", pct: 11 },
  { levels: "3 level", pct: 13 },
  { levels: "4+ level", pct: 14 },
] as const;
export const PROMO_PAKET_LEVEL_UNTIL = "2027-01-31T23:59:59+07:00";

export function promoPaketLevelActive(now: Date = new Date()): boolean {
  return now.getTime() <= new Date(PROMO_PAKET_LEVEL_UNTIL).getTime();
}

const WA_TEXT = "Halo Min Ling! Saya mau tanya promo paket level (diskon s.d. 14%) untuk kelas ";

export function promoPaketLevelWa(program: string): string {
  return `https://wa.me/6282116859493?text=${encodeURIComponent(WA_TEXT + program)}`;
}

export default function PromoPaketLevel({
  program = "Private",
  compact = false,
  className = "",
}: {
  program?: string;
  compact?: boolean;
  className?: string;
}) {
  if (!promoPaketLevelActive()) return null;
  const wa = promoPaketLevelWa(program);

  if (compact) {
    return (
      <div className={`rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 ${className}`}>
        <span className="font-extrabold">Promo paket level s.d. 31 Jan</span> — ambil 1 level penuh &amp; bayar lunas, hemat{" "}
        {PROMO_PAKET_LEVEL_TIERS.map((t) => `${t.pct}% (${t.levels})`).join(" · ")}.{" "}
        <a href={wa} target="_blank" rel="noopener noreferrer" className="font-bold underline">
          Tanya admin
        </a>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-4 sm:p-5 ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-700">Promo s.d. 31 Januari 2027</p>
          <h3 className="mt-0.5 text-base font-extrabold text-slate-900 sm:text-lg">Ambil per level, hemat hingga 14%</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
            Berlaku untuk Kelas Private, Semi-Private &amp; Kids semua bahasa. Ambil level penuh sekaligus (mis. A1 =
            semua sublevel A1) dan bayar lunas. Ambil per sublevel tetap bisa dengan harga normal.
          </p>
        </div>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="promo-paket-cta shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-slate-800"
        >
          Tanya promo
        </a>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {PROMO_PAKET_LEVEL_TIERS.map((t) => (
          <div key={t.levels} className="rounded-xl border border-amber-100 bg-white px-2 py-2 text-center">
            <div className="text-lg font-extrabold text-amber-600 sm:text-xl">{t.pct}%</div>
            <div className="text-[11px] font-semibold text-slate-500">{t.levels}</div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-slate-400">
        Diskon untuk biaya kelas, tidak termasuk paket Recording + E-Book. Tidak bisa digabung dengan cicilan atau promo lain.
      </p>
    </div>
  );
}
