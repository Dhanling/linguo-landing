"use client";
// =============================================================================
// [daftar-page-funnel-v1] Langkah 1 — pilih bahasa.
//
// Halaman ini DIINDEKS, jadi daftar bahasanya wajib berupa <a href> yang ada di
// HTML (bukan tombol router.push): itu satu-satunya cara crawler menemukan 60+
// halaman /daftar/<bahasa>. [daftar-dropdown-bahasa-v1] Pilihannya kini pop-up
// <dialog>: saat tertutup isinya hanya tidak ditampilkan browser, BUKAN dicabut
// dari DOM, supaya semua tautan tetap ada di HTML awal. Jangan pakai useSearchParams di sini — lihat ui.tsx.
// =============================================================================

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, X } from "lucide-react";
import { RectFlag } from "@/components/RectFlag";
import { REGULER_LANGS } from "@/lib/programLanguages";
import { useOpenRegulerLangs } from "@/lib/useOpenRegulerLangs";
import { SEMI_PRIVATE_MIN, SEMI_PRIVATE_MAX } from "@/lib/trial-pricing";
import { punyaSlide } from "@/data/bahasaPunyaSlide";
import { regulerLangName } from "@/lib/classLanguage";
import {
  LANG_CATEGORIES,
  langNameId,
  langSlugOf,
  programsForLang,
  type ProgramSlug,
} from "@/lib/funnelRouting";
import { Card, getFlagCode, useQueryHints } from "./ui";

// Bahasa favorit tampil paling atas; sisanya urut abjad nama Indonesia.
const FAVORIT = LANG_CATEGORIES.find((c) => c.label === "Populer")?.langs ?? [];
// [bahasa-soon-v1] Bahasa yang dek slidenya belum ada → "Soon", belum bisa dipilih.
const NON_FAVORIT = [...new Set(LANG_CATEGORIES.flatMap((c) => c.langs))]
  .filter((l) => !FAVORIT.includes(l))
  .sort((a, b) => langNameId(a).localeCompare(langNameId(b), "id"));
const LAINNYA = NON_FAVORIT.filter(punyaSlide);
const SEGERA = NON_FAVORIT.filter((l) => !punyaSlide(l));

