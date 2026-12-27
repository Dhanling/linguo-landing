"use client";
// =============================================================================
// [daftar-page-funnel-v1] Langkah 2 — pilih program untuk satu bahasa.
//
// Halaman ini DIINDEKS (/daftar/<bahasa>), jadi kartunya <a href> nyata dan
// harganya dirender di server: harga "Mulai dari" per kategori bahasa itu isi
// halaman yang justru dicari orang. Jangan pakai useSearchParams — lihat ui.tsx.
// =============================================================================

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  getLanguageCategory,
  PRICE_A1_60MIN,
  getSemiPrivatePrice,
  getKidsBasePerSession,
} from "@/lib/trial-pricing";
import {
  PROGRAM_LABELS,
  kursusSlugOf,
  langNameId,
  langSlugOf,
  programsForLang,
  type ProgramSlug,
} from "@/lib/funnelRouting";
import { Card, BackLink, Chosen, fmtRp, useQueryHints } from "./ui";
import { useOpenRegulerLangs } from "@/lib/useOpenRegulerLangs";
import { getRegulerPriceShort, isRegulerEarlyBird, REGULER_MIN_PESERTA } from "@/lib/regulerPricing";

// Ringkasan kartu program. Harga WAJIB dari lib/trial-pricing (kategori bahasa
// A–E), bukan angka hardcode — sumber yang sama dengan /harga & invoice.
function programMeta(slug: ProgramSlug, langEn: string) {
  const cat = getLanguageCategory(langEn) || "C";
  switch (slug) {
    case "private":
      return {
        desc: "1-on-1 via Zoom, jadwal fleksibel, materi menyesuaikan targetmu",
        price: "Mulai " + fmtRp(PRICE_A1_60MIN[cat] ?? 100000) + "/sesi",
        highlight: true,
        note: "",
      };
    case "semi-private": {
      // [aeo-semi-private-mulai-dari-v1] Dulu angka "Mulai dari" di sini diambil
      // dari grup 10 orang — grup TERBESAR, alias harga per orang paling murah
      // yang mungkin. Hasilnya halaman ini menulis "Mulai Rp 25.000/orang/sesi"
      // sementara brand-facts.ts, /harga, dan homepage menulis "mulai
      // Rp 75.000/siswa/sesi" (grup terkecil, 2 orang). Dua-duanya dihitung
      // benar dari pricelist yang sama, tapi publik jadi melihat dua angka
      // "mulai dari" yang berbeda untuk produk yang sama — persis inkonsistensi
      // yang bikin mesin jawaban berhenti mengutip angka kita.
      //
      // Sekarang "Mulai" memakai dasar yang sama dengan seluruh situs (grup 2),
      // dan harga termurahnya tetap dipajang di note lengkap dengan syaratnya
      // supaya daya tariknya tidak hilang tapi juga tidak menyamar jadi klaim
      // "mulai dari".
      const perDua = getSemiPrivatePrice(langEn, "A1", 2, 60).perStudent;
      const perSepuluh = getSemiPrivatePrice(langEn, "A1", 10, 60).perStudent;
      return {
        // [semi-private-mekanisme-grup-v1] Deskripsi kartu menyebut siapa yang
        // mengumpulkan grupnya — supaya salah paham "Linguo yang carikan teman"
        // sudah terbantah di kartu, bukan cuma di halaman berikutnya.
        desc: "Grup kecil 2–10 orang yang kamu kumpulkan sendiri — lebih hemat per orang",
        price:
          perDua > 0 ? "Mulai " + fmtRp(perDua) + "/orang/sesi" : "Patungan grup — hemat per orang",
        highlight: false,
        note:
          perSepuluh > 0
            ? `*Anggota grup dicari sendiri (teman/keluarga/rekan kerja). Makin ramai makin hemat — sampai ${fmtRp(perSepuluh)}/orang di grup 10`
            : "*Anggota grup dicari sendiri (teman/keluarga/rekan kerja)",
      };
    }
    case "reguler":
      return {
        desc: "Grup class, jadwal tetap, 8 sesi @90 menit (1x/minggu)",
        // [reguler-jan27-harga-v1] EB 250rb s.d. 20 Des 2026, lalu 300rb — otomatis.
        price: getRegulerPriceShort() + "/8 sesi",
        highlight: false,
        note: (isRegulerEarlyBird() ? "*Early bird s.d. 20 Des 2026 (normal Rp300.000). " : "*")
          + `Kelas dibuka minimal ${REGULER_MIN_PESERTA} peserta`,
      };
    case "kids":
      return {
        desc: "1-on-1 untuk anak 5–12 tahun, fun & interaktif",
        price: "Mulai " + fmtRp(getKidsBasePerSession("little-learner", langEn)) + "/sesi",
        highlight: false,
        note: "",
      };
    case "ielts-toefl":
      return {
        desc: "16 sesi @90 menit, persiapan intensif IELTS / TOEFL",
        price: "Rp 300.000/2 bulan",
        highlight: false,
        note: "",
      };
  }
}

export default function StepProgram({ langEn }: { langEn: string }) {
  const openReguler = useOpenRegulerLangs();
  const hints = useQueryHints();
  const langId = langNameId(langEn);
  const kursusSlug = kursusSlugOf(langEn);
  const levelQuery = hints.level ? `?level=${encodeURIComponent(hints.level)}` : "";

  return (
    <Card>
      <BackLink href="/daftar">Ganti bahasa</BackLink>
      <Chosen langEn={langEn} />
      <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl text-slate-900">
        Daftar Kursus Bahasa {langId}
      </h1>
      <p className="mt-2 text-base text-slate-500 sm:text-lg">
        Pilih jenis kelas yang paling pas. Setelah pembayaran, tim Linguo mengatur jadwal &amp; pengajarmu.
      </p>

      <div className="mt-5 flex flex-col gap-3">
        {programsForLang(langEn)
          // [reguler-buka-dari-batch-v1] Reguler disembunyikan kalau batch bahasa ini tidak dibuka.
          .filter((slug) => slug !== "reguler" || !openReguler || openReguler.includes(langEn))
          .map((slug) => {
          const meta = programMeta(slug, langEn)!;
          return (
            <Link
              key={slug}
              href={`/daftar/${langSlugOf(langEn)}/${slug}${levelQuery}`}
              className={`flex items-start gap-4 rounded-2xl border-2 p-5 text-left transition-all hover:border-[#1A9E9E]/40 hover:shadow-md ${meta.highlight ? "border-[#1A9E9E]/20 bg-[#1A9E9E]/[0.02]" : "border-slate-100"}`}
            >
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">{PROGRAM_LABELS[slug]}</h2>
                  {meta.highlight && (
                    <span className="shrink-0 rounded-full bg-[#1A9E9E] px-2.5 py-0.5 text-xs font-bold text-white">POPULER</span>
                  )}
                </div>
                <p className="mt-1 text-base text-slate-500">{meta.desc}</p>
                <p className="mt-2 text-lg font-bold text-[#1A9E9E]">{meta.price}</p>
                {meta.note && <p className="mt-1 text-sm text-slate-500">{meta.note}</p>}
              </div>
              <ChevronRight aria-hidden className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
            </Link>
          );
        })}
      </div>

      {kursusSlug && (
        <p className="mt-6 text-center text-sm text-slate-500 sm:text-base">
          Masih menimbang?{" "}
          <Link href={`/kursus/bahasa-${kursusSlug}`} className="font-semibold text-[#1A9E9E] hover:underline">
            Lihat detail kursus Bahasa {langId}
          </Link>
        </p>
      )}
    </Card>
  );
}
