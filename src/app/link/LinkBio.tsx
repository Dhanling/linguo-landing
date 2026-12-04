// =============================================================================
// /link dan /link/<kanal>
// [link-bio-v1]
// Halaman link-in-bio milik sendiri, pengganti Linktree. Dipasang di bio tiap
// akun sosmed dengan alamat per kanal (linguo.id/link/ig, /link/tiktok, …) —
// kanalnya dibaca pelacak dari path (src/lib/bioSource.ts), jadi tab Sumber di
// Overview admin bisa memilah bio IG vs TikTok vs Threads. Lewat Linktree
// semuanya tercatat sama, dan TikTok malah jatuh ke "Langsung".
//
// Urutan tombol mengikuti tujuan terbanyak pengunjung link bio (jadwal Kelas
// Reguler). Tombolnya penunjuk jalan — data-track-kind="nav" supaya tidak
// terhitung konversi; yang dihitung tetap klik WA/Daftar di halaman tujuan.
// =============================================================================

import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, BookOpen, Briefcase, CalendarDays, ClipboardCheck, Globe,
  GraduationCap, MessageCircle, Smile, Sparkles, Star, UserPlus, Users,
} from "lucide-react";
import { BRAND_FACTS } from "@/lib/brand-facts";

export const linkBioMetadata: Metadata = {
  alternates: { canonical: "https://linguo.id/link" },
  title: "Linguo.id — Semua Tautan",
  description: `Kursus ${BRAND_FACTS.languageCountLabel} asing online: jadwal Kelas Reguler, kelas trial, kelas private, e-book, dan simulasi tes.`,
  robots: { index: false, follow: true },
};

const BRAND = BRAND_FACTS.brandColor;

const LINKS = [
  { href: "/jadwal-kelas-reguler", icon: CalendarDays, title: "Jadwal Kelas Reguler", sub: `Kelas grup · ${BRAND_FACTS.price.regulerLabel}` },
  { href: "/kelas-trial", icon: Sparkles, title: "Coba Kelas Trial", sub: "Satu sesi dulu sebelum ambil paket" },
  { href: "/kursus", icon: Users, title: "Kelas Private & Semi Private", sub: `${BRAND_FACTS.languageCountLabel} · jadwal fleksibel` },
  { href: "/persiapan-tes", icon: GraduationCap, title: "Persiapan Tes Bahasa", sub: "IELTS, TOEFL, HSK, JLPT, TOPIK" },
  { href: "/kelas-anak", icon: Smile, title: "Kelas Anak 5–12 Tahun", sub: `Mulai ${BRAND_FACTS.price.kidsFromLabel}` },
  { href: "/toko", icon: BookOpen, title: "E-Book & E-Learning", sub: `Belajar mandiri · ${BRAND_FACTS.price.ebookFromLabel}` },
  { href: "/simulasi", icon: ClipboardCheck, title: "Simulasi TOEFL & IELTS", sub: "Latihan sebelum tes sungguhan" },
  { href: "/corporate", icon: Briefcase, title: "Untuk Perusahaan & Institusi", sub: "Pelatihan bahasa karyawan" },
  { href: "/jadi-pengajar", icon: UserPlus, title: "Jadi Pengajar Linguo", sub: "Lowongan pengajar bahasa online" },
  { href: "/", icon: Globe, title: "Buka Website Linguo.id", sub: "Semua program & harga" },
];

const WA_URL = `${BRAND_FACTS.contact.whatsappUrl}?text=${encodeURIComponent(
  "Halo Linguo, saya mau tanya soal kelas bahasa.",
)}`;

export default function LinkBio() {
  const { googleReviews } = BRAND_FACTS;

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50/60 to-white flex flex-col items-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/FULL_LOGO_LINGUO_HIJAU.png" alt="Linguo.id" width={158} height={50} className="h-[50px] w-auto mx-auto" />
          <h1 className="mt-4 text-xl font-bold text-gray-900">
            Kursus {BRAND_FACTS.languageCountLabel} asing online
          </h1>
          <p className="mt-1 text-sm text-gray-500">Kelas live via Zoom bareng pengajar, dari Basic sampai Advance.</p>
          <a
            href={googleReviews.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 px-3 py-1 rounded-full bg-white border border-gray-200"
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {googleReviews.ratingLabel} · {googleReviews.countLabel} ulasan Google
          </a>
        </div>

        <nav data-track-kind="nav" className="flex flex-col gap-2.5">
          {LINKS.map((l, i) => {
            const utama = i === 0;
            return (
              <Link
                key={l.href}
                href={l.href}
                data-track={`Link bio · ${l.title}`}
                className={`group flex items-center gap-3 rounded-2xl px-4 py-3.5 border transition active:scale-[0.99] ${
                  utama ? "text-white border-transparent shadow-sm" : "bg-white border-gray-200 hover:border-[#1A9E9E] text-gray-900"
                }`}
                style={utama ? { background: BRAND } : undefined}
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={utama ? { background: "#ffffff26" } : { background: `${BRAND}1A`, color: BRAND }}
                >
                  <l.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold leading-tight">{l.title}</span>
                  <span className={`block text-xs mt-0.5 ${utama ? "text-white/85" : "text-gray-500"}`}>{l.sub}</span>
                </span>
                <ArrowRight className={`h-4 w-4 shrink-0 transition group-hover:translate-x-0.5 ${utama ? "text-white" : "text-gray-400"}`} />
              </Link>
            );
          })}
        </nav>

        <a
          href={WA_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-track="Link bio · Tanya CS via WhatsApp"
          className="mt-4 flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold text-white bg-[#25D366] active:scale-[0.99] transition"
        >
          <MessageCircle className="h-5 w-5" />
          Tanya CS via WhatsApp
        </a>

        <p className="mt-6 text-center text-xs text-gray-400">{BRAND_FACTS.legalName} · Bandung</p>
      </div>
    </div>
  );
}
