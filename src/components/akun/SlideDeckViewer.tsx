'use client';
import { isMongolianA1Body, isMongolianA1Objectives } from '@/data/mongolianA1Artwork';
import { isMongolianA2Objectives } from '@/data/mongolianA2Artwork';
import { a1CuteCover } from '../../lib/a1CuteCover';
import { isEnglishSessionArtCover } from '@/data/englishSessionArtwork';
import { isCantoneseAdvancedBody } from '@/data/cantoneseAdvancedBody';
import { isTestPrepB1BodyCover } from '@/data/testPrepB1BodyBackground';
import { isPortugueseBrBodyCover } from '@/data/portugueseBrBodyBackground';
import { isB2LanguageBodyCover, isB2LanguageCover } from '@/data/b2LanguageArtwork';
import { isB1LanguageBodyCover, isB1LanguageCover } from '@/data/b1LanguageArtwork';
import { isA2LanguageBodyCover, isA2LanguageCover } from '@/data/a2LanguageArtwork';
import { isA1LanguageBodyCover, isA1LanguageCover } from '@/data/a1LanguageArtwork';
import FrenchThematicSlide, { FrenchThematicTitle } from "./FrenchThematicSlide";
import { frenchThematicTheme } from "@/data/frenchThematicThemes";
import PersonalPronounSlide from "./PersonalPronounSlide";
import { personalPronounTheme } from "@/lib/personalPronouns";
import { lengkapiLatarA11 } from "../../data/lengkapiLatarSlide";
import { isImagegenA2GoalCover } from "../../data/imagegenA2Cover";


// [materi-slide-v1] Penonton slide materi kelas — sisi SISWA.
//
// ⚠️ SALINAN dari linguo-admin-dashboard/src/components/materi/SlideDeckViewer.tsx.
// Pengajar menyusun deknya di sana, siswa menontonnya di sini, dan keduanya
// membaca baris `class_materials` yang sama. Kalau tata letak satu jenis slide
// diubah di repo dashboard, salin lagi ke sini — kalau tidak, materi yang sama
// tampil beda antara yang diajarkan pengajar dan yang dibuka siswa.

import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft, ChevronRight, X, Maximize2, Minimize2, Eye, EyeOff, Volume2, Check, RotateCcw, Copy, Download,
} from "lucide-react";
import { toast } from "sonner";
import type { MateriSlide, SlideType } from "@/lib/materiSlides";
import { useT } from "@/lib/uiLang"; // [ui-lang-switcher-v1]
import { SLIDE_TYPE_LABEL } from "@/lib/materiSlides";
import { SlideEnCtx, useSlideEn, SLIDE_TYPE_LABEL_EN } from "@/lib/slideUiEn";
import { bacaBahasaArti, simpanBahasaArti, dekEnTersimpan, terjemahkanDekEn, artiKataEn, artiKataEnTersimpan, type BahasaArti } from "@/lib/terjemahDek";
import { preloadDekSlides, preloadSlideImage, slideImageReady } from "@/lib/slideImageCache";
import { RectFlag } from "@/components/RectFlag";
// [slide-tts-v1] Mesin & cache TTS yang SAMA dengan reader e-book new edition
// (memori → Cache API → CDN bucket `tts-cache` → /api/tts). Kata yang pernah
// dibunyikan siapa pun — di e-book maupun di slide — tidak disintesis ulang.
import {
  bisaDibunyikan, bukaKunciAudio, hentikanEbookTts, siapkanEbook, ucapkanEbook, audioEbookAktif, jagaHangatTts, pramuatTeks, teksUcapDiElemen
} from "@/lib/ebookTts";
import { SUARA_BAWAAN_KIDS, personaDialog } from "@/lib/suaraPenutur";
import { avatarDialog } from "@/lib/avatarPenutur";
import { KonteksSuaraKids, useSuaraKids } from "@/lib/suaraKids"; // [tts-anak-v2]
import { bahasaIbrani, lafalKalimat, lafalKata, translitBertanya, vokalKataIbrani } from "@/lib/ibraniTts";
import { PENANDA, tanpaJamak } from "@/lib/tanpaJamak";
// [slide-arti-v1] Arti kata yang SAMA dengan kartu ketuk-kata reader e-book
// (cache memori → localStorage → cache bersama di server).
import { artiKataEbook, artiTersimpan, chipGender, type HasilArti } from "@/lib/ebookKata";
import { SlideVisual } from "@/components/akun/SlideVisual";

import ArabicPronounSlide from "./ArabicPronounSlide";
import { ARABIC_PRONOUN_BACKGROUND, isMsaPronounSlide } from "@/lib/arabicPronouns";
import NumberSlide from "./NumberSlide";
import { pasangkanLawanKata, uraiPola, warnaContoh, kepingPeran, WARNA_PERAN, type Peran, type SegmenPola } from "./slidePolaKata";
import { warnaGanti, segmenRumusGanti } from "./slidePolaGanti";
import { numberSlideTheme } from "@/lib/numberSlideTheme";
import DutchNumberSlide, { isDutchNumberSlide } from "./DutchNumberSlide";

const TEAL = "#1A9E9E";
/** Ada di /public kedua repo (dashboard & landing). */
const LOGO = "/logo-icon.png";

/* ── [slide-tema-v1] Tema warna per jenis slide ──────────────────────────────
   Dulu semua slide putih polos. Tiap jenis kini punya warna aksen sendiri (latar
   gradasi lembut + dua lingkaran dekor), supaya pergantian bagian — kosakata,
   dialog, kuis — terasa di layar. Teal brand tetap jadi benang merah: pembuka,
   poin, footer, dan logo. Warna ditulis inline (bukan kelas Tailwind) supaya
   mode gelap /akun tidak ikut menimpanya — slide selalu terang. */
type Tema = { aksen: string; lembut: string; bg: string };
const TEMA: Record<SlideType, Tema> = {
  title:    { aksen: "#1A9E9E", lembut: "#D5F1EF", bg: "linear-gradient(135deg,#0E7C7B 0%,#1A9E9E 45%,#35C6B4 100%)" },
  points:   { aksen: "#1A9E9E", lembut: "#D5F1EF", bg: "linear-gradient(135deg,#ECFBF9 0%,#FFFFFF 55%,#F0F9FF 100%)" },
  vocab:    { aksen: "#6D5BD0", lembut: "#E6E1FB", bg: "linear-gradient(135deg,#F3F0FF 0%,#FFFFFF 55%,#ECFBF9 100%)" },
  pattern:  { aksen: "#D97706", lembut: "#FDECC8", bg: "linear-gradient(135deg,#FFF7E6 0%,#FFFFFF 55%,#ECFBF9 100%)" },
  dialog:   { aksen: "#0284C7", lembut: "#D6EEFB", bg: "linear-gradient(135deg,#EAF6FE 0%,#FFFFFF 55%,#ECFBF9 100%)" },
  practice: { aksen: "#E11D62", lembut: "#FCDCE8", bg: "linear-gradient(135deg,#FFF0F5 0%,#FFFFFF 55%,#FFF7E6 100%)" },
  quiz:     { aksen: "#A21CAF", lembut: "#F3D9F7", bg: "linear-gradient(135deg,#FBEFFD 0%,#FFFFFF 55%,#EAF6FE 100%)" },
  recap:    { aksen: "#059669", lembut: "#D3F3E5", bg: "linear-gradient(135deg,#EAFBF3 0%,#FFFFFF 55%,#FFF7E6 100%)" },
};

/* ── [slide-tts-v1] Teks bahasa target yang bisa diklik ──────────────────────
   Klik satu kata → kata itu dibunyikan; ikon pengeras suara → seluruh kalimat.
   Kursor yang singgah di kata menyiapkan audionya dari cache (TANPA sintesis),
   jadi kliknya biasanya langsung berbunyi. Tanpa kode bahasa yang dikenal,
   teksnya tampil biasa — lebih baik bisu daripada dilafalkan suara yang salah. */

const TEPI = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

/* [tts-tanpa-gender-v1] Laporan owner 12 Nov 2026: "l'heure (f.)" dibunyikan
   "l'heure f" — keterangan tata bahasa dalam kurung (gender/jumlah: f., m., n.,
   pl., m./f., …) itu catatan untuk dibaca mata, bukan bagian katanya. Penanda
   seperti itu tetap TAMPIL, tapi tidak ikut TTS, tidak bisa diklik, dan tidak
   dihitung karaoke. Kurung yang menempel huruf ("eine(n)") bukan penanda. */
// Polanya (termasuk "(kein Plural)") di lib/tanpaJamak.ts [tts-tanpa-jamak-v1].
function tandaiPenanda(bagian: string[]): boolean[] {
  const rentang: Array<[number, number]> = [];
  for (const m of bagian.join("").matchAll(PENANDA)) {
    const awal = (m.index ?? 0) + m[1].length;
    rentang.push([awal, (m.index ?? 0) + m[0].length]);
  }
  let pos = 0;
  return bagian.map((b) => {
    const a = pos; pos += b.length;
    return rentang.some(([x, y]) => a >= x && pos <= y);
  });
}

/* [slide-arti-v1] Tooltip arti di atas kata yang diklik. Posisinya `fixed`
   terhadap KARTU slide (`contain: layout` di SlideCard menjadikan kartu acuan
   `fixed` — container-type saja TIDAK, tooltipnya lari ke pojok layar), bukan
   `absolute` terhadap kata: daftar kosakata/dialog itu wadah gulir, dan tooltip
   absolute di baris teratas akan terpotong tepinya. */
/* [slide-pinyin-v1] Hanzi/kana/aksara Thai ditulis tanpa spasi — `split(spasi)`
   menjadikan satu kalimat satu "kata", jadi klik kata membunyikan seluruh
   kalimat. Untuk teks seperti itu pemecahnya Intl.Segmenter (per kata). */
const TANPA_SPASI = /[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f]/;
function pecahKata(teks: string, lang: string): string[] {
  const Seg = typeof Intl !== "undefined" ? (Intl as any).Segmenter : null;
  if (!Seg || !TANPA_SPASI.test(teks)) return teks.split(/(\s+)/);
  try {
    return Array.from(new Seg(lang, { granularity: "word" }).segment(teks) as Iterable<{ segment: string }>, (x) => x.segment);
  } catch {
    return teks.split(/(\s+)/);
  }
}

type Tip = { kata: string; x: number; y: number; bawah: boolean; arti: HasilArti | undefined; translit?: string; ucap?: string };

/* [slide-lup-aksara-v1] Permintaan owner 10 Nov 2026: kata beraksara non-Latin
   (Arab, Kiril, Han, Thai, Devanagari, …) diperbesar seperti kaca pembesar saat
   kursor singgah — harakat, titik, dan goresannya jadi jelas terbaca. */
