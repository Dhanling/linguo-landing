// [promo-paket-popup-v1] Poster promo paket level untuk pop-up dashboard.
// Digambar pakai HTML, bukan JPG, supaya angka diskonnya selalu ikut
// PROMO_PAKET_LEVEL_TIERS dan teksnya tajam di layar mana pun.
// Semua warna inline: aturan `lms-dark` menimpa kelas warna Tailwind dengan !important,
// sedangkan poster harus tampil sama di mode terang maupun gelap.
import { PROMO_PAKET_LEVEL_TIERS } from "@/components/PromoPaketLevel";

const KUNING = "#F2CB05";
const TINTA = "#12172B";

export default function PromoPaketPoster() {
  const maks = Math.max(...PROMO_PAKET_LEVEL_TIERS.map((t) => t.pct));
  return (
    <div
      style={{ background: "linear-gradient(160deg, #1A9E9E 0%, #127878 55%, #0C5656 100%)", color: "#ffffff" }}
      className="relative overflow-hidden rounded-2xl px-6 pb-5 pt-6 text-center shadow-lg sm:px-8 sm:pt-7"
    >
      {/* Lingkaran hias */}
      <div aria-hidden style={{ background: "rgba(255,255,255,.07)" }} className="absolute -right-20 -top-20 h-56 w-56 rounded-full" />
      <div aria-hidden style={{ background: "rgba(255,255,255,.05)" }} className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full" />

      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo-white.png" alt="Linguo" className="mx-auto h-9 w-auto object-contain" />
        <p
          style={{ background: KUNING, color: TINTA }}
          className="mx-auto mt-3 w-fit rounded-full px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider"
        >
          Promo s.d. 31 Januari 2027
        </p>

        <h2 className="mt-4 text-[22px] font-extrabold leading-tight sm:text-[25px]">Ambil per level,<br />hemat hingga</h2>
        <p style={{ color: KUNING }} className="text-[88px] font-extrabold leading-none tracking-tighter sm:text-[108px]">
          {maks}%
        </p>

        <p style={{ color: "rgba(255,255,255,.92)" }} className="mt-3 text-[13px] font-medium leading-relaxed sm:text-sm">
          Kelas Private, Semi-Private &amp; Kids, semua bahasa. Ambil level penuh sekaligus (mis. semua sublevel A1) dan
          bayar lunas.
        </p>

        <div className="mt-4 grid grid-cols-4 gap-2">
          {PROMO_PAKET_LEVEL_TIERS.map((t) => (
            <div key={t.levels} style={{ background: "#ffffff" }} className="rounded-xl px-1 py-2">
              <div style={{ color: "#127878" }} className="text-xl font-extrabold leading-tight sm:text-2xl">{t.pct}%</div>
              <div style={{ color: TINTA }} className="text-[11px] font-bold">{t.levels}</div>
            </div>
          ))}
        </div>

        <p style={{ color: "rgba(255,255,255,.8)" }} className="mt-4 text-[10.5px] leading-snug">
          Diskon untuk biaya kelas, tidak termasuk paket Recording + E-Book. Tidak bisa digabung dengan cicilan atau promo
          lain. Ambil per sublevel tetap bisa dengan harga normal.
        </p>
      </div>
    </div>
  );
}
