// =============================================================================
// src/data/linkBio.ts — [link-bio-v1]
//
// Isi halaman /links, pengganti linktr.ee/asklinguo (Bug Tracker a3cad0cb, Intan,
// 23 Okt 2026: "sesuai info Ka Dhani saat meeting, Linktree diganti punya Linguo
// sendiri"). Urutan & label mengikuti Linktree lama per 23 Okt 2026, tapi tautannya
// dibenahi: yang dulu menunjuk ke Linktree lain (customersupportlinguo, LinguoB2B,
// B2BLinguo) kini langsung ke halaman/nomor Linguo sendiri.
//
// Mengubah isi bio: cukup edit berkas ini (tim sosmed minta lewat Bug Tracker /
// grup). Nomor WA & sosial media JANGAN diketik ulang — ambil dari BRAND_FACTS.
// =============================================================================
import { BRAND_FACTS } from "@/lib/brand-facts";
import { ETP_TOTAL_SESI, getEtpPriceLabel } from "@/lib/etpPricing";

export type BioLink = {
  /** Teks tombol. */
  label: string;
  /** Keterangan kecil di bawah label (opsional). */
  note?: string;
  /** URL tujuan — path internal ("/jadwal-kelas-reguler") atau URL penuh (wa.me). */
  href: string;
  /** Tombol yang ditonjolkan (warna brand penuh). */
  highlight?: boolean;
  /** Ilustrasi kartu agar tetap sesuai saat urutan tautan berubah. */
  illustration: string;
};

const CS_WA = `https://wa.me/${BRAND_FACTS.contact.whatsapp}?text=${encodeURIComponent("Halo Linguo, saya mau tanya kelas bahasa")}`;
const PENGADUAN_WA = `https://wa.me/6281320113243?text=${encodeURIComponent("Halo Linguo, saya ingin menyampaikan saran/keluhan")}`;

export const BIO_LINKS: BioLink[] = [
  { illustration: "support", label: "Customer Support", note: "Chat WhatsApp admin Linguo", href: CS_WA, highlight: true },
  { illustration: "reguler", label: "Pendaftaran Kelas Reguler", note: "Gelombang Jan 2027 · 6 bahasa · early bird 250rb s.d. 20 Des", href: "/jadwal-kelas-reguler" },
  {
    illustration: "test-prep",
    label: "Pendaftaran Kelas TOEFL/IELTS Prep",
    get note() { return `${getEtpPriceLabel()} · ${ETP_TOTAL_SESI} sesi`; },
    href: "/jadwal-kelas-reguler?tab=etp",
  },
  { illustration: "private", label: "Pendaftaran Private Class (Online/Offline)", note: `Mulai ${BRAND_FACTS.price.fromLabel} per sesi`, href: "/kelas-trial" },
  { illustration: "native", label: "Kelas Bersama Native Teacher", note: "Private dengan penutur asli", href: "/harga" },
  { illustration: "corporate", label: "Linguo for Corporate (B2B)", note: "Pelatihan bahasa untuk tim perusahaan", href: "/corporate" },
  { illustration: "elearning", label: "E-Learning: Video Rekaman Kelas", note: "Ditonton, bukan e-book · 79rb/6 bulan per bahasa", href: "/toko/paket-elearning" },
  { illustration: "ebook", label: "E-book Belajar Bahasa", note: "Buku digital · cuma 99k", href: "/toko?jenis=ebook" },
  { illustration: "karir", label: "Lowongan Kerja Linguo", note: "Karir & rekrutmen pengajar", href: "/karir" },
  { illustration: "pengaduan", label: "Layanan Pengaduan, Saran & Keluhan", note: "WhatsApp tim kurikulum", href: PENGADUAN_WA },
];