const NON_LATIN = /(?=\p{L})\P{Script=Latin}/u;
/* Lup memakai kata APA ADANYA (harakat/tanda vokal di tepi tetap ikut) — TEPI
   membuang tanda diakritik akhir seperti dhammah أَحْمَرُ, justru yang mau diperjelas. */
const TEPI_LUP = /^[\s\p{P}\p{S}]+|[\s\p{P}\p{S}]+$/gu;
/* [font-hieroglif-v1] Font hieroglif hanya untuk kartu yang isinya hieroglif. Lihat @font-face di globals.css. */
const HIEROGLIF = /[\u{13000}-\u{13455}]/u;
const FONT_HIEROGLIF = 'var(--font-jakarta), "Plus Jakarta Sans", "Hieroglif Linguo", "Hieroglif Linguo Translit", system-ui, sans-serif';
type Lup = { kata: string; x: number; y: number; bawah: boolean; px: number };

/* [tooltip-kata-salin-tts-v1] Baris tombol di tooltip arti kata: Dengar, Salin kata,
   Salin + arti. Tooltip ditutup oleh pointerdown di luar — klik di sini dihentikan. */
async function salinTeks(teks: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(teks); return true; } catch { /* lanjut cara lama */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = teks; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch { return false; }
}
function TombolTip({ tip, lang, suara, en }: { tip: Tip; lang: string; suara?: string; en: boolean }) {
  const [disalin, setDisalin] = useState<"kata" | "arti" | null>(null);
  const tr = tip.translit || (tip.arti && tip.arti !== "mati" ? tip.arti.translit : undefined);
  const arti = tip.arti && tip.arti !== "mati" ? tip.arti.arti : "";
  const salin = (jenis: "kata" | "arti") => {
    const teks = jenis === "kata" ? tip.kata : `${tip.kata}${tr ? ` /${tr}/` : ""}${arti ? ` — ${arti}` : ""}`;
    void salinTeks(teks).then((ok) => {
      if (!ok) { toast.error(en ? "Copy failed" : "Gagal menyalin"); return; }
      setDisalin(jenis);
      setTimeout(() => setDisalin((d) => (d === jenis ? null : d)), 1400);
    });
  };
  const kelas = "inline-flex items-center gap-[0.3em] rounded-full bg-white/10 px-[0.6em] py-[0.2em] text-[0.82em] font-semibold text-white transition hover:bg-white/20";
  return (
    <span className="mt-[0.45em] flex flex-wrap gap-[0.35em]">
      <button type="button" className={kelas} title={en ? "Listen" : "Dengarkan"}
        onClick={(e) => { e.stopPropagation(); bukaKunciAudio(); void ucapkanEbook(tip.ucap || tip.kata, lang, 1, suara); }}>
        <Volume2 className="h-[1em] w-[1em]" style={{ color: "#7FE3D6" }} />{en ? "Listen" : "Dengar"}
      </button>
      <button type="button" className={kelas} title={en ? "Copy word" : "Salin kata"} onClick={(e) => { e.stopPropagation(); salin("kata"); }}>
        {disalin === "kata" ? <Check className="h-[1em] w-[1em] text-emerald-300" /> : <Copy className="h-[1em] w-[1em]" />}
        {en ? "Copy" : "Salin"}
      </button>
      {arti && (
        <button type="button" className={kelas} title={en ? "Copy word + meaning" : "Salin kata + arti"} onClick={(e) => { e.stopPropagation(); salin("arti"); }}>
          {disalin === "arti" ? <Check className="h-[1em] w-[1em] text-emerald-300" /> : <Copy className="h-[1em] w-[1em]" />}
          {en ? "Copy + meaning" : "Salin + arti"}
        </button>
      )}
    </span>
  );
}

/* [slide-kartu-ketuk-v1] Klik di mana saja pada kartu (contoh pola, kosakata,
   gelembung dialog) = bunyikan kalimat utamanya, tanpa harus mengenai ikon.
   Klik yang mengenai tombol/kata sendiri dibiarkan ke penanganannya masing-masing. */
function ketukKartuUcap(e: ReactMouseEvent) {
  const t = e.target as HTMLElement | null;
  if (!t || t.closest("button, a, input, textarea, [role=button]")) return;
  const kartu = t.closest("[data-kartu-ucap]");
  if (!kartu) return;
  const akar = kartu.querySelector("[data-ucap-akar]");
  const sasaran = akar?.querySelector<HTMLElement>("[data-ucap-kalimat]") || akar?.querySelector<HTMLElement>("[data-ucap]");
  sasaran?.click();
}
/* [slide-gulir-sembunyi-v1] 13 Nov 2026 — scrollbar isi slide cuma tampil saat
   kursor bergerak di atasnya / sedang digulir, lalu hilang 1,2 dtk kemudian.
   Slide yang dipresentasikan di Meet jadi bersih tanpa batang abu-abu diam.
   Gayanya di CSS global (.slide-gulir). */
function tampilGulir(e: { currentTarget: EventTarget }) {
  const el = e.currentTarget as HTMLElement & { _gulirT?: number };
  if (el.scrollHeight <= el.clientHeight) return;
  el.dataset.gulir = "1";
  window.clearTimeout(el._gulirT);
  el._gulirT = window.setTimeout(() => { delete el.dataset.gulir; }, 1200);
}
/** Kelas kartu yang bisa diketuk: membesar halus saat kursor singgah. */
const KARTU_KETUK = "cursor-pointer transition-[transform,box-shadow] duration-200 ease-out hover:z-10 hover:scale-[1.025] hover:shadow-lg";

