"use client";
// [home-rsc-v1] Pulau-pulau interaktif beranda. page.tsx sekarang komponen
// SERVER: bagian statis (klien, langkah, kelas populer, CTA, footer) jadi HTML
// murni tanpa JS, dan hanya komponen di berkas ini yang di-hydrate (TBT di
// PageSpeed HP dulu 460 ms karena seluruh beranda di-hydrate sebagai satu pohon).
import Image from "next/image";
import React, { useState, useEffect, useRef, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Globe, ChevronDown, ChevronLeft, ChevronRight, Mail, Star, Check, ArrowRight, ArrowUp, Menu, X, Zap, AtSign, Search, Sparkles, GraduationCap, Users, School, Baby, ClipboardList, MonitorPlay, BookOpen, Timer, Building2, Headphones, ScrollText, Languages, Clapperboard } from "lucide-react";
// [home-flags-subset-v1] Bendera beranda dari subset kecil (bukan set lengkap
// blade-flags 1,2 MB); kode di luar subset jatuh ke RectFlag lazy.
import { HOME_FLAGS } from "@/lib/flags/homeFlags";
import { RectFlag as RectFlagLazy } from "@/components/RectFlag";
// linguo-patch:private-pricing-v1 — harga Private mengikuti kategori bahasa
import { BRAND_FACTS } from "@/lib/brand-facts";
import { jsonLd, faqSchema } from "@/lib/schema"; // [aeo-schema-v1] // [aeo-brand-facts-v1] jumlah bahasa & harga "mulai dari" tidak lagi ditulis manual
import { getLanguageCategory, PRICE_A1_60MIN, getPrivateBase60, getSemiPrivatePrice, KIDS_PRICE, KIDS_LEVEL_KEY, computeKidsPerSession, getKidsBasePerSession, NATIVE_MULTIPLIER, isNativeAvailable, applyNativeMultiplier, applyOfflineSurcharge, supportsOffline, OFFLINE_SURCHARGE_PER_SESSION } from "@/lib/trial-pricing"; // linguo-patch:funnel-semi-private-calc-v1 · funnel-session-duration-v1 · funnel-private-level-price-v1 · native-pricing-v1 · kids-lang-pricing-v1 · offline-private-class-v1

import TokoCTA from "@/components/TokoCTA";
import TautanLegal from "@/components/TautanLegal"; // [xendit-legal-links-v1]
import Reveal from "@/components/Reveal"; // linguo-patch:scroll-reveal-v1
import HeroModel3D from "@/components/HeroModel3D"; // [hero-3d-v1]
import { useOverlayLock } from "@/lib/overlayStore";
import { TESTIMONIALS } from "@/data/testimonials";
import { regulerLangName } from "@/lib/classLanguage"; // [reguler-english-conversation-v1]
// wa-quick-program-lang-sync-v1 — aturan bahasa × program (sumber tunggal)
import { REGULER_LANGS, isProgramLangAllowed, langsForProgram, programsForLang } from "@/lib/programLanguages";
// [daftar-page-funnel-v1] funnel pendaftaran sekarang HALAMAN (/daftar/...), bukan modal.
import { programSlugOf, langSlugOf, langFromSlug, kursusSlugOf } from "@/lib/funnelRouting";
import { HOLIDAY, holidayIsEarly, holidayPrice, rp } from "@/lib/holidayProgram"; // [holiday-program-v1]
import { daftarHref, EMAIL_REGEX } from "./data";
import { taggedWaUrlAndTrack } from "@/lib/waLeadRef"; // [wa-lead-ref-v1]
import { getRegulerPrice, isRegulerEarlyBird, REGULER_NORMAL_PRICE } from "@/lib/regulerPricing"; // [reguler-jan27-harga-v1]
import { getEtpPrice, isEtpEarlyBird, ETP_NORMAL_PRICE } from "@/lib/etpPricing"; // [etp-jan27-harga-v1]

// [reguler-jan27-harga-v1] Harga kartu Kelas Reguler: early bird Rp250.000 (coret
// Rp300.000) s.d. 20 Des 2026, lalu Rp300.000 tanpa coretan — otomatis.
const fmtRpReg = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const REG_EB = isRegulerEarlyBird();
const REG_PRICE = getRegulerPrice();
const ETP_EB = isEtpEarlyBird();
const ETP_PRICE = getEtpPrice();

// [home-rsc-v1] PlacementPicker membawa supabase-js — baru diunduh saat
// pengunjung memilih "Placement Test" di pop-up Mulai Belajar.
const PlacementPicker = dynamic(() => import("@/components/PlacementPicker"), { ssr: false });

const SUPABASE_URL = "https://jbtgciepdmqxxcjflrxz.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpidGdjaWVwZG1xeHhjamZscnh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUwMzE1MjMsImV4cCI6MjA5MDYwNzUyM30.29Md_mApQjnCoCzYAKcvLU2CB7Y3KZzyepSMcvV_7hs";

async function saveLead(data: {wa_number:string; language?:string; name?:string; email?:string; program?:string; level?:string; teacher_type?:string|null; referral_source?:string; source?:string; ref_code?:string}) {

  try {
    // Get referral from URL or localStorage
    const ref = new URLSearchParams(window.location.search).get("ref") || localStorage.getItem("linguo_ref") || undefined;
    if (ref) localStorage.setItem("linguo_ref", ref);
    await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      body: JSON.stringify({ ...data, source: data.source || "landing-page", referral_source: data.referral_source || ref || null }),
    });
  } catch (e) { console.error("Lead save failed:", e); }
}

const LANG_CATEGORIES = [
  { label: "Populer", langs: ["English","Japanese","Korean","Mandarin","Arabic","French","German","Spanish"] },
  { label: "Asia", langs: ["Japanese","Korean","Mandarin","Arabic","Thai","Vietnamese","Hindi","Turkish","Hebrew","Persian","Tagalog","Malay","Georgian","Urdu","Bengali"] },
  { label: "Eropa", langs: ["English","French","German","Spanish","Italian","Dutch","Portuguese","Russian","Polish","Swedish","Norwegian","Danish","Finnish","Greek","Czech","Hungarian","Romanian","Bosnian"] },
  { label: "Nusantara", langs: ["Javanese","Sundanese","Betawi","BIPA"] },
  { label: "Afrika", langs: ["Swahili"] },
  // [klaim-diskon-isyarat-v1] BISINDO & ASL dua bahasa berbeda — nilai kanonik
  // sama dgn TrialWizard/harga (SIGN_LANGUAGE_VARIANTS) biar WA Inbox kebaca.
  { label: "Bahasa Isyarat", langs: ["Sign Language - BISINDO","Sign Language - SIBI","Sign Language - ASL"] },
];

// Label tampilan di dropdown; nilai yang dikirim tetap nama kanonik.
const QUICK_LANG_LABEL: Record<string,string> = {
  "Sign Language - BISINDO": "Bahasa Isyarat - BISINDO",
  "Sign Language - SIBI": "Bahasa Isyarat - SIBI",
  "Sign Language - ASL": "Bahasa Isyarat - ASL (American)",
};

// linguo-patch:reguler-lang-gate — bahasa yg punya jadwal Kelas Reguler (regular_batches)
// sekarang tinggal di @/lib/programLanguages (dipakai bareng FunnelModal + /api/wa-quick-lead).

/* wa-quick-detail-form-v1 — pilihan buat form diskon di hero. Nama bahasa pakai
   ejaan kanonik yang sama dgn funnel/dashboard (biar kolom Bahasa di WA Inbox
   kebaca), program pakai label yang sama dgn FunnelModal. */
const QUICK_LANGS = [
  ...LANG_CATEGORIES[0].langs,
  ...[...new Set(LANG_CATEGORIES.flatMap(c => c.langs))]
    .filter(l => !LANG_CATEGORIES[0].langs.includes(l))
    .sort(),
];
const QUICK_PROGRAMS = ["Kelas Private", "Semi Private", "Kelas Reguler", "Kelas Kids", "IELTS/TOEFL Prep"];
const QUICK_EXPERIENCE = [
  { value: "Belum pernah", id: "Belum pernah", en: "Never" },
  { value: "Sudah pernah", id: "Sudah pernah", en: "Yes, before" },
];
const QUICK_FIELD_CLS = "w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#1A9E9E]";



// ── nav-mega-menu-v1: isi dropdown "Our Program" sebagai mega-menu grid 3 kolom
//    per grup (ala Ruangguru), bukan list vertikal + flyout submenu. ──────────
type NavMegaItem = { icon: React.ElementType; title: string; desc: string; prog?: string; href?: string; schedHref?: string; schedLabel?: string };
const NAV_MEGA: { group: string; items: NavMegaItem[] }[] = [
  { group: "Kelas dengan Pengajar", items: [
    { icon:GraduationCap, title:"Private 1-on-1", desc:"Belajar privat via Zoom, request jadwal & topik sesukamu", prog:"Kelas Private" },
    { icon:Users, title:"Semi Private", desc:"Belajar bareng teman dalam grup kecil, lebih hemat", prog:"Semi Private" },
    { icon:School, title:"Kelas Reguler", desc:"Grup class jadwal tetap, paling terjangkau", prog:"Kelas Reguler", schedHref:"/jadwal-kelas-reguler", schedLabel:"Cek jadwal →" },
    { icon:Baby, title:"Kelas Kids", desc:"1-on-1 untuk anak 5–12 tahun, fun & interaktif", prog:"Kelas Kids" },
    // etp-menu-langsung-daftar-v1: dulu kartu ini masuk /daftar (alur umum yang
    // mulai dari "mau belajar bahasa apa?" — mubazir, ETP selalu bahasa Inggris).
    // Sekarang langsung ke daftar batch TOEFL/IELTS.
    { icon:ClipboardList, title:"IELTS / TOEFL Prep", desc:"16 sesi @90 menit, persiapan tes intensif", href:"/jadwal-kelas-reguler?tab=etp", schedHref:"/jadwal-kelas-reguler?tab=etp", schedLabel:"Lihat batch & harga →" },
    { icon:Languages, title:"Persiapan Ujian Bahasa", desc:"PTE, TOEIC, HSK, JLPT, TOPIK, Goethe — semi-private / private", href:"/persiapan-tes" },
  ]},
  { group: "Belajar Mandiri", items: [
    { icon:MonitorPlay, title:"E-Learning", desc:"Materi interaktif, belajar sesuai tempo sendiri", href:"/toko/paket-elearning" },
    { icon:BookOpen, title:"E-Book", desc:"Buku digital lengkap untuk belajar di mana saja", href:"/produk/ebook" },
    { icon:Timer, title:"Simulasi TOEFL/IELTS", desc:"Latihan tes lengkap 4 skill + skor otomatis", href:"/simulasi" },
    // nav-ramping-v1: Watch & Learn pindah dari bar navbar ke sini (klik navbar ±0,5% sesi)
    { icon:Clapperboard, title:"Watch & Learn", desc:"Belajar dari video YouTube + subtitle interaktif, mulai gratis", href:"/watch-learn" },
  ]},
  { group: "Untuk Perusahaan", items: [
    { icon:Building2, title:"Language Training", desc:"Pelatihan bahasa untuk tim & karyawan", href:"/corporate" },
    { icon:Headphones, title:"Interpreter Service", desc:"Jasa juru bahasa untuk acara & meeting", href:"/interpreter" },
    { icon:ScrollText, title:"Sworn Translator", desc:"Penerjemah tersumpah untuk dokumen resmi", href:"/translator" },
  ]},
];

