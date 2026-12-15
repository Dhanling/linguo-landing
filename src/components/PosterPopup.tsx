"use client";

// [poster-popup-v1] Pop-up poster saat pengunjung baru masuk website (pola yang
// dipakai Ruangguru), bedanya isinya BUKAN form pilih jenjang melainkan poster
// promo Linguo apa adanya + satu tombol aksi.
//
// Aturan mainnya:
//   - [poster-popup-sekali-v1] Muncul SEKALI saja per poster per browser:
//     begitu tampil, dicatat di localStorage (kuncinya ikut nama berkas
//     poster), jadi refresh / kunjungan berikutnya tidak memunculkannya lagi.
//     Ganti POSTER_SRC → kuncinya berubah → poster baru tampil sekali lagi.
//   - Perpindahan halaman di DALAM situs (klik menu) tidak memunculkannya lagi,
//     karena komponen ini hidup di layout dan tidak ter-mount ulang selama
//     navigasi klien.
//   - [poster-popup-lcp-v1] Muncul SESUDAH pengunjung pertama kali scroll
//     (jeda 0,8 dtk), atau 6 dtk sesudah halaman selesai dimuat kalau dia
//     diam saja. Dulu ditunda 1,2 dtk sejak mount — di HP poster ini jadi
//     elemen terbesar di layar sehingga Google mencatatnya sebagai LCP
//     (±12 dtk, skor Performa 33). Chrome berhenti mencatat LCP begitu
//     pengguna scroll, jadi poster yang muncul sesudah scroll tak lagi
//     dihitung.
//   - Halaman ber-chrome sendiri & halaman "kerja" (dashboard siswa, laporan,
//     form pendataan, pembayaran, pengerjaan kuis, checkout) dilewati — daftar
//     yang sama dengan PromoTopBar/BatchRegulerTopBar, ditambah alur yang
//     sedang di tengah transaksi.
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { useOverlayLock } from "@/lib/overlayStore";

// [reguler-jan27-harga-v1] Poster November (Rp150.000, "batch November dibuka")
// sudah basi sejak harga baru 22 Nov 2026 — pop-up DIMATIKAN sampai ada poster
// gelombang Januari 2027 (early bird Rp250.000 s.d. 20 Des, normal Rp300.000).
// Untuk menyalakan lagi: ganti POSTER_SRC ke berkas poster baru & POSTER_AKTIF = true.
const POSTER_AKTIF = false;
// Ganti kalau posternya diperbarui.
const POSTER_SRC = "/popup-reguler-november.jpg";
const POSTER_W = 1200;
const POSTER_H = 972;
const POSTER_ALT =
  "Kelas Reguler gelombang Januari 2027 — early bird Rp250.000 s.d. 20 Des (normal Rp300.000), 8x pertemuan, pendaftaran dibuka";
const SEEN_KEY = `poster-popup-seen:${POSTER_SRC}`;

function sudahPernahLihat() {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function tandaiSudahLihat() {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // localStorage diblokir (mode privat dsb.) — biarkan, paling muncul lagi.
  }
}

// Ke mana poster ini mengarah. Poster mengiklankan Kelas Reguler batch
// terdekat, jadi tujuannya halaman jadwal batch (di situ ada tombol daftarnya).
const CTA_HREF = "/jadwal-kelas-reguler";
const CTA_LABEL = "Lihat Jadwal & Daftar";

const DELAY_SESUDAH_SCROLL_MS = 800;
const DELAY_SESUDAH_LOAD_MS = 6000;

const EXCLUDED = [
  "/links", // Halaman bio memakai daftar tautan tanpa promosi mengambang.
  "/akun",
  "/student",
  "/laporan-b2b",
  "/pendataan", "/review-faq", "/audit-kerja",
  "/payment",
  "/kuis",
  "/auth",
  "/onboarding",
  "/pretest",
  "/alquran", // [quran-reader-v1] layar baca mushaf — pop-up menutupi halaman yang sedang dibaca
  "/micro-teaching",
  "/simulasi",
  "/watch",
  "/links", // [link-bio-utm-v1] pengunjung bio sudah tahu tujuannya — data 30 hari (29 Okt): 26 orang cuma menekan Tutup
];

export default function PosterPopup() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [masuk, setMasuk] = useState(false); // pemicu animasi masuk

  const dilewati = EXCLUDED.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (!POSTER_AKTIF || dilewati || sudahPernahLihat()) return;

    let id: ReturnType<typeof setTimeout> | undefined;
    let sudah = false;
    const tampil = (ms: number) => {
      if (sudah) return;
      sudah = true;
      lepas();
      clearTimeout(id);
      id = setTimeout(() => {
        tandaiSudahLihat();
        setOpen(true);
        requestAnimationFrame(() => setMasuk(true));
      }, ms);
    };
    const onScroll = () => tampil(DELAY_SESUDAH_SCROLL_MS);
    const onLoad = () => {
      if (!sudah) id = setTimeout(() => tampil(0), DELAY_SESUDAH_LOAD_MS);
    };
    const lepas = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("load", onLoad);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad);
    return () => {
      lepas();
      clearTimeout(id);
    };
  }, [dilewati]);

  const close = useCallback(() => {
    setMasuk(false);
    // Tunggu animasi keluar selesai baru di-unmount.
    setTimeout(() => setOpen(false), 200);
  }, []);

  // Kunci scroll body selama pop-up terbuka.
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // [ling-hide-fab-overlay-v1] daftarkan overlay global → FAB WhatsApp disembunyikan
  useOverlayLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Promo Linguo"
      onClick={close}
      className={`fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto p-4 backdrop-blur-sm transition-opacity duration-200 ${
        masuk ? "bg-black/60 opacity-100" : "bg-black/0 opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative my-auto w-full max-w-[440px] transition-all duration-300 ease-out ${
          masuk ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-95 opacity-0"
        }`}
      >
        {/* Tombol tutup ditaruh DI LUAR poster (bukan menimpa) supaya tidak
            menutupi logo/teks poster dan tetap terlihat di poster mana pun. */}
        <button
          type="button"
          onClick={close}
          aria-label="Tutup"
          className="absolute -top-3 -right-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white text-slate-700 shadow-lg ring-1 ring-black/5 transition hover:scale-110 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>

        <Link href={CTA_HREF} prefetch={false} onClick={close} className="block">
          <Image
            src={POSTER_SRC}
            alt={POSTER_ALT}
            width={POSTER_W}
            height={POSTER_H}
            sizes="(max-width: 480px) 92vw, 440px"
            className="h-auto w-full rounded-2xl shadow-2xl"
            priority={false}
          />
        </Link>

        <Link
          href={CTA_HREF} prefetch={false}
          onClick={close}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#FFD43B] px-5 py-3 text-sm font-extrabold text-slate-900 shadow-lg transition-transform duration-200 hover:scale-[1.03] sm:text-base"
        >
          {CTA_LABEL} <ArrowRight className="h-4 w-4" />
        </Link>

        <button
          type="button"
          onClick={close}
          className="mx-auto mt-2 block px-3 py-1 text-xs font-semibold text-white/80 underline-offset-2 transition hover:text-white hover:underline"
        >
          Nanti saja
        </button>
      </div>
    </div>
  );
}
