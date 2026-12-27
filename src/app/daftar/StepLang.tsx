"use client";
// =============================================================================
// [daftar-page-funnel-v1] Langkah 1 — pilih bahasa.
//
// Halaman ini DIINDEKS, jadi daftar bahasanya wajib berupa <a href> yang ada di
// HTML (bukan tombol router.push): itu satu-satunya cara crawler menemukan 60+
// halaman /daftar/<bahasa>. [daftar-dropdown-bahasa-v1] Pilihannya kini dropdown:
// saat tertutup panelnya hanya disembunyikan lewat CSS (class "hidden"), BUKAN
// dicabut dari DOM, supaya semua tautan tetap ada di HTML awal. Jangan pakai useSearchParams di sini — lihat ui.tsx.
// =============================================================================

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { RectFlag } from "@/components/RectFlag";
import { REGULER_LANGS } from "@/lib/programLanguages";
import { useOpenRegulerLangs } from "@/lib/useOpenRegulerLangs";
import { SEMI_PRIVATE_MIN, SEMI_PRIVATE_MAX } from "@/lib/trial-pricing";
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
const LAINNYA = [...new Set(LANG_CATEGORIES.flatMap((c) => c.langs))]
  .filter((l) => !FAVORIT.includes(l))
  .sort((a, b) => langNameId(a).localeCompare(langNameId(b), "id"));

export default function StepLang() {
  const hints = useQueryHints();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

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
      ? [{ label: "", langs: openReguler ? REGULER_LANGS.filter((l) => openReguler.includes(l)) : [...REGULER_LANGS] }]
      : [
          { label: "Bahasa favorit", langs: [...FAVORIT] },
          { label: "Bahasa lainnya", langs: LAINNYA },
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
    if (!open) return;
    // Di HP jangan langsung fokus: keyboard akan menutupi daftar bahasanya.
    if (window.matchMedia("(pointer: fine)").matches) searchRef.current?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Papan ketik: Esc menutup, panah menelusuri daftar, Enter di pencarian = hasil pertama.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Escape") {
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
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
          : "Pilih bahasa yang kamu minati — 60+ bahasa, pengajar bersertifikat, kelas mulai dari Rp 100.000/sesi."}
      </p>

      {semiPrivateEntry && (
        <div className="mt-4 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
          <p className="text-base font-bold text-amber-900">💡 Info Semi-Private</p>
          <p className="mt-1 text-sm leading-relaxed text-amber-900/90">
            Program Semi-Private diperuntukkan bagi kamu yang <b>sudah memiliki anggota grup sendiri</b>,
            seperti teman, keluarga, atau rekan kerja yang ingin belajar bersama.{" "}
            <b>Linguo tidak mengumpulkan siswa</b> dari pendaftar lain untuk membentuk grup.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-amber-900/90">
            Satu grup berisi <b>{SEMI_PRIVATE_MIN}–{SEMI_PRIVATE_MAX} orang</b>, dan tiap anggota mendaftar
            serta membayar porsinya masing-masing lewat halaman ini. Belum punya teman belajar?{" "}
            <Link href="/daftar?program=private" className="font-semibold underline">
              Kelas Private 1-on-1
            </Link>{" "}
            mungkin lebih cocok.
          </p>
        </div>
      )}

      <div ref={boxRef} onKeyDown={onKeyDown} className="relative mt-6">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="daftar-pilihan-bahasa"
          className={`flex w-full items-center gap-4 rounded-2xl border-2 bg-white px-5 py-4 text-left text-lg transition-all hover:border-[#1A9E9E]/50 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1A9E9E]/20 sm:py-5 sm:text-xl ${open ? "border-[#1A9E9E]" : "border-slate-200"}`}
        >
          {picked && <RectFlag code={getFlagCode(picked)} h={28} />}
          <span className={`flex-1 font-semibold ${picked ? "text-slate-900" : "text-slate-500"}`}>
            {picked ? labelOf(picked) : "Pilih bahasa"}
          </span>
          <ChevronDown aria-hidden className={`h-6 w-6 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        <div
          ref={panelRef}
          id="daftar-pilihan-bahasa"
          className={`${open ? "" : "hidden"} absolute inset-x-0 top-full z-20 mt-2 scroll-mb-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl`}
        >
          <div className="relative border-b border-slate-100">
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
          <div className="max-h-[22rem] overflow-y-auto overscroll-contain p-2">
            {groups.map((g) => (
              <div key={g.label || "semua"}>
                {g.label && <p className="px-3 pb-1 pt-3 text-sm font-bold text-slate-500">{g.label}</p>}
                <ul>
                  {g.langs.map((l) => (
                    <li key={l}>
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
      </div>

      <p className="mt-6 text-center text-sm text-slate-500 sm:text-base">
        Belum tahu levelmu?{" "}
        <Link href="/silabus/english/coba" className="font-semibold text-[#1A9E9E] hover:underline">
          Ambil tes penempatan gratis
        </Link>{" "}
        dulu — hasilnya langsung terpakai di formulir ini.
      </p>
    </Card>
  );
}