// [dialog-suara-penutur-v1] `suara` = persona TTS pembicara dialog (lihat suaraPenutur.ts). Kembar dashboard.
function Ucap({ teks, lang, kalimat = true, peran, warna, translit, suara: suaraSendiri }: { teks: string; lang?: string | null; kalimat?: boolean; peran?: Array<Peran | null>; warna?: Array<string | null>; translit?: string; suara?: string }) {
  const suaraKids = useSuaraKids();
  const suara = suaraSendiri ?? suaraKids;
  const [aktif, setAktif] = useState<number | null>(null);
  // [tts-karaoke-v1] Indeks kepingan yang sedang dibaca saat TTS satu kalimat diputar.
  const [baca, setBaca] = useState<number | null>(null);
  const putaran = useRef(0);
  useEffect(() => () => { putaran.current++; }, []);
  const [tip, setTip] = useState<Tip | null>(null);
  const [lup, setLup] = useState<Lup | null>(null);
  const en = useSlideEn();
  /* Tooltip & lup di-portal ke kartu slide (acuan `fixed`-nya). Kalau tetap di
     dalam kartu kecil yang sedang di-zoom (transform), `fixed` berpindah acuan ke
     kartu kecil itu dan ikut terpotong wadah gulir. */
  const [wadah, setWadah] = useState<HTMLElement | null>(null);
  const adaTip = !!tip;
  useEffect(() => {
    if (!adaTip) return;
    const tutup = () => setTip(null);
    document.addEventListener("pointerdown", tutup);
    return () => document.removeEventListener("pointerdown", tutup);
  }, [adaTip]);
  // [slide-rtl-v1] dir="auto": kalimat Arab/Ibrani/Persia mengalir kanan-ke-kiri
  // dengan tanda baca di tempat yang benar, tanpa membalik tata letak kartu.
  // [slide-pola-warna-v1] `peran` = warna kata sifat/benda/kerja per kata berhuruf (urut).
  if (!lang || !bisaDibunyikan(lang)) {
    // [font-hieroglif-v1] Tanda hieroglif diperbesar: bentuknya yang sedang dipelajari.
    if (HIEROGLIF.test(teks)) return <span style={{ fontSize: "1.6em", lineHeight: 1.6, fontWeight: 400 }}>{teks}</span>;
    if (!peran?.some(Boolean) && !warna?.some(Boolean)) return <span dir="auto">{teks}</span>;
    let n = 0;
    return <span dir="auto">{teks.split(/(\s+)/).map((b, i) => {
      if (!/\p{L}/u.test(b.replace(TEPI, ""))) return b;
      const k = n++, p = peran?.[k];
      // [slide-ganti-warna-v1] `warna` = warna mentah per kata (Der Lehrer ↔ Er), menang atas peran.
      const w = warna?.[k] ?? (p ? WARNA_PERAN[p].teks : null);
      return w ? <span key={i} style={{ color: w, fontWeight: 800 }}>{b}</span> : b;
    })}</span>;
  }

  const bukaTip = (kata: string, el: HTMLElement, tr?: string, ucap?: string) => {
    const kartu = el.closest("[data-slide-card]");
    if (!kartu) return;
    const k = kartu.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const bawah = r.top - k.top < k.height * 0.24;
    const ada = artiTersimpan(kata, utuh, lang);
    setWadah(kartu as HTMLElement);
    setLup(null);
    setTip({
      kata, bawah, arti: ada, translit: tr, ucap,
      x: Math.min(Math.max(r.left + r.width / 2 - k.left, k.width * 0.15), k.width * 0.85),
      y: (bawah ? r.bottom : r.top) - k.top,
    });
    // [slide-terjemah-en-v2] Dek English: arti kata (layanan ebook-kata = Indonesia) diterjemahkan.
    const keEn = (h: HasilArti | undefined) => en && h && h !== "mati" ? artiKataEnTersimpan(h) : h;
    setTip((t) => (t ? { ...t, arti: keEn(ada) } : t));
    const lengkapi = (h: HasilArti) => {
      setTip((t) => (t && t.kata === kata ? { ...t, arti: keEn(h) } : t));
      if (en && h && h !== "mati" && keEn(h) === undefined) {
        void artiKataEn(h).then((e) => setTip((t) => (t && t.kata === kata ? { ...t, arti: e } : t)));
      }
    };
    if (ada === undefined) void artiKataEbook(kata, utuh, lang).then(lengkapi);
    else lengkapi(ada);
  };

  const bukaLup = (kata: string, el: HTMLElement) => {
    if (!NON_LATIN.test(kata) || !window.matchMedia?.("(hover: hover)").matches) return;
    const kartu = el.closest("[data-slide-card]");
    if (!kartu) return;
    const k = kartu.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const bawah = r.top - k.top < k.height * 0.16;
    const px = parseFloat(getComputedStyle(el).fontSize) || 16;
    setWadah(kartu as HTMLElement);
    setLup({
      kata, bawah, px,
      x: Math.min(Math.max(r.left + r.width / 2 - k.left, k.width * 0.12), k.width * 0.88),
      y: (bawah ? r.bottom : r.top) - k.top,
    });
  };

  /* [tts-ibrani-niqqud-v1] `ucap` = teks yang dikirim ke TTS (Ibrani: diberi
     niqqud dari translit supaya shelakh/shelkha tak tertukar); `apa` tetap
     teks yang tampil — dipakai tooltip & kamus arti. Kembar dashboard. */
  const bunyikan = (apa: string, idx: number, ucap: string = apa) => (e: ReactMouseEvent) => {
    e.stopPropagation();
    bukaKunciAudio();
    setAktif(idx);
    if (idx >= 0) bukaTip(apa, e.currentTarget as HTMLElement, trKata.get(idx), ucap);
    const ke = ++putaran.current;
    setBaca(null);
    void ucapkanEbook(ucap, lang, 1, suara)
      .then((h) => { if (idx === -1 && h === "ok" && ke === putaran.current) karaoke(ke); })
      .finally(() => setTimeout(() => setAktif((a) => (a === idx ? null : a)), 700));
  };
  /* [tts-karaoke-v1] Permintaan owner 10 Nov 2026: saat kalimat diputar, kata
     disorot bergantian seperti karaoke. TTS tak memberi waktu per kata, jadi
     posisi diperkirakan dari progres audio dibagi bobot panjang tiap kata
     (huruf + 1 untuk jeda). Berhenti saat audio selesai/diganti klik lain. */
  const karaoke = (ke: number) => {
    const a = audioEbookAktif();
    if (!a) return;
    const src = a.src;
    // Sorotan karaoke berhenti di koma kalau bentuk jamaknya tak dibaca. [tts-tanpa-jamak-v1]
    const koma = jamakBisu && !/[/·]/.test(teks) ? bagian.findIndex((b) => b.includes(",")) : -1;
    const bobot = bagian.map((b, i) => (!penanda[i] && (koma < 0 || i <= koma) && /\p{L}/u.test(b) ? Array.from(b.replace(TEPI, "")).length + 1 : 0));
    const total = bobot.reduce((x, y) => x + y, 0) || 1;
    const langkah = () => {
      if (ke !== putaran.current) return;
      if (a.src !== src || a.ended || a.paused) { setBaca(null); return; }
      if (a.duration && Number.isFinite(a.duration)) {
        const sampai = (a.currentTime / a.duration) * total;
        let c = 0, k = -1;
        for (let i = 0; i < bobot.length; i++) { if (!bobot[i]) continue; k = i; c += bobot[i]; if (c >= sampai) break; }
        setBaca(k);
      }
      requestAnimationFrame(langkah);
    };
    requestAnimationFrame(langkah);
  };
  // Pemisah tampilan ("·", "/", "→") dibaca sebagai jeda, bukan dieja.
  const rapikan = (t: string) => t.replace(/\s*[·/→]\s*/g, ", ").replace(/[()]/g, " ").trim();
  const tanpaTanda = teks.replace(PENANDA, "$1 ");
  const utuh = rapikan(tanpaTanda);

  const bagian = pecahKata(teks, lang);
  const penanda = tandaiPenanda(bagian);
  /* [slide-tooltip-translit-sinkron-v1] 24 Nov 2026 (Ibrani "תשע עשרה" tsha-esre, tooltip
     dulu "/tesha/" = bacaan kata lepas). Kalau slide punya translit sendiri, tooltip
     memakai potongan translit kata yang diketuk — pecah per spasi/tanda hubung, dipasang
     urut ke kata berhuruf; jumlah tak cocok → translit kamus seperti biasa. */
  const trKata = new Map<number, string>();
  if (translit) {
    const idxKata = bagian.map((b, i) => (!penanda[i] && /\p{L}/u.test(b.replace(TEPI, "")) ? i : -1)).filter((i) => i >= 0);
    const potong = translit.split(/[\s\-\u2010\u2013\u05BE]+/).map((t) => t.replace(/^[^\p{L}']+|[^\p{L}']+$/gu, "")).filter(Boolean);
    if (idxKata.length === 1) trKata.set(idxKata[0], translit.trim());
    else if (idxKata.length === potong.length) idxKata.forEach((i, n) => trKata.set(i, potong[n]));
  }
  // [tts-tanpa-jamak-v1] Yang dibunyikan tombol suara: "die Firma, Firmen" → "die Firma".
  const utuhBunyi = rapikan(tanpaJamak(tanpaTanda, lang));
  const jamakBisu = utuhBunyi !== utuh;
  const utuhTts = lafalKalimat(lang, utuhBunyi, translit);
  const banyakKata = bagian.filter((b, i) => !penanda[i] && /\p{L}/u.test(b)).length > 1;
  let urutKata = 0;

  return (
    <span dir="auto" data-ucap-akar>
      {bagian.map((b, i) => {
        const kata = b.replace(TEPI, "");
        if (!/\p{L}/u.test(kata)) return b;
        const ke = urutKata++, pr = peran?.[ke];
        if (penanda[i]) return b; // [tts-tanpa-gender-v1] "(f.)" tampil saja, tak berbunyi
        if (jamakBisu && /^[-¨]/.test(b)) return b; // [tts-tanpa-jamak-v1] "-en", "¨-e" tampil saja
        const wk = warna?.[ke] ?? (pr ? WARNA_PERAN[pr].teks : null); // [slide-ganti-warna-v1]
        const warnaPeran = wk ? { color: wk, fontWeight: 800 } : undefined;
        const kataTts = !bahasaIbrani(lang) ? kata
          : trKata.has(i) ? vokalKataIbrani(kata, trKata.get(i)!) : lafalKata(lang, kata, utuh, translit);
        return (
          // [vc-slide-ketuk-tts-v1] data-ucap = teks yang dibunyikan; dibaca saat
          // slide dipotret untuk Kelas Video supaya kotak katanya ikut terbawa.
          <span key={i} role="button" tabIndex={-1} data-ucap={kata} data-lafal={kataTts !== kata ? kataTts : undefined} data-ucap-konteks={utuh}
            onMouseEnter={(e) => { siapkanEbook(kataTts, lang, suara); bukaLup(b.replace(TEPI_LUP, ""), e.currentTarget); }}
            onMouseLeave={() => setLup((l) => (l && l.kata === b.replace(TEPI_LUP, "") ? null : l))}
            onClick={bunyikan(kata, i, kataTts)}
            className="cursor-pointer rounded-[0.25em] transition-colors hover:bg-teal-100/80"
            style={aktif === i ? { ...warnaPeran, background: "#99E6DC" }
              : baca === null ? warnaPeran
              : i === baca ? { background: "#99E6DC", color: "#0B5E5D" }
              : i < baca ? { color: "#0E7C7B" } : undefined}>
            {b}
          </span>
        );
      })}
      {kalimat && (/\s/.test(utuh) || banyakKata) && (
        <button type="button" onClick={bunyikan(utuhBunyi, -1, utuhTts)} title={en ? "Listen to the sentence" : "Dengarkan kalimat"} data-ucap={utuhBunyi} data-lafal={utuhTts !== utuhBunyi ? utuhTts : undefined} data-ucap-kalimat
          className="ml-[0.4em] inline-flex translate-y-[0.12em] rounded-full p-[0.15em] opacity-50 transition hover:bg-teal-100 hover:opacity-100"
          style={{ color: aktif === -1 ? "#0E7C7B" : TEAL }}>
          <Volume2 className="h-[0.95em] w-[0.95em]" />
        </button>
      )}
      {lup && !tip && wadah && createPortal(
        <span aria-hidden dir="auto" lang={lang}
          className="slide-lup pointer-events-none z-30 block w-max max-w-[60cqw] rounded-[0.4em] border-2 bg-white px-[0.45em] pb-[0.15em] pt-[0.05em] font-semibold leading-[1.5] text-gray-900 shadow-2xl"
          style={{
            position: "fixed", left: lup.x, top: lup.y, borderColor: TEAL,
            fontSize: Math.min(Math.max(lup.px * 2.6, 34), 84),
            transform: `translate(-50%, ${lup.bawah ? "0.35em" : "calc(-100% - 0.35em)"})`,
          }}>
          {lup.kata}
        </span>,
        wadah,
      )}
      {/* Layanan arti sedang tak bisa dipakai → tanpa tooltip, bunyinya tetap jalan. */}
      {tip && tip.arti !== null && tip.arti !== "mati" && wadah && createPortal(
        <span role="tooltip"
          onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto z-30 block w-max max-w-[28cqw] rounded-[0.7em] bg-gray-900 px-[0.85em] py-[0.55em] text-left text-[clamp(0.6rem,1.25cqw,0.9rem)] font-normal not-italic leading-snug text-white shadow-xl"
          style={{ position: "fixed", left: tip.x, top: tip.y, transform: `translate(-50%, ${tip.bawah ? "0.5em" : "calc(-100% - 0.5em)"})` }}>
          <span className="block font-bold" style={{ color: "#7FE3D6" }}>
            {tip.kata}
            {(tip.translit || tip.arti?.translit) && <span className="ml-[0.5em] font-normal text-gray-400">/{tip.translit || tip.arti?.translit}/</span>}
          </span>
          {tip.arti ? (
            <>
              <span className="block">{tip.arti.arti}</span>
              {/* [ebook-kata-gender-v1] Kata benda bergender: chip "la · feminin". */}
              {(() => {
                const g = chipGender(tip.arti, en);
                return g && (
                  <span className="mt-[0.3em] inline-block rounded-full px-[0.6em] py-[0.1em] text-[0.82em] font-semibold"
                    style={{ color: g.warna, background: g.latar }}>{g.teks}</span>
                );
              })()}
              {(tip.arti.kelas || tip.arti.dasar) && (
                <span className="mt-[0.2em] block text-[0.82em] text-gray-400">
                  {[tip.arti.kelas, tip.arti.dasar && `${en ? "base" : "dasar"}: ${tip.arti.dasar}${tip.arti.dasarTranslit ? ` /${tip.arti.dasarTranslit}/` : ""}`].filter(Boolean).join(" · ")}
                </span>
              )}
            </>
          ) : (
            <span className="block text-gray-400">{en ? "Looking up…" : "Mencari arti…"}</span>
          )}
          {/* [tooltip-kata-salin-tts-v1] Owner 23 Des 2026 (Meet Irlandia "múinteoir"): tooltip
              kata diberi tombol dengar ulang + salin kata + salin kata beserta artinya. */}
          <TombolTip tip={tip} lang={lang} suara={suara} en={en} />
        </span>,
        wadah,
      )}
    </span>
  );
}

/* ── [dek-siap-pakai-v1] Kuis pilihan ganda ─────────────────────────────────
   Diklik langsung di layar (pengajar share screen, siswa menyebut jawabannya):
   opsi yang dipilih menyala hijau/merah dan jawaban benar ikut ditandai. Tombol
   kunci (ikon mata) menandai semua jawaban benar sekaligus. */