export default function StepLang() {
  const hints = useQueryHints();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);

  // Masuk lewat menu "Kelas Reguler" → cuma bahasa yang punya batch reguler.
  const regulerOnly = hints.program === "reguler";
  // [semi-private-mekanisme-grup-v1] Masuk lewat menu "Semi Private" → mekanisme
  // pembentukan grup dijelaskan SEBELUM bahasa dipilih. Banyak calon siswa mengira
  // Linguo yang mengumpulkan beberapa pendaftar jadi satu grup kecil; kalau salah
  // pahamnya baru ketahuan di percakapan WhatsApp setelah bayar, itu sudah telat.
  const semiPrivateEntry = hints.program === "semi-private";

  // [reguler-buka-dari-batch-v1] hanya bahasa yang batch regulernya sedang dibuka.
  const openReguler = useOpenRegulerLangs();
  const groups = useMemo(() => {
    const semua = regulerOnly
      ? [{ label: "", soon: false, langs: openReguler ? REGULER_LANGS.filter((l) => openReguler.includes(l)) : [...REGULER_LANGS] }]
      : [
          { label: "Bahasa favorit", langs: [...FAVORIT], soon: false },
          { label: "Bahasa lainnya", langs: LAINNYA, soon: false },
          { label: "Segera hadir", langs: SEGERA, soon: true },
        ];
    const q = search.trim().toLowerCase();
    return semua
      .map((g) => ({
        ...g,
        langs: q ? g.langs.filter((l) => l.toLowerCase().includes(q) || langNameId(l).toLowerCase().includes(q)) : g.langs,
      }))
      .filter((g) => g.langs.length > 0);
  }, [regulerOnly, search, openReguler]);

  const labelOf = (l: string) => (regulerOnly ? regulerLangName(l) : langNameId(l));

  useEffect(() => {
    const dlg = panelRef.current;
    if (!open || !dlg) return;
    // showModal: tampil di lapisan teratas (di atas banner & tombol chat), fokus
    // terkunci di dalam, Esc menutup, dan fokus kembali ke tombol sesudahnya.
    dlg.showModal();
    // Di HP jangan langsung fokus ke pencarian: keyboard menutupi daftarnya.
    if (window.matchMedia("(pointer: fine)").matches) searchRef.current?.focus();
    const root = document.documentElement;
    const lama = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = lama;
      dlg.close();
    };
  }, [open]);

  // Papan ketik: panah menelusuri daftar, Enter di pencarian = hasil pertama.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    const links = Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    if (e.key === "Enter" && e.target === searchRef.current) {
      e.preventDefault();
      if (search.trim()) links[0]?.click();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "ArrowUp" && i <= 0) searchRef.current?.focus();
    else links[e.key === "ArrowDown" ? Math.min(i + 1, links.length - 1) : i - 1]?.focus();
  };

  // Program & level yang sudah diketahui ikut menempel di tautan SESUDAH hidrasi
  // — HTML awalnya tetap tautan bersih /daftar/<bahasa> supaya bisa dirayapi.
  const hrefFor = (langEn: string) => {
    const base = `/daftar/${langSlugOf(langEn)}`;
    const prog =
      hints.program && programsForLang(langEn).includes(hints.program as ProgramSlug)
        ? `/${hints.program}`
        : "";
    const level = hints.level ? `?level=${encodeURIComponent(hints.level)}` : "";
    return base + prog + level;
  };

  return (
    <Card>
      <h1 className="text-3xl font-extrabold sm:text-4xl text-slate-900">Mau belajar bahasa apa?</h1>
      <p className="mt-2 text-base text-slate-500 sm:text-lg">
        {regulerOnly
          ? "Bahasa yang punya jadwal Kelas Reguler"
          : semiPrivateEntry
          ? "Pilih bahasa untuk kelas Semi-Private grup kecilmu."
          : "Pengajar bersertifikat, kelas mulai dari Rp 100.000/sesi."}
      </p>

      {semiPrivateEntry && (
        <div className="mt-4 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
          <p className="text-sm leading-relaxed text-amber-900">
            Untuk {SEMI_PRIVATE_MIN}–{SEMI_PRIVATE_MAX} orang yang <b>sudah punya grup sendiri</b>. Linguo tidak
            mencarikan teman belajar. Belum punya?{" "}
            <Link href="/daftar?program=private" className="font-semibold underline">Pilih Private</Link>
          </p>
        </div>
      )}

      <div className="mt-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="daftar-pilihan-bahasa"
          className={`flex w-full items-center gap-4 rounded-2xl border-2 bg-white px-5 py-4 text-left text-lg transition-all hover:border-[#1A9E9E]/50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1A9E9E]/20 sm:py-5 sm:text-xl ${open ? "border-[#1A9E9E]" : "border-slate-200"}`}
        >
          {picked && <RectFlag code={getFlagCode(picked)} h={28} />}
          <span className={`flex-1 font-semibold ${picked ? "text-slate-900" : "text-slate-500"}`}>
            {picked ? labelOf(picked) : "Pilih bahasa"}
          </span>
          <ChevronDown aria-hidden className="h-6 w-6 shrink-0 text-slate-400" />
        </button>

        <dialog
          ref={panelRef}
          id="daftar-pilihan-bahasa"
          aria-labelledby="daftar-judul-popup"
          onKeyDown={onKeyDown}
          onClose={() => setOpen(false)}
          onClick={(e) => {
            // Klik di area gelap (elemen dialog itu sendiri) menutup pop-up.
            if (e.target === e.currentTarget) setOpen(false);
          }}
          className="m-auto max-h-[min(85dvh,42rem)] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-3xl bg-white p-0 shadow-2xl backdrop:bg-slate-900/50 open:flex"
        >
          <div className="flex min-h-0 w-full flex-col">
          <div className="flex shrink-0 items-center justify-between pb-1 pl-5 pr-3 pt-4 sm:pl-6 sm:pr-4">
            <h2 id="daftar-judul-popup" className="text-xl font-bold text-slate-900 sm:text-2xl">Pilih bahasa</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup"
              className="rounded-full p-2.5 text-slate-500 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A9E9E]"
            >
              <X aria-hidden className="h-6 w-6" />
            </button>
          </div>
          <div className="relative shrink-0 border-b border-slate-100">
            <Search aria-hidden className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Cari bahasa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Cari bahasa"
              className="w-full bg-transparent py-4 pl-14 pr-5 text-base text-slate-900 focus:outline-none sm:text-lg"
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
            {groups.map((g) => (
              <div key={g.label || "semua"}>
                {g.label && <p className="px-3 pb-1 pt-3 text-sm font-bold text-slate-500">{g.label}</p>}
                <ul className="grid grid-cols-1 sm:grid-cols-2">
                  {g.langs.map((l) => (
                    <li key={l}>
                      {g.soon ? (
                        <span className="flex items-center gap-4 px-3 py-3 text-base font-medium text-slate-500 sm:text-lg">
                          <span className="opacity-60"><RectFlag code={getFlagCode(l)} h={26} /></span>
                          {labelOf(l)}
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">Soon</span>
                        </span>
                      ) : (
                      <Link
                        href={hrefFor(l)}
                        onClick={(e) => {
                          // Klik "buka di tab baru" tidak mengubah pilihan di halaman ini.
                          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                          setPicked(l);
                          setOpen(false);
                        }}
                        className="flex items-center gap-4 rounded-xl px-3 py-3 text-base font-medium text-slate-700 hover:bg-[#1A9E9E]/10 hover:text-[#1A9E9E] focus:bg-[#1A9E9E]/10 focus:text-[#1A9E9E] focus:outline-none sm:text-lg"
                      >
                        <RectFlag code={getFlagCode(l)} h={26} />
                        {labelOf(l)}
                      </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {groups.length === 0 && (
              <p className="px-3 py-6 text-center text-base text-slate-500">Bahasa &ldquo;{search}&rdquo; tidak ditemukan.</p>
            )}
          </div>
          </div>
        </dialog>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500 sm:text-base">
        Belum tahu levelmu?{" "}
        <Link href="/silabus/english/coba" className="font-semibold text-[#1A9E9E] hover:underline">
          Ambil tes penempatan gratis
        </Link>
      </p>
    </Card>
  );
}