export function Navbar({lang,setLang,onPricingTab,onLoginOpen}:{lang:string;setLang:(l:string)=>void;onPricingTab:(t:number)=>void;onLoginOpen:()=>void}) {
  const [open, setOpen] = useState(false);
  const [progOpen, setProgOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false); // linguo-patch:nav-hide-on-scroll-v1
  const lastY = useRef(0);
  const [placementPickerOpen, setPlacementPickerOpen] = useState(false);
  const [placementPernah, setPlacementPernah] = useState(false);
  useEffect(() => { if (placementPickerOpen) setPlacementPernah(true); }, [placementPickerOpen]);
  const [startPickerOpen, setStartPickerOpen] = useState(false); // linguo-patch:start-picker-v1
  useEffect(() => {
    let ticking = false;
    const fn = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 80);
        // Hide when scrolling down past the hero, reveal on any upward scroll.
        setHidden(y > 140 && y > lastY.current);
        lastY.current = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  // Lock body scroll when mobile drawer open (so background gak ikut ke-scroll)
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = prev; };
    }
  }, [open]);
  const c = scrolled;

  const scrollTo = (id:string, tab?:number) => {
    if(tab!==undefined) onPricingTab(tab);
    setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}), tab!==undefined?50:0);
    setProgOpen(false);
  };

  // promo-merdeka-v1: nav ini `fixed`, jadi tanpa offset --promo-bar-h ia
  // menindih PromoTopBar. Variabelnya 0px saat promo tutup → posisi normal lagi.
  return (
    <motion.div
      className="fixed top-[var(--promo-bar-h,0px)] left-0 right-0 z-50"
      animate={{ y: hidden && !open ? "-100%" : 0 }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
    >
      {/* Main Nav — linguo-patch:nav-floating-glass-v1
          Di atas hero: bar teal full-width. Setelah scroll (ter-reveal saat scroll
          up): floating pill dengan efek kaca (frosted glass) — background di baliknya
          nge-blur ala Lingopie. */}
      <nav className={`transition-[margin,border-radius,background-color,box-shadow] duration-300 ${c ? "mt-2.5 sm:mt-3 mx-2.5 sm:mx-4 rounded-2xl sm:rounded-full bg-white/80 supports-[backdrop-filter]:bg-white/70 backdrop-blur-md border border-white/50 shadow-xl shadow-slate-900/10" : "bg-[#1A9E9E]"}`}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-10">
            <a href="/" className="flex items-center">
              <Image src="/images/logo-white.png" alt="Linguo" width={158} height={56} loading="eager" sizes="158px" className={`h-8 sm:h-14 w-auto object-contain transition-all ${c?"brightness-0":""}`} />
            </a>
            <div className="hidden md:flex items-center gap-8">
              {/* Our Program dropdown */}
              <div className="relative" onMouseEnter={()=>setProgOpen(true)} onMouseLeave={()=>setProgOpen(false)}>
                <button className={`cursor-pointer relative text-sm font-bold py-1 flex items-center gap-1 ${c?"text-slate-700 hover:text-slate-900":"text-white hover:text-white"} transition-colors group`}>
                  Our Program
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${progOpen?"rotate-180":""}`}/>
                  <span className={`absolute left-0 -bottom-1 h-[3px] w-0 group-hover:w-full transition-all duration-300 rounded-full bg-[#fbbf24]`}/>
                </button>
                <AnimatePresence>{progOpen&&(
                  <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}} transition={{duration:0.2}}
                    className="absolute top-full left-0 mt-2 w-[720px] bg-white rounded-2xl shadow-2xl border border-slate-100 p-5">
                    {NAV_MEGA.map((g)=>(
                      <div key={g.group} className="mb-4 last:mb-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 px-2">{g.group}</p>
                        <div className="grid grid-cols-3 gap-1">
                          {g.items.map((it)=>(
                            <div key={it.title} role="button" tabIndex={0}
                              onClick={()=>{ setProgOpen(false); window.location.href = it.href || daftarHref(it.prog); }}
                              onKeyDown={(e)=>{ if(e.key==="Enter"){ setProgOpen(false); window.location.href = it.href || daftarHref(it.prog); } }}
                              className="cursor-pointer group/item rounded-xl relative z-0 hover:z-10">
                              {/* linguo-patch:nav-mega-hover-zoom-v1 — zoom + highlight teal solid.
                                  Transform-nya di elemen DALAM (bukan di target hover) biar gak
                                  kedip pas kursor diam / halaman gerak. */}
                              <div className="flex items-start gap-3 p-2.5 rounded-xl bg-transparent group-hover/item:bg-[#1A9E9E] group-hover/item:scale-[1.05] group-hover/item:shadow-lg group-hover/item:shadow-[#1A9E9E]/25 transition-[transform,background-color,box-shadow] duration-200 ease-out origin-center">
                                <span className="w-9 h-9 rounded-lg bg-[#1A9E9E]/10 text-[#1A9E9E] group-hover/item:bg-white group-hover/item:text-[#1A9E9E] flex items-center justify-center shrink-0 transition-colors duration-200"><it.icon className="w-[18px] h-[18px]"/></span>
                                <span className="min-w-0">
                                  <span className="block text-sm font-bold text-slate-900 group-hover/item:text-white transition-colors duration-200">{it.title}</span>
                                  <span className="block text-xs text-slate-700 group-hover/item:text-white leading-snug mt-0.5 transition-colors duration-200">{it.desc}</span>
                                  {it.schedHref && (
                                    <a href={it.schedHref} onClick={(e)=>{ e.stopPropagation(); setProgOpen(false); }}
                                      className="inline-block text-[11px] font-semibold text-[#1A9E9E] group-hover/item:text-[#fbbf24] mt-1 hover:underline transition-colors duration-200">{it.schedLabel}</a>
                                  )}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}</AnimatePresence>
              </div>
              {/* Other nav links — nav-ramping-v1: Blog & Watch & Learn tinggal di footer (+ mega-menu) */}
              {/* [jadwal-sesudah-bayar-v1] "Cek Jadwal" dicabut: jam kosong pengajar baru dicocokkan
                  sesudah bayar, di form pendataan. */}
              {[["Harga","/harga"],["Silabus","/silabus"]].map(([l,h]) => (
                <a key={l} href={h} className={`cursor-pointer relative text-sm font-bold py-1 ${c?"text-slate-700 hover:text-slate-900":"text-white hover:text-white"} transition-colors group`}>
                  {l}
                  <span className={`absolute left-0 -bottom-1 h-[3px] w-0 group-hover:w-full transition-all duration-300 rounded-full bg-[#fbbf24]`}/>
                </a>
              ))}
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <button onClick={onLoginOpen} className={`font-semibold px-5 py-2.5 rounded-full text-sm transition-all border-2 ${c ? "border-[#1A9E9E] text-[#1A9E9E] hover:bg-[#1A9E9E]/5" : "border-white/60 text-white hover:bg-white/10"}`}>Login</button>
            {/* linguo-patch:start-picker-v1 — Placement Test + Coba Trial digabung jadi 1 tombol */}
            <button onClick={()=>setStartPickerOpen(true)} className="bg-[#fbbf24] hover:bg-[#f59e0b] text-slate-900 font-bold px-6 py-2.5 rounded-full text-sm transition-all active:scale-95">Mulai Belajar</button>
          </div>
          <button className="md:hidden" onClick={()=>setOpen(!open)}>{open?<X className={`h-5 w-5 ${c?"text-slate-900":"text-white"}`}/>:<Menu className={`h-5 w-5 ${c?"text-slate-900":"text-white"}`}/>}</button>
        </div>
        <AnimatePresence>{open&&(
          <motion.div
            initial={{x:"100%"}}
            animate={{x:0}}
            exit={{x:"100%"}}
            transition={{type:"tween", duration:0.25}}
            className="md:hidden fixed inset-0 z-[70] bg-white flex flex-col"
          >
            {/* Sticky header — logo teal + close X */}
            <div className="bg-[#1A9E9E] h-16 px-6 flex items-center justify-between shrink-0">
              <a href="/" onClick={()=>setOpen(false)} className="flex items-center">
                <Image src="/images/logo-white.png" alt="Linguo" width={113} height={40} loading="lazy" sizes="113px" className="h-8 sm:h-10 w-auto object-contain" />
              </a>
              <button
                onClick={()=>setOpen(false)}
                aria-label="Tutup menu"
                className="text-white p-1"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Scrollable nav items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-1">
              <a href="/silabus/english/coba" onClick={()=>setOpen(false)} className="block py-3 text-base text-[#1A9E9E] font-semibold border-b border-gray-100 mb-2 pb-4">Placement Test Gratis</a>
              <a href={daftarHref("Kelas Private")} onClick={()=>setOpen(false)} className="text-base py-3 text-left">Kelas Private 1-on-1</a>{/* linguo-patch:nav-semi-private-v1 */}
              <a href={daftarHref("Semi Private")} onClick={()=>setOpen(false)} className="text-base py-3 text-left">Semi Private</a>{/* linguo-patch:nav-semi-private-v1 */}
              <a href={daftarHref("Kelas Reguler")} onClick={()=>setOpen(false)} className="text-base py-3 text-left">Kelas Reguler</a>
              <a href="/jadwal-kelas-reguler" onClick={()=>setOpen(false)} className="text-sm py-2.5 text-left text-[#1A9E9E] pl-4 border-l-2 border-[#1A9E9E]/30">└ Jadwal Batch Terbaru</a>
              <a href="/jadwal-kelas-reguler?tab=etp" onClick={()=>setOpen(false)} className="text-base py-3 text-left">IELTS / TOEFL</a>
              <a href="/jadwal-kelas-reguler?tab=etp" onClick={()=>setOpen(false)} className="text-sm py-2.5 text-left text-[#1A9E9E] pl-4 border-l-2 border-[#1A9E9E]/30">└ Cek Jadwal ETP</a>
              <a href="/persiapan-tes" onClick={()=>setOpen(false)} className="text-base py-3 text-left">Persiapan Ujian (PTE/TOEIC/HSK/JLPT/TOPIK/Goethe)</a>
              <a href={daftarHref("Kelas Kids")} onClick={()=>setOpen(false)} className="text-base py-3 text-left">Kelas Kids</a>
              <a href="/simulasi" onClick={()=>setOpen(false)} className="text-base py-3 text-left">Simulasi Tes TOEFL/IELTS</a>
              <a href="/toko/paket-elearning" onClick={()=>setOpen(false)} className="text-base py-3 text-left">E-Learning</a>
              <a href="/produk/ebook" onClick={()=>setOpen(false)} className="text-base py-3 text-left">E-Book</a>
              <a href="/watch-learn" onClick={()=>setOpen(false)} className="text-base py-3 text-left">Watch &amp; Learn</a>
              <a href="/harga" onClick={()=>setOpen(false)} className="text-base py-3">Harga</a>
              <a href="/silabus" onClick={()=>setOpen(false)} className="text-base py-3">Silabus</a>
            </div>

            {/* Sticky footer — Login + Placement Test (always visible) */}
            <div className="border-t border-gray-100 p-4 flex flex-col gap-2 shrink-0 bg-white">
              <button onClick={()=>{onLoginOpen();setOpen(false)}} className="border-2 border-[#1A9E9E] text-[#1A9E9E] text-center py-3 rounded-full font-semibold text-sm w-full">Login</button>
              {/* linguo-patch:drawer-start-picker-v1 — Placement Test + Coba Trial digabung jadi 1 tombol Mulai Belajar */}
              <button onClick={()=>{setStartPickerOpen(true);setOpen(false)}} className="bg-[#fbbf24] text-slate-900 text-center py-3 rounded-full font-semibold text-sm w-full">Mulai Belajar</button>
            </div>
          </motion.div>
        )}</AnimatePresence>
      </nav>
      {/* linguo-patch:start-picker-v1 — popup pilih Placement Test / Trial Class */}
      <AnimatePresence>
        {startPickerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={()=>setStartPickerOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed z-[60] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 pt-6 pb-2 flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Mau mulai dari mana?</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Pilih cara kamu kenalan sama Linguo.</p>
                </div>
                <button onClick={()=>setStartPickerOpen(false)} aria-label="Tutup" className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="px-6 pb-6 pt-2 space-y-3">
                <button
                  onClick={()=>{ setStartPickerOpen(false); setPlacementPickerOpen(true); }}
                  className="group w-full text-left rounded-2xl border-2 border-gray-200 bg-white p-4 hover:border-[#1A9E9E] hover:bg-[#1A9E9E]/5 hover:scale-[1.02] hover:shadow-lg focus-visible:scale-[1.02] transition-all duration-300 ease-out active:scale-[0.99] flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-gray-900 flex items-center gap-2">
                      Placement Test
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full uppercase tracking-wide">Gratis</span>
                    </div>
                    <div className="grid grid-rows-[1fr] [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 transition-all duration-300 ease-out"><div className="overflow-hidden"><div className="text-xs text-gray-500 pt-0.5">Cek level bahasa kamu dulu — cuma ~10 menit, langsung dapet hasil.</div></div></div>
                  </div>
                  {/* ilustrasi kartu pilihan [start-picker-ilustrasi-v2] — hover: kartu & ilustrasi zoom, deskripsi muncul */}
                  <img src="/illustrations/placement-test.webp" alt="" aria-hidden="true" width={360} height={254} className="w-24 sm:w-28 h-auto shrink-0 self-center -my-2 -mr-1 pointer-events-none select-none transition-transform duration-300 ease-out group-hover:scale-110 group-focus-visible:scale-110" />
                </button>
                <button
                  onClick={()=>{ setStartPickerOpen(false); (window as any).__openTrialWizard?.(); }}
                  className="group w-full text-left rounded-2xl border-2 border-gray-200 bg-white p-4 hover:border-[#1A9E9E] hover:bg-[#1A9E9E]/5 hover:scale-[1.02] hover:shadow-lg focus-visible:scale-[1.02] transition-all duration-300 ease-out active:scale-[0.99] flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-gray-900">Trial Class</div>
                    <div className="grid grid-rows-[1fr] [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 transition-all duration-300 ease-out"><div className="overflow-hidden"><div className="text-xs text-gray-500 pt-0.5">Coba 1 sesi kelas beneran bareng pengajar (Private / Kids).</div></div></div>
                  </div>
                  <img src="/illustrations/trial-class.webp" alt="" aria-hidden="true" width={360} height={263} className="w-24 sm:w-28 h-auto shrink-0 self-center -my-2 -mr-1 pointer-events-none select-none transition-transform duration-300 ease-out group-hover:scale-110 group-focus-visible:scale-110" />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* linguo-patch:old-wa-float-removed-v2 — tombol WA float lama dihapus; diganti ChatWidget Ling */}
      {(placementPickerOpen || placementPernah) && <PlacementPicker open={placementPickerOpen} onClose={()=>setPlacementPickerOpen(false)} />}

    </motion.div>
  );
}

export function FAQ({q,a,video}:{q:string;a:string;video?:string}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-200">
      <button onClick={()=>setOpen(!open)} className="flex items-center justify-between w-full py-6 text-left">
        <span className="text-base font-semibold pr-4">{q}</span>
        <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-300 ease-out ${open?"rotate-180":""}`}/>
      </button>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open?"grid-rows-[1fr]":"grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <p className={`pb-6 text-sm text-slate-500 leading-relaxed transition-opacity duration-200 ${open?"opacity-100":"opacity-0"}`}>{a}</p>
          {video && (
            <div className={`pb-6 transition-opacity duration-200 ${open?"opacity-100":"opacity-0"}`}>
              <div className="relative w-full max-w-xl aspect-video rounded-xl overflow-hidden shadow-sm">
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${video}`}
                  title={q}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const GREETINGS = [
  {text:"Hello!",code:"gb"},{text:"Hola!",code:"es"},{text:"こんにちは",code:"jp"},{text:"안녕하세요",code:"kr"},
  {text:"你好!",code:"cn"},{text:"Bonjour!",code:"fr"},{text:"Hallo!",code:"de"},{text:"Ciao!",code:"it"},
  {text:"مرحبا!",code:"sa"},{text:"Olá!",code:"br"},{text:"Привет!",code:"ru"},{text:"สวัสดี!",code:"th"},
];

const FLAG_CODES: Record<string,string> = {
  // English names
  English:"gb",Japanese:"jp",Korean:"kr",Mandarin:"cn",Arabic:"sa",French:"fr",German:"de",Spanish:"es",Italian:"it",Dutch:"nl",Portuguese:"br",Russian:"ru",Thai:"th",Vietnamese:"vn",Hindi:"in",Turkish:"tr",Polish:"pl",Swedish:"se",Norwegian:"no",Danish:"dk",Finnish:"fi",Greek:"gr",Czech:"cz",Hungarian:"hu",Hebrew:"il",Persian:"ir",Swahili:"ke",Tagalog:"ph",Malay:"my",Georgian:"ge",Javanese:"id",Sundanese:"id",Betawi:"id",BIPA:"id",Urdu:"pk",Bengali:"bd",Romanian:"ro",Bosnian:"ba",
  // Indonesian names (Mandarin same in both languages — already covered above)
  Inggris:"gb",Jepang:"jp",Korea:"kr",Arab:"sa",Prancis:"fr",Jerman:"de",Spanyol:"es",Italia:"it",Belanda:"nl",Portugis:"br",Rusia:"ru",Thailand:"th",Vietnam:"vn",Turki:"tr",Polandia:"pl",Swedia:"se",Norwegia:"no",Denmark:"dk",Finlandia:"fi",Yunani:"gr",Ceko:"cz",Hungaria:"hu",Ibrani:"il",Persia:"ir",Filipina:"ph",Melayu:"my",Georgia:"ge",Jawa:"id",Sunda:"id",Pakistan:"pk",Bangladesh:"bd",Rumania:"ro",Bosnia:"ba"
};
function getFlagCode(name:string){return FLAG_CODES[name]||"un"}

// Bendera rounded-rectangle (blade-flags, varian default). SVG inline tanpa
// width/height bawaan -> defaultnya ~150px & bikin layout berantakan. Jadi kita
// hitung dimensi eksplisit dari viewBox (aspect ratio asli dijaga) dan set ke
// SVG + wrapper. Tinggi diatur lewat prop `h` (px).
function RectFlag({code,h=24,className=""}:{code:string;h?:number;className?:string}){
  const svg=HOME_FLAGS[code];
  // Belum ada di subset (bahasa baru) → versi lazy yang mengunduh set lengkap.
  // "un" = bahasa tak dikenal → langsung Globe, tak perlu unduh apa pun.
  if(!svg&&code!=="un") return <RectFlagLazy code={code} h={h} className={className}/>;
  if(!svg) return <Globe aria-hidden style={{height:h,width:h}} className={`text-slate-400 shrink-0 ${className}`}/>;
  const m=svg.match(/viewBox="([\d.\s-]+)"/);
  let w=Math.round(h*36/26);
  if(m){const p=m[1].trim().split(/\s+/).map(Number);if(p.length===4&&p[3])w=Math.round(h*p[2]/p[3]);}
  const sized=svg.replace(/<svg /,`<svg width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" style="display:block" `);
  return <span aria-hidden style={{height:h,width:w}} className={`inline-flex overflow-hidden rounded-[4px] shrink-0 ${className}`} dangerouslySetInnerHTML={{__html:sized}}/>;
}

export function TypingBubble({size="lg"}:{size?:"sm"|"lg"}={}) {
  const [idx, setIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [typing, setTyping] = useState(true);

  useEffect(() => {
    const greeting = GREETINGS[idx].text;
    if (typing) {
      if (displayed.length < greeting.length) {
        const t = setTimeout(() => setDisplayed(greeting.slice(0, displayed.length + 1)), 80);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => setTyping(false), 1500);
        return () => clearTimeout(t);
      }
    } else {
      if (displayed.length > 0) {
        const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 40);
        return () => clearTimeout(t);
      } else {
        setIdx((idx + 1) % GREETINGS.length);
        setTyping(true);
      }
    }
  }, [displayed, typing, idx]);

  if (size === "sm") {
    return (
      <span className="font-bold text-[#1A9E9E] text-xs sm:text-sm inline-flex items-center gap-1.5 min-w-[60px]">
        <RectFlag code={GREETINGS[idx].code} h={14}/>
        {displayed}<span className="animate-pulse text-[#1A9E9E]/50">|</span>
      </span>
    );
  }

  return (
    <span className="font-bold text-[#1A9E9E] text-xl inline-flex items-center gap-2 min-w-[140px]">
      <RectFlag code={GREETINGS[idx].code} h={22}/>
      {displayed}<span className="animate-pulse text-[#1A9E9E]/50">|</span>
    </span>
  );
}

const WHY_CARDS = [
  "/images/why-1.png","/images/why-2.png","/images/why-3.png",
  "/images/why-4.png","/images/why-5.png","/images/why-6.png",
];

export function WhyCarousel() {
  const [active, setActive] = useState(1);
  const [cardW, setCardW] = useState(300);
  const [hovered, setHovered] = useState(false);
  const total = WHY_CARDS.length;
  const gap = 24;
  const step = cardW + gap;

  // linguo-patch:why-autoplay-v1 — jalan otomatis kiri→kanan, jeda saat hover
  useEffect(() => {
    if (hovered) return;
    const id = setInterval(() => setActive(a => (a + 1) % total), 3500);
    return () => clearInterval(id);
  }, [hovered, total]);

  // Responsive card width — fit phones, normal on desktop
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setCardW(Math.min(w - 80, 220));
      else setCardW(300);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Center the active card: offset so active is in the middle
  const offset = -(active * step);

  return (
    <div className="relative px-4 sm:px-6" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}>
      <div className="flex justify-end max-w-5xl mx-auto gap-2 mb-3 sm:mb-6">
        <button onClick={() => setActive(a => (a - 1 + total) % total)} className="h-8 w-8 sm:h-9 sm:w-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"><ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-slate-500"/></button>
        <button onClick={() => setActive(a => (a + 1) % total)} className="h-8 w-8 sm:h-9 sm:w-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"><ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-slate-500"/></button>
      </div>
      <div className="max-w-5xl mx-auto overflow-hidden py-4 sm:py-6">
        <div className="flex" style={{
          transform: `translateX(calc(50% - ${cardW/2}px + ${offset}px))`,
          transition: 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
          gap: `${gap}px`,
        }}>
          {WHY_CARDS.map((src, i) => {
            const isCenter = i === active;
            const isAdj = Math.abs(i - active) === 1 || (active === 0 && i === total-1) || (active === total-1 && i === 0);
            return (
              <div key={i} className="shrink-0 cursor-pointer" style={{width:`${cardW}px`}} onClick={() => setActive(i)}>
                <div className="rounded-2xl overflow-hidden bg-white" style={{
                  transform: `scale(${isCenter ? 1.08 : 0.92})`,
                  opacity: isCenter ? 1 : isAdj ? 0.65 : 0.3,
                  boxShadow: isCenter ? '0 25px 60px -12px rgba(0,0,0,0.15)' : '0 1px 3px rgba(0,0,0,0.06)',
                  border: isCenter ? '2px solid rgba(26,158,158,0.25)' : '1px solid #f1f5f9',
                  transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
                }}>
                  <Image src={src} alt="" width={400} height={519} loading="lazy" sizes="(min-width: 640px) 300px, 220px" className="w-full h-auto"/>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex justify-center gap-2 mt-2 sm:mt-4">
        {WHY_CARDS.map((_, i) => (
          <button key={i} onClick={() => setActive(i)} className={`transition-all duration-500 rounded-full ${i === active ? "w-7 sm:w-8 h-2 sm:h-2.5 bg-[#1A9E9E]" : "w-2 sm:w-2.5 h-2 sm:h-2.5 bg-[#1A9E9E]/30"}`}/>
        ))}
      </div>
    </div>
  );
}

// [seo-review-schema-v1] TESTIMONIALS pindah ke src/data/testimonials.ts —
// dipakai bersama halaman /kursus/bahasa-* buat Review + AggregateRating schema.

export function TestimonialCarousel() {
  const [active, setActive] = useState(0);
  const [cardW, setCardW] = useState(560);
  const total = TESTIMONIALS.length;

  // linguo-patch:disable-autoscroll-v1
  // Auto-scroll disabled — user can navigate manually via arrows/dots

  // Responsive card width: ~90% viewport on mobile, fixed 560px on desktop
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setCardW(Math.min(w - 48, 320));
      else setCardW(560);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const gap = 24;
  const offset = -(active * (cardW + gap));

  return (
    <div className="relative">
      <div className="flex items-center gap-4">
        <button onClick={() => setActive(a => (a - 1 + total) % total)} className="hidden sm:flex h-10 w-10 shrink-0 rounded-full border border-slate-200 items-center justify-center hover:bg-slate-50 transition-colors"><ChevronLeft className="h-4 w-4 text-slate-500"/></button>
        <div className="flex-1 overflow-hidden">
          <div className="flex gap-6" style={{
            transform: `translateX(calc(50% - ${cardW/2}px + ${offset}px))`,
            transition: 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
          }}>
            {TESTIMONIALS.map((t, i) => {
              const isCurrent = i === active;
              const photoW = cardW < 400 ? 90 : 200;
              return (
                <div key={i} className="shrink-0" style={{width:`${cardW}px`}} onClick={() => setActive(i)}>
                  <div className={`flex gap-0 rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 ${isCurrent ? "opacity-100 shadow-lg" : "opacity-40 scale-95"}`}>
                    <div className={`shrink-0 bg-gradient-to-br ${t.color} flex items-center justify-center relative overflow-hidden`} style={{width:`${photoW}px`}}>
                      {t.photo ? (
                        // Foto asli — full cover, tanpa overlay apapun
                        <Image
                          src={t.photo}
                          alt={`Testimoni ${t.name} - Siswa Kelas ${t.langLabel} Linguo`}
                          fill
                          loading="lazy"
                          sizes="(min-width: 400px) 200px, 90px"
                          className="object-cover"
                        />
                      ) : (
                        // Fallback initials — hanya muncul kalau photo field gak ada
                        <div className="h-24 w-24 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-2xl font-bold text-white">{t.initials}</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 bg-slate-50 p-4 sm:p-6 text-left">
                      <div className="flex items-center justify-between mb-1 gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-xs sm:text-sm truncate">{t.name}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <img src={`https://flagcdn.com/w40/${getFlagCode(t.langLabel)}.png`} alt={`Bendera ${t.langLabel}`} loading="lazy" decoding="async" className="h-3.5 w-3.5 rounded-full object-cover"/>
                            <p className="text-xs text-[#1A9E9E]">{t.langLabel}</p>
                          </div>
                        </div>
                        <div className="flex gap-0.5 shrink-0">{[1,2,3,4,5].map(s=><Star key={s} className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-amber-400 text-amber-400"/>)}</div>
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed mt-2 line-clamp-4">{t.text}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <button onClick={() => setActive(a => (a + 1) % total)} className="hidden sm:flex h-10 w-10 shrink-0 rounded-full border border-slate-200 items-center justify-center hover:bg-slate-50 transition-colors"><ChevronRight className="h-4 w-4 text-slate-500"/></button>
      </div>
      <div className="flex justify-center gap-2 mt-8">
        {TESTIMONIALS.map((_, i) => (
          <button key={i} onClick={() => setActive(i)} className={`transition-all duration-500 rounded-full ${i === active ? "w-8 h-2.5 bg-[#1A9E9E]" : "w-2.5 h-2.5 bg-[#1A9E9E]/30"}`}/>
        ))}
      </div>
    </div>
  );
}

const TEACHER_DATA = [
  {name:"Febri Darusman",role:"Spanish & Thai Teacher",img:"/images/teachers/teacher-febri.png",f1:"th",f2:"es",
    bio:"Lulusan Sastra Prancis UGM. Berpengalaman mengajar dari 2013, selain itu pernah menjadi ketua komunitas Polyglot Indonesia chapter Bandung.",
    lessons:850,rating:5.0,price:"Rp 100K"},
  {name:"Nitalia Wijaya",role:"Korean & English Teacher",img:"/images/teachers/teacher-nitalia.png",f1:"kr",f2:"gb",
    bio:"Lulusan Sastra Korea UNPAD. Memiliki sertifikasi TOPIK Level 5 dan pengalaman tinggal di Seoul selama 2 tahun.",
    lessons:1200,rating:5.0,price:"Rp 100K"},
  {name:"Angga",role:"Chinese & Korean Teacher",img:"/images/teachers/teacher-angga.png",f1:"cn",f2:"kr",
    bio:"Lulusan Sastra China UNPAD dengan sertifikasi HSK 5. Berpengalaman mengajar Bahasa Mandarin dan Korea sejak 2018.",
    lessons:680,rating:4.9,price:"Rp 100K"},
  {name:"Paramita Wulandari",role:"Japanese & Portuguese Teacher",img:"/images/teachers/teacher-paramita.png",f1:"jp",f2:"br",
    bio:"Lulusan Sastra Jepang UI dengan sertifikasi JLPT N2. Pernah tinggal di Osaka selama 1 tahun sebagai exchange student.",
    lessons:920,rating:5.0,price:"Rp 100K"},
  {name:"Thifal Syahla",role:"English & Persian Teacher",img:"/images/teachers/teacher-thifal.png",f1:"gb",f2:"ir",
    bio:"Lulusan Sastra Inggris UPI. Memiliki sertifikasi IELTS 7.5 dan pengalaman mengajar Bahasa Inggris dan Persia sejak 2019.",
    lessons:1050,rating:5.0,price:"Rp 100K"},
  {name:"Yeremia Immanuel",role:"French & Swahili Teacher",img:"/images/teachers/teacher-yeremia.png",f1:"fr",f2:"ke",
    bio:"Lulusan Sastra Prancis UGM. Berpengalaman mengajar Bahasa Prancis dan Swahili dengan pendekatan komunikatif sejak 2017.",
    lessons:740,rating:4.9,price:"Rp 100K"},
];

export function HeroFunnel({lang, onLoginOpen}:{lang:string; onLoginOpen?:()=>void}) {
  // [daftar-page-funnel-v1] Funnel pendaftaran sekarang halaman tersendiri
  // (/daftar/...). Tautan lama "/?openFunnel=1&lang=Korean" masih beredar di
  // iklan, hasil tes penempatan, dan callback login Google — jangan dibiarkan
  // mendarat di homepage tanpa terjadi apa-apa; alihkan ke halaman barunya.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("openFunnel") !== "1") return;
    const langEn = params.get("lang") || "";
    const slug = langEn ? langSlugOf(langEn) : "";
    window.location.replace(slug && langFromSlug(slug) ? `/daftar/${slug}` : "/daftar");
  }, []);

  const [waNumber, setWaNumber] = useState("");
  const [countryCode, setCountryCode] = useState("+62");
  const [error, setError] = useState("");
  // wa-quick-detail-form-v1 — data wajib sebelum klik "Dapatkan Diskon", biar
  // lead yang masuk WA Inbox udah lengkap dan admin bisa langsung follow up.
  const [qName, setQName] = useState("");
  const [qEmail, setQEmail] = useState("");
  const [qLang, setQLang] = useState("");
  const [qProgram, setQProgram] = useState("");
  const [qExp, setQExp] = useState("");
  const [qSending, setQSending] = useState(false);
  // wa-quick-modal-v1 — hero tetap ramping (nomor + tombol). Detail wajibnya
  // diminta lewat popup yang kebuka SETELAH tombol diskon diklik.
  const [quickOpen, setQuickOpen] = useState(false);
  useOverlayLock(quickOpen);

  /* wa-quick-program-lang-sync-v1 — bahasa & jenis kelas saling mengunci, biar
     nggak ada lagi lead "Bahasa: Russian · Kelas: Kelas Reguler" (Rusia nggak
     punya batch reguler). Dua arah: pilih program dulu → daftar bahasa nyusut;
     pilih bahasa dulu → program yang mustahil hilang dari daftar. */
  const quickLangOpts = React.useMemo(() => langsForProgram(QUICK_LANGS, qProgram), [qProgram]);
  const quickProgramOpts = React.useMemo(() => programsForLang(QUICK_PROGRAMS, qLang), [qLang]);
  // Nama bahasa yang DIKIRIM ke lead/WA: di Reguler, English = "English - Conversation".
  const qLangLabel = qProgram === "Kelas Reguler" ? regulerLangName(qLang) : qLang;
  const quickHint = qProgram === "Kelas Reguler"
    ? (lang==="id" ? "Kelas Reguler hanya dibuka untuk bahasa yang punya jadwal batch." : "Group classes only run for languages with a scheduled batch.")
    : qProgram === "IELTS/TOEFL Prep"
    ? (lang==="id" ? "Persiapan IELTS/TOEFL khusus bahasa Inggris." : "IELTS/TOEFL prep is English only.")
    : "";
  // Ganti program → bahasa yang jadi nggak nyambung dibuang (dan sebaliknya),
  // supaya select nggak pernah nyimpen kombinasi yang nggak ada produknya.
  const pickQuickProgram = (p: string) => {
    setQProgram(p);
    if (!isProgramLangAllowed(p, qLang)) setQLang("");
    setError("");
  };
  const pickQuickLang = (l: string) => {
    setQLang(l);
    if (!isProgramLangAllowed(qProgram, l)) setQProgram("");
    setError("");
  };

  const quickSavingRef = React.useRef(false);
  // Tahap 1: nomor divalidasi di hero, lalu popup detail dibuka.
  const handleQuickStart = () => {
    if(!waNumber) { setError("Masukkan nomor WhatsApp-mu"); return; }
    if(waNumber.length < 9) { setError("Nomor terlalu pendek, minimal 9 digit"); return; }
    if(waNumber.length > 15) { setError("Nomor terlalu panjang"); return; }
    if(countryCode==="+62" && !["8"].includes(waNumber[0])) { setError("Nomor Indonesia harus diawali angka 8 (contoh: 812...)"); return; }
    setError("");
    setQuickOpen(true);
    if(typeof window!=="undefined"&&(window as any).gtag)(window as any).gtag("event","wa_quick_opened");
  };
  // Tahap 2: detail di popup divalidasi, baru lanjut ke WhatsApp.
  const handleQuickSubmit = async () => {
    if(quickSavingRef.current || qSending) return; // wa-quick-guard-v1: anti double-fire
    if(!qName.trim()) { setError(lang==="id"?"Nama kamu dulu ya":"Please enter your name"); return; }
    if(!qEmail.trim() || !EMAIL_REGEX.test(qEmail.trim())) { setError(lang==="id"?"Email belum benar":"Invalid email"); return; }
    if(!qLang) { setError(lang==="id"?"Pilih bahasa yang mau dipelajari":"Choose a language"); return; }
    if(!qExp) { setError(lang==="id"?"Pilih dulu: pernah belajar atau belum":"Tell us your experience"); return; }
    if(!qProgram) { setError(lang==="id"?"Pilih jenis kelasnya":"Choose a class type"); return; }
    // wa-quick-program-lang-sync-v1 — pagar terakhir kalau state sempat nyangkut.
    if(!isProgramLangAllowed(qProgram, qLang)) {
      setError(lang==="id"?`${qLang} belum tersedia untuk ${qProgram}. Pilih jenis kelas atau bahasa lain ya.`:`${qLang} isn't available for ${qProgram}. Pick another class type or language.`);
      return;
    }
    setError("");
    const fullNum = countryCode.replace("+","") + waNumber;
    quickSavingRef.current = true; // wa-quick-guard-v1
    setQSending(true);
    try {
      const ref = new URLSearchParams(window.location.search).get("ref") || localStorage.getItem("linguo_ref") || null;
      const res = await fetch("/api/wa-quick-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: qName, email: qEmail, language: qLangLabel, program: qProgram, experience: qExp, countryCode, waNumber, referral_source: ref }),
      });
      if (!res.ok) {
        const j = await res.json().catch(()=>({} as {error?:string}));
        setError(j.error || (lang==="id"?"Gagal mengirim, coba lagi":"Failed to submit, try again"));
        quickSavingRef.current = false; setQSending(false);
        return;
      }
    } catch {
      // Jaringan/route bermasalah → minimal lead-nya tetap kesimpan lewat anon,
      // jangan sampai calon siswa yang udah ngisi malah hilang datanya.
      await saveLead({wa_number: fullNum, name: qName, email: qEmail, language: qLangLabel, program: qProgram, source: "wa-quick"});
    }
    if(typeof window!=="undefined"&&(window as any).gtag)(window as any).gtag("event","wa_quick_submitted",{language:qLangLabel,program:qProgram});
    const msg = lang==="id"
      ? `Halo Linguo, saya mau klaim diskonnya.\n\nNama: ${qName}\nEmail: ${qEmail}\nBahasa: ${qLangLabel}\nKelas: ${qProgram}\nPengalaman: ${qExp}`
      : `Hi Linguo, I'd like to claim the discount.\n\nName: ${qName}\nEmail: ${qEmail}\nLanguage: ${qLangLabel}\nClass: ${qProgram}\nExperience: ${qExp}`;
    window.location.href = taggedWaUrlAndTrack(`https://wa.me/6282116859493?text=${encodeURIComponent(msg)}`, "wa-quick klaim diskon"); // [wa-lead-ref-v1]
  };

  return (
    <>
      <div className="max-w-lg">
        <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
          <span className="text-white text-sm sm:text-lg font-semibold">{lang==="id"?"Aku mau belajar bahasa":"I want to learn"}</span>
          <a href="/daftar"
            className="group h-9 sm:h-11 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center gap-0 hover:gap-2 px-3 hover:px-5 hover:bg-white/30 transition-all duration-300 active:scale-95 overflow-hidden">
            <Globe className="h-5 w-5 text-white shrink-0"/>
            <span className="text-white text-sm font-medium max-w-0 group-hover:max-w-[120px] overflow-hidden whitespace-nowrap transition-all duration-300 opacity-0 group-hover:opacity-100">Pilih Bahasa</span>
          </a>
        </div>
        {/* Inline WA input — compact */}
        <p className="text-white/70 text-xs mb-1.5">{lang==="id"?"Diskon spesial, masukkan nomor HP sekarang":"Special discount, enter your number now"}</p>
        <div className="bg-white rounded-full flex items-center w-full max-w-full sm:max-w-sm shadow-lg overflow-hidden">
          <select value={countryCode} onChange={(e)=>setCountryCode(e.target.value)}
            className="bg-transparent pl-3 pr-0 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none cursor-pointer appearance-none w-[52px] sm:w-auto shrink-0">
            {["+62","+60","+65","+66","+81","+82","+86","+91","+1","+44","+61","+49","+33","+971","+966","+7","+55","+234"].map(c=>(
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input type="tel" placeholder="812 3456 7890" value={waNumber}
            onChange={(e)=>{const v=e.target.value.replace(/[^0-9]/g,"");setWaNumber(v.startsWith("0")?v.slice(1):v);setError("")}}
            className="flex-1 min-w-0 w-full px-1 sm:px-2 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent"
            onKeyDown={(e)=>e.key==='Enter'&&handleQuickStart()} required />
          {/* wa-quick-modal-v1 — tombol ini nggak langsung ke WhatsApp: buka popup
              detail wajib dulu (nama, email, bahasa, pengalaman, jenis kelas). */}
          <button onClick={handleQuickStart}
            className="group no-cta-zoom bg-[#fbbf24] hover:bg-[#f59e0b] text-slate-900 font-bold px-2 sm:px-4 py-2 text-[10px] sm:text-xs transition-colors active:scale-95 whitespace-nowrap rounded-full m-1 shrink-0 inline-flex items-center gap-1">
            <span className="hidden sm:inline">Dapatkan Diskon</span><span className="sm:hidden">Diskon</span>
            <span className="arrow-loop inline-block">→</span>
          </button>
        </div>
        {!quickOpen && error && <p className="text-red-300 text-xs mt-2">{error}</p>}
      </div>
      {/* wa-quick-modal-v1 — popup detail wajib sebelum lanjut ke WhatsApp */}
      <AnimatePresence>{quickOpen && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={()=>!qSending&&setQuickOpen(false)}>
          <motion.div initial={{y:40,opacity:0}} animate={{y:0,opacity:1}} exit={{y:40,opacity:0}}
            onClick={(e)=>e.stopPropagation()}
            className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 mb-1">
              <h3 className="text-lg font-bold text-slate-900">{lang==="id"?"Klaim diskonmu":"Claim your discount"}</h3>
              <button onClick={()=>!qSending&&setQuickOpen(false)} className="text-slate-400 hover:text-slate-600 shrink-0" aria-label="Tutup">
                <X className="h-5 w-5"/>
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-2">
              {lang==="id"
                ? `Isi data singkat ini dulu, lalu kamu langsung tersambung ke WhatsApp kami (${countryCode}${waNumber}).`
                : `Fill in these quick details, then you'll be connected to our WhatsApp (${countryCode}${waNumber}).`}
            </p>
            {/* promo-klaim-diskon-6-bulan-v1 — wujud diskonnya ditulis terang di sini
                supaya janji di form sama dengan yang dijawab admin/AI: e-book gratis
                akses 6 bulan, syaratnya mendaftar kelas (bukan sekadar isi form). */}
            <p className="text-[11px] leading-snug text-[#1A9E9E] bg-[#1A9E9E]/10 rounded-xl px-3 py-2 mb-4">
              {lang==="id"
                ? "Promo: e-book gratis akses 6 bulan. Berlaku setelah kamu mendaftar kelas (Private, Semi Private, Reguler, Kids, atau Test Prep)."
                : "Promo: free e-book with 6 months of access. Valid once you enroll in a class (Private, Semi Private, Regular, Kids, or Test Prep)."}
            </p>
            <div className="space-y-2.5">
              <input type="text" placeholder={lang==="id"?"Nama kamu":"Your name"} value={qName}
                onChange={(e)=>{setQName(e.target.value);setError("")}} className={QUICK_FIELD_CLS} autoFocus required />
              <input type="email" placeholder="email@kamu.com" value={qEmail}
                onChange={(e)=>{setQEmail(e.target.value);setError("")}} className={QUICK_FIELD_CLS} required />
              {/* wa-quick-program-lang-sync-v1 — jenis kelas duluan, karena dia yang
                  nentuin bahasa mana yang beneran dibuka. */}
              <select value={qProgram} onChange={(e)=>pickQuickProgram(e.target.value)}
                className={`${QUICK_FIELD_CLS} cursor-pointer ${qProgram?"":"text-slate-400"}`}>
                <option value="">{lang==="id"?"Jenis kelas yang diminati":"Class type you prefer"}</option>
                {quickProgramOpts.map(p=><option key={p} value={p} className="text-slate-900">{p}</option>)}
              </select>
              <select value={qLang} onChange={(e)=>pickQuickLang(e.target.value)}
                className={`${QUICK_FIELD_CLS} cursor-pointer ${qLang?"":"text-slate-400"}`}>
                <option value="">{lang==="id"?"Bahasa yang mau dipelajari":"Language you want to learn"}</option>
                {quickLangOpts.map(l=>(
                  <option key={l} value={l} className="text-slate-900">
                    {qProgram==="Kelas Reguler" ? regulerLangName(l) : (QUICK_LANG_LABEL[l] || l)}
                  </option>
                ))}
              </select>
              {quickHint && <p className="text-[11px] text-slate-400 -mt-0.5">{quickHint}</p>}
              <div>
                <p className="text-[11px] text-slate-500 mb-1.5">{lang==="id"?"Pernah belajar bahasa ini sebelumnya?":"Studied this language before?"}</p>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_EXPERIENCE.map(x=>(
                    <button key={x.value} type="button" onClick={()=>{setQExp(x.value);setError("")}}
                      className={`rounded-lg py-2.5 text-xs font-semibold transition-colors ${qExp===x.value?"bg-[#1A9E9E] text-white":"bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                      {lang==="id"?x.id:x.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {error && <p className="text-red-500 text-xs mt-3">{error}</p>}
            <button onClick={handleQuickSubmit} disabled={qSending}
              className="no-cta-zoom w-full mt-4 bg-[#fbbf24] hover:bg-[#f59e0b] disabled:opacity-70 disabled:cursor-not-allowed text-slate-900 font-bold px-4 py-3 text-sm transition-colors active:scale-95 rounded-full inline-flex items-center justify-center gap-1.5">
              {qSending
                ? (lang==="id"?"Menghubungkan...":"Connecting...")
                : (<>{lang==="id"?"Dapatkan Diskon":"Get Discount"} <span className="arrow-loop inline-block">→</span></>)}
            </button>
            <p className="text-[11px] text-slate-400 text-center mt-3">
              {lang==="id"?"Kamu akan diarahkan ke WhatsApp Linguo":"You'll be redirected to Linguo's WhatsApp"}
            </p>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </>
  );
}

export function TeacherGrid() {
  const [selected, setSelected] = useState<number|null>(null);
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-6">
      {TEACHER_DATA.map((t,i)=>(
        <motion.div key={i} initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.08}}>
          <div onClick={()=>setSelected(selected===i?null:i)}
            className={`bg-white rounded-2xl border-2 p-5 transition-all cursor-pointer ${selected===i?"border-[#1A9E9E] shadow-lg":"border-transparent hover:border-slate-200 hover:shadow-md"}`}>
            <div className="relative h-20 w-20 mx-auto mb-3">
              <Image src={t.img} alt={t.name} fill loading="lazy" sizes="80px" className="rounded-full object-cover"/>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex">
                <img src={`https://flagcdn.com/w40/${t.f1}.png`} alt="" loading="lazy" decoding="async" className="h-5 w-5 rounded-full object-cover border-2 border-white -mr-1 relative z-10"/>
                <img src={`https://flagcdn.com/w40/${t.f2}.png`} alt="" loading="lazy" decoding="async" className="h-5 w-5 rounded-full object-cover border-2 border-white"/>
              </div>
            </div>
            <p className="font-semibold text-sm">{t.name}</p>
            <p className="text-xs text-slate-400 mb-2">{t.role}</p>
            {/* italki-style stats */}
            <div className="flex items-center justify-center gap-3 mb-1">
              <span className="flex items-center gap-0.5 text-xs">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400"/>{t.rating}
              </span>
              <span className="text-xs text-slate-400">{t.lessons.toLocaleString()} sesi</span>
            </div>
            {/* Subtle hint to click for bio */}
            <p className="text-[10px] text-slate-300 text-center mt-2 italic">
              {selected===i ? "Klik untuk tutup" : "Klik untuk lihat bio"}
            </p>
          </div>
          <AnimatePresence>{selected===i&&(
            <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden">
              <div className="bg-white rounded-b-2xl border-2 border-t-0 border-[#1A9E9E] px-5 py-4 -mt-3 text-left">
                <p className="text-xs font-bold text-[#1A9E9E] uppercase tracking-wider mb-1">{t.role}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{t.bio}</p>
              </div>
            </motion.div>
          )}</AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}

const PRODUCTS = [
  // linguo-patch:private-pricing-v1 — harga Private bervariasi per bahasa (Rp90rb–
  // 120rb+/sesi). Homepage tidak tahu bahasa, jadi tampilkan "Mulai" + hapus
  // framing "diskon 10% dari Rp100.000" yg tidak akurat utk harga variabel.
  {badgeIcon:<svg viewBox="0 0 24 24" fill="white" className="w-2.5 h-2.5 inline-block mr-0.5"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg>,badgeLabel:"Paling Diminati",badgeColor:"bg-[#1A9E9E] text-white",title:"Kelas Private",desc:"Belajar 1-on-1 via Zoom, request jadwal & topik sesukamu",priceOld:null,price:"Mulai Rp 100.000",per:"/sesi",discount:null,tab:0,bgColor:"#E0F7F7",imageEmoji:"",objPos:"object-[50%_20%]",img1:"/images/programs/brush/private.webp"},
  {badgeIcon:<svg viewBox="0 0 24 24" fill="white" className="w-2.5 h-2.5 inline-block mr-0.5"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>,badgeLabel:"Terjangkau",badgeColor:"bg-[#1A9E9E] text-white",title:"Kelas Reguler",desc:"Grup class dengan jadwal tetap, cocok untuk belajar bareng",priceOld:REG_EB ? fmtRpReg(REGULER_NORMAL_PRICE) : undefined,price:fmtRpReg(REG_PRICE),per:"/8 sesi",discount:REG_EB ? "Early Bird" : undefined,tab:1,bgColor:"#E8F0FE",imageEmoji:"",objPos:"object-[50%_20%]",img1:"/images/programs/brush/reguler.webp"},
  {badgeIcon:<svg viewBox="0 0 24 24" fill="white" className="w-2.5 h-2.5 inline-block mr-0.5"><path d="M7 2v11h3v9l7-12h-4l4-8z"/></svg>,badgeLabel:"Intensif",badgeColor:"bg-[#FF8700] text-white",title:"IELTS / TOEFL",desc:"16 sesi @90 menit, persiapan tes bahasa Inggris terlengkap",priceOld:ETP_EB ? fmtRpReg(ETP_NORMAL_PRICE) : undefined,price:fmtRpReg(ETP_PRICE),per:"/16 sesi",discount:ETP_EB ? "Early Bird" : undefined,tab:2,bgColor:"#FFF8E1",imageEmoji:"",objPos:"object-[50%_20%]",img1:"/images/programs/brush/ielts-toefl.webp"},
  // test-prep-v1 — persiapan ujian bahasa non-Inggris (HSK/JLPT/TOPIK/Goethe) → halaman /persiapan-tes
  {badgeIcon:<Languages className="w-2.5 h-2.5 inline-block mr-0.5"/>,badgeLabel:"Ujian Bahasa",badgeColor:"bg-[#1A9E9E] text-white",title:"Persiapan Ujian Bahasa",desc:"PTE, TOEIC, HSK, JLPT, TOPIK, Goethe — semi-private / private + mock test",priceOld:null,price:"Mulai Rp 1.000.000",per:"/paket",discount:null,tab:-1,href:"/persiapan-tes",bgColor:"#E0F7F7",imageEmoji:"",lucideIcon:Languages,objPos:"object-[50%_20%]",img1:"/images/programs/brush/ujian-bahasa.webp"},
  {badgeIcon:<Sparkles className="w-2.5 h-2.5 inline-block mr-0.5"/>,badgeLabel:"Lifetime",badgeColor:"bg-[#173947] text-white",title:"Simulasi TOEFL/IELTS",desc:"Latihan tes lengkap 4 skill: Reading, Listening, Writing, Speaking",priceOld:null,price:"Rp 79.000",per:"",discount:null,tab:-1,href:"/simulasi",bgColor:"#EEF2FF",imageEmoji:"",objPos:"object-[50%_20%]",img1:"/images/programs/brush/simulasi.webp"},
  // [holiday-program-v1] kelas grup English anak libur sekolah → /holiday-program (angka dari lib/holidayProgram)
  {badgeIcon:<Sparkles className="w-2.5 h-2.5 inline-block mr-0.5"/>,badgeLabel:"Libur Sekolah",badgeColor:"bg-[#FF8700] text-white",title:"Holiday Program",desc:"English Kids 6–12 thn, 12 sesi grup kecil selama libur sekolah",priceOld:holidayIsEarly()?rp(HOLIDAY.priceNormal):null,price:rp(holidayPrice()),per:"/12 sesi",discount:null,tab:-1,href:"/holiday-program",bgColor:"#FFF3E0",imageEmoji:"",objPos:"object-[50%_20%]",img1:"/images/programs/brush/kids.webp"},
  {badgeIcon:<svg viewBox="0 0 24 24" fill="white" className="w-2.5 h-2.5 inline-block mr-0.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>,badgeLabel:"Anak 5-12 thn",badgeColor:"bg-[#FF8700] text-white",title:"Kelas Kids",desc:"Belajar bahasa 1-on-1 untuk anak, fun & interaktif",priceOld:null,price:"Rp 75.000",per:"/sesi",discount:null,tab:3,bgColor:"#FCE4EC",imageEmoji:"",objPos:"object-[50%_20%]",img1:"/images/programs/brush/kids.webp"},
  {badgeIcon:<svg viewBox="0 0 24 24" fill="white" className="w-2.5 h-2.5 inline-block mr-0.5"><path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z"/></svg>,badgeLabel:"Belajar Mandiri",badgeColor:"bg-[#173947] text-white",title:"E-Learning",desc:"Rekaman kelas per bahasa, belajar sesuai tempo sendiri",priceOld:null,price:"Rp 79.000",per:"/6 bulan",discount:null,tab:-1,href:"/toko/paket-elearning",bgColor:"#F3E8FD",imageEmoji:"",objPos:"object-[50%_20%]",img1:"/images/programs/brush/elearning.webp"},
  {badgeIcon:<svg viewBox="0 0 24 24" fill="white" className="w-2.5 h-2.5 inline-block mr-0.5"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 14H7v-2h10v2zm0-4H7v-2h10v2zm0-4H7V6h10v2z"/></svg>,badgeLabel:"Digital",badgeColor:"bg-[#FF8700] text-white",title:"E-Book",desc:"Buku digital lengkap untuk belajar mandiri di mana saja",priceOld:null,price:"Mulai Rp 79.000",per:"",discount:null,tab:-1,href:"/produk/ebook",bgColor:"#FFEBEE",imageEmoji:"",objPos:"object-[50%_20%]",img1:"/images/programs/brush/ebook.webp"},
];

export function ProductDock({setPricingTab,onSelectProgram}:{setPricingTab:(t:number)=>void;onSelectProgram:(prog:string)=>void}) {
  const [isMobile, setIsMobile] = useState(false);
  // [produk-carousel-v2] satu baris 5 kartu (HP: 2), geser satu kartu ke kanan tiap
  // beberapa detik saat section kelihatan; berhenti saat di-hover.
  const hostRef = useRef<HTMLDivElement>(null);
  const [lebar, setLebar] = useState(0);
  const [kelihatan, setKelihatan] = useState(false);
  const [dihover, setDihover] = useState(false);
  const [gerakHalus, setGerakHalus] = useState(true);
  const N = PRODUCTS.length;
  // Dua salinan berurutan: indeks mulai di salinan kedua lalu mundur (isi bergeser ke kanan).
  const [idx, setIdx] = useState(N);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setLebar(el.clientWidth));
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setKelihatan(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (!kelihatan || dihover) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { setGerakHalus(true); setIdx(i => i - 1); }, 3200);
    return () => clearInterval(t);
  }, [kelihatan, dihover]);

  // Sampai awal salinan pertama → lompat diam-diam ke posisi yang sama di salinan kedua.
  const onGeserSelesai = (e: React.TransitionEvent) => {
    if (e.target !== e.currentTarget) return; // transisi anak (opacity/shadow) ikut menggelembung
    if (idx <= 0) { setGerakHalus(false); setIdx(N); }
  };

  // [kartu-sorot-v1] Hover (mouse, desktop): kartu membesar, kartu lain & seluruh halaman di
  // sekitarnya diburamkan lewat lapisan backdrop-blur (portal ke body; host dinaikkan di atasnya).
  // Klik: kartu berputar sekali, layar memudar putih, lalu pindah halaman — halaman tujuan
  // muncul memudar lewat @view-transition (globals.css).
  const kurangiGerak = useReducedMotion();
  const [sorot, setSorot] = useState<number | null>(null);
  const [pergi, setPergi] = useState<number | null>(null);
  const [siapPortal, setSiapPortal] = useState(false);
  const lepasSorot = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    setSiapPortal(true);
    // Kembali lewat tombol Back (bfcache) → halaman dipulihkan apa adanya, jadi reset animasinya.
    const pulih = (e: PageTransitionEvent) => { if (e.persisted) { setPergi(null); setSorot(null); } };
    window.addEventListener("pageshow", pulih);
    return () => { window.removeEventListener("pageshow", pulih); clearTimeout(lepasSorot.current); };
  }, []);
  const masukKartu = (i: number) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || isMobile || kurangiGerak) return;
    clearTimeout(lepasSorot.current);
    setSorot(i);
  };
  // Jeda singkat supaya lewat celah antar kartu tak bikin halaman berkedip buram-jernih.
  const keluarKartu = () => { clearTimeout(lepasSorot.current); lepasSorot.current = setTimeout(() => setSorot(null), 120); };
  const animasiPergi = (i: number, go: () => void) => {
    if (kurangiGerak || pergi !== null) return go();
    setPergi(i);
    setTimeout(go, 750);
  };
  const buram = sorot !== null || pergi !== null;
  // [kartu-sorot-v2] Host baru turun dari z-91 SETELAH lapisan buram selesai memudar (300ms).
  // Dulu turun seketika saat unhover → semua kartu sempat tertutup lapisan buram yang masih
  // memudar lalu jernih lagi = kedip.
  const [naik, setNaik] = useState(false);
  useEffect(() => {
    if (buram) { setNaik(true); return; }
    const t = setTimeout(() => setNaik(false), 320);
    return () => clearTimeout(t);
  }, [buram]);

  // [produk-lebar-v1] Desktop: jajaran selebar layar, 4 kartu utuh + seperempat kartu
  // mengintip di kiri & kanan (lebar = 4,5 kartu + 5 celah). HP tetap 2 kartu utuh.
  const gap = isMobile ? 12 : 20;
  const kartuW = !lebar ? 0 : isMobile ? (lebar - gap) / 2 : (lebar - gap * 5) / 4.5;
  const awal = isMobile ? 0 : kartuW * 0.25 + gap;

  return (
    <div className={isMobile ? "px-4 py-4" : "py-6 max-w-[1920px] mx-auto"}>
      {siapPortal && createPortal(<>
        <div aria-hidden className="fixed inset-0 z-[90] pointer-events-none transition-[opacity,backdrop-filter] duration-300 ease-out"
          style={{ opacity: buram ? 1 : 0, backdropFilter: buram ? "blur(6px)" : "blur(0px)", WebkitBackdropFilter: buram ? "blur(6px)" : "blur(0px)", background: "rgba(15,23,42,0.12)" }}/>
        <div aria-hidden className="fixed inset-0 z-[130] pointer-events-none bg-white transition-opacity duration-[450ms] ease-in"
          style={{ opacity: pergi !== null ? 1 : 0, transitionDelay: pergi !== null ? "280ms" : "0ms" }}/>
      </>, document.body)}
      <div ref={hostRef} className="relative overflow-visible" style={{ zIndex: naik ? 91 : undefined }} onMouseEnter={()=>setDihover(true)} onMouseLeave={()=>setDihover(false)}>
        <div className={`overflow-hidden -my-6 py-6 ${isMobile ? "-mx-3 px-3" : ""}`}>
          <div className="flex items-stretch"
            onTransitionEnd={onGeserSelesai}
            style={{ gap, transform: `translateX(${awal - idx * (kartuW + gap)}px)`, transition: gerakHalus ? "transform 700ms cubic-bezier(.22,.61,.36,1)" : "none", visibility: kartuW ? "visible" : "hidden" }}>
            {[...PRODUCTS, ...PRODUCTS].map((p,i)=>(
              <div key={i} className="shrink-0 relative" aria-hidden={i < N || undefined}
                onPointerEnter={masukKartu(i)} onPointerLeave={keluarKartu}
                style={{
                  width: kartuW || undefined,
                  zIndex: sorot === i || pergi === i ? 2 : undefined,
                  // Daftar fungsi transform selalu sama — kalau beda, browser menginterpolasi matriks
                  // dan rotateY(360deg) (= matriks identitas) tak kelihatan berputar sama sekali.
                  transform: `perspective(1000px) rotateY(${pergi === i ? 360 : 0}deg) scale(${pergi === i ? 1.08 : sorot === i ? 1.05 : 1})`,
                  // Selalu fungsi yang sama (bukan "none") supaya transisi balik mulus tanpa lompat layer.
                  filter: buram && sorot !== i && pergi !== i ? "blur(2px) brightness(0.92)" : "blur(0px) brightness(1)",
                  transition: pergi === i ? "transform 700ms cubic-bezier(.45,0,.2,1)" : "transform 300ms ease-out, filter 300ms ease-out",
                }}>
                <KartuMiring className={`relative h-full group/card ${isMobile ? "rounded-xl" : "rounded-3xl"}`}>
                  <DockCard product={p} mobile={isMobile} salinan={i < N} setPricingTab={setPricingTab} onSelectProgram={onSelectProgram} onPergi={go => animasiPergi(i, go)}/>
                </KartuMiring>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DockCard({product:p,mobile,salinan,setPricingTab,onSelectProgram,onPergi}:{product:typeof PRODUCTS[0];mobile?:boolean;salinan?:boolean;setPricingTab:(t:number)=>void;onSelectProgram:(prog:string)=>void;onPergi?:(go:()=>void)=>void}) {
  const card = p as typeof p & { img1?: string; img2?: string; lucideIcon?: React.ElementType; objPos?: string };
  const LucideIco = card.lucideIcon;
  const sizeCls = mobile ? "w-full h-full rounded-xl" : "w-full h-full rounded-3xl";
  // Ilustrasi brush ditampilkan utuh di atas latar putih tanpa crop atau stretch.
  const handleClick = () => {
    // ETP tak lewat /daftar lagi — kartunya langsung ke daftar batch TOEFL/IELTS.
    const ke = (url: string) => { const go = () => { window.location.href = url; }; if (onPergi) onPergi(go); else go(); };
    if(p.tab>=0){
      const prog = ["Kelas Private","Kelas Reguler","IELTS/TOEFL Prep","Kelas Kids"][p.tab]||"";
      ke(prog==="IELTS/TOEFL Prep" ? "/jadwal-kelas-reguler?tab=etp" : daftarHref(prog));
    }
    else if((p).href){ke((p).href)}
    else{window.open(taggedWaUrlAndTrack(`https://wa.me/6282116859493?text=${encodeURIComponent(`Halo, saya tertarik ${p.title} Linguo`)}`, p.title),'_blank')}
  };

  const priceMulai = p.price.startsWith("Mulai ");
  const priceMain = priceMulai ? p.price.slice(6) : p.price;

  const priceBlock = (
    <div className="flex flex-col min-w-0">
      {p.priceOld && (
        <div className="flex items-center gap-1 mb-0.5">
          <span className={`${mobile?"text-[10px]":"text-xs"} text-slate-400 line-through`}>{p.priceOld}</span>
          {p.discount && <span className={`${mobile?"text-[9px]":"text-[10px]"} font-bold text-red-500 bg-red-50 px-1 py-0.5 rounded`}>{p.discount}</span>}
        </div>
      )}
      {priceMulai && <span className={`${mobile?"text-[10px] text-slate-500":"text-[10px] text-slate-400"} leading-none`}>Mulai</span>}
      <div className="flex flex-wrap items-baseline gap-x-0.5 gap-y-0.5">
        <span className={`${mobile?"text-[13px]":"text-lg"} font-bold text-slate-900 whitespace-nowrap`}>{priceMain}</span>
        {p.per && <span className={`${mobile?"text-[10px]":"text-xs"} text-slate-400`}>{p.per}</span>}
      </div>
    </div>
  );

  return (
    <div onClick={handleClick}
      className={`group relative flex flex-col bg-white border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_30px_rgba(26,158,158,0.15)] transition-all duration-300 cursor-pointer overflow-hidden ${sizeCls}`}>
      {/* Ilustrasi brush dengan latar minimalis dan rasio asli. */}
      <div className="relative overflow-hidden w-full mb-0 aspect-[3/2] bg-white">
        {card.img1 ? (
          <>
            {/* Satu gambar saja kalau tak ada img2 — crossfade gambar yang sama bikin kartu berkedip saat hover */}
            <Image src={card.img1} alt={p.title} fill loading="lazy" sizes="(min-width: 1024px) 420px, 45vw" className={`object-contain ${card.img2 ? "transition-opacity duration-300 group-hover:opacity-0" : ""}`} />
            {card.img2 && <Image src={card.img2} alt="" aria-hidden fill loading="lazy" sizes="(min-width: 1024px) 420px, 45vw" className={`object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />}
          </>
        ) : LucideIco ? (
          <div className="w-full h-full flex items-center justify-center"><LucideIco className={mobile?"w-10 h-10":"w-14 h-14"} style={{color:"#1A9E9E"}} strokeWidth={1.5}/></div>
        ) : (
          <div className="w-full h-full flex items-center justify-center"><span className="text-4xl">{p.imageEmoji}</span></div>
        )}
        {/* Badge overlaid on image */}
        <span className={`absolute z-10 inline-flex items-center gap-0.5 ${mobile?"top-2 left-2 text-[9px] px-1.5 py-0.5":"top-4 left-4 text-[11px] px-2.5 py-1"} font-bold rounded-full whitespace-nowrap ${p.badgeColor}`}>{p.badgeIcon}{p.badgeLabel}</span>
      </div>

      {/* Info panel below image */}
      <div className={`flex flex-col flex-1 ${mobile ? "px-3 pt-2 pb-3" : "px-5 pt-3 pb-5"}`}>
        <h3 className={`font-bold ${mobile?"text-[13px]":"text-lg xl:text-xl"} text-slate-900 mb-2 leading-tight`}>{p.title}</h3>
        {/* Harga langsung di bawah judul tanpa ruang deskripsi tersembunyi. */}
        {mobile ? (
          /* Mobile: stack price above a full-width button — never overlap. product-dock-mobile-stack-v1 */
          <div className="flex flex-col gap-2">
            {priceBlock}
            <button tabIndex={salinan?-1:undefined} onClick={(e)=>{e.stopPropagation(); handleClick();}}
              className="w-full bg-[#1A9E9E] hover:bg-[#178888] text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors active:scale-95">
              Beli →
            </button>
          </div>
        ) : (
          <div className="flex items-end justify-between gap-2">
            {priceBlock}
            <button tabIndex={salinan?-1:undefined} onClick={(e)=>{e.stopPropagation(); handleClick();}}
              className="shrink-0 bg-[#1A9E9E] hover:bg-[#178888] text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors active:scale-95 whitespace-nowrap">
              Beli →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ========== LANGUAGE FLAG STRIP ==========

const LANGUAGES = [
  "English","Japanese","Korean","Mandarin","Arabic","French","German","Spanish",
  "Italian","Dutch","Portuguese","Russian","Polish","Swedish","Norwegian","Danish",
  "Finnish","Greek","Czech","Hungarian","Romanian","Thai","Vietnamese","Hindi",
  "Turkish","Hebrew","Persian","Tagalog","Malay","Swahili","Javanese","Sundanese",
  "Betawi","BIPA","Georgian","Urdu","Bengali","Bosnian",
];

export function LanguageStrip({className=""}:{className?:string}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const el = scrollRef.current;
    if (!el) return;
    // Cache the scroll bound (a layout read) and refresh it only on resize,
    // so the per-frame loop touches scrollLeft only — no forced reflow.
    let maxScroll = el.scrollWidth - el.clientWidth - 1;
    const recalc = () => { maxScroll = el.scrollWidth - el.clientWidth - 1; };
    window.addEventListener("resize", recalc, { passive: true });

    let raf = 0;
    let prev = 0;
    // [scroll-perf-v1] Loop hanya jalan saat strip terlihat & tab aktif — dulu
    // terus menulis scrollLeft tiap 30 ms sepanjang halaman dibuka.
    let terlihat = false;
    const tick = (t: number) => {
      raf = 0;
      // Keep the original ~1px/30ms cadence regardless of refresh rate.
      if (t - prev >= 30) {
        prev = t;
        el.scrollLeft = el.scrollLeft >= maxScroll ? 0 : el.scrollLeft + 1;
      }
      jalan();
    };
    const jalan = () => { if (!raf && terlihat && !document.hidden) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([en]) => { terlihat = en.isIntersecting; jalan(); });
    io.observe(el);
    document.addEventListener("visibilitychange", jalan);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", jalan);
      window.removeEventListener("resize", recalc);
    };
  }, [paused]);

  const scrollBy = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <div className={`relative max-w-5xl mx-auto ${className}`}>
      {/* Edge fades (white to match card bg) */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-white to-transparent pointer-events-none z-[5]" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent pointer-events-none z-[5]" />

      {/* Prev button */}
      <button onClick={() => scrollBy(-300)} aria-label="Sebelumnya"
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-slate-50 transition-colors">
        <ChevronLeft className="w-4 h-4 text-[#1A9E9E]" />
      </button>

      {/* Scroll track */}
      <div ref={scrollRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="overflow-x-hidden flex items-center gap-6 lg:gap-10 py-4 px-2">
        {LANGUAGES.map((lang, i) => {
          // Strip ini dulu melempar ke funnel pendaftaran. Yang dicari orang saat
          // mengklik bendera adalah halaman bahasanya — /kursus/bahasa-<slug> —
          // jadi ke situ, dan di TAB BARU supaya beranda yang sedang dibaca tidak
          // hilang. Tiga bahasa di daftar ini (Malay, Swahili, Bengali) belum
          // punya landing sendiri: kursusSlugOf() mengembalikan null, dan
          // mereka tetap ke funnel /daftar di tab yang sama seperti sebelumnya.
          const kursusSlug = kursusSlugOf(lang);
          const href = kursusSlug ? `/kursus/bahasa-${kursusSlug}` : daftarHref("Kelas Private", lang);
          return (
            <a key={i} href={href}
              {...(kursusSlug ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="flex items-center gap-2.5 shrink-0 transition-transform duration-150 ease-out hover:-translate-y-2 cursor-pointer">
              <RectFlag code={getFlagCode(lang)} h={28} className="shadow-sm" />
              <p className="text-sm font-semibold text-slate-800 whitespace-nowrap">{lang}</p>
            </a>
          );
        })}
      </div>

      {/* Next button */}
      <button onClick={() => scrollBy(300)} aria-label="Berikutnya"
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-slate-50 transition-colors">
        <ChevronRight className="w-4 h-4 text-[#1A9E9E]" />
      </button>
    </div>
  );
}

// FLAT_PRICING_V1
const PRICING_TABS = [
  {
    // linguo-patch:private-pricing-v1 — harga Private variabel per bahasa & level.
    // [harga-private-asing-v1] Angka di bawah = bahasa asing termurah (A1) → diberi "Mulai".
    // Rp90rb khusus bahasa daerah, disebut terpisah di desc (Bug Tracker c1d928ac).
    id:"private",label:"Kelas Private",desc:"Fleksibel, personal, dan efektif. 1-on-1 via Zoom. Bahasa asing mulai Rp100.000/sesi — bervariasi per bahasa & level (Rp100rb–150rb/sesi). Khusus bahasa daerah (Jawa, Sunda, Bali, dll) mulai Rp90.000/sesi.",
    plans:[
      {name:"Per Sesi",desc:"Coba dulu 1 sesi",price:"Mulai Rp 100.000",highlighted:true,badge:"Recommended"},
      {name:"5 Sesi",desc:"5× sesi 60 menit",price:"Mulai Rp 500.000",highlighted:false},
      {name:"10 Sesi",desc:"10× sesi 60 menit",price:"Mulai Rp 1.000.000",highlighted:false},
      {name:"20 Sesi",desc:"20× sesi 60 menit",price:"Mulai Rp 2.000.000",highlighted:false},
    ],
    features:["Recording Class/sesi","Interactive Class via ZOOM","Soft file Materi Pembelajaran","Request Jadwal & Topik","Qualified Teacher","E-Certificate","Bebas Pilih 60+ Bahasa"],
    allCheck:true,wa:"Kelas Private",
  },
  {
    id:"reguler",label:"Kelas Reguler",desc:"Grup class, jadwal tetap, harga terjangkau.",
    plans:[
      {name:"8 Sesi (±2 Bulan)",desc:REG_EB ? `8 sesi grup class · early bird s.d. 20 Des (normal ${fmtRpReg(REGULER_NORMAL_PRICE)})` : "8 sesi grup class · 1x/minggu",price:fmtRpReg(REG_PRICE),highlighted:true,badge:REG_EB ? "EARLY BIRD" : "AFFORDABLE"},
    ],
    features:["Recording Class/sesi","Interactive Class via ZOOM","Soft file Materi Pembelajaran","Jadwal Tetap (tidak bisa request)","Qualified Teacher","E-Certificate","Bahasa Terbatas (pilihan populer)"],
    checks:[[true],[true],[true],[true],[true],[true],[true]],
    wa:"Kelas Reguler",
  },
  {
    // etp-pricing-cta-v2: tombol Get Started tab ini dulu memanggil
    // onGetStarted("IELTS / TOEFL") → programSlugOf() tak kenal label itu →
    // daftarHref jatuh ke "/daftar" polos, jadi yang muncul malah "Mau belajar
    // bahasa apa?" (60+ bahasa) padahal ETP selalu bahasa Inggris. Sama seperti
    // kartu Our Program & ProductDock, tab ini langsung ke daftar batch ETP.
    id:"ielts",label:"IELTS / TOEFL",href:"/jadwal-kelas-reguler?tab=etp",desc:"Persiapan tes bahasa Inggris intensif.",
    plans:[
      {name:"2 Bulan",desc:"16 sesi @90 menit",price:"Rp 300.000",highlighted:true,badge:"INTENSIVE"},
    ],
    features:["Recording Class/sesi","Interactive Class via ZOOM","Soft file Materi Pembelajaran","Jadwal Tetap (batch system)","Qualified IELTS/TOEFL Tutor","E-Certificate","Mock Test & Feedback"],
    checks:[[true],[true],[true],[true],[true],[true],[true]],
    wa:"IELTS TOEFL Prep",
  },
  {
    id:"kids",label:"Kelas Kids",desc:"Belajar bahasa untuk anak usia 5–12 tahun. Fun, interaktif, 1-on-1.",
    plans:[
      {name:"Little Learner",desc:"30 menit • usia 5-8 thn",price:"Rp 75.000",highlighted:true,badge:"USIA 5-8"},
      {name:"Young Explorer",desc:"45 menit • usia 9-12 thn",price:"Rp 85.000",highlighted:false,badge:"USIA 9-12"},
    ],
    features:["Recording Class/sesi","Interactive Class via ZOOM","Materi Fun & Gamified","Request Jadwal","Qualified Kids Teacher","E-Certificate","60+ Bahasa Tersedia","Progress Report untuk Orang Tua"],
    allCheck:true,
    wa:"Kelas Kids",
  },
];

export function PricingSection({tab,setTab,onGetStarted}:{tab:number;setTab:(t:number)=>void;onGetStarted:(program:string)=>void}) {
  const t = PRICING_TABS[tab];
  return (
    <section id="produk" className="py-12 sm:py-24 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="font-heading text-xl sm:text-3xl lg:text-4xl font-bold mb-2 leading-tight">Choose a learning plan<br/>that speaks to you</h2>
        <p className="text-slate-500 text-sm sm:text-base mb-6 sm:mb-10">Mulai perjalanan bahasamu sekarang.</p>

        {/* Tabs */}
        <div className="grid grid-cols-2 sm:inline-flex sm:flex-row gap-1 sm:gap-0 bg-slate-100 rounded-2xl sm:rounded-full p-1 sm:p-1.5 mb-6 sm:mb-12 max-w-full mx-auto">
          {PRICING_TABS.map((pt,i)=>(
            <button key={pt.id} onClick={()=>setTab(i)}
              className={`px-3 sm:px-6 py-2 sm:py-2.5 rounded-xl sm:rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 whitespace-nowrap ${tab===i?"bg-[#1A9E9E] text-white shadow-lg shadow-[#1A9E9E]/25":"text-slate-500 hover:text-slate-700"}`}>
              {pt.label}
            </button>
          ))}
        </div>

        <p className="text-slate-500 text-xs sm:text-sm mb-6 sm:mb-10 px-2">{t.desc}</p>

        {/* Cards layout for plans */}
        <div className={`flex justify-center gap-3 sm:gap-5 flex-wrap mb-6`}>
          {t.plans.map((p,pi)=>(
            <div key={pi} className={`relative w-[150px] sm:w-[220px] rounded-2xl border-2 p-4 sm:p-6 text-center transition-all duration-300 ${p.highlighted?"border-[#1A9E9E] shadow-xl bg-white scale-[1.03]":"border-slate-200 bg-white hover:border-slate-300"}`}>
              {p.badge&&<span className={`absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] sm:text-[10px] font-bold px-2 sm:px-3 py-1 rounded-full whitespace-nowrap ${p.badge==="BEST VALUE"?"bg-[#fbbf24] text-slate-900":"bg-[#1A9E9E] text-white"}`}>{p.badge}</span>}
              <p className="font-bold text-sm sm:text-lg mt-2">{p.name}</p>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-1 mb-3 sm:mb-4">{p.desc}</p>
              <p className={`text-lg sm:text-2xl font-bold mb-3 sm:mb-5 ${p.highlighted?"text-[#1A9E9E]":"text-slate-900"}`}>{p.price}</p>
              <button onClick={()=>{ if ((t as {href?:string}).href) { window.location.href = (t as {href?:string}).href!; return; } onGetStarted(t.label); }}
                className={`inline-block w-full px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all active:scale-95 ${p.highlighted?"bg-[#1A9E9E] text-white hover:bg-[#178888] shadow-lg shadow-[#1A9E9E]/25":"border-2 border-[#1A9E9E] text-[#1A9E9E] hover:bg-[#1A9E9E] hover:text-white"}`}>
                Get Started
              </button>
            </div>
          ))}
        </div>

        {/* Feature list */}
        <div className="max-w-md mx-auto mt-8 sm:mt-10 text-left px-2">
          {t.features.map((f,fi)=>(
            <div key={fi} className="flex items-center gap-2 sm:gap-3 py-2 sm:py-2.5 border-b border-slate-100 last:border-0">
              <Check className="h-4 w-4 text-[#1A9E9E] shrink-0"/>
              <span className="text-xs sm:text-sm text-slate-600">{f}</span>
            </div>
          ))}
        </div>

        {/* Digital Products */}
        <div id="digital" className="mt-12 sm:mt-16 pt-8 sm:pt-12 border-t border-slate-100">
          <p className="text-[10px] sm:text-xs font-bold text-[#1A9E9E] uppercase tracking-widest mb-2">BELAJAR MANDIRI</p>
          <h3 className="text-base sm:text-xl font-bold mb-4 sm:mb-6">Mau belajar sendiri dulu?</h3>
          <div className="flex justify-center gap-3 sm:gap-5 flex-wrap">
            {[
              {name:"E-Learning",desc:"Rekaman kelas, pilih per bahasa",price:"Rp 79.000",mulai:false,per:"/6 bulan"},
              {name:"E-Book",desc:"Buku digital lengkap untuk belajar mandiri",price:"Rp 79.000",mulai:true,href:"/produk/ebook"},
            ].map((d,i)=>(
              <div key={i} className="w-[160px] sm:w-[260px] bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-6 text-center hover:border-[#1A9E9E]/40 hover:shadow-md transition-all">
                <p className="font-bold text-sm sm:text-base">{d.name}</p>
                <p className="text-[10px] sm:text-xs text-slate-400 mt-1 mb-2 sm:mb-3">{d.desc}</p>
                <p className="text-base sm:text-xl font-bold text-[#1A9E9E] mb-3 sm:mb-4">
                  {(d as any).mulai && <span className="block text-[9px] sm:text-[11px] font-medium text-slate-400 leading-none">Mulai</span>}
                  {d.price}
                  {(d as any).per && <span className="text-[10px] sm:text-xs font-medium text-slate-400">{(d as any).per}</span>}
                </p>
                <a href={(d as any).href || "/toko/paket-elearning"}
                  className="inline-block w-full border-2 border-[#1A9E9E] text-[#1A9E9E] hover:bg-[#1A9E9E] hover:text-white px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all active:scale-95">
                  Beli Sekarang
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


// ========== STATE BERSAMA BERANDA ==========
// Dulu useState di Home(). Sekarang Home komponen server, jadi tab harga
// (Navbar/kartu produk → PricingSection) & modal login (Navbar/HeroFunnel →
// LoginModal) berbagi lewat store kecil ini.
type HomeState = { pricingTab: number; loginOpen: boolean };
const AWAL: HomeState = { pricingTab: 0, loginOpen: false };
let homeState: HomeState = AWAL;
const homeSubs = new Set<() => void>();
function setHome(p: Partial<HomeState>) {
  homeState = { ...homeState, ...p };
  homeSubs.forEach((f) => f());
}
function useHome<T>(sel: (s: HomeState) => T): T {
  return useSyncExternalStore(
    (cb) => { homeSubs.add(cb); return () => { homeSubs.delete(cb); }; },
    () => sel(homeState),
    () => sel(AWAL),
  );
}
const bukaLogin = () => setHome({ loginOpen: true });
const setPricingTab = (t: number) => setHome({ pricingTab: t });

export function HomeNavbar() {
  return <Navbar lang="id" setLang={() => {}} onPricingTab={setPricingTab} onLoginOpen={bukaLogin} />;
}

const LoginModal = dynamic(() => import("./LoginModal"), { ssr: false });
const muatLoginModal = () => import("./LoginModal");

export function HomeLoginModal() {
  const open = useHome((s) => s.loginOpen);
  const [pernah, setPernah] = useState(false);
  useEffect(() => { if (open) setPernah(true); }, [open]);
  // Unduh duluan saat browser senggang, biar klik Login pertama tak menunggu.
  useEffect(() => {
    const t = setTimeout(() => { void muatLoginModal(); }, 8000);
    return () => clearTimeout(t);
  }, []);
  if (!open && !pernah) return null;
  return <LoginModal open={open} onClose={() => setHome({ loginOpen: false })} />;
}

export function HomeHeroFunnel() {
  return <HeroFunnel lang="id" onLoginOpen={bukaLogin} />;
}

export function HomeProductDock() {
  return <ProductDock setPricingTab={setPricingTab} onSelectProgram={(prog: string) => { window.location.href = daftarHref(prog); }} />;
}

export function HomePricing() {
  const tab = useHome((s) => s.pricingTab);
  return <PricingSection tab={tab} setTab={setPricingTab} onGetStarted={(prog: string) => { window.location.href = daftarHref(prog); }} />;
}

/** Efek yang dulu ada di Home(): mulai dari atas + simpan ?ref= afiliator. */
export function HomeMount() {
  useEffect(() => {
    window.scrollTo(0, 0);
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref) localStorage.setItem("linguo_ref", ref);
  }, []);
  return null;
}

/** Gelembung yang naik-turun pelan di hero. */
export function Melayang({ amp, className, children }: { amp: number; className?: string; children: React.ReactNode }) {
  return (
    // [scroll-perf-v1] Animasi CSS (compositor), bukan motion `y` yang dihitung JS
    // tiap frame dan ikut berebut main thread saat scroll.
    <div style={{ "--amp": `${-amp}px` } as React.CSSProperties} className={`melayang ${className ?? ""}`}>
      {children}
    </div>
  );
}

/** Kartu langkah "How it works" yang muncul bergiliran saat di-scroll. */
export function MunculBergiliran({ i, jeda = 0.1, className, children }: { i: number; jeda?: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * jeda }} className={className}>
      {children}
    </motion.div>
  );
}

// [langkah-alur-v1] Garis penghubung "How it works" (desktop): langkah ke-i
// muncul, lalu garis ke langkah berikutnya tergambar dari kiri dengan titik
// yang berjalan di ujungnya, baru langkah i+1 muncul. Jedanya harus sama dengan
// `jeda` MunculBergiliran di page.tsx (ditulis 0.45 di sana: page.tsx komponen
// server, impor konstanta dari berkas "use client" jadi referensi, bukan angka).
const LANGKAH_JEDA = 0.45;
export function GarisLangkah({ i }: { i: number }) {
  const kurangiGerak = useReducedMotion();
  const mulai = i * LANGKAH_JEDA + 0.2;
  const durasi = LANGKAH_JEDA - 0.05;
  const lingkar = "w-1.5 h-1.5 rounded-full border-[1.5px] border-[#1A9E9E]";
  return (
    <div className="flex items-center mt-[45px] mx-3 shrink-0" aria-hidden>
      <motion.div className={lingkar} initial={kurangiGerak ? false : { scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: mulai, duration: 0.15 }}/>
      <div className="relative w-16 h-[1.5px]">
        <div className="absolute inset-0 border-t-[1.5px] border-dashed border-[#1A9E9E]/25"/>
        <motion.div className="absolute inset-0 bg-[#1A9E9E] origin-left" initial={kurangiGerak ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: mulai, duration: durasi, ease: [0.65, 0, 0.35, 1] }}/>
        {!kurangiGerak && (
          <motion.div className="absolute top-1/2 -mt-[3px] -ml-[3px] w-1.5 h-1.5 rounded-full bg-[#1A9E9E] shadow-[0_0_0_3px_rgba(26,158,158,0.2)]" initial={{ left: "0%", opacity: 0 }} whileInView={{ left: "100%", opacity: [0, 1, 1, 0] }} viewport={{ once: true }} transition={{ delay: mulai, duration: durasi, ease: [0.65, 0, 0.35, 1] }}/>
        )}
      </div>
      <motion.div className={lingkar} initial={kurangiGerak ? false : { scale: 0, backgroundColor: "rgba(26,158,158,0)" }} whileInView={{ scale: 1, backgroundColor: "rgba(26,158,158,1)" }} viewport={{ once: true }} transition={{ delay: mulai + durasi - 0.05, duration: 0.2 }}/>
    </div>
  );
}

// [marquee-halus-v1] Pembungkus marquee: saat kursor masuk, laju animasi CSS
// diturunkan pelan ke 0 (bukan berhenti mendadak seperti animation-play-state)
// dan naik lagi saat kursor keluar. play-state ditimpa inline karena globals.css
// mem-pause .animate-marquee:hover.
export function MarqueeHalus({ className, style, children }: { className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const laju = useRef(1);
  const raf = useRef(0);
  const ke = (target: number) => {
    const anim = ref.current?.getAnimations()[0];
    if (!anim) return;
    cancelAnimationFrame(raf.current);
    const dari = laju.current, t0 = performance.now();
    const langkah = (now: number) => {
      const p = Math.min(1, (now - t0) / 700);
      laju.current = dari + (target - dari) * (1 - Math.pow(1 - p, 3));
      anim.playbackRate = laju.current;
      if (p < 1) raf.current = requestAnimationFrame(langkah);
    };
    raf.current = requestAnimationFrame(langkah);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <div ref={ref} className={className} style={{ ...style, animationPlayState: "running" }}
      onPointerEnter={e => e.pointerType === "mouse" && ke(0)} onPointerLeave={e => e.pointerType === "mouse" && ke(1)}>
      {children}
    </div>
  );
}

// [kartu-miring-v1] Kartu produk (ProductDock) & gambar kartu "Most popular class": miring mengikuti kursor,
// sedikit terangkat, dengan kilau di titik kursor. Hanya mouse (bukan sentuh)
// dan dimatikan untuk prefers-reduced-motion.
export function KartuMiring({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const kurangiGerak = useReducedMotion();
  const gerak = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || kurangiGerak) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-6px)`;
    el.style.setProperty("--kilau-x", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--kilau-y", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const lepas = () => { if (ref.current) ref.current.style.transform = ""; };
  return (
    <div ref={ref} onPointerMove={gerak} onPointerLeave={lepas} className={`${className ?? ""} transition-[transform,box-shadow] duration-200 ease-out`}>
      {children}
      {!kurangiGerak && <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover/card:opacity-100 transition-opacity duration-300" style={{ background: "radial-gradient(circle at var(--kilau-x,50%) var(--kilau-y,50%), rgba(255,255,255,0.28), transparent 55%)" }}/>}
    </div>
  );
}

/** Tombol geser kiri/kanan "Most popular class". */
export function GeserKelas() {
  const geser = (dx: number) => document.getElementById("class-scroll")?.scrollBy({ left: dx, behavior: "smooth" });
  return (
    <div className="flex gap-2">
      <button onClick={() => geser(-400)} className="h-9 w-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"><ChevronLeft className="h-4 w-4 text-slate-500"/></button>
      <button onClick={() => geser(400)} className="h-9 w-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"><ChevronRight className="h-4 w-4 text-slate-500"/></button>
    </div>
  );
}