const HURUF = ["A", "B", "C", "D", "E", "F"];

function KuisPilihan({ s, kunci, aksen }: { s: MateriSlide; kunci?: boolean; aksen: string }) {
  const [pilih, setPilih] = useState<Record<number, number>>({});
  return (
    <ol className="space-y-[1.5cqh]">
      {(s.quiz || []).map((q, qi) => {
        const p = pilih[qi];
        const terjawab = p != null;
        return (
          <li key={qi}>
            <div className="flex gap-2 font-semibold text-gray-900">
              <span className="shrink-0" style={{ color: aksen }}>{qi + 1}.</span>
              <span>{q.q}</span>
            </div>
            <div className="mt-[0.5cqh] flex flex-wrap gap-x-[1cqw] gap-y-[0.6cqh] pl-[1.6em]">
              {q.options.map((o, oi) => {
                const benar = oi === q.answer;
                const nyala = (terjawab || kunci) && benar;
                const salah = terjawab && p === oi && !benar;
                return (
                  // [vc-slide-kuis-klik-v1] data-soal/opsi/pilihan dibaca saat slide
                  // dipotret untuk Kelas Video: pilihan jadi kotak yang bisa diklik
                  // di panggung dan tanda ✓/✗ digambar ke kanvas yang disiarkan.
                  <button key={oi} type="button" data-soal={qi} data-opsi={oi} data-pilihan={benar ? "1" : "0"}
                    onClick={() => setPilih((x) => ({ ...x, [qi]: oi }))}
                    className={`rounded-lg border px-[0.7em] py-[0.25em] text-left shadow-sm transition ${
                      nyala ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                        : salah ? "border-rose-400 bg-rose-50 text-rose-700 line-through"
                          : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"}`}>
                    <span className="mr-1 font-bold">{HURUF[oi] || oi + 1}.</span>{o}
                  </button>
                );
              })}
            </div>
            {(terjawab || kunci) && q.explain && (
              <div className="mt-[0.4cqh] pl-[1.6em] text-[0.88em] text-gray-500">{q.explain}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ── [latihan-cek-jawaban-v1] Latihan isian + kunci satu per satu ───────────
   26 Okt 2026: siswa menebak dulu, lalu tombol "Cek jawaban" membuka kunci SATU
   soal per klik (urut dari atas) tepat di bawah soalnya. Soal tertentu juga bisa
   diketuk langsung. Di Kelas Video slide jadi gambar: kartu soal (`data-latihan`
   + `data-jawab`) dan tombolnya (`data-latihan-cek`) direkam saat dipotret, lalu
   kuncinya dilukis ke kanvas siaran (VideoClassRoom → ImageMark.jawab). Mode
   kunci (ikon mata) tetap membuka semuanya sekaligus. */

const CSS_JAWAB = `@keyframes lupMuncul{from{opacity:0;scale:.7}to{opacity:1;scale:1}}.slide-lup{animation:lupMuncul .14s ease-out both}
@keyframes latihanJawab{from{opacity:0;transform:translateY(-0.4em)}to{opacity:1;transform:none}}
.latihan-jawab{animation:latihanJawab .35s ease-out both}
@media (prefers-reduced-motion:reduce){.latihan-jawab{animation:none}}`;

function LatihanJawab({ s, kunci, aksen, kartu }: { s: MateriSlide; kunci?: boolean; aksen: string; kartu: string }) {
  const soal = s.questions || [];
  const jawab = s.answers || [];
  const en = useSlideEn();
  const punya = soal.map((_, i) => !!jawab[i]?.trim());
  const [buka, setBuka] = useState<Set<number>>(new Set());
  const total = punya.filter(Boolean).length;
  const terbuka = kunci ? total : soal.filter((_, i) => punya[i] && buka.has(i)).length;
  const berikut = () => {
    const i = soal.findIndex((_, k) => punya[k] && !buka.has(k));
    if (i < 0) setBuka(new Set());
    else setBuka((b) => new Set(b).add(i));
  };
  const ketuk = (i: number) => {
    if (!punya[i] || kunci) return;
    setBuka((b) => {
      const n = new Set(b);
      if (n.has(i)) n.delete(i); else n.add(i);
      return n;
    });
  };
  const semua = total > 0 && terbuka >= total;
  return (
      <ol className="space-y-[1.3cqh]">
        {soal.map((q, i) => {
          const tampil = punya[i] && (kunci || buka.has(i));
          return (
            <li key={i}>
              <button type="button" onClick={() => ketuk(i)}
                data-latihan={punya[i] && !kunci ? i : undefined} data-jawab={punya[i] && !kunci ? jawab[i] : undefined}
                className={`flex w-full items-start gap-[0.8em] text-left ${kartu} ${punya[i] && !kunci ? "cursor-pointer" : "cursor-default"}`}>
                <span className="shrink-0 font-extrabold" style={{ color: aksen }}>{i + 1}.</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-gray-700">{q}</span>
                  {tampil && (
                    <span className="latihan-jawab mt-[0.4cqh] flex items-start gap-[0.4em] font-semibold" style={{ color: "#047857" }}>
                      <Check className="mt-[0.15em] h-[1em] w-[1em] shrink-0" strokeWidth={3} />
                      <span>{jawab[i]}</span>
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      {total > 0 && !kunci && (
        <li className="sticky bottom-0 flex justify-end pb-[0.4cqh]">
          <button type="button" onClick={berikut} data-latihan-cek="1"
            className="inline-flex items-center gap-[0.45em] rounded-full px-[1.1em] py-[0.35em] font-bold text-white shadow-md transition hover:brightness-110"
            style={{ background: semua ? "#64748B" : aksen }}>
            {semua ? <RotateCcw className="h-[1em] w-[1em]" strokeWidth={2.6} /> : <Check className="h-[1em] w-[1em]" strokeWidth={3} />}
            {en ? (semua ? "Hide answers" : terbuka === 0 ? "Check answer" : `Next answer (${terbuka}/${total})`) : semua ? "Sembunyikan jawaban" : terbuka === 0 ? "Cek jawaban" : `Jawaban berikutnya (${terbuka}/${total})`}
          </button>
        </li>
      )}
      </ol>
  );
}

/* [slide-pola-warna-v1] Rumus pola dua baris: label slot di atas (kata sifat /
   kata benda / kata kerja berwarna, sisanya abu-abu), kata contohnya sejajar di
   bawah dengan warna yang sama. Rumus yang tak bisa disejajarkan tetap satu baris,
   frasa perannya saja yang diwarnai. Warna ditulis inline (bukan class) supaya
   mode gelap tidak menimpanya — lihat WARNA_TERANG. */
function PolaBerwarna({ segmen, aksen, en }: { segmen: SegmenPola[]; aksen: string; en: boolean }) {
  const dipakai = new Set(segmen.flatMap((g) => g.slot.flatMap((x) => kepingPeran(x.teks).map((k) => k.peran))).filter(Boolean) as Peran[]);
  const NAMA: Record<Peran, string> = en
    ? { sifat: "adjective", benda: "noun", kerja: "verb" }
    : { sifat: "kata sifat", benda: "kata benda", kerja: "kata kerja" };
  const chip = (teks: string, peran: Peran | null) => (
    <span className="inline-block whitespace-nowrap rounded-full px-[0.75em] py-[0.15em] text-[0.82em] font-bold"
      style={peran ? { background: WARNA_PERAN[peran].latar, color: WARNA_PERAN[peran].teks }
        : { background: "#F3F4F6", color: "#374151" }}>
      {peran ? teks : kepingPeran(teks).map((k, i) => k.peran
        ? <span key={i} style={{ color: WARNA_PERAN[k.peran].teks }}>{k.t}</span> : <span key={i}>{k.t}</span>)}
    </span>
  );
  return (
    <div className="rounded-xl border-2 bg-white px-[2cqw] py-[1.3cqh] shadow-sm" style={{ borderColor: aksen }}>
      <div className="flex flex-wrap items-stretch justify-center gap-x-[3cqw] gap-y-[1.2cqh]">
        {segmen.map((g, gi) => (
          <div key={gi} className="flex items-center gap-[0.8em]">
            {gi > 0 && <span className="h-[70%] w-px self-center bg-gray-200" aria-hidden />}
            {g.sejajar ? (
              <div className="inline-grid items-center gap-x-[0.45em] gap-y-[0.5cqh]"
                style={{ gridTemplateColumns: g.slot.map((_, i) => (i ? "auto auto" : "auto")).join(" ") }}>
                {g.slot.map((x, i) => [
                  i > 0 && <span key={`p${i}`} className="text-center font-bold text-gray-400">+</span>,
                  <div key={`s${i}`} className="text-center">{chip(x.teks, x.peran)}</div>,
                ])}
                {g.slot.map((x, i) => [
                  i > 0 && <span key={`q${i}`} />,
                  <div key={`w${i}`} className="text-center text-[1.35em] font-extrabold leading-tight"
                    style={{ color: x.peran ? WARNA_PERAN[x.peran].teks : "#111827" }}>
                    {g.sejajar![i].join(" ")}
                    {x.peran && <div className="mx-auto mt-[0.15em] h-[0.18em] w-[70%] rounded-full" style={{ background: WARNA_PERAN[x.peran].teks, opacity: 0.55 }} />}
                  </div>,
                ])}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-[0.4em]">
                {g.slot.map((x, i) => (
                  <span key={i} className="inline-flex items-center gap-[0.4em]">
                    {i > 0 && <span className="font-bold text-gray-400">+</span>}
                    {chip(x.teks, x.peran)}
                  </span>
                ))}
                {g.contoh && <><span className="font-bold text-gray-400">→</span><span className="font-extrabold text-gray-900">{g.contoh}</span></>}
              </div>
            )}
          </div>
        ))}
      </div>
      {dipakai.size > 1 && (
        <div className="mt-[0.9cqh] flex flex-wrap justify-center gap-x-[1.4em] gap-y-[0.3em] text-[0.78em] text-gray-500">
          {(["sifat", "benda", "kerja"] as Peran[]).filter((p) => dipakai.has(p)).map((p) => (
            <span key={p} className="inline-flex items-center gap-[0.35em]">
              <span className="inline-block h-[0.75em] w-[0.75em] rounded-full" style={{ background: WARNA_PERAN[p].teks }} />
              {NAMA[p]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Isi satu slide ──────────────────────────────────────────────────────── */

/* [dialog-warna-penutur-v1] 22 Des 2026 (owner, dek Italian A1.1 "Ti presento Sari"):
   pembicara ke-3 dst. (Sari, Signora Rossi) dulu sewarna dengan pembicara ke-2 —
   tak jelas siapa yang bicara. Tiap pembicara kini punya warna sendiri menurut
   urutan munculnya: ke-1 putih/teal (kiri), ke-2 warna tema, ke-3 dst. palet ini.
   🔴 KEMBAR dengan src/components/materi/SlideDeckViewer.tsx di linguo-admin-dashboard. */
const WARNA_PENUTUR_LAIN = [
  { lembut: "#FEF3C7", aksen: "#B45309" },
  { lembut: "#EDE9FE", aksen: "#6D28D9" },
  { lembut: "#FCE7F3", aksen: "#BE185D" },
  { lembut: "#DCFCE7", aksen: "#15803D" },
  { lembut: "#FFEDD5", aksen: "#C2410C" },
];
function warnaPenutur(speakers: (string | undefined)[], tema: { aksen: string; lembut: string }) {
  const urut: string[] = [];
  for (const sp of speakers) { const k = sp?.trim(); if (k && !urut.includes(k)) urut.push(k); }
  const palet = WARNA_PENUTUR_LAIN.filter((w) => w.aksen.toLowerCase() !== tema.aksen.toLowerCase() && w.lembut.toLowerCase() !== tema.lembut.toLowerCase());
  const peta = new Map<string, { lembut: string; aksen: string } | null>();
  urut.forEach((k, i) => peta.set(k, i === 0 ? null : i === 1 ? tema : palet[(i - 2) % palet.length]));
  return peta;
}

export function SlideBody({ s, kunci, lang }: { s: MateriSlide; kunci?: boolean; lang?: string | null }) {
  if (isDutchNumberSlide(s, lang)) {
    return <DutchNumberSlide key={s.heading} slide={s} renderSpeech={text => <Ucap teks={text} lang={lang} />} />;
  }
  if (isMsaPronounSlide(s, lang)) {
    return <ArabicPronounSlide key={s.heading} slide={s} renderSpeech={text => <Ucap teks={text} lang="ar" />} />;
  }
  const frenchTheme = frenchThematicTheme(s);
  if (frenchTheme && s.type === 'title') return <FrenchThematicTitle theme={frenchTheme} />;
  if (frenchTheme && s.type === 'vocab') return <FrenchThematicSlide key={s.heading} slide={s} theme={frenchTheme} renderSpeech={text => <Ucap teks={text} lang="fr" />} />;
  const pronounTheme = personalPronounTheme(s, lang);
  if (pronounTheme && !('visual' in s && s.visual)) {
    return <PersonalPronounSlide key={`${pronounTheme.slug}:${s.heading}`} slide={s} theme={pronounTheme} lang={lang} renderSpeech={(text, tr) => <Ucap teks={text} lang={lang || pronounTheme.code} translit={bahasaIbrani(lang || pronounTheme.code) ? tr : undefined} />} />;
  }
  const numberTheme = numberSlideTheme(s, lang);
  if (numberTheme && !s.visual) {
    return <NumberSlide key={`${numberTheme.slug}:${s.heading}`} slide={s} theme={numberTheme} lang={lang} renderSpeech={(text, tr) => <Ucap teks={text} lang={lang || numberTheme.code} translit={tr} />} />;
  }
  s = { ...s, cover: a1CuteCover(s.cover, s.type === 'title') };
  const tema = TEMA[s.type] || TEMA.points;

  if (s.type === "title") {
    /* [slide-sampul-v1] Dengan gambar sampul, judul naik ke separuh atas (langit
       kosong pada gambar) supaya ilustrasi di separuh bawah tidak tertutup. */
    const sampul = !!s.cover;
    const bayang = sampul ? { textShadow: "0 0.15cqw 0.9cqw rgba(6,78,82,0.55)" } : undefined;
    return (
      <div className={`flex h-full flex-col items-center px-[8%] text-center ${sampul ? "justify-start pt-[8cqh]" : "justify-center"}`}>
        <img src={LOGO} alt="Linguo" className="mb-[3%] h-[14%] w-auto rounded-[22%] bg-white/95 p-[0.8%] shadow-lg" />
        <h2 className="text-[clamp(1.4rem,3.8cqw,2.8rem)] font-extrabold leading-tight text-white drop-shadow-sm" style={bayang}>{s.heading}</h2>
        {s.subheading && <p className={`mt-3 text-[clamp(0.8rem,1.8cqw,1.2rem)] font-medium ${sampul ? "text-white" : "text-white/85"}`} style={bayang}>{s.subheading}</p>}
        {/* [slide-sampul-polos-v1] Catatan pembuka (`s.note`) sengaja TIDAK
            ditampilkan di sampul — permintaan owner 19 Okt 2026: kartu putih
            berisi paragraf sambutan bikin sampul terlalu ramai dan menutupi
            ilustrasi. Teksnya tetap ada di data & editor untuk dibaca pengajar. */}
      </div>
    );
  }

  /* Jarak vertikal memakai cqh (tinggi kartu), bukan persen: persen pada
     margin/padding vertikal dihitung dari LEBAR, jadi di kartu 16:9 jaraknya
     hampir dua kali lipat dan isi slide terpotong. */
  const kartu = "rounded-xl border border-[color:var(--tepi,#fff)] bg-white/85 px-[2.2cqw] py-[1.1cqh] shadow-sm";
  /* [slide-panel-v1] Slide berlatar gambar: isi duduk di atas panel putih
     membulat, ilustrasinya tinggal bingkai di sekeliling panel — tetap ada tapi
     tidak berebut perhatian dengan teks. Warna panel ditulis inline supaya mode
     gelap tidak menimpanya; `--tepi` memberi garis tepi pada kartu & gelembung
     putih di dalamnya (putih di atas putih kehilangan bentuk). */
  const panel = !!s.cover;
  const kiriSaja = s.ruang === "kiri";
  /* [slide-panel-bawaan-v1] Gambar isi tematik A1/A2 & Prancis sudah punya panel
     putih sendiri (kiri 1,9% · kanan 25,8% · atas 3,4% gambar). Panel CSS di atasnya
     dulu bergeser beberapa piksel → dua panel bertumpuk (laporan owner 30 Okt 2026,
     Rumania di Linguo Meet). Kini panel CSS transparan dan isinya duduk di panel gambar. */
  const panelBawaan = isMongolianA1Body(s.cover) || isCantoneseAdvancedBody(s.cover) || !!frenchTheme || isA1LanguageBodyCover(s.cover) || isA2LanguageBodyCover(s.cover) || isB1LanguageBodyCover(s.cover) || isB2LanguageBodyCover(s.cover) || isPortugueseBrBodyCover(s.cover) || isTestPrepB1BodyCover(s.cover);
  const ruangTeks = panelBawaan ? "pr-[25.8cqw]" : kiriSaja ? ((isMongolianA1Objectives(s.cover) || isMongolianA2Objectives(s.cover) || isImagegenA2GoalCover(s.cover)) ? "pr-[55cqw]" : "pr-[45cqw]") : "pr-[4cqw]";
  /* Slide yang isinya banyak dikecilkan sedikit supaya tetap muat tanpa gulir. */
  const kosakata = s.type === "vocab" ? pasangkanLawanKata(s.items || [], s.heading) : [];
  const pola = s.type === "pattern" ? uraiPola(s.pattern, s.examples) : null;
  const warnaPola = pola ? warnaContoh(pola, s.examples || []) : [];
  // [slide-ganti-warna-v1] Contoh "A → B": satu baris per contoh + bagian yang berganti sewarna.
  const ganti = s.type === "pattern" && !pola ? warnaGanti(s.examples || []) : null;
  const rumusGanti = ganti ? segmenRumusGanti(s.pattern, ganti.peta) : null;
  const n = kosakata.length || s.items?.length || s.lines?.length || s.quiz?.length || s.examples?.length || s.points?.length || s.questions?.length || 0;
  /* [dialog-gulir-v1] Dialog tidak dikecilkan dan tidak dibagi dua kolom:
     selalu satu kolom seperti chat, dialog panjang digulir di dalam kartu. */
  const skala = s.type === "dialog" ? 1
    : s.type === "quiz" ? (n > 5 ? 0.88 : 1)
    : s.type === "vocab" ? (n > 6 ? 0.9 : 1)
    : n > 6 ? 0.88 : 1;

  return (
    <div className={!panel ? "contents"
      : panelBawaan ? `h-full pb-[1cqh] pl-[1.9cqw] ${frenchTheme ? "pt-[5cqh]" : "pt-[3.4cqh]"} ${ruangTeks}`
      : `h-full pb-[2.6cqh] pl-[4cqw] pt-[4.8cqh] ${ruangTeks}`}>
    <div className={panel
      ? "flex h-full flex-col rounded-[2.2cqw] px-[2.8cqw] pb-[1.4cqh] pt-[2.6cqh]"
      : `flex h-full flex-col pb-[1.5cqh] pl-[6cqw] pt-[5cqh] ${kiriSaja ? "pr-[46cqw]" : "pr-[6cqw]"}`}
      style={panelBawaan ? { ["--tepi" as string]: tema.lembut } : panel ? {
        background: "rgba(255,255,255,0.9)", border: "1px solid rgba(255,255,255,0.95)",
        boxShadow: "0 0.5cqw 2.2cqw rgba(15,80,90,0.16)", ["--tepi" as string]: tema.lembut,
      } : undefined}>
      <div className={`shrink-0 ${kiriSaja ? "" : "pr-[9%]"}`}>
        <span className="inline-block rounded-full px-[0.9em] py-[0.2em] text-[clamp(0.5rem,1cqw,0.7rem)] font-extrabold uppercase tracking-[0.12em] text-white"
          style={{ background: tema.aksen }}>
          {s.ui === "en"
            ? (s.visual?.kind === "isyarat" ? (s.visual.baris?.length ? "Sign dialogue" : "3D signs") : s.visual?.kind === "sejarah" ? "History" : s.visual?.kind === "banding" ? "Comparison" : s.visual?.kind === "alfabet" ? "Alphabet" : s.visual?.kind === "bunyi" ? "Pronunciation" : s.visual?.kind === "harmoni" ? "Vowel harmony" : s.visual?.kind === "petavokal" ? "Vowel map" : s.visual?.kind === "tabel" ? "Table" : s.visual?.kind === "urutan" ? "Word order" : s.visual?.kind === "kasus" || s.visual?.kind === "petakasus" ? "Cases" : s.visual?.kind === "sifat" ? "Adjectives & gender" : s.visual?.kind === "menulis" ? "Writing practice" : s.visual?.kind === "angka" ? "Number rules" : s.visual?.kind === "artikel" ? (s.visual.badge || "Articles & gender") : s.visual?.kind === "gender" ? "Noun gender" : s.visual?.kind === "plural" ? "Plural" : SLIDE_TYPE_LABEL_EN[s.type] || SLIDE_TYPE_LABEL[s.type])
            : s.visual?.kind === "isyarat" ? (s.visual.baris?.length ? "Dialog isyarat" : "Isyarat 3D") : s.visual?.kind === "sejarah" ? "Sejarah" : s.visual?.kind === "banding" ? "Perbandingan" : s.visual?.kind === "alfabet" ? "Alfabet" : s.visual?.kind === "bunyi" ? "Pelafalan" : s.visual?.kind === "harmoni" ? "Harmoni vokal" : s.visual?.kind === "petavokal" ? "Peta vokal" : s.visual?.kind === "tabel" ? "Tabel" : s.visual?.kind === "urutan" ? "Urutan kata" : s.visual?.kind === "kasus" || s.visual?.kind === "petakasus" ? "Kasus" : s.visual?.kind === "sifat" ? "Kata sifat & gender" : s.visual?.kind === "menulis" ? "Latihan Menulis" : s.visual?.kind === "angka" ? "Aturan angka" : s.visual?.kind === "artikel" ? (s.visual.badge || "Artikel & gender") : s.visual?.kind === "gender" ? "Ciri gender" : s.visual?.kind === "plural" ? "Bentuk jamak" : SLIDE_TYPE_LABEL[s.type]}
        </span>
        <h3 className="mt-[0.8cqh] text-[clamp(1rem,2.4cqw,1.7rem)] font-extrabold leading-snug text-gray-900">{s.heading}</h3>
        {s.subheading && <p className="mt-0.5 text-[clamp(0.68rem,1.4cqw,0.95rem)] text-gray-500">{s.subheading}</p>}
        <div className="mt-[1cqh] h-[0.3cqw] w-[9%] rounded-full" style={{ background: tema.aksen }} />
      </div>

      {/* [slide-visual-v1] Slide ber-diagram mengisi sisa tinggi kartu tanpa gulir;
          kata-katanya dibunyikan dari Hanzi/aksara aslinya. */}
      {s.visual ? (
        <div className="mt-[1.6cqh] flex min-h-0 flex-1 flex-col gap-[1.2cqh]" style={{ fontSize: "clamp(0.62rem, 1.45cqw, 1.05rem)" }}>
          <div className="min-h-0 flex-1">
            <SlideVisual visual={s.visual} aksen={tema.aksen} lang={lang}
              ucap={lang && bisaDibunyikan(lang) ? (t) => { bukaKunciAudio(); return ucapkanEbook(t, lang, 1, s.kids ? SUARA_BAWAAN_KIDS : undefined); } : undefined /* [slide-banding-karaoke-v1] hasil "ok" = audio mulai → karaoke */}
              siapkan={lang && bisaDibunyikan(lang) ? (t) => siapkanEbook(t, lang) : undefined} />
          </div>
          {s.note && <p className={`shrink-0 rounded-xl border border-amber-200 bg-amber-50 px-[2.2cqw] text-amber-800 ${(s.visual.kind === "tabel" || s.visual.kind === "kasus" || s.visual.kind === "petakasus") ? "py-[0.6cqh] text-[0.74em] leading-snug" : "py-[0.9cqh] text-[0.86em]"}`}>{s.note}</p>}
        </div>
      ) : (
      <div className="slide-gulir mt-[2cqh] min-h-0 flex-1 overflow-y-auto pr-[1cqw]" onScroll={tampilGulir} onPointerMove={tampilGulir} style={{ fontSize: `clamp(${0.66 * skala}rem, ${1.5 * skala}cqw, ${1.05 * skala}rem)` }}>
        {/* [slide-sifat-pasangan-v1] Lawan kata sebaris: kiri "murah", kanan "mahal". */}
        {s.type === "vocab" && (
          <ul className={`grid gap-x-[1.6cqw] gap-y-[1.2cqh] ${kosakata.length > 4 ? "grid-cols-2" : "grid-cols-1"}`}>
            {kosakata.map((it, i) => (
              <li key={i} data-kartu-ucap className={`${kartu} ${KARTU_KETUK}`} style={{ borderLeft: `0.35em solid ${tema.aksen}` }}>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-bold text-gray-900"><Ucap teks={it.term} lang={lang} translit={bahasaIbrani(lang) ? it.translit : undefined} /></span>
                  {it.translit && <span className="text-gray-900">/{it.translit}/</span>}
                  <span className="text-gray-600">— {it.meaning}</span>
                </div>
                {it.example && (
                  <div className="mt-1 border-l-2 pl-2 text-[0.92em] italic text-gray-600" style={{ borderColor: tema.aksen }}>
                    <Ucap teks={it.example} lang={lang} translit={bahasaIbrani(lang) ? it.example_translit : undefined} />
                    {it.example_translit && <span className="not-italic text-gray-900"> /{it.example_translit}/</span>}
                    {it.example_meaning && <span className="not-italic text-gray-400"> ({it.example_meaning})</span>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {s.type === "pattern" && (
          <div className="space-y-[1.4cqh]">
            {s.pattern && pola && <PolaBerwarna segmen={pola} aksen={tema.aksen} en={(s as { ui?: string }).ui === "en"} />}
            {/* [slide-ganti-warna-v1] Rumus "der … → er · die … → sie": tiap segmen berwarna kata gantinya. */}
            {s.pattern && !pola && rumusGanti && (
              <div className="flex flex-wrap items-center justify-center gap-x-[0.9em] gap-y-[0.4em] rounded-xl border-2 bg-white px-[2.2cqw] py-[1.3cqh] text-center font-extrabold shadow-sm"
                style={{ borderColor: tema.aksen }}>
                {rumusGanti.map((g, gi) => (
                  <span key={gi} className="inline-flex items-center gap-[0.9em]">
                    {gi > 0 && <span className="text-gray-400" aria-hidden>·</span>}
                    <span style={{ color: g.warna ?? "#374151" }}>{g.teks}</span>
                  </span>
                ))}
              </div>
            )}
            {s.pattern && !pola && !rumusGanti && (
              <div className="rounded-xl px-[2.2cqw] py-[1.5cqh] text-center font-bold text-white shadow-md"
                style={{ background: `linear-gradient(90deg, ${tema.aksen}, #F59E0B)` }}>
                {s.pattern}
              </div>
            )}
            <ul className={`grid gap-x-[1.6cqw] gap-y-[1.1cqh] ${!ganti && ((s.examples || []).length > (s.examples?.some((e) => HIEROGLIF.test(e.target)) ? 2 : 4)) ? "grid-cols-2" : "grid-cols-1"}`}>
              {(s.examples || []).map((e, i) => (
                <li key={i} data-kartu-ucap className={`${kartu} ${KARTU_KETUK}${ganti ? " flex flex-wrap items-baseline justify-between gap-x-[2cqw] gap-y-[0.3cqh]" : ""}`}>
                  <div className="font-semibold text-gray-900"><Ucap teks={e.target} lang={lang} peran={warnaPola[i]} warna={ganti?.warna[i]} translit={bahasaIbrani(lang) ? e.translit : undefined} /></div>
                  {e.translit && <div className={`text-[0.9em] text-gray-900${ganti ? " order-last basis-full" : ""}`}>{e.translit}</div>}
                  {e.meaning && <div className={ganti ? "text-right text-gray-500" : "text-gray-500"}>{e.meaning}</div>}
                </li>
              ))}
            </ul>
            {s.note && <p className="rounded-xl border border-amber-200 bg-amber-50 px-[2.2cqw] py-[1.1cqh] text-[0.92em] text-amber-800">{s.note}</p>}
          </div>
        )}

        {s.type === "dialog" && (
          // [dialog-gulir-v1] Satu kolom berapa pun panjangnya — urutan percakapan
          // terbaca lurus dari atas ke bawah; yang tak muat digulir.
          <div>
            {(s.lines || []).map((l, i) => {
              // Pembicara pertama di kiri, yang lain di kanan — seperti gelembung chat.
              const kiri = !l.speaker || l.speaker === s.lines?.[0]?.speaker;
              const w = (!kiri && warnaPenutur((s.lines || []).map((x) => x.speaker), tema).get(l.speaker?.trim() ?? "")) || tema;
              // [dialog-avatar-v1] Foto pembicara di samping gelembung (kiri/kanan ikut sisinya).
              // [dialog-avatar-polos-v1] 25 Des 2026 (owner): tanpa garis luar/bayangan — dulu cincinnya
              // tergambar di luar foto dan sisi kirinya terpotong tepi kolom gulir.
              const foto = avatarDialog((s.lines || []).map((x) => x.speaker), lang).get(l.speaker?.trim() ?? "");
              const fotoEl = foto && (
                <img src={foto} alt={l.speaker || ""} loading="lazy" draggable={false}
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                  className="mx-[2px] block h-[3em] w-[3em] shrink-0 self-end rounded-full object-cover" />
              );
              return (
                /* [dialog-jarak-v1] 24 Des 2026 (owner): jarak antar-gelembung dilonggarkan — dulu mepet. */
                <div key={i} className={`mb-[2.4cqh] flex items-end gap-[0.9cqw] break-inside-avoid ${kiri ? "justify-start" : "justify-end"}`}>
                  {kiri && fotoEl}
                  <div data-kartu-ucap className={`${KARTU_KETUK} max-w-[80%] rounded-2xl px-[2cqw] py-[0.9cqh] shadow-sm ${kiri ? "rounded-bl-sm border border-[color:var(--tepi,transparent)] bg-white" : "rounded-br-sm"}`}
                    style={kiri ? undefined : { background: w.lembut }}>
                    {/* [dialog-3-baris-v1] Tiga baris: pembicara, kalimat bahasa target, arti. */}
                    {l.speaker && <div className="text-[0.76em] font-extrabold leading-tight" style={{ color: kiri ? TEAL : w.aksen }}>{l.speaker}</div>}
                    <div className="font-semibold text-gray-900">
                      <Ucap teks={l.text} lang={lang} translit={l.translit} suara={personaDialog((s.lines || []).map((x) => x.speaker), s.kids).get(l.speaker?.trim() ?? "")} />
                    </div>
                    {l.translit && <div className="text-[0.88em] text-gray-900">{translitBertanya(l.text, l.translit)}</div>}
                    {l.meaning && <div className="text-[0.88em] text-gray-500">{l.meaning}</div>}
                  </div>
                  {!kiri && fotoEl}
                </div>
              );
            })}
            {s.note && <p className="rounded-xl border border-amber-200 bg-amber-50 px-[2.2cqw] py-[1.1cqh] text-[0.92em] text-amber-800">{s.note}</p>}
          </div>
        )}

        {s.type === "quiz" && <KuisPilihan s={s} kunci={kunci} aksen={tema.aksen} />}

        {(s.type === "points" || s.type === "recap") && (
          <ul className="space-y-[1.3cqh]">
            {(s.points || []).map((p, i) => (
              <li key={i} className={`flex items-start gap-[0.8em] ${kartu}`}>
                <span className="mt-[0.1em] grid h-[1.5em] w-[1.5em] shrink-0 place-items-center rounded-full text-[0.8em] font-bold text-white"
                  style={{ background: tema.aksen }}>{i + 1}</span>
                <span className="text-gray-700">{p}</span>
              </li>
            ))}
          </ul>
        )}

        {s.type === "practice" && <LatihanJawab key={s.heading} s={s} kunci={kunci} aksen={tema.aksen} kartu={kartu} />}
      </div>
      )}

      {s.type === "recap" && s.homework && (
        <div className="mt-[1.4cqh] shrink-0 rounded-xl px-[2.2cqw] py-[1.3cqh] text-[clamp(0.68rem,1.4cqw,0.95rem)] text-white shadow-md"
          style={{ background: `linear-gradient(90deg, ${TEAL}, ${tema.aksen})` }}>
          <span className="font-extrabold">{s.ui === "en" ? "Homework: " : "PR: "}</span>
          <span>{s.homework}</span>
        </div>
      )}
    </div>
    </div>
  );
}

/* ── [slide-terang-v1] Slide SELALU terang ───────────────────────────────────
   Mode gelap kedua aplikasi (`.dark` di dashboard, `.lms-dark` di /akun) bekerja
   dengan menimpa NAMA CLASS Tailwind (bg-white → gelap, text-gray-900 → terang).
   Di dalam kartu slide itu merusak: pil catatan & kotak logo jadi hitam di atas
   gambar sampul. Aturan di bawah mengembalikan nilai terangnya khusus di dalam
   kartu — satu tingkat lebih spesifik + !important supaya menang di kedua repo.
   Class warna BARU di dalam kartu wajib ditambahkan ke daftar ini. */
const WARNA_TERANG: Array<[string, string, string]> = [
  ["bg-white", "background-color", "#fff"],
  ["bg-white\\/85", "background-color", "rgba(255,255,255,0.85)"],
  ["bg-white\\/90", "background-color", "rgba(255,255,255,0.9)"],
  ["bg-white\\/95", "background-color", "rgba(255,255,255,0.95)"],
  ["bg-gray-900", "background-color", "#111827"],
  ["bg-amber-50", "background-color", "#fffbeb"],
  ["bg-emerald-50", "background-color", "#ecfdf5"],
  ["bg-rose-50", "background-color", "#fff1f2"],
  ["text-white", "color", "#fff"],
  ["text-white\\/85", "color", "rgba(255,255,255,0.85)"],
  ["text-gray-900", "color", "#111827"],
  ["text-gray-700", "color", "#374151"],
  ["text-gray-600", "color", "#4b5563"],
  ["text-gray-500", "color", "#6b7280"],
  ["text-gray-400", "color", "#9ca3af"],
  ["text-amber-800", "color", "#92400e"],
  ["text-emerald-800", "color", "#065f46"],
  ["text-rose-700", "color", "#be123c"],
  ["border-white", "border-color", "#fff"],
  ["border-gray-200", "border-color", "#e5e7eb"],
  ["border-amber-200", "border-color", "#fde68a"],
  ["border-emerald-500", "border-color", "#10b981"],
  ["border-rose-400", "border-color", "#fb7185"],
];
const CSS_TERANG = WARNA_TERANG.map(([kelas, prop, nilai]) =>
  `.dark [data-slide-card] .${kelas},.lms-dark [data-slide-card] .${kelas}{${prop}:${nilai} !important}`,
).join("") + "[data-slide-card]{color-scheme:light}";

/* ── Kartu slide 16:9 ────────────────────────────────────────────────────── */

export function SlideCard({ s, showAnswers, lang, className = "" }: {
  s: MateriSlide; showAnswers?: boolean; lang?: string | null; className?: string;
}) {
  s = { ...s, cover: a1CuteCover(s.cover, s.type === 'title') };
  const tema = TEMA[s.type] || TEMA.points;
  const judul = s.type === "title";
  const hieroglif = HIEROGLIF.test(JSON.stringify(s));
  const sampul = isMongolianA1Body(s.cover) ? s.cover : isMsaPronounSlide(s, lang) ? ARABIC_PRONOUN_BACKGROUND : personalPronounTheme(s, lang)?.image || (isDutchNumberSlide(s, lang) ? "/slide-cover/dutch-numbers/background-reference-v3.jpg" : numberSlideTheme(s, lang)?.image || s.cover || null);
  return (
    // `container-type: size` bikin clamp(...cqw) menskala ikut LEBAR KARTU, bukan
    // lebar layar — itu yang bikin teks slide ikut membesar saat fullscreen.
    <KonteksSuaraKids.Provider value={s.kids ? SUARA_BAWAAN_KIDS : undefined}>
    <div data-slide-card data-suara-bawaan={s.kids ? SUARA_BAWAAN_KIDS : undefined} onClick={ketukKartuUcap} className={`relative flex flex-col overflow-hidden text-left ${className}`}
      style={{ containerType: "size", contain: "layout", background: tema.bg, color: "#1f2937", ...(hieroglif ? { fontFamily: FONT_HIEROGLIF } : {}) }}>
      <style>{CSS_TERANG + CSS_JAWAB}</style>
      {/* [slide-tema-v1] Dekor: dua lingkaran warna + watermark logo. Semuanya
          pointer-events-none supaya kata & opsi kuis di atasnya tetap bisa diklik. */}
      {/* [slide-sampul-v1] Gambar sampul menggantikan lingkaran dekor & logo pudar. */}
      {/* [slide-latar-v1] Slide isi: gambar latar. Teksnya terbaca karena duduk di
          panel putih [slide-panel-v1], jadi gambarnya tak perlu dipucatkan lagi. */}
      {sampul ? (<>
        <img key={sampul} aria-hidden src={sampul} alt="" decoding="sync" loading="eager" fetchPriority="high" className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover" />
      </>) : (<>
      <div aria-hidden className="pointer-events-none absolute -right-[7%] -top-[16%] aspect-square w-[30%] rounded-full"
        style={{ background: judul ? "rgba(255,255,255,0.14)" : tema.lembut, opacity: judul ? 1 : 0.75 }} />
      <div aria-hidden className="pointer-events-none absolute -bottom-[22%] -left-[8%] aspect-square w-[34%] rounded-full"
        style={{ background: judul ? "rgba(255,255,255,0.10)" : tema.lembut, opacity: judul ? 1 : 0.5 }} />
      <div aria-hidden className="pointer-events-none absolute right-[16%] top-[9%] aspect-square w-[5%] rounded-full"
        style={{ background: judul ? "rgba(255,255,255,0.18)" : tema.aksen, opacity: judul ? 1 : 0.16 }} />
      </>)}
      {judul && (isA1LanguageCover(s.cover) || isA2LanguageCover(s.cover) || isB1LanguageCover(s.cover) || isB2LanguageCover(s.cover)) && <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(180deg,rgba(5,56,64,0.38),rgba(5,56,64,0.16) 65%,transparent)" }} />}
      {judul && isEnglishSessionArtCover(s.cover) && <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(180deg,rgba(5,56,64,0.48),rgba(5,56,64,0.28) 43%,transparent 66%)" }} />}
      {/* [slide-watermark-v1] Tanda air: logo besar pudar + tulisan miring berulang.
          Ikut terekam di tangkapan layar/rekaman, tapi tidak mengganggu baca. */}
      {!(judul && sampul) && <img aria-hidden src={LOGO} alt=""
        className={`pointer-events-none absolute left-1/2 ${sampul ? "z-10" : ""} top-1/2 w-[34%] -translate-x-1/2 -translate-y-1/2 select-none`}
        style={{ opacity: judul ? 0.07 : 0.05, filter: judul ? "brightness(0) invert(1)" : undefined }} />}
      {/* [slide-panel-v1] Di slide berpanel, tanda air naik ke ATAS panel (z-10) —
          di bawahnya ia tertutup putih dan tak lagi ikut terekam. */}
      <div aria-hidden className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${sampul && !judul ? "z-10" : ""}`}>
        {(judul && sampul ? [18] : [18, 50, 82]).map((top, r) => (
          <div key={r} className="absolute whitespace-nowrap text-[clamp(0.6rem,1.5cqw,1.1rem)] font-extrabold uppercase tracking-[0.5em]"
            style={{
              top: `${top}%`, left: "-10%", transform: "rotate(-18deg)",
              color: judul ? "#fff" : tema.aksen, opacity: judul ? 0.06 : sampul ? 0.07 : 0.045,
            }}>
            {Array.from({ length: 8 }).map(() => "linguo.id").join("   ·   ")}
          </div>
        ))}
      </div>
      {!judul && (
        <img src={LOGO} alt="Linguo" className={`absolute z-10 w-auto select-none ${sampul && s.ruang !== "kiri" ? "right-[5.8%] top-[7.6%] h-[8%]" : "right-[3%] top-[4.5%] h-[9%]"}`} />
      )}

      {judul && s.sublevel && (
        <div data-slide-cover-badge className="absolute left-[4cqw] top-[4cqh] z-20 inline-flex items-center gap-[0.8cqw] rounded-[1cqw] px-[1.2cqw] py-[0.8cqh] text-[1.6cqw] font-extrabold shadow-sm"
          style={{ background: "#fff", color: "#0E7C7B" }}>
          {s.flagCode && <RectFlag code={s.flagCode} h={24} className="!h-[2.4cqw] !w-[3.4cqw] !rounded-[0.45cqw] [&_svg]:!h-full [&_svg]:!w-full" />}
          <span>{s.sublevel}</span>
        </div>
      )}
      <div className="relative min-h-0 flex-1"><SlideEnCtx.Provider value={s.ui === "en"}><SlideBody s={s} kunci={showAnswers} lang={lang} /></SlideEnCtx.Provider></div>

      <div className="relative flex shrink-0 items-center justify-between px-[6cqw] py-[1.2cqh] text-[clamp(0.5rem,1.05cqw,0.72rem)] font-semibold"
        style={{ color: "#0E7C7B", background: "#fff", borderTop: `1px solid ${tema.lembut}` }}>
        <span className="inline-flex items-center gap-[0.5em]">
          {judul ? null : <img src={LOGO} alt="" className="h-[1.3em] w-auto" />}
          Linguo · Online Language School · linguo.id
        </span>
        {/* [slide-sampul-v1] Hak cipta di kanan bawah tiap slide. */}
        <span>© PT. Linguo Edu Indonesia</span>
      </div>
    </div>
    </KonteksSuaraKids.Provider>
  );
}

const TUNGGU_COVER = 150;

/* ── Slideshow ───────────────────────────────────────────────────────────── */

function SlideDeckViewerSession({
  slides: slidesAsli, title, subtitle, lang, onClose, bisaUnduh = false,
}: {
  slides: MateriSlide[];
  /** [slide-tts-v1] Kode bahasa target ("es") — tanpa ini kata tidak bisa diklik. */
  lang?: string | null;
  title: string;
  subtitle?: string;
  onClose: () => void;
  /** [slide-pdf-v1] Tampilkan tombol Unduh PDF. Hanya dari tab Materi kelas siswa sendiri;
   *  halaman link yang dibagikan (/akun/slide) tetap mode baca saja. */
  bisaUnduh?: boolean;
}) {
  const t = useT(); // [ui-lang-switcher-v1]
  // [slide-terjemah-en-v2] Arti & penjelasan: Indonesia atau English (bawaan ikut bahasa UI).
  const [arti, setArti] = useState<BahasaArti>(bacaBahasaArti);
  const [slidesEn, setSlidesEn] = useState<MateriSlide[] | null>(() => (arti === "en" ? dekEnTersimpan(slidesAsli) : null));
  const [menerjemah, setMenerjemah] = useState(false);
  useEffect(() => {
    if (arti !== "en" || slidesEn) return;
    let batal = false;
    setMenerjemah(true);
    terjemahkanDekEn(slidesAsli, lang)
      .then((d) => { if (!batal) setSlidesEn(d); })
      .catch(() => { if (!batal) setArti("id"); })
      .finally(() => { if (!batal) setMenerjemah(false); });
    return () => { batal = true; };
  }, [arti, slidesEn, slidesAsli, lang]);
  const gantiArti = (b: BahasaArti) => { setArti(b); simpanBahasaArti(b); };
  const slides = arti === "en" && slidesEn ? slidesEn : slidesAsli;
  // [slide-cepat-v1] Slide tampil seketika — tak ada layar "Memuat…".
  // Kalau cover tujuan belum siap, tunggu paling lama TUNGGU_COVER ms supaya teks
  // & gambar tetap berganti bersamaan; lewat dari itu pindah saja, gambar menyusul.
  const [i, setIndex] = useState(0);
  const target = useRef(0);
  const navigation = useRef(0);
  const setI = useCallback((n: number | ((c: number) => number)) => {
    const next = Math.max(0, Math.min(slides.length - 1, typeof n === "function" ? n(target.current) : n));
    target.current = next;
    const ticket = ++navigation.current;
    const cov = slides[next]?.cover;
    if (slideImageReady(cov)) { setIndex(next); return; }
    const pindah = () => { if (ticket === navigation.current) setIndex(next); };
    void preloadSlideImage(cov, "high").then(pindah);
    window.setTimeout(pindah, TUNGGU_COVER);
  }, [slides]);
  useEffect(() => () => { navigation.current++; }, []);
  const cover = slides[i]?.cover;
  // Cover aktif dulu, lalu semua gambar dek lainnya di belakang.
  useEffect(() => {
    void preloadSlideImage(cover, "high").then(() => preloadDekSlides(slides));
  }, [slides, cover]);
  const [fs, setFs] = useState(false);
  const [kunci, setKunci] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const sentuh = useRef<number | null>(null);

  const total = slides.length;
  const maju = useCallback(() => setI((c) => Math.min(c + 1, total - 1)), [total, setI]);
  const mundur = useCallback(() => setI((c) => Math.max(c - 1, 0)), [setI]);

  /* Fullscreen ASLI (Fullscreen API), bukan sekadar kartu dibesarkan: pengajar
     memakai ini sambil share screen, jadi bilah browser harus benar-benar hilang. */
  const toggleFs = useCallback(async () => {
    const el = wrapRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await el.requestFullscreen();
    } catch {
      // Safari/iOS kadang menolak tanpa gestur langsung — biarkan mode jendela.
    }
  }, []);

  useEffect(() => {
    const sync = () => setFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") { e.preventDefault(); maju(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); mundur(); }
      else if (e.key === "f" || e.key === "F") toggleFs();
      // Saat fullscreen, Esc dipakai browser untuk keluar fullscreen dulu —
      // jangan sekalian menutup slideshow-nya.
      else if (e.key === "Escape" && !document.fullscreenElement) onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [maju, mundur, toggleFs, onClose]);

  /* [slide-tts-v1] Pindah slide / menutup = suara yang masih berjalan dihentikan. */
  useEffect(() => { hentikanEbookTts(); }, [i]);
  /* [tts-pramuat-slide-v1] Slide tampil → semua kalimat & kata bersuaranya
     disiapkan di latar (lihat pramuatTeks), dan /api/tts dijaga hangat. */
  const kotakSlideRef = useRef<HTMLDivElement>(null);
  useEffect(() => (lang && bisaDibunyikan(lang) ? jagaHangatTts(lang) : undefined), [lang]);
  useEffect(() => {
    if (!lang || !bisaDibunyikan(lang)) return;
    const id = window.setTimeout(() => pramuatTeks(teksUcapDiElemen(kotakSlideRef.current), lang), 150);
    return () => window.clearTimeout(id);
  }, [i, lang, kunci]);
  useEffect(() => () => { hentikanEbookTts(); }, []);
  const bisaTts = !!lang && bisaDibunyikan(lang);

  // [slide-pdf-v1] null = diam; angka = jumlah slide yang sudah jadi.
  const [pdf, setPdf] = useState<number | null>(null);
  const unduh = async () => {
    if (pdf !== null) return;
    setPdf(0);
    try {
      const [{ unduhSlidePdf }, { supabase }] = await Promise.all([import("@/lib/slidePdf"), import("@/lib/supabase-client")]);
      const { data } = await supabase.auth.getSession();
      await unduhSlidePdf({
        slides, lang, judul: title, subjudul: subtitle, kunci,
        pemilik: data.session?.user?.email, onProgres: (n) => setPdf(n),
      });
      toast.success(t("PDF tersimpan di folder unduhan"));
    } catch (e) {
      console.error("[slide-pdf-v1]", e);
      toast.error(t("PDF gagal dibuat. Coba lagi sebentar lagi."));
    } finally {
      setPdf(null);
    }
  };

  const s = slides[i];
  if (!s) return null;

  return (
    <div
      ref={wrapRef}
      className="fixed inset-0 z-[120] flex flex-col bg-gray-950"
      onTouchStart={(e) => { sentuh.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (sentuh.current == null) return;
        const d = e.changedTouches[0].clientX - sentuh.current;
        if (Math.abs(d) > 50) (d < 0 ? maju : mundur)();
        sentuh.current = null;
      }}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-800 bg-gray-900/80 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <img src={LOGO} alt="Linguo" className="h-6 w-6 shrink-0 rounded-md bg-white object-contain p-0.5" />
          <span className="truncate text-sm font-semibold text-white/90">{title}</span>
          {subtitle && <span className="hidden truncate text-xs text-gray-400 sm:inline">· {subtitle}</span>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {bisaTts && (
            <span className="mr-1 hidden items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-gray-300 md:inline-flex">
              <Volume2 size={12} /> Klik kata untuk dengar
            </span>
          )}
          <div className="mr-1 inline-flex items-center rounded-full bg-white/10 p-0.5 text-[11px] font-bold" title="Bahasa arti & penjelasan / Meaning & explanation language">
            {menerjemah && <span className="mx-1 inline-block h-3 w-3 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />}
            {(["id", "en"] as const).map((b) => (
              <button key={b} onClick={() => gantiArti(b)}
                className={`rounded-full px-2 py-0.5 transition ${arti === b ? "bg-[#1A9E9E] text-white" : "text-gray-300 hover:text-white"}`}>
                {b === "id" ? "ID" : "EN"}
              </button>
            ))}
          </div>
          {(s.type === "practice" || s.type === "quiz") && (
            <button onClick={() => setKunci((k) => !k)} title={kunci ? "Sembunyikan kunci jawaban" : "Tampilkan kunci jawaban"}
              className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-800 hover:text-white">
              {kunci ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
          {bisaUnduh && (
            <button onClick={unduh} disabled={pdf !== null} title={t("Unduh PDF")} aria-label={t("Unduh PDF")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A9E9E] px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#158585] disabled:opacity-80">
              {pdf !== null
                ? <><span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white/50 border-t-transparent" /><span className="tabular-nums">{pdf}/{total}</span></>
                : <><Download size={14} /><span className="hidden sm:inline">{t("Unduh PDF")}</span><span className="sm:hidden">PDF</span></>}
            </button>
          )}
          <span className="px-1 text-xs tabular-nums text-gray-500">{i + 1} / {total}</span>
          <button onClick={toggleFs} title={fs ? "Keluar layar penuh (F)" : "Layar penuh (F)"}
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-800 hover:text-white">
            {fs ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button onClick={onClose} title={t("Tutup")} className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-800 hover:text-white">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center p-3 sm:p-6">
        <button onClick={mundur} disabled={i === 0} aria-label={t("Slide sebelumnya")}
          className="absolute left-2 z-10 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 disabled:opacity-20 sm:left-4 sm:p-3">
          <ChevronLeft size={22} />
        </button>
        <div className="relative aspect-[16/9] max-h-full w-full max-w-[min(1100px,92vw)] overflow-hidden rounded-2xl shadow-2xl">
          <div key={i} ref={kotakSlideRef} className="absolute inset-0">
            <SlideCard s={s} showAnswers={kunci} lang={lang} className="h-full w-full" />
          </div>
        </div>
        <button onClick={maju} disabled={i === total - 1} aria-label={t("Slide berikutnya")}
          className="absolute right-2 z-10 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 disabled:opacity-20 sm:right-4 sm:p-3">
          <ChevronRight size={22} />
        </button>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-center gap-1.5 bg-gray-900/80 py-3">
        {slides.map((_, n) => (
          <button key={n} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`}
            className={`rounded-full transition-all ${n === i ? "h-2 w-6" : "h-2 w-2 bg-gray-600 hover:bg-gray-500"}`}
            style={n === i ? { background: TEAL } : undefined} />
        ))}
      </div>
    </div>
  );
}

/** Sesi berbeda selalu mulai dari cover pertama, tanpa state slide sesi lama. */
export function SlideDeckViewer(props: Parameters<typeof SlideDeckViewerSession>[0]) {
  const key = JSON.stringify([props.title, props.subtitle, props.lang, props.slides[0]?.heading, props.slides[0]?.cover]);
  return <SlideDeckViewerSession key={key} {...props} slides={lengkapiLatarA11(props.slides, props.lang, props.subtitle)} />;
}
