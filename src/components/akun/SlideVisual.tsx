'use client';

// [slide-visual-v1] Diagram slide: kontur nada, susunan suku kata, kelompok bunyi,
// jebakan ejaan. Dipakai SlideBody (SlideDeckViewer) saat slide punya `visual`.
//
// ⚠️ Kembarannya ada di linguo-admin-dashboard/src/components/materi/SlideVisual.tsx —
// berkas ini sengaja tanpa impor TTS/alias proyek (fungsi bunyi disuntik lewat
// prop) supaya bisa disalin apa adanya ke repo landing.
//
// Warna ditulis inline (bukan kelas Tailwind) supaya mode gelap /akun dan
// dashboard tidak menimpanya — slide selalu terang [slide-terang-v1].

import { teksTtsIbrani } from "@/lib/ibraniTts";
import { audioEbookAktif } from "@/lib/ebookTts"; // [slide-banding-karaoke-v1]
import { useSlideEn } from "@/lib/slideUiEn";
import { benderaSlide } from "@/lib/benderaSlide"; // [slide-konsep-bendera-v1]
import { createContext, Fragment, lazy, Suspense, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Volume2, Wind, X, Check, Play, Square, RotateCcw, Equal, Shuffle, ChevronLeft, ChevronRight, Target, CircleDashed, Ban, Shapes, TriangleAlert } from "lucide-react";
import type { BandingBentuk, BandingStatus, BandingToken, HarmoniContoh, HarmoniSisi, Nada, PetaVokalPanel, PetaVokalSel, SlideVisual as Visual } from "@/lib/materiSlides";
// [slide-menulis-v1] Papan aksara + latihan mandiri untuk slide "Latihan Menulis · Part N".
import { LatihanAksaraModal, PapanAksara, muatFontAksara } from "./PapanAksara";
import { bahasaAksara, paketDariSlide, sumberGoresanPaket, teksUcap } from "@/lib/paketMenulis";
// [isyarat-3d-v1] Avatar 3D bahasa isyarat — three.js dimuat hanya di slide ini.
const SlideIsyarat = lazy(() => import("./SlideIsyarat"));
// [slide-audio-eleven-v1] Klip per kata hasil ElevenLabs eleven_v4 (dibuat sekali,
// konturnya dicek otomatis). Kata yang belum punya klip jatuh ke TTS biasa.
import { AUDIO_SLIDE_ZH, AUDIO_SLIDE_ZH_BASE } from "./audioSlideZh";

/* Warna nada ala kamus Pleco/Hanping: siswa mengaitkan warna dengan kontur. */
export const WARNA_NADA: Record<Nada, string> = {
  1: "#E5484D",
  2: "#E38A00",
  3: "#16A34A",
  4: "#2563EB",
  0: "#6B7280",
};
const NAMA_NADA: Record<Nada, string> = { 1: "Nada 1", 2: "Nada 2", 3: "Nada 3", 4: "Nada 4", 0: "Netral" };
const TANDA_NADA: Record<Nada, string> = { 1: "ˉ", 2: "ˊ", 3: "ˇ", 4: "ˋ", 0: "·" };

/* Kontur nada dalam skala Chao 1–5 (5 = tertinggi) → koordinat viewBox 100×100. */
const Y = (lv: number) => 100 - (lv - 1) * 20 - 10;
const KONTUR: Record<Exclude<Nada, 0>, string> = {
  1: `M12 ${Y(5)} L88 ${Y(5)}`,                                  // 55
  2: `M12 ${Y(3)} C40 ${Y(3)}, 62 ${Y(4.2)}, 88 ${Y(5)}`,         // 35
  3: `M12 ${Y(2)} C30 ${Y(0.6)}, 52 ${Y(0.6)}, 88 ${Y(4)}`,       // 214
  4: `M12 ${Y(5)} C40 ${Y(4.8)}, 64 ${Y(2.6)}, 88 ${Y(1)}`,       // 51
};

/** Nada dari tanda di atas vokal pinyin; tanpa tanda = netral. */
export function nadaPinyin(p: string): Nada {
  if (/[āēīōūǖ]/.test(p)) return 1;
  if (/[áéíóúǘ]/.test(p)) return 2;
  if (/[ǎěǐǒǔǚ]/.test(p)) return 3;
  if (/[àèìòùǜ]/.test(p)) return 4;
  return 0;
}

/** Ikon kontur kecil satu nada. */
function IkonNada({ tone, size = "1.6em" }: { tone: Nada; size?: string }) {
  const w = WARNA_NADA[tone];
  return (
    <svg viewBox="0 0 100 100" style={{ width: size, height: size, flexShrink: 0 }} aria-hidden>
      {[1, 2, 3, 4, 5].map((lv) => (
        <line key={lv} x1="6" x2="94" y1={Y(lv)} y2={Y(lv)} stroke="#E5E7EB" strokeWidth="3" />
      ))}
      {tone === 0
        ? <circle cx="50" cy={Y(2.5)} r="11" fill={w} />
        : <path d={KONTUR[tone]} fill="none" stroke={w} strokeWidth="12" strokeLinecap="round" />}
    </svg>
  );
}

type Ucap = (teks: string) => unknown;

/* ── [slide-audio-eleven-v1] Pemutar klip per kata ─────────────────────────
   TTS biasa (Chirp) melafalkan satu Hanzi lepas dengan nada yang datar —
   naik-turunnya tak terdengar. Untuk kata di slide visual Mandarin dipakai klip
   rekaman ElevenLabs; selesai = saat audionya berakhir, jadi "Dengar berurutan"
   bisa memutar kata satu per satu dan menyalakan kontur yang sedang berbunyi. */
const KlipCtx = createContext(false);
let pemutar: HTMLAudioElement | null = null;
const urlKlip = (teks: string) => (AUDIO_SLIDE_ZH[teks] ? AUDIO_SLIDE_ZH_BASE + AUDIO_SLIDE_ZH[teks] : null);
const jeda = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

function putar(teks: string, ucap: Ucap | undefined, pakaiKlip: boolean): Promise<void> {
  const url = pakaiKlip ? urlKlip(teks) : null;
  if (url && typeof Audio !== "undefined") {
    try { pemutar?.pause(); } catch { /* diam */ }
    const a = new Audio(url);
    pemutar = a;
    return new Promise((ok) => {
      a.onended = () => ok();
      a.onerror = () => { ucap?.(teks); void jeda(900).then(ok); };
      a.play().catch(() => { ucap?.(teks); void jeda(900).then(ok); });
    });
  }
  ucap?.(teks);
  return jeda(1000);
}

/** Tombol yang membunyikan `teks`; tanpa fungsi ucap jadi blok biasa. */
function Bunyi({ teks: teksAsli, tr, ucap, siapkan, children, className = "", style }: {
  teks?: string; /** Translit yang tampil (Ibrani → niqqud TTS). */ tr?: string; ucap?: Ucap; siapkan?: (t: string) => void;
  children: React.ReactNode; className?: string; style?: React.CSSProperties;
}) {
  const [nyala, setNyala] = useState(false);
  const klip = useContext(KlipCtx);
  // [tts-ibrani-konteks-v2] Hanya teks beraksara Ibrani yang berubah.
  const teks = teksAsli && teksTtsIbrani(teksAsli, tr);
  if (!ucap || !teks) return <div className={className} style={style}>{children}</div>;
  return (
    // [vc-slide-ketuk-tts-v1] data-ucap dibaca saat slide dipotret untuk Kelas Video.
    <button type="button" data-ucap={teksAsli} data-lafal={teks !== teksAsli ? teks : undefined} className={`text-left transition hover:-translate-y-[1px] hover:shadow-md ${className}`}
      style={{ ...style, ...(nyala ? { boxShadow: "0 0 0 0.18em #99E6DC" } : null) }}
      onMouseEnter={() => siapkan?.(teks)}
      onClick={(e) => {
        e.stopPropagation();
        setNyala(true);
        void putar(teks, ucap, klip).then(() => setNyala(false));
      }}>
      {children}
    </button>
  );
}

const KARTU: React.CSSProperties = {
  background: "rgba(255,255,255,0.92)",
  border: "1px solid #E5E7EB",
  borderRadius: "0.8em",
};

/* ── Empat nada pada satu suku kata ─────────────────────────────────────── */

function VisualNada({ rows, ucap, siapkan, aksen }: { rows: Extract<Visual, { kind: "nada" }>["rows"]; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const klip = useContext(KlipCtx);
  const en = useSlideEn();
  const berkontur = rows.filter((r) => r.tone !== 0);
  /* Baris yang sedang berbunyi: barisnya menyala, konturnya digambar ulang di
     grafik selagi suaranya terdengar — naik-turun nada terlihat DAN terdengar. */
  const [main, setMain] = useState<number | null>(null);
  const [jalan, setJalan] = useState(false);
  const giliran = useRef(0);
  useEffect(() => () => { giliran.current++; try { pemutar?.pause(); } catch { /* diam */ } }, []);
  const nadaMain = main != null ? rows[main]?.tone : null;

  const satu = async (i: number) => {
    const g = ++giliran.current;
    setJalan(false);
    setMain(i);
    await putar(rows[i].hanzi || rows[i].pinyin, ucap, klip);
    if (g === giliran.current) setMain(null);
  };
  const berurutan = async () => {
    if (jalan) { giliran.current++; setJalan(false); setMain(null); try { pemutar?.pause(); } catch { /* diam */ } return; }
    const g = ++giliran.current;
    setJalan(true);
    for (let i = 0; i < rows.length; i++) {
      if (g !== giliran.current) return;
      setMain(i);
      await putar(rows[i].hanzi || rows[i].pinyin, ucap, klip);
      await jeda(450);
    }
    if (g === giliran.current) { setMain(null); setJalan(false); }
  };

  return (
    <div className="grid h-full gap-[1.6cqw]" style={{ gridTemplateColumns: "38% 1fr" }}>
      <div className="flex min-h-0 flex-col p-[1.2cqw]" style={KARTU}>
        <div className="mb-[0.6cqh] text-[0.8em] font-bold uppercase tracking-wider" style={{ color: aksen }}>{en ? "Tone contours" : "Kontur nada"}</div>
        <div className="relative min-h-0 flex-1">
          <svg viewBox="-6 0 108 100" preserveAspectRatio="xMidYMid meet" className="h-full w-full" aria-label="Kontur keempat nada">
            <style>{"@keyframes gambarNada{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}"}</style>
            {[1, 2, 3, 4, 5].map((lv) => (
              <g key={lv}>
                <line x1="8" x2="96" y1={Y(lv)} y2={Y(lv)} stroke="#E5E7EB" strokeWidth="0.8" strokeDasharray={lv === 1 || lv === 5 ? undefined : "2 2"} />
                <text x="2" y={Y(lv) + 2} fontSize="5.5" textAnchor="end" fill="#9CA3AF">{lv}</text>
              </g>
            ))}
            <text x="8" y={Y(5) - 4} fontSize="4.5" fill="#9CA3AF">tinggi</text>
            <text x="8" y={Y(1) + 7} fontSize="4.5" fill="#9CA3AF">rendah</text>
            <defs>
              {berkontur.map((r) => (
                <marker key={r.tone} id={`panah-nada-${r.tone}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                  <path d="M0 0 L10 5 L0 10 z" fill={WARNA_NADA[r.tone]} />
                </marker>
              ))}
            </defs>
            {berkontur.map((r) => {
              const ini = nadaMain === r.tone;
              const redup = nadaMain != null && !ini;
              return (
                <path key={ini ? `${r.tone}-${main}` : r.tone} d={KONTUR[r.tone as Exclude<Nada, 0>]} fill="none" stroke={WARNA_NADA[r.tone]}
                  strokeWidth={ini ? 4 : 2.6} strokeLinecap="round" pathLength={100} opacity={redup ? 0.18 : 1}
                  markerEnd={`url(#panah-nada-${r.tone})`}
                  style={ini ? { strokeDasharray: 100, animation: "gambarNada 0.55s ease-out both" } : { transition: "opacity .2s" }} />
              );
            })}
            {nadaMain === 0 && <circle cx="50" cy={Y(2.5)} r="3.2" fill={WARNA_NADA[0]} />}
            {/* Label pinyin di ujung tiap kontur. */}
            {berkontur.map((r) => {
              const ujung: Record<number, [number, number]> = { 1: [50, Y(5) - 3], 2: [70, Y(4.6) + 7], 3: [44, Y(1) + 9], 4: [66, Y(3.4) - 1] };
              const [x, y] = ujung[r.tone];
              return <text key={r.tone} x={x} y={y} fontSize="7" fontWeight="800" textAnchor="middle" fill={WARNA_NADA[r.tone]}
                opacity={nadaMain != null && nadaMain !== r.tone ? 0.25 : 1}>{r.pinyin}</text>;
            })}
          </svg>
        </div>
        {ucap && (
          <button type="button" onClick={(e) => { e.stopPropagation(); void berurutan(); }}
            onMouseEnter={() => rows.forEach((r) => siapkan?.(r.hanzi || r.pinyin))}
            className="mt-[0.8cqh] inline-flex items-center justify-center gap-[0.4em] rounded-full px-[1em] py-[0.35em] text-[0.85em] font-bold text-white shadow-sm transition hover:brightness-110"
            style={{ background: aksen }}>
            {jalan ? <><Square className="h-[0.9em] w-[0.9em]" /> {en ? "Stop" : "Berhenti"}</> : <><Play className="h-[1em] w-[1em]" /> {en ? "Play in order" : "Dengar berurutan"}</>}
          </button>
        )}
      </div>

      <div className="flex min-h-0 flex-col justify-between gap-[0.8cqh]">
        {rows.map((r, i) => {
          const w = WARNA_NADA[r.tone];
          const nyala = main === i;
          const isi = (
            <>
              <div className="flex w-[4.6em] shrink-0 flex-col items-center leading-none">
                <IkonNada tone={r.tone} size="2em" />
                <span className="mt-[0.2em] text-[0.68em] font-bold" style={{ color: w }}>{NAMA_NADA[r.tone]} {TANDA_NADA[r.tone]}</span>
              </div>
              <span className="w-[3.2em] shrink-0 text-[1.75em] font-extrabold leading-none" style={{ color: w }}>{r.pinyin}</span>
              {r.hanzi && <span className="w-[1.4em] shrink-0 text-[1.75em] font-bold leading-none" style={{ color: "#111827" }}>{r.hanzi}</span>}
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block font-bold" style={{ color: "#111827" }}>{r.meaning}</span>
                {r.hint && <span className="block text-[0.82em]" style={{ color: "#6B7280" }}>{r.hint}</span>}
              </span>
              {ucap && <Volume2 className="h-[1.1em] w-[1.1em] shrink-0" style={{ color: w, opacity: nyala ? 1 : 0.7 }} />}
            </>
          );
          const gaya: React.CSSProperties = {
            ...KARTU, borderLeft: `0.4em solid ${w}`,
            ...(nyala ? { background: `${w}14`, boxShadow: `0 0 0 0.15em ${w}`, transform: "scale(1.01)" } : null),
          };
          const kelas = "flex min-h-0 flex-1 items-center gap-[1.2cqw] px-[1.2cqw] py-[0.4cqh] text-left transition";
          return ucap ? (
            <button key={i} type="button" className={kelas} style={gaya}
              onMouseEnter={() => siapkan?.(r.hanzi || r.pinyin)}
              onClick={(e) => { e.stopPropagation(); void satu(i); }}>
              {isi}
            </button>
          ) : <div key={i} className={kelas} style={gaya}>{isi}</div>;
        })}
      </div>
    </div>
  );
}

/* ── Susunan suku kata: inisial + final + nada ──────────────────────────── */

const WARNA_INISIAL = "#0E7C7B";
const WARNA_FINAL = "#C2410C";

function Pil({ isi, warna, label, kosong }: { isi: React.ReactNode; warna: string; label: string; kosong?: boolean }) {
  return (
    <span className="flex shrink-0 flex-col items-center leading-none">
      <span className="grid min-w-[2.6em] place-items-center rounded-[0.6em] px-[0.5em] py-[0.3em] text-[1.25em] font-extrabold"
        style={kosong
          ? { border: `2px dashed ${warna}66`, color: `${warna}99` }
          : { background: `${warna}18`, border: `2px solid ${warna}55`, color: warna }}>
        {isi}
      </span>
      <span className="mt-[0.25em] text-[0.62em] font-bold uppercase tracking-wider" style={{ color: warna }}>{label}</span>
    </span>
  );
}

function VisualSuku({ rows, ucap, siapkan }: { rows: Extract<Visual, { kind: "suku-kata" }>["rows"]; ucap?: Ucap; siapkan?: (t: string) => void }) {
  const tanda = (t: React.ReactNode) => <span className="shrink-0 pb-[0.9em] text-[1.3em] font-bold" style={{ color: "#9CA3AF" }}>{t}</span>;
  return (
    <div className="flex h-full flex-col justify-between gap-[0.8cqh]">
      {rows.map((r, i) => {
        const w = WARNA_NADA[r.tone];
        return (
          <div key={i} className="flex min-h-0 flex-1 items-center gap-[0.9cqw] px-[1.4cqw] py-[0.4cqh]" style={KARTU}>
            <Pil isi={r.initial || "∅"} warna={WARNA_INISIAL} label="inisial" kosong={!r.initial} />
            {tanda("+")}
            <Pil isi={r.final} warna={WARNA_FINAL} label="final" />
            {tanda("+")}
            <Pil isi={<span className="flex items-center gap-[0.2em]"><IkonNada tone={r.tone} size="1.1em" />{r.tone || "·"}</span>} warna={w} label={NAMA_NADA[r.tone].toLowerCase()} />
            {tanda("=")}
            <Bunyi teks={r.hanzi || r.pinyin} ucap={ucap} siapkan={siapkan}
              className="flex shrink-0 items-center gap-[0.6em] rounded-[0.7em] px-[0.8em] py-[0.25em]"
              style={{ background: `${w}12`, border: `2px solid ${w}` }}>
              <span className="text-[1.6em] font-extrabold leading-none" style={{ color: w }}>{r.pinyin}</span>
              {r.hanzi && <span className="text-[1.6em] font-bold leading-none" style={{ color: "#111827" }}>{r.hanzi}</span>}
              {ucap && <Volume2 className="h-[1em] w-[1em]" style={{ color: w, opacity: 0.7 }} />}
            </Bunyi>
            <span className="min-w-0 flex-1 pl-[0.4em] font-semibold leading-tight" style={{ color: "#374151" }}>{r.meaning}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ── Kelompok bunyi (inisial per posisi lidah, vokal dasar) ─────────────── */

function Keping({ c, ucap, siapkan, aksen }: { c: Extract<Visual, { kind: "kelompok" }>["groups"][number]["chips"][number]; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const contoh = c.sub || c.text;
  const w = c.hanzi ? WARNA_NADA[nadaPinyin(contoh)] : aksen;
  return (
    <Bunyi teks={c.hanzi || contoh} ucap={ucap} siapkan={siapkan}
      className="relative flex min-w-0 flex-1 flex-col items-center rounded-[0.6em] px-[0.4em] py-[0.35em] leading-tight"
      style={{ background: "#fff", border: "1px solid #E5E7EB" }}>
      {c.mark && (
        <span className="absolute right-[0.25em] top-[0.2em] inline-flex items-center gap-[0.15em] rounded-full px-[0.35em] text-[0.55em] font-bold"
          style={{ background: "#E0F2FE", color: "#0369A1" }} title={c.mark}>
          <Wind className="h-[1em] w-[1em]" />{c.mark}
        </span>
      )}
      {c.sub ? (
        <>
          <span className="text-[1.45em] font-extrabold leading-none" style={{ color: "#111827" }}>{c.text}</span>
          <span className="mt-[0.15em] text-[0.88em] font-bold" style={{ color: w }}>
            {c.sub}{c.hanzi && <span className="ml-[0.25em]" style={{ color: "#111827" }}>{c.hanzi}</span>}
          </span>
        </>
      ) : (
        <span className="whitespace-nowrap text-[1.05em] font-extrabold" style={{ color: w }}>
          {c.text}{c.hanzi && <span className="ml-[0.3em]" style={{ color: "#111827" }}>{c.hanzi}</span>}
        </span>
      )}
      {c.meaning && <span className="text-[0.7em]" style={{ color: "#6B7280" }}>{c.meaning}</span>}
    </Bunyi>
  );
}

function VisualKelompok({ groups, ucap, siapkan, aksen }: { groups: Extract<Visual, { kind: "kelompok" }>["groups"]; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const ubin = groups.some((g) => g.big);
  if (ubin) {
    return (
      <div className="grid h-full gap-[1.2cqw]" style={{ gridTemplateColumns: `repeat(${groups.length > 4 ? 3 : 2}, minmax(0,1fr))` }}>
        {groups.map((g, i) => (
          <div key={i} className="flex min-h-0 gap-[1cqw] p-[0.9cqw]" style={{ ...KARTU, borderTop: `0.3em solid ${aksen}` }}>
            <div className="grid w-[2.4em] shrink-0 place-items-center rounded-[0.6em] text-[1.9em] font-extrabold leading-none"
              style={{ background: `${aksen}14`, color: aksen }}>{g.big}</div>
            <div className="flex min-w-0 flex-1 flex-col gap-[0.5cqh]">
              {g.label && <div className="text-[0.9em] font-bold leading-tight" style={{ color: "#111827" }}>{g.label}</div>}
              {g.hint && <div className="text-[0.76em] leading-snug" style={{ color: "#6B7280" }}>{g.hint}</div>}
              <div className="mt-auto flex gap-[0.4em]">
                {g.chips.map((c, ci) => <Keping key={ci} c={c} ucap={ucap} siapkan={siapkan} aksen={aksen} />)}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid h-full gap-x-[1.4cqw] gap-y-[1cqh]" style={{ gridTemplateColumns: "repeat(2, minmax(0,1fr))", gridAutoRows: "1fr" }}>
      {groups.map((g, i) => (
        <div key={i} className="flex min-h-0 flex-col px-[0.9cqw] py-[0.6cqh]" style={{ ...KARTU, borderLeft: `0.35em solid ${aksen}` }}>
          <div className="flex items-baseline gap-[0.5em] leading-tight">
            <span className="text-[0.9em] font-bold" style={{ color: "#111827" }}>{g.label}</span>
            {g.hint && <span className="truncate text-[0.72em]" style={{ color: "#6B7280" }}>{g.hint}</span>}
          </div>
          <div className="mt-[0.5cqh] flex min-h-0 flex-1 gap-[0.4em]">
            {g.chips.map((c, ci) => <Keping key={ci} c={c} ucap={ucap} siapkan={siapkan} aksen={aksen} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Jebakan ejaan: tulisan → jangan dibaca → bacanya ───────────────────── */

function VisualJebakan({ rows, ucap, siapkan }: { rows: Extract<Visual, { kind: "jebakan" }>["rows"]; ucap?: Ucap; siapkan?: (t: string) => void }) {
  const kolom = "30% 1fr 1fr";
  const en = useSlideEn();
  return (
    <div className="flex h-full flex-col gap-[0.7cqh]">
      <div className="grid shrink-0 gap-[1cqw] px-[0.6cqw] text-[0.72em] font-bold uppercase tracking-wider" style={{ gridTemplateColumns: kolom, color: "#6B7280" }}>
        <span>{en ? "Pinyin spelling" : "Tulisan pinyin"}</span>
        <span style={{ color: "#BE123C" }}>{en ? "Not like this" : "Jangan dibaca"}</span>
        <span style={{ color: "#047857" }}>{en ? "Say it like" : "Bacanya"}</span>
      </div>
      {rows.map((r, i) => {
        const w = WARNA_NADA[nadaPinyin(r.text)];
        return (
          <div key={i} className="grid min-h-0 flex-1 items-stretch gap-[1cqw]" style={{ gridTemplateColumns: kolom }}>
            <Bunyi teks={r.hanzi || r.text} ucap={ucap} siapkan={siapkan}
              className="flex items-center gap-[0.5em] px-[0.8em]" style={{ ...KARTU, borderLeft: `0.35em solid ${w}` }}>
              <span className="text-[1.3em] font-extrabold leading-none" style={{ color: w }}>{r.text}</span>
              {r.hanzi && <span className="text-[1.3em] font-bold leading-none" style={{ color: "#111827" }}>{r.hanzi}</span>}
              {r.meaning && <span className="min-w-0 truncate text-[0.75em]" style={{ color: "#6B7280" }}>{r.meaning}</span>}
              {ucap && <Volume2 className="ml-auto h-[1em] w-[1em] shrink-0" style={{ color: w, opacity: 0.7 }} />}
            </Bunyi>
            <div className="flex items-center gap-[0.5em] rounded-[0.8em] px-[0.8em] text-[0.9em] leading-tight" style={{ background: "#FFF1F2", border: "1px solid #FECDD3", color: "#9F1239" }}>
              <X className="h-[1.1em] w-[1.1em] shrink-0" style={{ color: "#E11D48" }} /><span>{r.wrong}</span>
            </div>
            <div className="flex items-center gap-[0.5em] rounded-[0.8em] px-[0.8em] text-[0.9em] leading-tight" style={{ background: "#ECFDF5", border: "1px solid #A7F3D0", color: "#065F46" }}>
              <Check className="h-[1.1em] w-[1.1em] shrink-0" style={{ color: "#059669" }} /><span>{r.right}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── [slide-sejarah-v1] Peta persebaran + linimasa yang bisa diputar ──────────
   Peta dasar = Natural Earth 110m (world-atlas) yang sudah diproyeksikan
   plate carrée ke path SVG: x = (lon+180)·10, y = (90−lat)·10 — berkas statis
   /peta/dunia-110m.json di kedua repo (±34 KB gzip), diunduh sekali saat slide
   sejarah pertama tampil. Sumbu x dipadatkan cos(lintang tengah) supaya bentuk
   daratan tidak melebar; lingkaran persebaran dihitung langsung di koordinat
   layar sehingga tetap bulat. */

let petaDunia: Promise<Record<string, string> | null> | null = null;
const muatPeta = () =>
  (petaDunia ??= fetch("/peta/dunia-110m.json").then((r) => (r.ok ? r.json() : null)).catch(() => { petaDunia = null; return null; }));

const MUNCUL = "@keyframes slideVisMuncul{from{opacity:0;transform:translateY(0.4em)}to{opacity:1;transform:none}}";
export const formatTahun = (t: number) => (t < 0 ? `${-t} SM` : t < 1000 ? `${t} M` : String(t));
const DURASI_PER_PERISTIWA = 2000;

function VisualSejarah({ v, ucap, siapkan, aksen }: { v: Extract<Visual, { kind: "sejarah" }>; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const uid = useId().replace(/:/g, "");
  const en = useSlideEn();
  const [peta, setPeta] = useState<Record<string, string> | null>(null);
  useEffect(() => { let hidup = true; void muatPeta().then((p) => { if (hidup) setPeta(p); }); return () => { hidup = false; }; }, []);

  const ev = v.peristiwa;
  const akhir = ev.length - 1;
  /* pos = posisi pecahan di linimasa (0 … jumlah peristiwa − 1). Mulai di ujung
     supaya peta langsung utuh (juga untuk cuplikan/gambar slide).
     [slide-sejarah-langkah-v1] Pengajar maju satu peristiwa per klik: pos
     dianimasikan menuju `tujuan` lalu berhenti, supaya ada waktu menjelaskan. */
  const [pos, setPos] = useState(akhir);
  const posRef = useRef(akhir);
  const [tujuan, setTujuan] = useState<number | null>(null);
  useEffect(() => {
    if (tujuan === null) return;
    let raf = 0; let lalu = performance.now();
    const langkah = (kini: number) => {
      // stempel rAF pertama bisa lebih awal dari performance.now() → dt negatif.
      const dt = Math.max(0, kini - lalu); lalu = kini;
      const p = posRef.current;
      const arah = Math.sign(tujuan - p);
      let n = p + (arah * dt) / DURASI_PER_PERISTIWA;
      if (arah === 0 || (arah > 0 ? n >= tujuan : n <= tujuan)) n = tujuan;
      posRef.current = n; setPos(n);
      if (n === tujuan) setTujuan(null); else raf = requestAnimationFrame(langkah);
    };
    raf = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(raf);
  }, [tujuan]);
  const lompat = (i: number) => { setTujuan(null); posRef.current = i; setPos(i); };
  const gerak = (i: number) => setTujuan(Math.max(0, Math.min(akhir, i)));

  const i0 = Math.max(0, Math.min(akhir, Math.floor(pos + 1e-6)));
  const frac = pos - i0;
  const tahun = i0 >= akhir ? ev[akhir].tahun : ev[i0].tahun + (ev[i0 + 1].tahun - ev[i0].tahun) * frac;
  const kini = ev[i0];
  const tampak = (t: number) => t <= tahun + 0.5;

  const [lon0, lat0, lon1, lat1] = v.fokus;
  const k = Math.cos((((lat0 + lat1) / 2) * Math.PI) / 180);
  const X = (lon: number) => (lon + 180) * 10 * k;
  const Yg = (lat: number) => (90 - lat) * 10;
  const vb = { x: X(lon0), y: Yg(lat1), w: (lon1 - lon0) * 10 * k, h: (lat1 - lat0) * 10 };
  const u = vb.w / 100; // satuan relatif lebar peta
  const semua = peta ? Object.values(peta).join("") : "";
  const negaraAktif = new Set((v.negara || []).filter((n) => tampak(n.tahun)).map((n) => n.id));

  // Patokan langkah = tujuan yang sedang dituju (klik beruntun tetap maju/mundur satu-satu).
  const diUjung = tujuan === null && pos >= akhir - 1e-3;
  const diAwal = tujuan === null ? pos <= 1e-3 : tujuan === 0;
  const berikutnya = () => (diUjung ? lompat(0) : gerak((tujuan ?? Math.floor(pos + 1e-6)) + 1));
  const sebelumnya = () => gerak((tujuan ?? Math.ceil(pos - 1e-6)) - 1);

  return (
    <div className="grid h-full gap-[1.2cqw]" style={{ gridTemplateColumns: "1fr 37%" }}>
      {/* Peta */}
      <div className="relative min-h-0 overflow-hidden" style={{ ...KARTU, background: "#D9EEF3" }}>
        <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" aria-label="Peta persebaran bahasa">
          <style>{`@keyframes denyut-${uid}{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(3.2)}}${MUNCUL}`}</style>
          <defs>
            <radialGradient id={`${uid}-g`}>
              <stop offset="0" stopColor={aksen} stopOpacity="0.62" />
              <stop offset="0.65" stopColor={aksen} stopOpacity="0.42" />
              <stop offset="1" stopColor={aksen} stopOpacity="0" />
            </radialGradient>
            <clipPath id={`${uid}-darat`}><path d={semua} transform={`scale(${k} 1)`} /></clipPath>
          </defs>
          <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="#D9EEF3" />
          {/* Garis lintang/bujur tipis setiap 10° */}
          {Array.from({ length: 37 }, (_, i) => -180 + i * 10).filter((l) => l > lon0 && l < lon1).map((l) => (
            <line key={`b${l}`} x1={X(l)} x2={X(l)} y1={vb.y} y2={vb.y + vb.h} stroke="#C4E2EA" strokeWidth={u * 0.15} />
          ))}
          {Array.from({ length: 19 }, (_, i) => -90 + i * 10).filter((l) => l > lat0 && l < lat1).map((l) => (
            <line key={`l${l}`} y1={Yg(l)} y2={Yg(l)} x1={vb.x} x2={vb.x + vb.w} stroke={l === 0 ? "#AFD5DF" : "#C4E2EA"} strokeWidth={u * (l === 0 ? 0.25 : 0.15)} />
          ))}
          {peta && (
            <g transform={`scale(${k} 1)`}>
              {Object.entries(peta).map(([id, d]) => (
                <path key={id} d={d} fill={negaraAktif.has(id) ? aksen : "#FBF5E6"} fillOpacity={negaraAktif.has(id) ? 0.3 : 1}
                  stroke="#B5A780" strokeWidth={0.6} vectorEffect="non-scaling-stroke" style={{ transition: "fill-opacity .6s, fill .6s" }} />
              ))}
            </g>
          )}
          {/* Persebaran: lingkaran lembut yang dipotong garis pantai */}
          <g clipPath={peta ? `url(#${uid}-darat)` : undefined}>
            {(v.wilayah || []).map((w, i) => (
              <g key={i} transform={`translate(${X(w.lon)} ${Yg(w.lat)})`}>
                <circle r={w.r * 10} fill={`url(#${uid}-g)`}
                  style={{ transform: `scale(${tampak(w.tahun) ? 1 : 0})`, transition: "transform 1.1s cubic-bezier(.2,.8,.2,1)" }} />
              </g>
            ))}
          </g>
          {(v.wilayah || []).filter((w) => w.label).map((w, i) => (
            <text key={i} x={X(w.lon)} y={Yg(w.lat)} textAnchor="middle" fontSize={u * 2.3} fontWeight={800} fontStyle="italic"
              fill="#0B4F4E" stroke="#fff" strokeWidth={u * 0.5} paintOrder="stroke" opacity={tampak(w.tahun) ? 0.9 : 0}
              style={{ transition: "opacity .6s" }}>{w.label}</text>
          ))}
          {/* Rute (mis. pelayaran) digambar bertahap */}
          {(v.rute || []).map((r, i) => {
            const d = r.titik.map(([lo, la], j) => `${j ? "L" : "M"}${X(lo)} ${Yg(la)}`).join("");
            const on = tampak(r.tahun);
            return (
              <g key={i}>
                <path d={d} fill="none" stroke="#B45309" strokeWidth={u * 0.45} strokeLinecap="round" strokeLinejoin="round" pathLength={100}
                  style={{ strokeDasharray: 100, strokeDashoffset: on ? 0 : 100, transition: "stroke-dashoffset 2.2s ease-in-out" }} />
                {r.label && (() => { const [lo, la] = r.di || r.titik[Math.floor(r.titik.length / 2)]; return (
                  <text x={X(lo) + u * 1.2} y={Yg(la)} fontSize={u * 2} fontWeight={700} fill="#92400E" stroke="#fff" strokeWidth={u * 0.45} paintOrder="stroke"
                    opacity={on ? 1 : 0} style={{ transition: "opacity .8s .8s" }}>{r.label}</text>
                ); })()}
              </g>
            );
          })}
          {/* Titik kota/peristiwa */}
          {(v.titik || []).map((t, i) => {
            const on = tampak(t.tahun);
            const baru = on && t.tahun === kini.tahun;
            return (
              <g key={i} transform={`translate(${X(t.lon)} ${Yg(t.lat)})`} opacity={on ? 1 : 0} style={{ transition: "opacity .5s" }}>
                {baru && <circle r={u * 0.9} fill="none" stroke={aksen} strokeWidth={u * 0.3}
                  style={{ animation: `denyut-${uid} 1.4s ease-out infinite`, transformBox: "fill-box", transformOrigin: "center" }} />}
                <circle r={u * (baru ? 0.95 : 0.7)} fill="#fff" stroke={baru ? aksen : "#475569"} strokeWidth={u * 0.3} />
                <text x={u * (t.kiri ? -1.4 : 1.4)} y={u * 0.75} textAnchor={t.kiri ? "end" : "start"} fontSize={u * (baru ? 2.3 : 1.9)} fontWeight={baru ? 800 : 600}
                  fill={baru ? "#0B4F4E" : "#334155"} stroke="#fff" strokeWidth={u * 0.5} paintOrder="stroke">{t.nama}</text>
              </g>
            );
          })}
        </svg>
        {/* Tahun berjalan */}
        <div className="pointer-events-none absolute left-[0.8em] top-[0.6em] rounded-[0.6em] px-[0.7em] py-[0.2em] shadow-sm"
          style={{ background: "rgba(255,255,255,0.92)" }}>
          <div className="text-[0.62em] font-bold uppercase tracking-wider" style={{ color: "#6B7280" }}>{en ? "Year" : "Tahun"}</div>
          <div className="text-[1.5em] font-extrabold leading-none tabular-nums" style={{ color: aksen }}>{formatTahun(Math.round(tahun))}</div>
        </div>
        {!peta && <div className="absolute inset-0 grid place-items-center text-[0.8em]" style={{ color: "#6B7280" }}>{en ? "Loading map…" : "Memuat peta…"}</div>}
        {!!v.stat?.length && (
          <div className="pointer-events-none absolute bottom-[0.6em] left-[0.6em] right-[0.6em] flex flex-wrap gap-[0.4em]">
            {v.stat.slice(0, 3).map((x, i) => (
              <div key={i} className="rounded-[0.6em] px-[0.6em] py-[0.2em] leading-tight shadow-sm" style={{ background: "rgba(255,255,255,0.93)" }}>
                <span className="text-[0.95em] font-extrabold" style={{ color: aksen }}>{x.angka}</span>
                <span className="ml-[0.35em] text-[0.66em] font-semibold" style={{ color: "#4B5563" }}>{x.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Linimasa: tombol Sebelumnya/Berikutnya + daftar peristiwa; yang sedang disorot melebar */}
      <div className="flex min-h-0 flex-col gap-[0.6cqh]">
        <div className="flex shrink-0 items-center gap-[0.5em]">
          <button type="button" onClick={(e) => { e.stopPropagation(); sebelumnya(); }} disabled={diAwal}
            className="inline-flex shrink-0 items-center justify-center rounded-full p-[0.35em] text-[0.8em] shadow-sm transition hover:brightness-95 disabled:opacity-40"
            style={{ background: "#fff", border: `1px solid ${aksen}66`, color: aksen }} aria-label={en ? "Previous event" : "Peristiwa sebelumnya"} title={en ? "Previous" : "Sebelumnya"}>
            <ChevronLeft className="h-[1.1em] w-[1.1em]" />
          </button>
          <button type="button" onClick={(e) => { e.stopPropagation(); berikutnya(); }}
            className="inline-flex shrink-0 items-center gap-[0.4em] rounded-full px-[0.9em] py-[0.3em] text-[0.8em] font-bold text-white shadow-sm transition hover:brightness-110"
            style={{ background: aksen }} aria-label={diUjung ? "Mulai dari peristiwa pertama" : "Peristiwa berikutnya"}>
            {diUjung ? <><RotateCcw className="h-[1em] w-[1em]" /> {en ? "Start over" : "Mulai dari awal"}</>
              : <>{en ? "Next" : "Berikutnya"} <ChevronRight className="h-[1.1em] w-[1.1em]" /></>}
          </button>
          <div className="relative h-[0.3em] min-w-0 flex-1 rounded-full" style={{ background: "#E5E7EB" }}>
            <div className="absolute inset-y-0 left-0 rounded-full" style={{ background: aksen, width: `${akhir ? (pos / akhir) * 100 : 100}%` }} />
          </div>
          <span className="shrink-0 text-[0.7em] font-bold tabular-nums" style={{ color: "#6B7280" }}>{i0 + 1}/{ev.length}</span>
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col gap-[0.35cqh] overflow-hidden">
          {/* garis linimasa */}
          <div className="absolute bottom-[0.6em] left-[0.55em] top-[0.6em] w-[0.14em]" style={{ background: "#E5E7EB" }} />
          {ev.map((p, i) => {
            const ini = i === i0;
            const lewat = i <= pos + 1e-6;
            return (
              // div ber-role, bukan <button>: di dalamnya ada tombol bunyi (button di dalam button = HTML tak sah).
              <div key={i} role="button" tabIndex={0}
                onClick={(e) => { e.stopPropagation(); lompat(i); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); lompat(i); } }}
                className={`relative flex min-h-0 cursor-pointer items-start gap-[0.6em] rounded-[0.6em] text-left transition ${ini ? "shrink-0" : "flex-1"}`}
                style={ini ? { ...KARTU, padding: "0.35em 0.6em 0.45em 0", borderColor: `${aksen}66`, background: `${aksen}0D` } : { padding: "0 0.6em 0 0" }}>
                <span className="relative z-[1] mt-[0.2em] block shrink-0 rounded-full"
                  style={{ width: "1.1em", height: "1.1em", background: lewat ? aksen : "#fff", border: `0.16em solid ${lewat ? aksen : "#CBD5E1"}`,
                    boxShadow: ini ? `0 0 0 0.22em ${aksen}33` : undefined }} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="flex items-baseline gap-[0.5em]">
                    <span className="shrink-0 text-[0.78em] font-extrabold tabular-nums" style={{ color: lewat ? aksen : "#9CA3AF" }}>{formatTahun(p.tahun)}</span>
                    <span className={`min-w-0 text-[0.8em] font-bold ${ini ? "" : "truncate"}`} style={{ color: lewat ? "#111827" : "#9CA3AF" }}>{p.judul}</span>
                  </span>
                  {ini && (p.asli || p.info) && (
                    <span className="mt-[0.3em] block" style={{ animation: "slideVisMuncul .35s ease-out" }}>
                      {p.asli && (
                        <Bunyi teks={p.asli} tr={p.translit} ucap={ucap} siapkan={siapkan}
                          className="mb-[0.25em] inline-flex items-center gap-[0.45em] rounded-[0.5em] px-[0.5em] py-[0.1em]"
                          style={{ background: "#fff", border: `1px solid ${aksen}55` }}>
                          <span className="text-[1.05em] font-bold" style={{ color: "#111827" }}>{p.asli}</span>
                          {p.translit && <span className="text-[0.75em] font-semibold" style={{ color: aksen }}>{p.translit}</span>}
                          {ucap && <Volume2 className="h-[0.9em] w-[0.9em]" style={{ color: aksen, opacity: 0.75 }} />}
                        </Bunyi>
                      )}
                      {p.info && <span className="block text-[0.72em] leading-snug" style={{ color: "#4B5563" }}>{p.info}</span>}
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ── [slide-banding-v1] Perbandingan tata bahasa dengan bahasa Indonesia ─────
   Kiri: daftar aspek + label Sama/Mirip/Beda. Kanan: contoh kalimat kedua bahasa
   berdampingan; kata yang sepadan diberi warna sama sehingga perbedaan urutan
   kata terlihat sekilas. */

const STATUS_EN: Record<BandingStatus, string> = { sama: "Same", mirip: "Similar", beda: "Different" };
const WARNA_STATUS: Record<BandingStatus, { teks: string; latar: string; label: string }> = {
  sama: { teks: "#047857", latar: "#D1FAE5", label: "Sama" },
  mirip: { teks: "#B45309", latar: "#FEF3C7", label: "Mirip" },
  beda: { teks: "#BE123C", latar: "#FFE4E6", label: "Beda" },
};
const WARNA_PADANAN = ["#0E7C7B", "#C2410C", "#7C3AED", "#2563EB", "#DB2777", "#65A30D", "#0891B2"];
const IKON_STATUS: Record<BandingStatus, typeof Check> = { sama: Equal, mirip: Shuffle, beda: X };

function Token({ t, sisi, ucap, siapkan, nyala = false }: { t: BandingToken; sisi: "id" | "target"; ucap?: Ucap; siapkan?: (t: string) => void; nyala?: boolean }) {
  const w = t.g ? WARNA_PADANAN[(t.g - 1) % WARNA_PADANAN.length] : "#9CA3AF";
  const target = sisi === "target";
  const isi = (
    <>
      {t.tr && <span className="text-[0.85em] font-bold" style={{ color: w }}>{t.tr}</span>}
      <span className={`${target ? "text-[2.1em]" : "text-[1.55em]"} font-extrabold leading-tight`} style={{ color: "#111827" }}>{t.t}</span>
      {t.arti && <span className="text-[0.75em] font-medium" style={{ color: "#6B7280" }}>{t.arti}</span>}
    </>
  );
  const gaya: React.CSSProperties = t.g
    ? { background: `${w}14`, border: `0.13em solid ${w}`, borderBottomWidth: "0.3em" }
    : { background: "#F9FAFB", border: "0.13em dashed #CBD5E1", borderBottomWidth: "0.3em" };
  // [slide-banding-karaoke-v1] Kata yang sedang dibaca TTS + padanan Indonesianya menyala bersamaan.
  if (nyala) Object.assign(gaya, { background: `${w}38`, boxShadow: `0 0 0 0.22em ${w}66, 0 0.4em 0.9em ${w}40`, transform: "translateY(-0.14em) scale(1.06)" });
  gaya.transition = "transform .15s ease-out, box-shadow .15s ease-out, background .15s ease-out";
  // [slide-banding-2baris-v1] Satu bahasa = satu baris; kata tak pernah turun ke baris berikutnya.
  const kelas = "flex min-w-[3em] shrink-0 flex-col items-center whitespace-nowrap rounded-[0.7em] px-[0.8em] py-[0.3em] leading-tight";
  const data = { "data-sisi": sisi, "data-g": t.g ?? "" };
  return target && ucap ? (
    <span {...data} className="inline-flex"><Bunyi teks={t.t} ucap={ucap} siapkan={siapkan} className={kelas} style={gaya}>{isi}</Bunyi></span>
  ) : <span {...data} className={kelas} style={gaya}>{isi}</span>;
}

/** Garis lengkung dari kata Indonesia ke padanannya — urutan yang bersilang langsung terlihat. */
function useGarisPadanan(kotak: React.RefObject<HTMLDivElement | null>, kunci: unknown) {
  const [garis, setGaris] = useState<Array<{ d: string; w: string }>>([]);
  useLayoutEffect(() => {
    const el = kotak.current;
    if (!el) return;
    const hitung = () => {
      const b = el.getBoundingClientRect();
      const ambil = (sisi: string) => {
        const m = new Map<string, DOMRect>();
        el.querySelectorAll<HTMLElement>(`[data-sisi="${sisi}"]`).forEach((n) => { if (n.dataset.g) m.set(n.dataset.g, n.getBoundingClientRect()); });
        return m;
      };
      const atas = ambil("id"); const bawah = ambil("target");
      const out: Array<{ d: string; w: string }> = [];
      atas.forEach((r1, g) => {
        const r2 = bawah.get(g); if (!r2) return;
        const x1 = r1.left + r1.width / 2 - b.left, y1 = r1.bottom - b.top + 2;
        const x2 = r2.left + r2.width / 2 - b.left, y2 = r2.top - b.top - 2;
        const my = (y1 + y2) / 2;
        out.push({ d: `M${x1} ${y1} C${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`, w: WARNA_PADANAN[(Number(g) - 1) % WARNA_PADANAN.length] });
      });
      setGaris(out);
    };
    hitung();
    const ro = new ResizeObserver(hitung);
    ro.observe(el);
    return () => ro.disconnect();
  }, [kotak, kunci]);
  return garis;
}

/* [slide-banding-bentuk-v1] Owner 8 Des 2026 (Italia A1.1 di Meet): aspek seperti konjugasi & jamak butuh
   PERBANDINGAN BENTUK, bukan satu kalimat — "saya/kamu/dia berbicara → parlo/parli/parla", "satu/dua kucing →
   un gatto/due gatti". Baris `bentuk` per aspek; bagian yang berubah di tiap sisi diwarnai otomatis (kata yang
   sama di semua bentuk dibiarkan abu-abu, akhiran/awalan yang berbeda menyala). `k` = kelompok yang dibandingkan
   (mis. kucing vs rumah), tiap kelompok satu kolom. Berlaku semua bahasa (data di dek, renderer satu). */
type Potong = Array<{ t: string; s: boolean }>;
function bedaBentuk(teks: string[]): Potong[] {
  const kata = teks.map((x) => x.split(/(\s+)/).filter((w) => w !== ""));
  const MARK = /\p{M}/u;
  return kata.map((ws, i) => {
    const lain = kata.filter((_, j) => j !== i).map((w) => w.filter((x) => x.trim()));
    if (!lain.length) return ws.map((w) => ({ t: w, s: false }));
    const out: Potong = [];
    for (const w of ws) {
      if (!w.trim() || lain.every((l) => l.includes(w))) { out.push({ t: w, s: false }); continue; }
      const c = Array.from(w);
      let pre = 0, suf = 0;
      for (const l of lain) for (const x of l) {
        const d = Array.from(x);
        let p = 0; while (p < c.length && p < d.length && c[p] === d[p]) p++;
        let q = 0; while (q < c.length && q < d.length && c[c.length - 1 - q] === d[d.length - 1 - q]) q++;
        // Bagian sama baru dihitung kalau berarti: kata lain utuh jadi awalan/akhiran (朋友 → 朋友们, كِتَاب → اَلْكِتَاب),
        // atau ≥3 huruf dan ≥ separuh kata (parl-o, kaw-ę). Kata ganti أَنَا/أَنْتَ & "every day"/"yesterday" tetap utuh.
        const layak = (n: number, ujung: string[]) => ((n === d.length || n === c.length) && n >= 1) || (ujung.filter((h) => !MARK.test(h)).length >= 3 && n * 2 >= c.length);
        if (layak(p, c.slice(0, p))) pre = Math.max(pre, p);
        if (layak(q, c.slice(c.length - q))) suf = Math.max(suf, q);
      }
      if (!pre && !suf) { out.push({ t: w, s: true }); continue; }
      if (pre >= suf) {
        if (pre >= c.length) { out.push({ t: w, s: false }); continue; }
        let b = pre; while (b < c.length && MARK.test(c[b])) b++;
        out.push({ t: c.slice(0, b).join(""), s: false }, { t: c.slice(b).join(""), s: true });
      } else {
        if (suf >= c.length) { out.push({ t: w, s: false }); continue; }
        let b = c.length - suf; while (b < c.length && MARK.test(c[b])) b++;
        out.push({ t: c.slice(0, b).join(""), s: true }, { t: c.slice(b).join(""), s: false });
      }
    }
    return out.filter((x) => x.t);
  });
}

function TeksBeda({ p, w, dasar }: { p: Potong; w: string; dasar: string }) {
  return <>{p.map((x, i) => x.s
    ? <span key={i} className="rounded-[0.2em]" style={{ color: w, background: `${w}1F`, boxShadow: `0 0 0 0.06em ${w}1F` }}>{x.t}</span>
    : <span key={i} style={{ color: dasar }}>{x.t}</span>)}</>;
}

function TabelBentuk({ bentuk, bahasa, ucap, siapkan, en }: { bentuk: BandingBentuk[]; bahasa: string; ucap?: Ucap; siapkan?: (t: string) => void; en: boolean }) {
  const grup: BandingBentuk[][] = [];
  const kunci: Array<number | undefined> = [];
  bentuk.forEach((b) => {
    const i = kunci.indexOf(b.k);
    if (i < 0) { kunci.push(b.k); grup.push([b]); } else grup[i].push(b);
  });
  return (
    <div className="grid shrink-0 gap-[1.2em] rounded-[0.7em] px-[0.9em] py-[0.5em]"
      style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", gridTemplateColumns: `repeat(${grup.length}, minmax(0,1fr))` }}>
      {grup.map((g, gi) => {
        const pid = bedaBentuk(g.map((x) => x.id));
        const pt = bedaBentuk(g.map((x) => x.t));
        const ptr = g.every((x) => x.tr) ? bedaBentuk(g.map((x) => x.tr!)) : null;
        return (
          <div key={gi} className="grid min-w-0 items-center gap-x-[0.7em] gap-y-[0.2em]" style={{ gridTemplateColumns: "auto auto minmax(0,1fr)" }}>
            <span className="text-[0.6em] font-bold uppercase tracking-wider" style={{ color: "#9CA3AF" }}>{en ? "Indonesian" : "Indonesia"}</span>
            <span />
            <span className="truncate text-[0.6em] font-bold uppercase tracking-wider" style={{ color: "#9CA3AF" }}>{bahasa}</span>
            {g.map((x, i) => {
              const w = WARNA_PADANAN[i % WARNA_PADANAN.length];
              return (
                <Fragment key={i}>
                  <span className="whitespace-nowrap text-[0.92em] font-semibold"><TeksBeda p={pid[i]} w={w} dasar="#6B7280" /></span>
                  <span className="text-[0.8em]" style={{ color: "#CBD5E1" }}>→</span>
                  <Bunyi teks={x.t} tr={x.tr} ucap={ucap} siapkan={siapkan} className="flex min-w-0 items-baseline gap-[0.5em] rounded-[0.4em] px-[0.25em]">
                    <span dir="auto" className="whitespace-nowrap text-[1.15em] font-extrabold leading-snug"><TeksBeda p={pt[i]} w={w} dasar="#111827" /></span>
                    {x.tr && <span className="whitespace-nowrap text-[0.74em] font-semibold">{ptr ? <TeksBeda p={ptr[i]} w={w} dasar="#9CA3AF" /> : <span style={{ color: "#9CA3AF" }}>{x.tr}</span>}</span>}
                  </Bunyi>
                </Fragment>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/** [slide-satu-baris-v1] Teks contoh satu baris; kalau tak muat lebar kotaknya hurufnya mengecil
 *  (min 45%) — tak lagi dipecah di tengah kata ("cucin|a", "spag|hetti"). */
function SatuBaris({ children, className = "", style, dir }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; dir?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [k, setK] = useState(1);
  const [, ukurUlang] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth + 1 && k > 0.45) setK((x) => Math.max(0.45, +(x - 0.07).toFixed(2)));
  });
  useEffect(() => {
    const p = ref.current?.parentElement;
    if (!p) return;
    let lebar = p.clientWidth;
    const ro = new ResizeObserver(() => { if (p.clientWidth !== lebar) { lebar = p.clientWidth; setK(1); } });
    ro.observe(p);
    // [vokal-ubin-tumpuk-v1] Font web yang baru selesai dimuat mengubah lebar kata → ukur lagi.
    const font = () => { setK(1); ukurUlang((n) => n + 1); };
    document.fonts?.addEventListener?.("loadingdone", font);
    return () => { ro.disconnect(); document.fonts?.removeEventListener?.("loadingdone", font); };
  }, []);
  return (
    <span ref={ref} dir={dir} className={`block max-w-full whitespace-nowrap text-center [overflow-x:clip] ${className}`} style={style}>
      <span style={{ fontSize: `${k}em` }}>{children}</span>
    </span>
  );
}

function VisualBanding({ v, ucap, siapkan, aksen }: { v: Extract<Visual, { kind: "banding" }>; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const en = useSlideEn();
  const lbl = (k: keyof typeof WARNA_STATUS) => (en ? STATUS_EN[k] : WARNA_STATUS[k].label);
  const [pilih, setPilih] = useState(0);
  const r = v.rows[Math.min(pilih, v.rows.length - 1)];
  const kotak = useRef<HTMLDivElement>(null);
  const isiKotak = useRef<HTMLDivElement>(null);
  // [slide-banding-muat-v1] Kalimat panjang (mis. Jepang 3 kata besar) turun 2 baris lalu meluber
  // menindih ringkasan & tips — perkecil skala contoh sampai tingginya muat di kotak.
  const [skala, setSkala] = useState(1);
  useLayoutEffect(() => { setSkala(1); }, [pilih]);
  useLayoutEffect(() => {
    const el = kotak.current, isi = isiKotak.current;
    if (!el || !isi) return;
    // [slide-banding-2baris-v1] Baris tak lagi membungkus → muat LEBAR juga diperiksa.
    const luber = isi.offsetHeight > el.clientHeight + 1 || isi.scrollWidth > el.clientWidth + 1;
    if (luber && skala > 0.4) setSkala((s) => Math.max(0.4, +(s - 0.06).toFixed(2)));
  }, [skala, pilih]);
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    let lebar = el.clientWidth, tinggi = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === lebar && el.clientHeight === tinggi) return;
      lebar = el.clientWidth; tinggi = el.clientHeight;
      setSkala(1);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const garis = useGarisPadanan(kotak, `${pilih}:${skala}`);
  const st = WARNA_STATUS[r.status];
  const hitung = (s: BandingStatus) => v.rows.filter((x) => x.status === s).length;
  const kalimat = r.teks || r.target.map((t) => t.t).join(/[　-鿿가-힯]/.test(r.target[0]?.t || "") ? "" : " ");
  // [slide-banding-rtl-v1] Aksara Arab/Ibrani: kata pertama di KANAN (urutan baca), garis padanan ikut posisi aslinya.
  const rtl = r.target.some((t) => /[\u0590-\u08FF]/.test(t.t));
  /* [slide-banding-karaoke-v1] Owner 3 Des 2026: "Dengar" = karaoke — kata target yang sedang
     dibaca menyala, padanan Indonesianya (warna/g sama) ikut menyala. TTS tak memberi waktu per
     kata, jadi posisinya diperkirakan dari progres audio dibagi panjang huruf tiap kata. */
  const [baca, setBaca] = useState<number | null>(null);
  const putaran = useRef(0);
  useEffect(() => { putaran.current++; setBaca(null); }, [pilih]);
  useEffect(() => () => { putaran.current++; }, []);
  const dengar = () => {
    if (!ucap) return;
    const ke = ++putaran.current;
    setBaca(null);
    const bobot = r.target.map((t) => Array.from(t.t.replace(/[^\p{L}\p{N}]/gu, "")).length + 1);
    const total = bobot.reduce((x, y) => x + y, 0) || 1;
    void Promise.resolve(ucap(kalimat)).then((h) => {
      if (h !== "ok" || ke !== putaran.current) return;
      const a = audioEbookAktif();
      if (!a) return;
      const src = a.src;
      const langkah = () => {
        if (ke !== putaran.current) return;
        if (a.src !== src || a.ended || a.paused) { setBaca(null); return; }
        if (a.duration && Number.isFinite(a.duration)) {
          const sampai = (a.currentTime / a.duration) * total;
          let c = 0, k = 0;
          for (let i = 0; i < bobot.length; i++) { k = i; c += bobot[i]; if (c >= sampai) break; }
          setBaca(k);
        }
        requestAnimationFrame(langkah);
      };
      requestAnimationFrame(langkah);
    });
  };
  const gBaca = baca == null ? null : r.target[baca]?.g ?? null;
  return (
    <div className="grid h-full gap-[1.2cqw]" style={{ gridTemplateColumns: "36% 1fr" }}>
      <style>{MUNCUL}</style>
      <div className="flex min-h-0 flex-col gap-[0.5cqh]">
        <div className="flex shrink-0 gap-[0.4em] text-[0.7em] font-bold">
          {(["sama", "mirip", "beda"] as BandingStatus[]).map((s) => (
            <span key={s} className="rounded-full px-[0.7em] py-[0.15em]" style={{ background: WARNA_STATUS[s].latar, color: WARNA_STATUS[s].teks }}>
              {hitung(s)} {lbl(s).toLowerCase()}
            </span>
          ))}
        </div>
        {v.rows.map((x, i) => {
          const s = WARNA_STATUS[x.status];
          const Ikon = IKON_STATUS[x.status];
          const ini = i === pilih;
          return (
            <button key={i} type="button" onClick={(e) => { e.stopPropagation(); setPilih(i); }} data-varian={ini ? undefined : i}
              className="flex min-h-0 flex-1 items-center gap-[0.6em] px-[0.8em] text-left transition"
              style={{ ...KARTU, borderLeft: `0.35em solid ${s.teks}`, ...(ini ? { background: s.latar, boxShadow: `0 0 0 0.14em ${s.teks}` } : null) }}>
              <span className="grid h-[1.6em] w-[1.6em] shrink-0 place-items-center rounded-full" style={{ background: s.latar, color: s.teks }}>
                <Ikon className="h-[0.95em] w-[0.95em]" />
              </span>
              <span className="min-w-0 flex-1 truncate text-[0.88em] font-bold" style={{ color: "#111827" }}>{x.aspek}</span>
              <span className="shrink-0 text-[0.66em] font-extrabold uppercase tracking-wider" style={{ color: s.teks }}>{lbl(x.status)}</span>
            </button>
          );
        })}
      </div>

      <div key={pilih} className="sv-anim flex min-h-0 flex-col gap-[0.9cqh] p-[1.3cqw]" style={{ ...KARTU, borderTop: `0.3em solid ${st.teks}`, animation: "slideVisMuncul .3s ease-out" }}>
        <div className="flex items-center gap-[0.6em]">
          <span className="rounded-full px-[0.7em] py-[0.1em] text-[0.72em] font-extrabold uppercase tracking-wider" style={{ background: st.latar, color: st.teks }}>{lbl(r.status)}</span>
          <span className="text-[1.1em] font-extrabold" style={{ color: "#111827" }}>{r.aspek}</span>
        </div>
        <p className="text-[0.88em] leading-snug" style={{ color: "#374151" }}>{r.ringkas}</p>

        <div ref={kotak} className="relative flex min-h-0 flex-1 flex-col justify-center overflow-hidden">
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            {garis.map((l, i) => (
              <path key={i} d={l.d} fill="none" stroke={l.w} strokeWidth={2.5} strokeDasharray="5 4" strokeLinecap="round" opacity={0.75} />
            ))}
          </svg>
          <div ref={isiKotak} className="flex flex-col" style={{ fontSize: `${skala}em`, gap: `${9 * skala}cqh` }}>
          <div className="flex items-center gap-[1em]">
            <span className="w-[5.5em] shrink-0 text-[0.66em] font-bold uppercase leading-tight tracking-wider" style={{ color: "#6B7280" }}>{en ? "Indonesian" : "Bahasa Indonesia"}</span>
            <div className="flex flex-nowrap items-end gap-[0.6em]">{r.id.map((t, i) => <Token key={i} t={t} sisi="id" nyala={gBaca != null && t.g === gBaca} />)}</div>
          </div>
          <div className="flex items-center gap-[1em]">
            <span className="flex w-[5.5em] shrink-0 flex-col items-start gap-[0.4em] text-[0.66em] font-bold uppercase leading-tight tracking-wider" style={{ color: aksen }}>
              {v.bahasa}
              {ucap && (
                <button type="button" data-ucap={kalimat} onClick={(e) => { e.stopPropagation(); dengar(); }} onMouseEnter={() => siapkan?.(kalimat)}
                  className="inline-flex items-center gap-[0.3em] rounded-full px-[0.7em] py-[0.2em] text-white normal-case tracking-normal" style={{ background: aksen }}>
                  <Volume2 className="h-[1.1em] w-[1.1em]" /> {en ? "Listen" : "Dengar"}
                </button>
              )}
            </span>
            <div dir={rtl ? "rtl" : undefined} className="flex flex-nowrap items-end gap-[0.6em]">{r.target.map((t, i) => <Token key={i} t={t} sisi="target" ucap={ucap} siapkan={siapkan} nyala={i === baca} />)}</div>
          </div>
          </div>
        </div>
        {r.bentuk && r.bentuk.length > 0 && <TabelBentuk bentuk={r.bentuk} bahasa={v.bahasa} ucap={ucap} siapkan={siapkan} en={en} />}
        {r.catatan && (
          <p className="shrink-0 rounded-[0.7em] px-[0.9em] py-[0.45em] text-[0.8em] leading-snug" style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", color: "#475569" }}>
            {r.catatan}
          </p>
        )}
      </div>
    </div>
  );
}

/* ── [slide-alfabet-v1] Abjad: satu ubin per huruf, klik = pop-up contoh kata ── */

const WARNA_TANDA = "#E11D48";

/* [slide-alfabet-aksara-v1] Aksara Arab/Ibrani dibaca kanan → kiri. */
const RTL = /[֐-ࣿ]/;
/* Aksara bertanda vokal di atas/bawah (Jawa, Khmer, Lao, Burma) butuh baris lebih longgar supaya tak menabrak romanisasi. */
const AKSARA_TINGGI = /[\uA980-\uA9DF\u1780-\u17FF\u0E80-\u0EFF\u1000-\u109F]/;
const longgar = (t: string): React.CSSProperties | undefined => (AKSARA_TINGGI.test(t) ? { lineHeight: 1.9, paddingBottom: "0.45em" } : undefined);

/** Label bawaan visual; dek BIPA (`ui: "en"`) memakai bahasa Inggris. */
const LABEL = {
  id: { klik: "Klik huruf untuk melihat contoh kata", beda: "bunyinya beda dari bahasa Indonesia", dibaca: "dibaca", khas: "Bunyi khas", contoh: "Contoh kata",
    dengar: "Dengar", tutup: "Tutup", bentuk: "Bentuk", bisu: "tidak dibaca", vokal: "Vokal murni", vokalKet: "pendek & jelas, persis bahasa Indonesia", seperti: "seperti" },
  en: { klik: "Click a letter to see example words", beda: "sounds different from English", dibaca: "sounds like", khas: "Special sound", contoh: "Example words",
    dengar: "Listen", tutup: "Close", bentuk: "Forms", bisu: "silent", vokal: "Pure vowels", vokalKet: "short & clear, always the same sound", seperti: "like" },
};
/** [slide-terjemah-en-v2] Dek pelajar Indonesia yang diterjemahkan ke English: label English,
 *  tapi pembandingnya tetap bahasa Indonesia (tanda di ubin = beda dari Indonesia). */
function pilihLabel(ui: "en" | undefined, en: boolean) {
  if (ui === "en") return LABEL.en;
  if (!en) return LABEL.id;
  return { ...LABEL.en, beda: "sounds different from Indonesian", vokalKet: "short & clear, just like in Indonesian" };
}

/** Huruf besar + kecil untuk ubin. Aksara tanpa huruf kapital (Arab, Devanagari, …) cukup sekali;
 *  digraf ditulis "Ch ch" / "Dzs dzs". Georgia: toUpperCase() memberi Mtavruli yang tak dipakai
 *  dalam tulisan sehari-hari, jadi Mkhedruli tetap tampil sekali. */
function bentukKapital(h: string, besarTetap?: string): { besar: string; kecil: string | null } {
  // [slide-alfabet-aksara-v1] `besar` = kapital eksplisit (Turki: i → İ, ı → I — toUpperCase() bawaan salah).
  if (besarTetap) return { besar: besarTetap, kecil: h };
  if (/[Ⴀ-ჿᲐ-Ჿ]/.test(h)) return { besar: h, kecil: null };
  const kecil = h.toLowerCase();
  const [c0, ...sisa] = Array.from(kecil);
  // [slide-alfabet-v1] ß → "SS" kalau di-toUpperCase(); pakai kapital ẞ.
  const besar = (c0 === "ß" ? "ẞ" : (c0 || "").toUpperCase()) + sisa.join("");
  return besar === kecil ? { besar: kecil, kecil: null } : { besar, kecil };
}

function VisualAlfabet({ v, ucap, siapkan, aksen }: { v: Extract<Visual, { kind: "alfabet" }>; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const [buka, setBuka] = useState<number | null>(null);
  const L = pilihLabel(v.ui, useSlideEn());
  const n = v.huruf.length;
  // Abjad panjang (Ceko 42, Hungaria 44, Georgia 33) tetap muat tanpa gulir.
  const kolom = n > 40 ? 11 : n > 30 ? 10 : n > 24 ? 9 : n > 16 ? 8 : 6;
  const h = buka === null ? null : v.huruf[buka];
  const rtl = v.huruf.some((x) => RTL.test(x.huruf));
  // Huruf berdiakritik yang berdiri sendiri di abjad (č, ö, å, ñ, …) tak boleh dilebur ke huruf dasarnya saat disorot.
  const tetap = new Set(v.huruf.map((x) => x.huruf.toLowerCase().normalize("NFC")).filter((x) => x.normalize("NFD") !== x));
  const suara = (x: { ucap?: string; nama: string }) => x.ucap || x.nama;

  // Selama pop-up terbuka: Esc menutup pop-up (bukan slideshow), panah = huruf sebelum/sesudahnya.
  useEffect(() => {
    if (buka === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); setBuka(null); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.stopImmediatePropagation(); e.preventDefault();
        setBuka((b) => (b === null ? b : (b + (e.key === "ArrowRight" ? 1 : -1) + n) % n));
      }
    };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [buka, n]);

  // Buka huruf = namanya langsung dibunyikan (tulisan asli kalau ada `ucap`).
  const pilih = (i: number) => { setBuka(i); ucap?.(suara(v.huruf[i])); };
  const geser = (d: number) => (e: React.MouseEvent) => { e.stopPropagation(); pilih((buka! + d + n) % n); };
  const hb = h ? bentukKapital(h.huruf, h.besar) : null;

  return (
    <div className="relative flex h-full flex-col gap-[0.8cqh]">
      <style>{MUNCUL + "@keyframes alfabetPop{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}"}</style>
      <div className="flex shrink-0 items-center gap-[1.2em] text-[0.72em] font-semibold" style={{ color: "#6B7280" }}>
        <span>{L.klik}</span>
        <span className="inline-flex items-center gap-[0.4em]">
          <span className="h-[0.8em] w-[0.8em] rounded-full" style={{ background: WARNA_TANDA }} /> {v.ket || L.beda}
        </span>
      </div>
      <div dir={rtl ? "rtl" : undefined} className="grid min-h-0 flex-1 gap-[0.7cqw]" style={{ gridTemplateColumns: `repeat(${kolom}, minmax(0,1fr))`, gridAutoRows: "1fr" }}>
        {v.huruf.map((x, i) => {
          const beda = !!x.tanda;
          const w = beda ? WARNA_TANDA : aksen;
          const k = bentukKapital(x.huruf, x.besar);
          return (
            <button key={i} type="button" onMouseEnter={() => siapkan?.(suara(x))}
              onClick={(e) => { e.stopPropagation(); pilih(i); }}
              className="relative flex min-h-0 flex-col items-center justify-center rounded-[0.8em] leading-none transition hover:-translate-y-[2px] hover:shadow-lg"
              style={{ background: beda ? "#FFF1F2" : "#fff", border: `1px solid ${beda ? "#FECDD3" : "#E5E7EB"}`, borderBottom: `0.28em solid ${w}`,
                animation: `slideVisMuncul .35s ease-out ${i * 18}ms both`, ...(buka === i ? { boxShadow: `0 0 0 0.16em ${w}` } : null) }}>
              {beda && <span className="absolute right-[0.4em] top-[0.4em] h-[0.5em] w-[0.5em] rounded-full" style={{ background: WARNA_TANDA }} />}
              <span dir="auto" className={`${kolom > 9 ? "text-[1.75em]" : "text-[2.1em]"} font-extrabold`} style={{ color: k.kecil ? "#111827" : w }}>
                {k.besar}{k.kecil && <span className="ml-[0.04em] text-[0.7em] font-bold" style={{ color: w }}>{k.kecil}</span>}
              </span>
              <span dir="ltr" className="mt-[0.35em] max-w-full truncate px-[0.3em] text-[0.74em] font-semibold" style={{ color: "#4B5563" }}>{x.nama}</span>
            </button>
          );
        })}
      </div>

      {h && hb && (
        <div className="absolute inset-0 z-10 grid place-items-center rounded-[0.8em]" style={{ background: "rgba(15,23,42,0.35)", backdropFilter: "blur(2px)" }}
          onClick={(e) => { e.stopPropagation(); setBuka(null); }}>
          <div key={buka} className="relative flex w-[78%] max-w-full gap-[2cqw] p-[1.8cqw]" onClick={(e) => e.stopPropagation()}
            style={{ ...KARTU, background: "#fff", borderTop: `0.35em solid ${h.tanda ? WARNA_TANDA : aksen}`, boxShadow: "0 1.2cqw 3cqw rgba(15,23,42,0.25)", animation: "alfabetPop .22s ease-out" }}>
            <button type="button" aria-label={L.tutup} onClick={(e) => { e.stopPropagation(); setBuka(null); }}
              className="absolute right-[0.6em] top-[0.6em] grid h-[1.8em] w-[1.8em] place-items-center rounded-full hover:bg-gray-100" style={{ color: "#6B7280" }}>
              <X className="h-[1.1em] w-[1.1em]" />
            </button>
            <div className="flex w-[30%] shrink-0 flex-col items-center justify-center rounded-[0.8em] py-[1em] text-center"
              style={{ background: h.tanda ? "#FFF1F2" : `${aksen}12` }}>
              <span dir="auto" className="text-[4.6em] font-extrabold leading-none" style={{ color: hb.kecil ? "#111827" : h.tanda ? WARNA_TANDA : aksen }}>
                {hb.besar}{hb.kecil && <span className="text-[0.6em]" style={{ color: h.tanda ? WARNA_TANDA : aksen }}>{hb.kecil}</span>}
              </span>
              {h.bentuk && (
                <span className="mt-[1em] text-[0.72em] font-semibold" style={{ color: "#6B7280" }}>
                  {L.bentuk}: <span dir="rtl" className="text-[1.5em] font-bold" style={{ color: "#374151" }}>{h.bentuk}</span>
                </span>
              )}
              <span className="mt-[0.4em] text-[1.25em] font-extrabold" style={{ color: "#111827" }}>{h.nama}</span>
              {h.baca && <span className="px-[0.5em] text-[0.82em]" style={{ color: "#6B7280" }}>{L.dibaca} “{h.baca}”</span>}
              {ucap && (
                <button type="button" onMouseEnter={() => siapkan?.(suara(h))} onClick={(e) => { e.stopPropagation(); ucap(suara(h)); }}
                  className="mt-[0.7em] inline-flex items-center gap-[0.35em] rounded-full px-[0.9em] py-[0.25em] text-[0.8em] font-bold text-white" style={{ background: aksen }}>
                  <Volume2 className="h-[1.1em] w-[1.1em]" /> {L.dengar}
                </button>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-[0.7em] pr-[1.5em]">
              {h.tanda && (
                <span className="self-start rounded-full px-[0.8em] py-[0.15em] text-[0.72em] font-extrabold uppercase tracking-wider" style={{ background: "#FFE4E6", color: "#BE123C" }}>
                  {L.khas} · {h.tanda}
                </span>
              )}
              {h.info && <p className="text-[0.9em] leading-snug" style={{ color: "#374151" }}>{h.info}</p>}
              <div className="text-[0.7em] font-bold uppercase tracking-wider" style={{ color: "#9CA3AF" }}>{L.contoh}</div>
              <div dir={rtl ? "rtl" : undefined} className="grid gap-[0.6em]" style={{ gridTemplateColumns: `repeat(${Math.min(h.contoh.length, 3) || 1}, minmax(0,1fr))` }}>
                {h.contoh.map((c, ci) => (
                  <Bunyi key={ci} teks={c.kata} ucap={ucap} siapkan={siapkan}
                    className="flex flex-col items-center rounded-[0.8em] px-[0.6em] py-[0.7em] text-center leading-tight"
                    style={{ background: "#F9FAFB", border: "1px solid #E5E7EB" }}>
                    {c.ikon && <span className="text-[2em] leading-none">{c.ikon}</span>}
                    <span dir="auto" className="mt-[0.3em] text-[1.25em] font-extrabold" style={{ color: "#111827", ...longgar(c.kata) }}>
                      <Sorot kata={c.kata} sorot={h.sorot || [h.huruf]} tetap={tetap} warna={h.tanda ? WARNA_TANDA : aksen} garis />
                    </span>
                    {c.baca && <span dir="ltr" className="text-[0.82em] font-bold" style={{ color: h.tanda ? WARNA_TANDA : aksen }}>“{c.baca}”</span>}
                    <span dir="ltr" className="text-[0.8em]" style={{ color: "#6B7280" }}>{c.arti}</span>
                    {ucap && <Volume2 className="mt-[0.3em] h-[0.9em] w-[0.9em]" style={{ color: "#9CA3AF" }} />}
                  </Bunyi>
                ))}
              </div>
              <div className="mt-auto flex items-center justify-between pt-[0.3em] text-[0.75em] font-semibold" style={{ color: "#6B7280" }}>
                <button type="button" onClick={geser(-1)} className="inline-flex items-center gap-[0.2em] rounded-full px-[0.6em] py-[0.2em] hover:bg-gray-100">
                  <ChevronLeft className="h-[1.1em] w-[1.1em]" /> {bentukKapital(v.huruf[(buka! - 1 + n) % n].huruf, v.huruf[(buka! - 1 + n) % n].besar).besar}
                </button>
                <span>{buka! + 1} / {n}</span>
                <button type="button" onClick={geser(1)} className="inline-flex items-center gap-[0.2em] rounded-full px-[0.6em] py-[0.2em] hover:bg-gray-100">
                  {bentukKapital(v.huruf[(buka! + 1) % n].huruf, v.huruf[(buka! + 1) % n].besar).besar} <ChevronRight className="h-[1.1em] w-[1.1em]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── [slide-bunyi-v1] Vokal murni + bunyi khas ──────────────────────────── */

const WARNA_VOKAL = ["#E11D48", "#EA580C", "#16A34A", "#2563EB", "#7C3AED"];
// Tilde ikut dilebur (Vietnam ũ = u + nada); ñ/ã yang berdiri sendiri dijaga lewat `tetap`.
const tanpaAksen = (c: string) => c.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").toLowerCase();

/** Potong `kata` jadi bagian biasa/tersorot: potongan `sorot` terpanjang dicocokkan dulu (rr sebelum r).
 *  Aksen dilebur (á = a), kecuali huruf di `tetap` — huruf berdiakritik yang berdiri sendiri (č ≠ c, ä ≠ a). */
function potongSorot(kata: string, sorot: string[], tetap?: Set<string>): Array<{ t: string; s: boolean }> {
  const lebur = (c: string) => {
    const k = c.toLowerCase().normalize("NFC");
    if (tetap?.has(k)) return k;
    if (!tetap?.size) return tanpaAksen(c);
    // Huruf bertanda nada di atas huruf khas (Vietnam ế = ê + nada) tetap dihitung huruf khas itu.
    const d = Array.from(k.normalize("NFD"));
    let pas = "";
    for (const t of tetap) {
      const td = Array.from(t.normalize("NFD"));
      if (td[0] === d[0] && td.slice(1).every((m) => d.includes(m)) && td.length > Array.from(pas.normalize("NFD")).length) pas = t;
    }
    return pas || tanpaAksen(c);
  };
  const huruf = Array.from(kata.normalize("NFC"));
  const dasar = huruf.map(lebur);
  const pola = [...sorot].map((x) => Array.from(x.normalize("NFC")).map(lebur)).sort((a, b) => b.length - a.length);
  const kena = huruf.map(() => false);
  for (let i = 0; i < huruf.length;) {
    const p = pola.find((q) => q.length && q.every((c, k) => dasar[i + k] === c));
    if (p) { for (let k = 0; k < p.length; k++) kena[i + k] = true; i += p.length; }
    else i++;
  }
  // [slide-alfabet-aksara-v1] Matra Devanagari/Bangla menempel di konsonannya — browser tak bisa mewarnai
  // separuh gugus aksara, jadi yang disorot satu gugus utuh (कु, মা), bukan matra-nya saja.
  const gugus: string[][] = typeof Intl !== "undefined" && "Segmenter" in Intl
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(huruf.join("")), (g) => Array.from(g.segment))
    : huruf.map((c) => [c]);
  const out: Array<{ t: string; s: boolean }> = [];
  let i = 0;
  for (const g of gugus) {
    const s = g.some((_, k) => kena[i + k]);
    i += g.length;
    const last = out[out.length - 1];
    if (last && last.s === s) last.t += g.join(""); else out.push({ t: g.join(""), s });
  }
  return out;
}

/** Huruf berdiakritik yang disebut di daftar (ä, ø, č, …) — tak dilebur ke huruf dasarnya. */
function hurufTetap(daftar: string[]): Set<string> {
  return new Set(daftar.flatMap((x) => Array.from(x.toLowerCase().normalize("NFC"))).filter((c) => c.normalize("NFD") !== c));
}

/** Huruf yang sedang dibahas diberi warna di dalam contoh katanya.
 *  Aksara Arab/Ibrani: huruf yang bersambung tetap utuh — kata diwarnai tanpa garis bawah supaya sambungannya tak putus. */
function Sorot({ kata, sorot, tetap, warna, garis, coret }: { kata: string; sorot: string[]; tetap?: Set<string>; warna: string; garis?: boolean; coret?: boolean }) {
  const gaya: React.CSSProperties = coret
    ? { color: "#94A3B8", textDecoration: "line-through", textDecorationColor: warna, textDecorationThickness: "0.12em" }
    : garis && !RTL.test(kata) ? { color: warna, textDecoration: "underline", textDecorationThickness: "0.1em", textUnderlineOffset: "0.15em" }
    : { color: warna };
  return <>{potongSorot(kata, sorot, tetap).map((b, k) => b.s ? <span key={k} style={gaya}>{b.t}</span> : <span key={k}>{b.t}</span>)}</>;
}

/* [slide-harmoni-v1] Permintaan owner 7 Des 2026 (Meet Finnish A1.1): harmoni vokal sebagai diagram Venn —
   lingkaran vokal BELAKANG (kiri) dan DEPAN (kanan); irisannya vokal NETRAL (Finlandia e i, Hungaria i í é,
   Mongol и). Tanpa netral (Turki, Kazakh) dua lingkaran dipisah tanda ≠. Tiap lingkaran memuat vokalnya,
   akhiran yang dipakai (atau lajur 3/4 arah: a ı → -lı · o u → -lu), dan contoh kata → kata+akhiran;
   vokal di contoh diwarnai menurut kelompoknya, akhirannya diberi latar. */
const HARMONI_WARNA = { belakang: "#2563EB", depan: "#EA580C", netral: "#0D9488" } as const;

function VisualHarmoni({ v, ucap, siapkan }: { v: Extract<Visual, { kind: "harmoni" }>; ucap?: Ucap; siapkan?: (t: string) => void }) {
  type Sisi = "belakang" | "depan" | "netral";
  // Huruf kecil per kelompok; Turki: İ → i, I → ı (toLowerCase biasa salah untuk keduanya).
  const kecil = (c: string) => (c === "İ" ? "i" : c === "I" && v.belakang.vokal.includes("ı") ? "ı" : c.toLowerCase()).normalize("NFC");
  const peta = new Map<string, Sisi>();
  for (const [k, sisi] of [["belakang", v.belakang], ["depan", v.depan]] as const) {
    for (const x of [...sisi.vokal, ...(sisi.lajur?.flatMap((l) => l.vokal) || [])]) peta.set(kecil(x), k);
  }
  for (const x of v.netral?.vokal || []) peta.set(kecil(x), "netral");
  const warnai = (kata: string, dasar?: string) => {
    const huruf = Array.from(kata.normalize("NFC"));
    // Akhiran = bagian sesudah awalan bersama dengan kata dasarnya (talo → talo|ssa, Jakarta → Jakart|ában).
    let n = 0;
    if (dasar) { const d = Array.from(dasar.normalize("NFC")); while (n < d.length && n < huruf.length && kecil(d[n]) === kecil(huruf[n])) n++; }
    const potong = dasar && n > 0 && n < huruf.length ? n : huruf.length;
    const isi = (hs: string[], off: number) => hs.map((c, i) => {
      const k = peta.get(kecil(c));
      return k ? <span key={off + i} style={{ color: HARMONI_WARNA[k] }}>{c}</span> : <span key={off + i}>{c}</span>;
    });
    return <>{isi(huruf.slice(0, potong), 0)}{potong < huruf.length && (
      <span className="rounded-[0.25em] px-[0.08em]" style={{ background: "#FEF3C7", boxShadow: "inset 0 -0.12em 0 #F59E0B" }}>{isi(huruf.slice(potong), potong)}</span>
    )}</>;
  };
  const Contoh = ({ c, warna }: { c: HarmoniContoh; warna: string }) => (
    <Bunyi teks={c.hasil || c.kata} ucap={ucap} siapkan={siapkan}
      className="flex min-w-0 flex-col items-start rounded-[0.6em] px-[0.55em] py-[0.25em] leading-tight"
      style={{ background: "rgba(255,255,255,0.9)", border: `1px solid ${warna}33` }}>
      <span dir="auto" className="max-w-full text-[1.08em] font-extrabold [overflow-wrap:anywhere]" style={{ color: "#111827" }}>
        {c.hasil ? <>{warnai(c.kata)} <span style={{ color: "#9CA3AF" }}>→</span> {warnai(c.hasil, c.kata)}</> : warnai(c.kata)}
      </span>
      {(c.baca || c.arti) && (
        <span className="max-w-full text-[0.72em] leading-snug" style={{ color: "#6B7280" }}>
          {c.baca && <b style={{ color: warna }}>“{c.baca}” </b>}{c.arti}
        </span>
      )}
    </Bunyi>
  );
  const Chip = ({ x, warna, besar }: { x: string; warna: string; besar?: boolean }) => (
    <span dir="auto" className={`grid place-items-center rounded-full font-extrabold leading-none ${besar ? "h-[1.9em] min-w-[1.9em] px-[0.3em] text-[1.25em]" : "h-[1.6em] min-w-[1.6em] px-[0.25em] text-[0.95em]"}`}
      style={{ background: "#fff", color: warna, border: `0.12em solid ${warna}` }}>{x}</span>
  );
  const Isi = ({ s, k }: { s: HarmoniSisi; k: "belakang" | "depan" }) => {
    const w = HARMONI_WARNA[k];
    return (
      <div className="sv-anim flex min-h-0 min-w-0 flex-col justify-center gap-[0.5em]"
        style={{ animation: `slideVisMuncul .4s ease-out ${k === "belakang" ? 80 : 200}ms both` }}>
        <div className="text-center leading-tight">
          <div className="text-[0.78em] font-extrabold uppercase tracking-wider" style={{ color: w }}>{s.nama}</div>
          {s.ket && <div className="text-[0.7em]" style={{ color: "#6B7280" }}>{s.ket}</div>}
        </div>
        {/* Lajur 3/4 arah sudah memuat semua vokalnya → deret vokal besar tak diulang. */}
        {!s.lajur?.length && <div className="flex flex-wrap justify-center gap-[0.3em]">{s.vokal.map((x, i) => <Chip key={i} x={x} warna={w} besar />)}</div>}
        {s.lajur?.length ? (
          <div className="flex flex-col gap-[0.25em]">
            {s.lajur.map((l, i) => (
              <div key={i} className="flex flex-wrap items-center justify-center gap-[0.3em]">
                {l.vokal.map((x, j) => <Chip key={j} x={x} warna={w} besar />)}
                <span className="font-extrabold" style={{ color: "#9CA3AF" }}>→</span>
                <span dir="auto" className="rounded-[0.5em] px-[0.5em] py-[0.1em] text-[1.05em] font-extrabold text-white" style={{ background: w }}>{l.akhiran}</span>
              </div>
            ))}
          </div>
        ) : s.akhiran ? (
          <div className="flex items-center justify-center gap-[0.4em]">
            <span className="text-[0.75em] font-bold" style={{ color: "#6B7280" }}>akhiran</span>
            <span dir="auto" className="rounded-[0.5em] px-[0.6em] py-[0.12em] text-[1.25em] font-extrabold text-white" style={{ background: w }}>{s.akhiran}</span>
          </div>
        ) : null}
        {s.contoh.length > 0 && (
          <div className="grid gap-[0.3em]" style={{ gridTemplateColumns: s.contoh.length > 3 ? "repeat(2, minmax(0,1fr))" : "minmax(0,1fr)" }}>
            {s.contoh.map((c, i) => <Contoh key={i} c={c} warna={w} />)}
          </div>
        )}
      </div>
    );
  };
  const n = v.netral;
  /* [slide-harmoni-bulat-v2] Owner 21 Des 2026 (Turki A1.1 sesi 3): huruf & kartu menabrak garis
     lingkaran, dan dua lingkaran saling tindih. Sekarang lingkaran BULAT sungguhan berdiameter D
     (diukur dari kotak), isi tiap sisi ada di kotak yang muat di DALAM lingkaran (bujur sangkar
     dalam ≈ 0,7D; dengan netral digeser menjauhi irisan), dan hurufnya menyusut sampai muat. */
  const area = useRef<HTMLDivElement>(null);
  const [uk, setUk] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    const ukur = () => setUk((u) => (u && u.w === el.clientWidth && u.h === el.clientHeight ? u : { w: el.clientWidth, h: el.clientHeight }));
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Tanpa netral: celah 6% lebar. Dengan netral: irisan 28% diameter.
  const IRIS = 0.28;
  const D = uk ? Math.max(0, Math.min(uk.h, n ? uk.w / (2 - IRIS) : (uk.w * 0.94) / 2)) : 0;
  const lebarTotal = n ? D * (2 - IRIS) : D * 2 + (uk?.w ?? 0) * 0.06;
  const x0 = uk ? (uk.w - lebarTotal) / 2 : 0; // tepi kiri lingkaran kiri
  const y0 = uk ? (uk.h - D) / 2 : 0;
  const xKanan = x0 + lebarTotal - D;
  // Kotak isi relatif terhadap lingkarannya (satuan D).
  const kotakSisi = n ? { kiri: 0.15, lebar: 0.55, atas: 0.15, tinggi: 0.7 } : { kiri: 0.15, lebar: 0.7, atas: 0.15, tinggi: 0.7 };
  const posKotak = (xc: number, cermin: boolean) => ({
    left: xc + D * (cermin ? 1 - kotakSisi.kiri - kotakSisi.lebar : kotakSisi.kiri),
    top: y0 + D * kotakSisi.atas, width: D * kotakSisi.lebar, height: D * kotakSisi.tinggi,
  });
  const lingkaran = (xc: number, w: string) => (
    <div className="absolute rounded-full" style={{ left: xc, top: y0, width: D, height: D, background: `${w}12`, border: `0.16em solid ${w}88` }} />
  );
  return (
    <div className="flex h-full flex-col gap-[1cqh]">
      <style>{MUNCUL}</style>
      {v.aturan && (
        <div className="shrink-0 self-center rounded-full px-[1.1em] py-[0.3em] text-center text-[0.9em] font-bold" style={{ background: "#F3F4F6", color: "#374151" }}>
          {v.aturan}
        </div>
      )}
      <div ref={area} className="relative min-h-0 flex-1">
        {uk && D > 0 && (<>
          {lingkaran(x0, HARMONI_WARNA.belakang)}
          {lingkaran(xKanan, HARMONI_WARNA.depan)}
          <KotakMuat style={posKotak(x0, false)} kunci={`${D}`}><Isi s={v.belakang} k="belakang" /></KotakMuat>
          <KotakMuat style={posKotak(xKanan, true)} kunci={`${D}`}><Isi s={v.depan} k="depan" /></KotakMuat>
          {n ? (
            <KotakMuat style={{ left: xKanan + D * 0.02, top: y0 + D * 0.25, width: D * (IRIS - 0.04), height: D * 0.5 }} kunci={`${D}`}>
              <div className="sv-anim flex flex-col items-center justify-center gap-[0.35em] text-center leading-tight"
                style={{ animation: "slideVisMuncul .4s ease-out 320ms both" }}>
                <span className="text-[0.7em] font-extrabold uppercase tracking-wider" style={{ color: HARMONI_WARNA.netral }}>{n.nama}</span>
                <div className="flex flex-wrap justify-center gap-[0.25em]">{n.vokal.map((x, i) => <Chip key={i} x={x} warna={HARMONI_WARNA.netral} besar />)}</div>
                {n.ket && <span className="text-[0.66em] leading-snug" style={{ color: "#374151" }}>{n.ket}</span>}
                {n.contoh?.map((c, i) => <Contoh key={i} c={c} warna={HARMONI_WARNA.netral} />)}
              </div>
            </KotakMuat>
          ) : (
            <div className="absolute grid place-items-center" style={{ left: x0 + D, width: lebarTotal - 2 * D, top: y0, height: D }}>
              <span className="grid h-[1.8em] w-[1.8em] place-items-center rounded-full bg-white text-[1.3em] font-extrabold shadow" style={{ color: "#DC2626" }}>≠</span>
            </div>
          )}
        </>)}
      </div>
    </div>
  );
}

/* [slide-peta-vokal-v1] Peta vokal: dua tabel berdampingan — BELAKANG | DEPAN — tiap tabel dibagi
   bentuk bibir (datar / bulat, dengan gambar bibir). Warna sama dengan diagram harmoni. */
function Bibir({ bulat, warna }: { bulat: boolean; warna: string }) {
  return (
    <svg viewBox="0 0 40 24" className="h-[1.3em] w-[2.1em] shrink-0" aria-hidden="true">
      {bulat ? <ellipse cx="20" cy="12" rx="8" ry="9" fill="none" stroke={warna} strokeWidth="4.5" />
        : <path d="M4 12 Q20 4 36 12 Q20 20 4 12 Z" fill="none" stroke={warna} strokeWidth="3.5" strokeLinejoin="round" />}
    </svg>
  );
}

function VisualPetaVokal({ v, ucap, siapkan }: { v: Extract<Visual, { kind: "petavokal" }>; ucap?: Ucap; siapkan?: (t: string) => void }) {
  const en = useSlideEn();
  const semua = [...v.belakang.kelompok, ...v.depan.kelompok].flatMap((k) => k.vokal).concat(v.netral?.vokal || []);
  const tetap = hurufTetap(semua.map((x) => x.huruf));
  // Baris isi panel terpanjang → makin padat makin kecil hurufnya (Hungaria 14 vokal = 4 baris).
  const barisPanel = (p: PetaVokalPanel) => p.kelompok.reduce((n, k) => n + Math.ceil(k.vokal.length / 2), 0);
  const padat = Math.max(barisPanel(v.belakang), barisPanel(v.depan)) + (v.netral ? 1 : 0) > 3;
  const Sel = ({ x, w, lebar }: { x: PetaVokalSel; w: string; /** Kartu terakhir yang sendirian di barisnya. */ lebar?: boolean }) => (
    <Bunyi teks={x.kata || x.huruf} ucap={ucap} siapkan={siapkan}
      className={`flex min-h-0 min-w-0 items-center gap-[0.6em] rounded-[0.7em] px-[0.6em] ${padat ? "py-[0.2em]" : "py-[0.45em]"}`}
      style={{ background: "#fff", border: `1px solid ${w}33`, ...(lebar ? { gridColumn: "1 / -1" } : null) }}>
      <span dir="auto" className={`grid shrink-0 place-items-center rounded-[0.35em] font-extrabold leading-none text-white ${padat ? "h-[1.45em] w-[1.45em] text-[1.4em]" : "h-[1.6em] w-[1.6em] text-[1.75em]"}`} style={{ background: w }}>{x.huruf}</span>
      {x.kata && (
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span dir="auto" className={`font-extrabold [overflow-wrap:anywhere] ${padat ? "text-[1.1em]" : "text-[1.25em]"}`} style={{ color: "#111827" }}>
            <Sorot kata={x.kata} sorot={[x.huruf]} tetap={tetap} warna={w} garis />
          </span>
          {(x.baca || x.arti) && (
            <span className={padat ? "text-[0.9em]" : "text-[1em]"} style={{ color: "#4B5563" }}>
              {x.baca && <b style={{ color: w }}>“{x.baca}” </b>}{x.arti}
            </span>
          )}
        </span>
      )}
      {ucap && <Volume2 className="h-[0.9em] w-[0.9em] shrink-0" style={{ color: "#9CA3AF" }} />}
    </Bunyi>
  );
  const Panel = ({ p, w, tunda }: { p: PetaVokalPanel; w: string; tunda: number }) => (
    <div className="sv-anim flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[1em]"
      style={{ border: `0.14em solid ${w}`, background: `${w}0D`, animation: `slideVisMuncul .4s ease-out ${tunda}ms both` }}>
      <div className={`flex shrink-0 flex-wrap items-baseline justify-center gap-x-[0.6em] px-[0.8em] text-center text-white ${padat ? "py-[0.25em]" : "py-[0.45em]"}`} style={{ background: w }}>
        <span className="text-[1.1em] font-extrabold">{p.label}</span>
        {p.ket && <span className="text-[0.8em] font-semibold" style={{ opacity: 0.92 }}>{p.ket}</span>}
      </div>
      <div className={`flex min-h-0 flex-1 flex-col ${padat ? "gap-[0.35em] p-[0.5em]" : "gap-[0.7em] p-[0.8em]"}`}>
        {p.kelompok.map((k, i) => (
          <div key={i} className="flex min-h-0 flex-col gap-[0.3em]" style={{ flex: `${Math.ceil(k.vokal.length / 2)} 1 0%` }}>
            {(k.bentuk || k.label) && (
              <div className="flex shrink-0 items-center gap-[0.4em] text-[0.85em] font-extrabold" style={{ color: w }}>
                {k.bentuk && <Bibir bulat={k.bentuk === "bulat"} warna={w} />}
                {k.label || (k.bentuk === "bulat" ? (en ? "Rounded lips" : "Bibir bulat") : (en ? "Unrounded lips" : "Bibir datar"))}
              </div>
            )}
            <div className="grid min-h-0 flex-1 auto-rows-fr gap-[0.35em]" style={{ gridTemplateColumns: "repeat(2, minmax(0,1fr))" }}>
              {k.vokal.map((x, j) => <Sel key={j} x={x} w={w} lebar={j === k.vokal.length - 1 && j % 2 === 0} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
  const n = v.netral;
  return (
    <div className="flex h-full flex-col gap-[1.2cqh]">
      <style>{MUNCUL}</style>
      {v.aturan && (
        <div className="shrink-0 self-center rounded-full px-[1.1em] py-[0.25em] text-center text-[0.9em] font-bold" style={{ background: "#F3F4F6", color: "#374151" }}>{v.aturan}</div>
      )}
      <div className="grid min-h-0 flex-1 gap-[1.4cqw]" style={{ gridTemplateColumns: "repeat(2, minmax(0,1fr))" }}>
        <Panel p={v.belakang} w={HARMONI_WARNA.belakang} tunda={80} />
        <Panel p={v.depan} w={HARMONI_WARNA.depan} tunda={200} />
      </div>
      {n && (
        <div className="sv-anim flex shrink-0 items-center gap-[0.8em] rounded-[1em] p-[0.45em] pl-[0.9em]"
          style={{ border: `0.14em solid ${HARMONI_WARNA.netral}`, background: `${HARMONI_WARNA.netral}0D`, animation: "slideVisMuncul .4s ease-out 320ms both" }}>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="text-[1em] font-extrabold" style={{ color: HARMONI_WARNA.netral }}>{n.label}</div>
            {n.ket && <div className="text-[0.78em]" style={{ color: "#4B5563" }}>{n.ket}</div>}
          </div>
          <div className="grid gap-[0.35em]" style={{ width: `${Math.min(n.vokal.length, 3) * 25}%`, gridTemplateColumns: `repeat(${Math.min(n.vokal.length, 3)}, minmax(0,1fr))` }}>
            {n.vokal.map((x, i) => <Sel key={i} x={x} w={HARMONI_WARNA.netral} />)}
          </div>
        </div>
      )}
    </div>
  );
}

/** [slide-harmoni-bulat-v2] Kotak berposisi mutlak; ukuran huruf isinya menyusut sampai muat (tinggi & lebar). */
function KotakMuat({ style, kunci, children }: { style: React.CSSProperties; kunci: string; children: React.ReactNode }) {
  const kotak = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useLayoutEffect(() => { setK(1); }, [kunci]);
  useLayoutEffect(() => {
    const el = kotak.current, x = isi.current;
    if (!el || !x) return;
    const luber = x.offsetHeight > el.clientHeight + 1 || x.scrollWidth > el.clientWidth + 1;
    if (luber && k > 0.35) setK((s) => Math.max(0.35, +(s - 0.05).toFixed(2)));
  }, [k, kunci]);
  return (
    <div ref={kotak} className="absolute flex items-center" style={style}>
      <div ref={isi} className="w-full" style={{ fontSize: `${k}em` }}>{children}</div>
    </div>
  );
}

function VisualBunyi({ v, ucap, siapkan, aksen }: { v: Extract<Visual, { kind: "bunyi" }>; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const L = pilihLabel(v.ui, useSlideEn());
  const kolom = v.khas.length > 4 ? 3 : 2;
  // Tanpa ubin vokal / kartu cuma satu baris → kartu tinggi; contoh kata dibesarkan supaya tak kosong melompong.
  const lapang = v.vokal.length === 0 || v.khas.length <= kolom;
  const tetap = hurufTetap([...v.vokal.flatMap((x) => [x.huruf, ...(x.sorot || [])]), ...v.khas.flatMap((x) => x.sorot || [x.tulisan])]);
  // [vokal-satu-baris-v1] Sampai 10 vokal (Finlandia/Jerman 8, Hindi 9, Bengali 10) tetap SATU baris;
  // baru lebih dari itu (Burma 12, Khmer 14, Lao 16) dipecah dua baris.
  const nV = v.vokal.length;
  const dua = nV > 10;
  const kolomV = dua ? Math.ceil(nV / 2) : nV;
  /* [vokal-ubin-tumpuk-v1] Laporan owner 26 Des 2026 (Korea A1.1 di Meet): 3–6 vokal dulu huruf + kata + ikon
     BERDAMPINGAN; kolomnya kurang lebar → ikon meluber keluar ubin dan kata contohnya hilang. Kini semua ubin
     bertumpuk: huruf & ikon di atas, kata di bawahnya. `lega` = kolom cukup lebar untuk huruf lebih besar. */
  const lega = !dua && kolomV <= 6;
  const adaSeperti = v.vokal.some((x) => x.seperti);
  /* [slide-bunyi-muat-v1] Laporan owner 7 Des 2026 (Rumania A1.1 di Linguo Meet): 8 vokal + 6 kartu bunyi khas
     saling tumpuk — baris vokal dipatok 36% & kartu khas 1fr, isinya (seperti “…”, kata, baca, arti) meluap dan
     contoh kata di kartu khas tergencet jadi garis. Kini tinggi ikut isi; kalau tak muat, seluruh visual
     dikecilkan bertahap (seperti VisualUrutan), jadi semua bahasa aman tanpa angka persen per bahasa. */
  const kotak = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(1);
  useLayoutEffect(() => {
    const el = kotak.current, x = isi.current;
    if (!el || !x) return;
    if (x.scrollHeight > el.clientHeight + 1 && skala > 0.5) setSkala((k) => Math.max(0.5, +(k - 0.05).toFixed(2)));
  }, [skala, v]);
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    let lebar = el.clientWidth, tinggi = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === lebar && el.clientHeight === tinggi) {
        // Isi meninggi sesudah diukur (font/kata selesai menyesuaikan) → kecilkan lagi.
        const x = isi.current;
        if (x && x.scrollHeight > el.clientHeight + 1) setSkala((k) => Math.max(0.5, +(k - 0.05).toFixed(2)));
        return;
      }
      lebar = el.clientWidth; tinggi = el.clientHeight;
      setSkala(1);
    });
    ro.observe(el);
    if (isi.current) ro.observe(isi.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={kotak} className="h-full min-h-0 overflow-hidden">
     <div ref={isi} className="flex min-h-full flex-col gap-[1.1cqh]" style={{ fontSize: `${skala}em` }}>
      <style>{MUNCUL}</style>
      {nV > 0 && (
        <div className="grid shrink-0 gap-[0.8cqw]"
          style={{ minHeight: v.khas.length ? undefined : dua ? "42cqh" : "34cqh", gridTemplateColumns: `${lega ? "7.5em" : "6.2em"} repeat(${kolomV}, minmax(0,1fr))`, gridAutoRows: "minmax(0,1fr)" }}>
          <div className="flex flex-col justify-center rounded-[0.8em] px-[0.8em] leading-tight" style={{ background: `${aksen}14`, color: aksen, gridRow: dua ? "span 2" : undefined }}>
            <span className="text-[0.66em] font-extrabold uppercase tracking-wider">{v.vokalJudul || L.vokal}</span>
            <span className="mt-[0.2em] text-[0.78em] font-semibold" style={{ color: "#374151" }}>{v.vokalKet || L.vokalKet}</span>
          </div>
          {v.vokal.map((x, i) => {
            const w = WARNA_VOKAL[i % WARNA_VOKAL.length];
            const gayaUbin: React.CSSProperties = { background: "#fff", border: "1px solid #E5E7EB", borderBottom: `0.3em solid ${w}`, animation: `slideVisMuncul .35s ease-out ${i * 60}ms both` };
            return (
              <Bunyi key={i} teks={x.kata} ucap={ucap} siapkan={siapkan}
                className="flex min-w-0 flex-col items-center justify-center gap-[0.12em] rounded-[0.8em] px-[0.3em] py-[0.55em] text-center leading-tight"
                style={gayaUbin}>
                <span className={`flex max-w-full items-center justify-center ${lega ? "gap-[0.5em]" : "flex-wrap gap-x-[0.3em] gap-y-[0.1em]"}`}>
                  <span dir="auto" className={`${Array.from(x.huruf).length > 2 ? "text-[1.3em]" : dua ? "text-[1.5em]" : lega ? "text-[2.1em]" : "text-[1.9em]"} shrink-0 whitespace-nowrap font-extrabold leading-none`} style={{ color: w }}>{x.huruf}</span>
                  {x.ikon && <span className={`shrink-0 ${dua ? "text-[1.1em]" : lega ? "text-[1.6em]" : "text-[1.35em]"} leading-none`}>{x.ikon}</span>}
                </span>
                {/* Kalau hanya sebagian vokal punya "seperti", barisnya tetap dipesan supaya kata sejajar antarubin. */}
                {adaSeperti && <span className="max-w-full text-[0.6em] font-semibold leading-tight" style={{ color: "#9CA3AF" }}>{x.seperti ? <>{L.seperti} “{x.seperti}”</> : "\u00a0"}</span>}
                <SatuBaris dir="auto" className={`${dua ? "text-[1em]" : lega ? "text-[1.25em]" : "text-[1.15em]"} font-extrabold leading-tight`} style={{ color: "#111827", ...longgar(x.kata) }}>
                  <Sorot kata={x.kata} sorot={x.sorot || [x.huruf]} tetap={tetap} warna={w} />
                </SatuBaris>
                {x.baca && <span className={`max-w-full ${kolomV > 8 ? "text-[0.58em]" : "text-[0.7em]"} font-bold leading-snug`} style={{ color: w }}>“{x.baca}”</span>}
                <span className={`max-w-full ${kolomV > 8 ? "text-[0.58em]" : "text-[0.7em]"} leading-snug`} style={{ color: "#6B7280" }}>{x.arti}</span>
              </Bunyi>
            );
          })}
        </div>
      )}
      <div className="grid gap-[0.8cqw]" style={{ flex: "1 0 auto", gridTemplateColumns: `repeat(${kolom}, minmax(0,1fr))`, gridAutoRows: "1fr" }}>
        {v.khas.map((x, i) => {
          const w = WARNA_PADANAN[i % WARNA_PADANAN.length];
          return (
            <div key={i} className="flex flex-col gap-[0.5em] p-[0.7em]"
              style={{ ...KARTU, borderTop: `0.3em solid ${w}`, animation: `slideVisMuncul .35s ease-out ${200 + i * 60}ms both` }}>
              <div className="flex items-center gap-[0.6em]">
                <span dir="auto" className="grid h-[2.1em] min-w-[2.1em] shrink-0 place-items-center rounded-[0.6em] px-[0.4em] text-[1.25em] font-extrabold leading-none"
                  style={{ background: `${w}18`, color: w }}>{x.tulisan}</span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="text-[1em] font-extrabold" style={{ color: "#111827" }}>
                    {x.bisu ? <span style={{ color: "#9CA3AF" }}>{L.bisu}</span> : <><span style={{ color: "#9CA3AF" }}>{L.dibaca}</span> {x.bunyi}</>}
                  </span>
                  {x.info && <span className="text-[0.72em] leading-snug" style={{ color: "#6B7280" }}>{x.info}</span>}
                </span>
              </div>
              <div className="flex flex-1 gap-[0.4em]">
                {x.contoh.map((c, ci) => (
                  <Bunyi key={ci} teks={c.kata} ucap={ucap} siapkan={siapkan}
                    className="flex min-w-0 flex-1 flex-col items-center justify-center gap-[0.1em] rounded-[0.6em] px-[0.3em] py-[0.35em] text-center leading-tight"
                    style={{ background: "#F9FAFB", border: "1px solid #E5E7EB" }}>
                    {/* [slide-satu-baris-v1] Owner 8 Des 2026: contoh kata satu baris (mengecil kalau perlu), tak dipecah. */}
                    <SatuBaris dir="auto" className={`${lapang ? "text-[1.6em]" : "text-[1.05em]"} font-extrabold leading-tight`} style={{ color: "#111827", ...longgar(c.kata) }}>
                      <Sorot kata={c.kata} sorot={x.sorot || [x.tulisan]} tetap={tetap} warna={w} coret={x.bisu} />
                    </SatuBaris>
                    {c.baca && <SatuBaris className={`${lapang ? "text-[1em]" : "text-[0.78em]"} font-bold leading-tight`} style={{ color: w }}>“{c.baca}”</SatuBaris>}
                    {c.arti && <span className={`max-w-full ${lapang ? "text-[0.85em]" : "text-[0.66em]"} leading-tight`} style={{ color: "#6B7280" }}>{c.arti}</span>}
                  </Bunyi>
                ))}
              </div>
            </div>
          );
        })}
      </div>
     </div>
    </div>
  );
}

/** [slide-tabel-v1] Sorotan tabel = KATA UTUH (tak menyala di dalam kata lain: "a" ≠ "ani", "er" ≠ "dere").
 *  Aksara tanpa spasi (Han, Kana, Thai, Lao, Khmer, Burma) tetap dicocokkan sebagai potongan. */
const TANPA_SPASI = /[\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/;
function potongKata(teks: string, sorot: string[]): Array<{ t: string; s: boolean }> {
  const lolos = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pola = [...sorot].filter(Boolean).sort((a, b) => b.length - a.length)
    .map((x) => (TANPA_SPASI.test(x) ? lolos(x) : `(?<![\\p{L}\\p{M}])${lolos(x)}(?![\\p{L}\\p{M}])`));
  if (!pola.length) return [{ t: teks, s: false }];
  const re = new RegExp(pola.join("|"), "giu");
  const out: Array<{ t: string; s: boolean }> = [];
  let i = 0;
  for (const m of teks.matchAll(re)) {
    if (!m[0]) continue;
    if (m.index! > i) out.push({ t: teks.slice(i, m.index), s: false });
    out.push({ t: m[0], s: true });
    i = m.index! + m[0].length;
  }
  if (i < teks.length) out.push({ t: teks.slice(i), s: false });
  return out;
}

/* [tabel-kembar-v1] Baris yang bentuknya SAMA (mis. lui · lei · Lei → il suo/la sua …) diberi warna
   kelompok yang sama. Dibandingkan per kolom target (tanpa kolom subjek pertama & kolom contoh),
   huruf besar-kecil diabaikan; kelompok yang mencakup semua baris tak diwarnai (tak informatif). */
const WARNA_KEMBAR = ["#7C3AED", "#0284C7", "#DB2777", "#059669", "#B45309"];
const WARNA_TETAP = "#0E7C7B"; // [tabel-tetap-v1] teal gelap — bentuk tak berubah antarkolom
function kembarTabel(v: Extract<Visual, { kind: "tabel" }>) {
  const target = v.kolom.map((k, i) => (k.target && !/contoh|kalimat|example/i.test(k.label) ? i : -1)).filter((i) => i >= 0);
  // Kolom subjek (io/tu/lui…) dikenali dari labelnya; ia penamaan kelompok, bukan bahan perbandingan.
  const subjek = v.kolom.findIndex((k) => /^(subjek|subject|pronoun|pronomina|kata ganti)$/i.test(k.label.trim()));
  const banding = target.filter((i) => i !== subjek);
  const norm = (t: string) => t.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  const kosong = (t: string) => !t.trim() || /^[—–\-·…]+$/.test(t.trim());
  const induk = v.baris.map((_, r) => r);
  const akar = (r: number): number => (induk[r] === r ? r : (induk[r] = akar(induk[r])));
  const selSama = new Set<string>();
  for (const c of banding) {
    const peta = new Map<string, number[]>();
    v.baris.forEach((b, r) => { const t = b[c]?.t || ""; if (!kosong(t)) peta.set(norm(t), [...(peta.get(norm(t)) || []), r]); });
    for (const rs of peta.values()) {
      if (rs.length < 2) continue;
      rs.forEach((r) => { selSama.add(`${r}-${c}`); induk[akar(r)] = akar(rs[0]); });
    }
  }
  const anggota = new Map<number, number[]>();
  v.baris.forEach((_, r) => anggota.set(akar(r), [...(anggota.get(akar(r)) || []), r]));
  const kelompok = [...anggota.values()].filter((rs) => rs.length >= 2 && rs.length < v.baris.length);
  const warnaBaris = new Map<number, string>();
  kelompok.forEach((rs, i) => rs.forEach((r) => warnaBaris.set(r, WARNA_KEMBAR[i % WARNA_KEMBAR.length])));
  const nama = (r: number) => (subjek >= 0 ? v.baris[r][subjek]?.t : "") || v.baris[r][0]?.t || "";
  const legenda = kelompok.map((rs, i) => ({ warna: WARNA_KEMBAR[i % WARNA_KEMBAR.length], nama: rs.map(nama).filter(Boolean) }));
  /* [tabel-tetap-v1] Laporan owner 16 Nov 2026 (tabel posesif Polandia): jego/jej/pana·pani/ich
     SAMA di semua kolom gender — tidak berubah — tapi tak ditandai karena kembar di atas cuma
     membandingkan ANTAR baris. Baris yang semua sel target-nya (≥2 kolom) identik kini diberi
     satu warna "tetap" + legenda. Baris yang sudah punya warna kembar tak ditimpa; kalau SEMUA
     baris tetap, tak diwarnai (tak informatif). */
  const tetap = new Set<number>();
  if (banding.length >= 2) {
    v.baris.forEach((b, r) => {
      if (warnaBaris.has(r)) return;
      const isi = banding.map((c) => b[c]?.t || "");
      if (isi.some(kosong)) return;
      if (new Set(isi.map(norm)).size === 1) tetap.add(r);
    });
    if (tetap.size === v.baris.length) tetap.clear();
  }
  tetap.forEach((r) => { warnaBaris.set(r, WARNA_TETAP); banding.forEach((c) => selSama.add(`${r}-${c}`)); });
  const namaTetap = [...tetap].map(nama).filter(Boolean);
  return { warnaBaris, selSama, subjek, legenda, namaTetap };
}

/* ── [slide-urutan-v2-v1] Perbandingan urutan kata ─────────────────────────
   Permintaan owner 28 Nov 2026 (slide V2 Belanda di Linguo Meet): perbandingan
   Belanda–Indonesia–Inggris sebagai daftar kalimat tak memperlihatkan bedanya.
   Di sini tiap bahasa satu baris yang dipecah per SLOT, verbanya diwarnai, dan
   kolom aturan (slot 2) dipertegas — terlihat verba bahasa target selalu jatuh
   di kolom yang sama, sedangkan verba Indonesia/Inggris bergeser. */
function VisualUrutan({ v, ucap, siapkan, aksen }: { v: Extract<Visual, { kind: "urutan" }>; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const kotak = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(1);
  useLayoutEffect(() => {
    const el = kotak.current, x = isi.current;
    if (!el || !x) return;
    if (x.offsetHeight > el.clientHeight + 1 && skala > 0.6) setSkala((k) => Math.max(0.6, +(k - 0.06).toFixed(2)));
  }, [skala, v]);
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    let lebar = el.clientWidth, tinggi = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === lebar && el.clientHeight === tinggi) return;
      lebar = el.clientWidth; tinggi = el.clientHeight;
      setSkala(1);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const MERAH = "#DC2626";
  const kolom = `minmax(0,1.05fr) ${v.slot.map(() => "minmax(0,1fr)").join(" ")}`;
  return (
    <div className="flex h-full flex-col gap-[0.8cqh]">
      <style>{MUNCUL}</style>
      <div ref={kotak} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        <div ref={isi} style={{ fontSize: `${skala}em`, ...KARTU, overflow: "hidden", padding: "0.5em 0.6em 0.7em" }}>
          <div className="grid gap-x-[0.35em] gap-y-[0.3em]" style={{ gridTemplateColumns: kolom }}>
            <div />
            {v.slot.map((label, i) => (
              <div key={i} className="rounded-[0.5em] px-[0.6em] py-[0.3em] text-center text-[0.82em] font-extrabold uppercase tracking-wider"
                style={i === v.kunci ? { background: aksen, color: "#fff" } : { background: "#F1F5F9", color: "#475569" }}>{label}</div>
            ))}
            {v.baris.map((b, r) => {
              const kalimat = b.kata.filter(Boolean).join(" ");
              const label = (
                <div className="flex items-center gap-[0.35em] text-[0.92em] font-extrabold leading-tight" style={{ color: b.salah ? MERAH : b.target ? "#111827" : "#64748B" }}>
                  {b.salah && <X aria-hidden className="h-[1em] w-[1em] shrink-0" strokeWidth={3} />}
                  <span>{b.bahasa}</span>
                  {b.target && !b.salah && ucap && <Volume2 aria-hidden className="h-[0.95em] w-[0.95em] shrink-0" style={{ color: aksen }} />}
                </div>
              );
              const anim: React.CSSProperties = { animation: `slideVisMuncul .3s ease-out ${r * 0.08}s both` };
              return (
                <Fragment key={r}>
                  {b.pisah && r > 0 && <div className="h-[0.5em]" style={{ gridColumn: "1 / -1" }} />}
                  {b.target && !b.salah && ucap && kalimat
                    ? <Bunyi teks={kalimat} ucap={ucap} siapkan={siapkan} className="sv-anim flex items-center rounded-[0.5em] px-[0.4em]" style={anim}>{label}</Bunyi>
                    : <div className="sv-anim flex items-center px-[0.4em]" style={anim}>{label}</div>}
                  {b.kata.map((k, i) => {
                    const verba = !!b.verba?.includes(i);
                    const kosong = !k;
                    const gaya: React.CSSProperties = {
                      ...anim,
                      background: kosong ? "transparent"
                        : verba ? (b.salah ? MERAH : aksen)
                        : i === v.kunci ? `color-mix(in srgb, ${aksen} 9%, #FFFFFF)` : b.salah ? "#FEF2F2" : "#F8FAFC",
                      color: verba ? "#fff" : b.salah ? MERAH : b.target ? "#111827" : "#475569",
                      border: kosong ? "1px dashed #E2E8F0" : `1px solid ${verba ? "transparent" : i === v.kunci ? `color-mix(in srgb, ${aksen} 30%, #FFFFFF)` : "#E2E8F0"}`,
                    };
                    return (
                      <div key={i} dir="auto" className={`sv-anim flex items-center justify-center rounded-[0.5em] px-[0.5em] py-[0.35em] text-center leading-tight ${b.target ? "text-[1.18em] font-extrabold" : "text-[1.02em] font-bold"}`} style={gaya}>
                        {k || "—"}
                      </div>
                    );
                  })}
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>
      {v.ket && <p className="shrink-0 text-[0.78em] font-semibold leading-snug" style={{ color: "#4B5563" }}>{v.ket}</p>}
    </div>
  );
}

/* [slide-konjugasi-warna-v1] Warna per jenis potongan bentuk kata kerja — KEMBAR dengan dashboard SlideVisual. */
const WARNA_SEG: Record<string, string> = { akar: "#111827", persona: "#E8590C", waktu: "#2563EB", bantu: "#7C3AED", lain: "#0F9D74" };
const NAMA_SEG: Record<string, string> = { akar: "Akar", persona: "Akhiran persona", waktu: "Penanda waktu", bantu: "Kata bantu", lain: "Penanda lain" };

function VisualTabel({ v, ucap, siapkan, aksen }: { v: Extract<Visual, { kind: "tabel" }>; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const kotak = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(1);
  /* [slide-konsep-bendera-v1] Owner 29 Des 2026: tabel perbandingan antar bahasa → tiap sel SATU
     baris (hurufnya mengecil sampai muat) + bendera di nama bahasa. Kalau di batas terkecil pun
     belum muat, hanya kolom keterangan yang boleh turun baris. */
  const konsep = /^(bahasa|language)$/i.test(v.kolom[0]?.label.trim() || "");
  const [bungkus, setBungkus] = useState(false);
  useLayoutEffect(() => {
    const el = kotak.current, x = isi.current;
    if (!el || !x) return;
    if (konsep && x.scrollWidth > x.clientWidth + 1) {
      if (skala > 0.72) { setSkala((k) => Math.max(0.72, +(k - 0.04).toFixed(2))); return; }
      if (!bungkus) { setBungkus(true); return; }
    }
    if (x.offsetHeight > el.clientHeight + 1 && skala > 0.6) setSkala((k) => Math.max(0.6, +(k - 0.06).toFixed(2)));
  }, [skala, v, konsep, bungkus]);
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    let lebar = el.clientWidth, tinggi = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === lebar && el.clientHeight === tinggi) return;
      lebar = el.clientWidth; tinggi = el.clientHeight;
      setSkala(1); setBungkus(false);
    });
    ro.observe(el);
    // Font web yang baru selesai dimuat mengubah lebar kata → ukur lagi.
    const font = () => { setSkala(1); setBungkus(false); };
    document.fonts?.addEventListener?.("loadingdone", font);
    return () => { ro.disconnect(); document.fonts?.removeEventListener?.("loadingdone", font); };
  }, []);
  const sorot = v.sorot || [];
  const kembar = useMemo(() => kembarTabel(v), [v]);
  const jenisSeg = useMemo(() => {
    const ada = new Set<string>(v.baris.flatMap((b) => b.flatMap((c) => (c.seg || []).map((p) => p[1]))));
    return ["akar", "bantu", "waktu", "persona", "lain"].filter((j) => ada.has(j));
  }, [v]);
  // Kolom Indonesia (label persona) sempit; kolom target dan kolom contoh panjang mendapat ruang lebih.
  const lebarKolom = v.kolom.map((k, i) => {
    const panjang = Math.max(k.label.length, ...v.baris.map((b) => (b[i]?.t || "").length));
    // [tabel-huruf-besar-v1] Batas atas 2.2 → 3.4: kolom contoh (kalimat panjang) dulu pecah 3 baris,
    // tabel jadi tinggi dan seluruh hurufnya disusutkan otomatis.
    return `minmax(0,${Math.min(3.4, Math.max(0.9, panjang / 9)).toFixed(2)}fr)`;
  }).join(" ");
  return (
    <div className="flex h-full flex-col gap-[0.8cqh]">
      <style>{MUNCUL}</style>
      {/* [tabel-gulir-v1] 24 Nov 2026 (tabel kata ganti Ibrani, zoom 1.4×): sudah disusutkan ke batas
          pun masih tak muat → baris bawah terpotong & tampak menimpa legenda. Kini batas susut 60%
          (huruf tetap terbaca) dan sisanya bisa digulir; legenda di bawah tetap terpisah. */}
      <div ref={kotak} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        <div ref={isi} style={{ fontSize: `${skala}em`, ...KARTU, overflow: "hidden" }}>
          <div className="grid" style={{ gridTemplateColumns: !konsep ? lebarKolom : `repeat(${v.kolom.length - 1}, max-content) ${bungkus ? "minmax(0,1fr)" : "minmax(max-content,1fr)"}` }}>
            {v.kolom.map((k, i) => (
              <div key={i} className={`px-[0.8em] py-[0.4em] text-[0.86em] font-extrabold uppercase tracking-wider text-white${konsep ? " whitespace-nowrap" : ""}`}
                style={{ background: aksen, borderLeft: i ? "1px solid rgba(255,255,255,0.35)" : undefined }}>{k.label}</div>
            ))}
            {v.baris.map((b, r) => b.map((c, i) => {
              const target = !!v.kolom[i]?.target;
              const latar = r % 2 ? "#F9FAFB" : "#FFFFFF";
              // [tabel-kembar-v1] warna kelompok: sel yang sama bentuknya diberi latar tipis + teks berwarna.
              const wk = kembar.warnaBaris.get(r);
              const sama = !!wk && kembar.selSama.has(`${r}-${i}`);
              const kepala = !!wk && (i === 0 || i === kembar.subjek);
              const warnaSorot = sama ? wk : aksen;
              const gaya: React.CSSProperties = {
                background: sama || kepala ? `color-mix(in srgb, ${wk} 10%, ${latar})` : latar,
                borderTop: "1px solid #E5E7EB", borderLeft: i ? "1px solid #F1F5F9" : undefined,
                boxShadow: wk && i === 0 ? `inset 0.3em 0 0 ${wk}` : undefined,
                animation: `slideVisMuncul .3s ease-out ${r * 0.07}s both`,
              };
              /* [tabel-huruf-besar-v1] Kembar dashboard: huruf tabel lebih besar; kolom CONTOH
                 menyatukan translit + arti sebaris supaya baris lebih pendek. */
              const contoh = /contoh|kalimat|example/i.test(v.kolom[i]?.label || "");
              const ketKonsep = konsep && i === v.kolom.length - 1;
              const bendera = konsep && i === 0 ? benderaSlide(c.t) : null;
              const isiSel = konsep && !target ? (
                <span className={`flex items-center gap-[0.45em] leading-tight ${ketKonsep ? "text-[0.86em] font-semibold" : "text-[1em] font-bold"}`} style={{ color: "#374151" }}>
                  {bendera && <img src={bendera} alt="" className="shrink-0 rounded-[0.18em] object-cover" style={{ width: "1.45em", height: "1.05em", boxShadow: "0 0 0 1px #0000001a" }} />}
                  <span dir="auto">{c.t}</span>
                </span>
              ) : (
                <>
                  <span dir="auto" className={`${konsep ? "text-[1.08em] font-extrabold" : target ? "text-[1.22em] font-extrabold" : "text-[1.08em] font-bold"} leading-tight`} style={{ color: kepala && i === kembar.subjek ? wk : target ? "#111827" : "#374151", ...longgar(c.t) }}>
                    {target && c.seg?.length ? c.seg.map((p, k) => <span key={k} style={{ color: WARNA_SEG[p[1]] }}>{p[0]}</span>)
                      : target && sorot.length ? potongKata(c.t, sorot).map((b, k) => <span key={k} style={b.s ? { color: warnaSorot } : undefined}>{b.t}</span>)
                      : sama ? <span style={{ color: wk }}>{c.t}</span> : c.t}
                  </span>
                  {contoh && c.tr && c.arti ? (
                    <span className="text-[0.86em] leading-tight">
                      <span className="font-bold" style={{ color: aksen }}>{c.tr}</span>
                      <span style={{ color: "#4B5563" }}> · {c.arti}</span>
                    </span>
                  ) : (
                    <>
                      {c.tr && <span className="text-[0.88em] font-bold leading-tight" style={{ color: aksen }}>{c.tr}</span>}
                      {c.arti && <span className="text-[0.84em] leading-tight" style={{ color: "#4B5563" }}>{c.arti}</span>}
                    </>
                  )}
                </>
              );
              const kelas = "sv-anim flex min-w-0 flex-col justify-center gap-[0.12em] px-[0.8em] py-[0.32em]" + (konsep ? ` !py-[0.55em]${ketKonsep && bungkus ? "" : " whitespace-nowrap"}` : "");
              return target && ucap && c.t && !c.bisu
                ? <Bunyi key={`${r}-${i}`} teks={c.t} tr={c.tr} ucap={ucap} siapkan={siapkan} className={`${kelas} !rounded-none !shadow-none`} style={gaya}>{isiSel}</Bunyi>
                : <div key={`${r}-${i}`} className={kelas} style={gaya}>{isiSel}</div>;
            }))}
          </div>
        </div>
      </div>
      {jenisSeg.length > 1 && (
        <div className="flex shrink-0 flex-wrap items-center gap-x-[0.9em] gap-y-[0.3em] text-[0.74em] font-bold" style={{ color: "#4B5563" }}>
          {jenisSeg.map((j) => (
            <span key={j} className="inline-flex items-center gap-[0.35em]">
              <span className="inline-block h-[0.6em] w-[0.6em] rounded-full" style={{ background: WARNA_SEG[j] }} />
              <span style={{ color: WARNA_SEG[j] }}>{NAMA_SEG[j]}</span>
            </span>
          ))}
        </div>
      )}
      {kembar.namaTetap.length > 0 && (
        <div className="flex shrink-0 flex-wrap items-center gap-x-[0.9em] gap-y-[0.3em] text-[0.74em] font-bold" style={{ color: "#4B5563" }}>
          <span>Bentuknya tetap di semua kolom:</span>
          <span className="inline-flex items-center gap-[0.35em] rounded-full px-[0.7em] py-[0.15em]"
            style={{ color: WARNA_TETAP, background: `color-mix(in srgb, ${WARNA_TETAP} 12%, #FFFFFF)`, border: `1px solid color-mix(in srgb, ${WARNA_TETAP} 35%, #FFFFFF)` }}>
            <span className="inline-block h-[0.6em] w-[0.6em] rounded-full" style={{ background: WARNA_TETAP }} />
            <span dir="auto">{kembar.namaTetap.join(" · ")}</span>
          </span>
        </div>
      )}
      {kembar.legenda.length > 0 && (
        <div className="flex shrink-0 flex-wrap items-center gap-x-[0.9em] gap-y-[0.3em] text-[0.74em] font-bold" style={{ color: "#4B5563" }}>
          <span>Warna sama = bentuknya sama:</span>
          {kembar.legenda.map((g, i) => (
            <span key={i} className="inline-flex items-center gap-[0.35em] rounded-full px-[0.7em] py-[0.15em]"
              style={{ color: g.warna, background: `color-mix(in srgb, ${g.warna} 12%, #FFFFFF)`, border: `1px solid color-mix(in srgb, ${g.warna} 35%, #FFFFFF)` }}>
              <span className="inline-block h-[0.6em] w-[0.6em] rounded-full" style={{ background: g.warna }} />
              <span dir="auto">{g.nama.join(" = ")}</span>
            </span>
          ))}
        </div>
      )}
      {v.ket && <p className="shrink-0 text-[0.78em] font-medium" style={{ color: "#4B5563" }}>{v.ket}</p>}
    </div>
  );
}

/* ── [slide-sifat-gender-v1] Kata sifat × gender ──────────────────────────
   Permintaan owner 7 Des 2026 (Meet Polish A1.3 "Warna ikut gender kata benda"): contoh
   frasa dulu berderet acak; kini satu kolom per gender (maskulin · feminin · netral · jamak)
   dan satu baris per kata sifat, jadi perubahan akhirannya terbaca menyamping. */
const SIFAT_WARNA: Record<string, string> = {
  m: "#2563EB", f: "#DB2777", n: "#059669", c: "#0891B2", pl: "#7C3AED", mpl: "#4F46E5", fpl: "#C026D3", def: "#D97706",
};
const SIFAT_CADANGAN = ["#2563EB", "#DB2777", "#059669", "#7C3AED", "#D97706"];
/** "czarn[a] kawa" → potongan; bagian dalam kurung = yang menyesuaikan gender. */
const pecahSifat = (t: string) => {
  const p = t.split(/(\[[^\]]*\])/).filter(Boolean).map((b) => (b.startsWith("[") ? { t: b.slice(1, -1), s: true } : { t: b, s: false }));
  // Abugida (Devanagari dll.): "अच्छ[ा]" — tanda vokal menempel di konsonannya dan warnanya tak
  // terlihat kalau dipisah, jadi sorot diperluas ke satu aksara utuh (konsonan + nukta/virama + matra).
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i];
    if (!b.s || a.s) continue;
    while (a.t && (/^\p{M}/u.test(b.t) || /[\u094D\u09CD\u0A4D\u0ACD]$/.test(a.t) || /\p{M}$/u.test(a.t) && /^\p{M}/u.test(b.t))) {
      const c = Array.from(a.t);
      b.t = c.pop()! + b.t;
      a.t = c.join("");
    }
  }
  return p.filter((x) => x.t);
};
export const polosSifat = (t: string) => t.replace(/[[\]]/g, "");

function VisualSifat({ v, ucap, siapkan }: { v: Extract<Visual, { kind: "sifat" }>; ucap?: Ucap; siapkan?: (t: string) => void }) {
  const kotak = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(1);
  const en = useSlideEn();
  useLayoutEffect(() => {
    const el = kotak.current, x = isi.current;
    if (!el || !x) return;
    if (x.offsetHeight > el.clientHeight + 1 && skala > 0.6) setSkala((k) => Math.max(0.6, +(k - 0.06).toFixed(2)));
  }, [skala, v]);
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    let lebar = el.clientWidth, tinggi = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === lebar && el.clientHeight === tinggi) return;
      lebar = el.clientWidth; tinggi = el.clientHeight;
      setSkala(1);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const warna = v.kolom.map((k, i) => (k.g && SIFAT_WARNA[k.g]) || SIFAT_CADANGAN[i % SIFAT_CADANGAN.length]);
  const n = v.kolom.length;
  const kolomGrid = `minmax(0,0.78fr) repeat(${n}, minmax(0,1fr))`;
  return (
    <div className="flex h-full flex-col gap-[0.9cqh]">
      <style>{MUNCUL}</style>
      {v.aturan && (
        <div className="shrink-0 self-center rounded-full px-[1.1em] py-[0.3em] text-center text-[0.9em] font-bold" style={{ background: "#F3F4F6", color: "#374151" }}>
          {v.aturan}
        </div>
      )}
      <div ref={kotak} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        <div ref={isi} className="grid min-h-full gap-[0.45em]" style={{ fontSize: `${skala}em`, gridTemplateColumns: kolomGrid, gridTemplateRows: `auto repeat(${v.baris.length}, minmax(0,1fr))` }}>
          {/* Kepala: kotak sudut + satu kartu per gender berisi akhirannya. */}
          <div className="flex items-end px-[0.3em] pb-[0.2em] text-[0.72em] font-extrabold uppercase tracking-wider" style={{ color: "#9CA3AF" }}>{en ? "Adjective" : "Kata sifat"}</div>
          {v.kolom.map((k, i) => (
            <div key={i} className="sv-anim flex min-w-0 flex-col items-center justify-center gap-[0.15em] rounded-[0.7em] px-[0.4em] py-[0.35em] text-center"
              style={{ background: warna[i], animation: `slideVisMuncul .35s ease-out ${i * 0.06}s both` }}>
              <span className="text-[0.74em] font-extrabold uppercase leading-tight tracking-wider text-white">{k.label}</span>
              {k.akhiran && (
                <span dir="auto" className="rounded-full bg-white px-[0.6em] py-[0.02em] text-[1.05em] font-extrabold leading-snug" style={{ color: warna[i] }}>{k.akhiran}</span>
              )}
            </div>
          ))}
          {v.baris.map((b, r) => (
            <Fragment key={r}>
              <div className="sv-anim flex min-w-0 flex-col justify-center rounded-[0.7em] px-[0.6em] py-[0.3em] leading-tight"
                style={{ background: "#F9FAFB", border: "1px solid #E5E7EB", animation: `slideVisMuncul .3s ease-out ${0.12 + r * 0.08}s both` }}>
                <span dir="auto" className="text-[1.02em] font-extrabold [overflow-wrap:anywhere]" style={{ color: "#111827" }}>{b.dasar}</span>
                {b.dasarTr && <span className="text-[0.74em] font-bold" style={{ color: "#6B7280" }}>{b.dasarTr}</span>}
                {b.arti && <span className="text-[0.76em]" style={{ color: "#6B7280" }}>{b.arti}</span>}
              </div>
              {b.sel.map((c, i) => {
                const w = warna[i];
                const gaya: React.CSSProperties = {
                  background: `color-mix(in srgb, ${w} 7%, #FFFFFF)`, border: `1px solid color-mix(in srgb, ${w} 28%, #FFFFFF)`,
                  animation: `slideVisMuncul .3s ease-out ${0.12 + r * 0.08 + i * 0.03}s both`,
                };
                const kelas = "sv-anim flex min-w-0 flex-col justify-center gap-[0.1em] rounded-[0.7em] px-[0.6em] py-[0.3em] leading-tight";
                if (!c) return <div key={i} className={`${kelas} items-center`} style={{ ...gaya, color: "#D1D5DB" }}>—</div>;
                const polos = polosSifat(c.t);
                const isiSel = (
                  <>
                    <span dir="auto" className="text-[1.12em] font-extrabold [overflow-wrap:anywhere]" style={{ color: "#111827" }}>
                      {pecahSifat(c.t).map((p, k) => p.s
                        ? <span key={k} className="rounded-[0.15em]" style={{ color: w, background: `color-mix(in srgb, ${w} 14%, transparent)` }}>{p.t}</span>
                        : <span key={k}>{p.t}</span>)}
                    </span>
                    {c.tr && <span className="text-[0.78em] font-bold" style={{ color: w }}>{c.tr}</span>}
                    {c.arti && <span className="text-[0.76em]" style={{ color: "#4B5563" }}>{c.arti}</span>}
                  </>
                );
                return ucap
                  ? <Bunyi key={i} teks={polos} tr={c.tr} ucap={ucap} siapkan={siapkan} className={kelas} style={gaya}>{isiSel}</Bunyi>
                  : <div key={i} className={kelas} style={gaya}>{isiSel}</div>;
              })}
            </Fragment>
          ))}
        </div>
      </div>
      {v.ket && <p className="shrink-0 text-[0.78em] font-medium" style={{ color: "#4B5563" }}>{v.ket}</p>}
    </div>
  );
}

/* ── [slide-artikel-gender-v1] Artikel × gender & ciri per gender ──────────
   Permintaan owner 17 Des 2026 (Meet Davin German A1.1 sesi 13): materi gender dibuat slide
   khusus — tabel artikel tentu · tak tentu · negatif per gender (+ jamak), dan satu slide per
   gender berisi ciri pembeda + contoh kata. Warna gender = SIFAT_WARNA (sama dengan slide sifat). */
const ARTIKEL_JENIS: Record<string, { w: string; Ikon: typeof Target; id: [string, string]; en: [string, string] }> = {
  tentu: { w: "#0F766E", Ikon: Target, id: ["Tentu", "yang itu"], en: ["Definite", "the"] },
  taktentu: { w: "#D97706", Ikon: CircleDashed, id: ["Tak tentu", "sebuah / seorang"], en: ["Indefinite", "a / an"] },
  negatif: { w: "#DC2626", Ikon: Ban, id: ["Negatif", "bukan / tidak ada"], en: ["Negative", "no / not a"] },
  lain: { w: "#475569", Ikon: Shapes, id: ["Lainnya", ""], en: ["Other", ""] },
};

/** Ukuran huruf menyusut sampai isi muat di kotak (sama seperti VisualSifat). */
function useMuat(dep: unknown) {
  const kotak = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(1);
  useLayoutEffect(() => {
    const el = kotak.current, x = isi.current;
    if (!el || !x) return;
    if (x.offsetHeight > el.clientHeight + 1 && skala > 0.6) setSkala((k) => Math.max(0.6, +(k - 0.06).toFixed(2)));
  }, [skala, dep]);
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    let lebar = el.clientWidth, tinggi = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === lebar && el.clientHeight === tinggi) return;
      lebar = el.clientWidth; tinggi = el.clientHeight;
      setSkala(1);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { kotak, isi, skala };
}

/** Teks bertanda `[ ]`: bagian dalam kurung jadi pil berwarna penuh (artikel/akhiran). */
function TeksPil({ t, w }: { t: string; w: string }) {
  // Potongan dikelompokkan per kata (dipisah spasi) supaya pil tidak terpisah dari katanya saat patah baris.
  const kata: { t: string; s: boolean }[][] = [[]];
  for (const p of pecahSifat(t)) {
    p.t.split(/(\s+)/).forEach((x, i) => {
      if (i % 2) { kata.push([{ t: x, s: false }], []); return; }
      if (x) kata[kata.length - 1].push({ t: x, s: p.s });
    });
  }
  return (
    <span dir="auto">
      {kata.filter((k) => k.length).map((k, i) => (
        <span key={i} className={k.length === 1 && !k[0].t.trim() ? "" : "inline-block whitespace-nowrap"}>
          {k.map((p, j) => p.s
            ? <span key={j} className="mx-[0.04em] inline-block rounded-[0.3em] px-[0.22em] text-white" style={{ background: w, boxShadow: `0 0.08em 0 color-mix(in srgb, ${w} 60%, #000)` }}>{p.t}</span>
            : <span key={j}>{p.t}</span>)}
        </span>
      ))}
    </span>
  );
}

function VisualArtikel({ v, ucap, siapkan }: { v: Extract<Visual, { kind: "artikel" }>; ucap?: Ucap; siapkan?: (t: string) => void }) {
  const { kotak, isi, skala } = useMuat(v);
  const en = useSlideEn();
  const warna = v.kolom.map((k, i) => (k.g && SIFAT_WARNA[k.g]) || SIFAT_CADANGAN[i % SIFAT_CADANGAN.length]);
  const n = v.kolom.length;
  return (
    <div className="flex h-full flex-col gap-[0.9cqh]">
      <style>{MUNCUL}</style>
      {v.aturan && (
        <div className="shrink-0 self-center rounded-full px-[1.1em] py-[0.3em] text-center text-[0.9em] font-bold" style={{ background: "#F3F4F6", color: "#374151" }}>
          {v.aturan}
        </div>
      )}
      <div ref={kotak} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        <div ref={isi} className="grid min-h-full gap-[0.45em]" style={{ fontSize: `${skala}em`, gridTemplateColumns: `minmax(0,0.85fr) repeat(${n}, minmax(0,1fr))`, gridTemplateRows: `auto repeat(${v.baris.length}, minmax(0,1fr))` }}>
          <div />
          {v.kolom.map((k, i) => (
            <div key={i} className="sv-anim relative flex min-w-0 flex-col items-center justify-center gap-[0.1em] overflow-hidden rounded-[0.7em] px-[0.4em] py-[0.4em] text-center"
              style={{ background: `linear-gradient(160deg, ${warna[i]}, color-mix(in srgb, ${warna[i]} 75%, #000))`, animation: `slideVisMuncul .35s ease-out ${i * 0.06}s both` }}>
              <span className="text-[0.78em] font-extrabold uppercase leading-tight tracking-wider text-white">{k.label}</span>
              {k.akhiran && <span dir="auto" className="text-[0.78em] font-semibold leading-tight text-white/85">{k.akhiran}</span>}
            </div>
          ))}
          {v.baris.map((b, r) => {
            const J = ARTIKEL_JENIS[b.jenis] || ARTIKEL_JENIS.lain;
            const [lbl, arti] = en ? J.en : J.id;
            return (
              <Fragment key={r}>
                <div className="sv-anim flex min-w-0 items-center gap-[0.5em] rounded-[0.7em] px-[0.55em] py-[0.35em] leading-tight"
                  style={{ background: `color-mix(in srgb, ${J.w} 9%, #FFFFFF)`, borderLeft: `0.3em solid ${J.w}`, animation: `slideVisMuncul .3s ease-out ${0.12 + r * 0.1}s both` }}>
                  <span className="flex h-[1.9em] w-[1.9em] shrink-0 items-center justify-center rounded-full text-white" style={{ background: J.w }}>
                    <J.Ikon className="h-[1.1em] w-[1.1em]" strokeWidth={2.4} />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[0.95em] font-extrabold" style={{ color: J.w }}>{b.label || lbl}</span>
                    {(b.arti || arti) && <span className="text-[0.74em] font-semibold" style={{ color: "#6B7280" }}>{b.arti || arti}</span>}
                  </span>
                </div>
                {b.sel.map((c, i) => {
                  const w = warna[i];
                  const gaya: React.CSSProperties = {
                    background: `color-mix(in srgb, ${w} 6%, #FFFFFF)`, border: `1px solid color-mix(in srgb, ${w} 26%, #FFFFFF)`,
                    animation: `slideVisMuncul .3s ease-out ${0.12 + r * 0.1 + i * 0.04}s both`,
                  };
                  const kelas = "sv-anim flex min-w-0 flex-col items-center justify-center gap-[0.12em] rounded-[0.7em] px-[0.45em] py-[0.3em] text-center leading-tight";
                  if (!c) return <div key={i} className={kelas} style={{ ...gaya, color: "#D1D5DB" }}>—</div>;
                  const isiSel = (
                    <>
                      <span className="text-[1.15em] font-extrabold" style={{ color: "#111827" }}><TeksPil t={c.t} w={w} /></span>
                      {c.tr && <span className="text-[0.76em] font-bold" style={{ color: w }}>{c.tr}</span>}
                      {c.arti && <span className="text-[0.74em]" style={{ color: "#4B5563" }}>{c.arti}</span>}
                    </>
                  );
                  const polos = polosSifat(c.t).replace(/^[∅—–-]\s*/, "");
                  return ucap
                    ? <Bunyi key={i} teks={polos} tr={c.tr} ucap={ucap} siapkan={siapkan} className={kelas} style={gaya}>{isiSel}</Bunyi>
                    : <div key={i} className={kelas} style={gaya}>{isiSel}</div>;
                })}
              </Fragment>
            );
          })}
        </div>
      </div>
      {v.ket && <p className="shrink-0 text-[0.78em] font-medium" style={{ color: "#4B5563" }}>{v.ket}</p>}
    </div>
  );
}

/* ── [slide-kasus-v1] Slide khusus kasus ───────────────────────────────────
   Permintaan owner 26 Des 2026: materi kasus (nominatif/akusatif/datif/…) punya slide sendiri.
   Tiap kasus berwarna tetap di semua bahasa supaya siswa mengenalinya dari warnanya. */
const KASUS_WARNA: Record<string, string> = { nom: "#475569", akk: "#C2410C", dat: "#15803D", gen: "#7C3AED", ins: "#0E7490", lok: "#1D4ED8", vok: "#BE185D", abl: "#A16207", part: "#4D7C0F", lain: "#0F766E" };

/** Kata bertanda `[ ]` = bagian yang berubah; diwarnai (bukan pil) supaya aksara sambung tetap utuh. */
function TeksKasus({ t, w }: { t: string; w: string }) {
  return (
    <span dir="auto" className="[overflow-wrap:anywhere]">
      {pecahSifat(t).map((p, k) => p.s
        ? <span key={k} className="rounded-[0.15em]" style={{ color: w, background: `color-mix(in srgb, ${w} 15%, transparent)` }}>{p.t}</span>
        : <span key={k}>{p.t}</span>)}
    </span>
  );
}

type KataKasus = { t: string; tr?: string; arti?: string };

function VisualKasus({ v, ucap, siapkan }: { v: Extract<Visual, { kind: "kasus" }>; ucap?: Ucap; siapkan?: (t: string) => void }) {
  const { kotak, isi, skala } = useMuat(v);
  const en = useSlideEn();
  const w = KASUS_WARNA[v.kasus] || KASUS_WARNA.lain;
  const adaLabel = v.baris.some((b) => b.label);
  const adaContoh = v.baris.some((b) => b.contoh);
  const kolom = [adaLabel ? "minmax(0,0.72fr)" : "", "minmax(0,0.85fr)", "1.3em", "minmax(0,0.95fr)", adaContoh ? "minmax(0,1.7fr)" : ""].filter(Boolean).join(" ");
  const sel = (c: KataKasus, warna: string, tebal: boolean) => {
    const kelas = "flex min-w-0 flex-col justify-center rounded-[0.6em] px-[0.55em] py-[0.25em] leading-tight";
    const gaya: React.CSSProperties = tebal
      ? { background: `color-mix(in srgb, ${w} 8%, #FFFFFF)`, border: `1px solid color-mix(in srgb, ${w} 30%, #FFFFFF)` }
      : { background: "#FFFFFF", border: "1px solid #E5E7EB" };
    const isiKata = (
      <>
        <span className="text-[1.05em] font-extrabold" style={{ color: "#111827" }}><TeksKasus t={c.t} w={warna} /></span>
        {c.tr && <span className="text-[0.74em] font-bold" style={{ color: warna }}>{c.tr}</span>}
        {c.arti && <span className="text-[0.76em]" style={{ color: "#4B5563" }}>{c.arti}</span>}
      </>
    );
    const polos = polosSifat(c.t);
    return ucap
      ? <Bunyi teks={polos} tr={c.tr} ucap={ucap} siapkan={siapkan} className={kelas} style={gaya}>{isiKata}</Bunyi>
      : <div className={kelas} style={gaya}>{isiKata}</div>;
  };
  return (
    <div className="flex h-full flex-col gap-[0.8cqh]">
      <style>{MUNCUL}</style>
      <div className="sv-anim flex shrink-0 flex-wrap items-center gap-x-[0.7em] gap-y-[0.2em] rounded-[0.8em] px-[0.8em] py-[0.4em] text-white"
        style={{ background: `linear-gradient(120deg, ${w}, color-mix(in srgb, ${w} 70%, #000))`, animation: "slideVisMuncul .35s ease-out both" }}>
        <span className="text-[1.25em] font-black uppercase tracking-wide">{v.label}</span>
        {v.asli && <span dir="auto" className="text-[0.95em] font-semibold text-white/90">{v.asli}</span>}
        {v.tanya && <span dir="auto" className="rounded-full bg-white px-[0.7em] py-[0.05em] text-[0.95em] font-extrabold" style={{ color: w }}>{v.tanya}</span>}
        {v.fungsi && <span className="ml-auto text-[0.86em] font-semibold text-white/95">{v.fungsi}</span>}
      </div>
      <div ref={kotak} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        <div ref={isi} className="grid min-h-full gap-x-[0.4em] gap-y-[0.45em]" style={{ fontSize: `${skala}em`, gridTemplateColumns: kolom, gridAutoRows: "minmax(0,1fr)" }}>
          {v.baris.map((b, r) => {
            const wg = (b.g && SIFAT_WARNA[b.g]) || "#475569";
            return (
              <Fragment key={r}>
                {adaLabel && (
                  <div className="flex min-w-0 flex-col justify-center gap-[0.1em] rounded-[0.6em] px-[0.55em] py-[0.25em] leading-tight"
                    style={{ background: `color-mix(in srgb, ${wg} 9%, #FFFFFF)`, borderLeft: `0.3em solid ${wg}` }}>
                    <span className="text-[0.84em] font-extrabold [overflow-wrap:anywhere]" style={{ color: wg }}>{b.label}</span>
                    {b.aturan && <span dir="auto" className="text-[0.8em] font-bold" style={{ color: "#374151" }}>{b.aturan}</span>}
                  </div>
                )}
                {sel(b.dasar, "#6B7280", false)}
                <span className="flex items-center justify-center text-[1.1em] font-black" style={{ color: b.tetap ? "#9CA3AF" : w }}>
                  {b.tetap ? <Equal className="h-[1em] w-[1em]" strokeWidth={3} aria-label={en ? "no change" : "tetap"} /> : "→"}
                </span>
                {sel(b.jadi, w, true)}
                {adaContoh && (b.contoh ? sel(b.contoh, w, false) : <span />)}
              </Fragment>
            );
          })}
        </div>
      </div>
      {v.pemicu && (
        <div className="flex shrink-0 flex-wrap items-center gap-[0.4em] rounded-[0.75em] px-[0.6em] py-[0.3em]" style={{ background: "#F9FAFB", border: "1px solid #E5E7EB" }}>
          <span className="text-[0.76em] font-extrabold uppercase tracking-wide" style={{ color: w }}>{en ? "Used after" : "Dipakai sesudah"}</span>
          {v.pemicu.map((p, k) => (
            <span key={k} className="rounded-full px-[0.6em] py-[0.05em] text-[0.84em]" style={{ background: `color-mix(in srgb, ${w} 10%, #FFFFFF)`, color: "#111827" }}>
              <b dir="auto">{polosSifat(p.t)}</b>{p.tr && <span style={{ color: w }}> {p.tr}</span>}{p.arti && <span style={{ color: "#6B7280" }}> · {p.arti}</span>}
            </span>
          ))}
        </div>
      )}
      {v.ket && <p className="shrink-0 text-[0.78em] font-medium" style={{ color: "#4B5563" }}>{v.ket}</p>}
    </div>
  );
}

function VisualPetaKasus({ v, ucap, siapkan }: { v: Extract<Visual, { kind: "petakasus" }>; ucap?: Ucap; siapkan?: (t: string) => void }) {
  const { kotak, isi, skala } = useMuat(v);
  const en = useSlideEn();
  const warna = v.kolom.map((k, i) => (k.g && SIFAT_WARNA[k.g]) || SIFAT_CADANGAN[i % SIFAT_CADANGAN.length]);
  return (
    <div className="flex h-full flex-col gap-[0.8cqh]">
      <style>{MUNCUL}</style>
      {v.aturan && <div className="shrink-0 self-center rounded-full px-[1.1em] py-[0.25em] text-center text-[0.86em] font-bold" style={{ background: "#F3F4F6", color: "#374151" }}>{v.aturan}</div>}
      <div ref={kotak} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        <div ref={isi} className="grid min-h-full gap-[0.35em]" style={{ fontSize: `${skala}em`, gridTemplateColumns: `minmax(0,1.05fr) repeat(${v.kolom.length}, minmax(0,1fr))`, gridTemplateRows: `auto repeat(${v.baris.length}, minmax(0,1fr))` }}>
          <div className="flex items-end px-[0.3em] text-[0.72em] font-extrabold uppercase tracking-wider" style={{ color: "#9CA3AF" }}>{en ? "Case" : "Kasus"}</div>
          {v.kolom.map((k, i) => (
            <div key={i} className="flex min-w-0 flex-col items-center justify-center rounded-[0.6em] px-[0.4em] py-[0.3em] text-center text-white" style={{ background: warna[i] }}>
              <span className="text-[0.76em] font-extrabold uppercase leading-tight tracking-wider">{k.label}</span>
              {k.akhiran && <span dir="auto" className="text-[0.76em] font-semibold leading-tight text-white/90">{k.akhiran}</span>}
            </div>
          ))}
          {v.baris.map((b, r) => {
            const w = KASUS_WARNA[b.kasus] || KASUS_WARNA.lain;
            return (
              <Fragment key={r}>
                <div className="flex min-w-0 flex-col justify-center rounded-[0.6em] px-[0.55em] py-[0.2em] leading-tight" style={{ background: `color-mix(in srgb, ${w} 10%, #FFFFFF)`, borderLeft: `0.3em solid ${w}` }}>
                  <span className="text-[0.9em] font-extrabold" style={{ color: w }}>{b.label}{b.asli && <span dir="auto" className="text-[0.82em] font-semibold" style={{ color: "#6B7280" }}> {b.asli}</span>}</span>
                  {b.tanya && <span dir="auto" className="text-[0.74em] font-semibold" style={{ color: "#4B5563" }}>{b.tanya}</span>}
                </div>
                {b.sel.map((c, i) => {
                  const kelas = "flex min-w-0 flex-col items-center justify-center rounded-[0.6em] px-[0.4em] py-[0.2em] text-center leading-tight";
                  const gaya: React.CSSProperties = { background: "#FFFFFF", border: `1px solid color-mix(in srgb, ${w} 26%, #FFFFFF)` };
                  if (!c) return <div key={i} className={kelas} style={{ ...gaya, color: "#D1D5DB" }}>—</div>;
                  const isiSel = (
                    <>
                      <span className="text-[1.02em] font-extrabold" style={{ color: "#111827" }}><TeksKasus t={c.t} w={w} /></span>
                      {c.tr && <span className="text-[0.72em] font-bold" style={{ color: w }}>{c.tr}</span>}
                      {c.arti && <span className="text-[0.7em]" style={{ color: "#6B7280" }}>{c.arti}</span>}
                    </>
                  );
                  return ucap
                    ? <Bunyi key={i} teks={polosSifat(c.t)} tr={c.tr} ucap={ucap} siapkan={siapkan} className={kelas} style={gaya}>{isiSel}</Bunyi>
                    : <div key={i} className={kelas} style={gaya}>{isiSel}</div>;
                })}
              </Fragment>
            );
          })}
        </div>
      </div>
      {v.ket && <p className="shrink-0 text-[0.78em] font-medium" style={{ color: "#4B5563" }}>{v.ket}</p>}
    </div>
  );
}

function VisualGender({ v, ucap, siapkan }: { v: Extract<Visual, { kind: "gender" }>; ucap?: Ucap; siapkan?: (t: string) => void }) {
  const { kotak, isi, skala } = useMuat(v);
  const en = useSlideEn();
  const w = SIFAT_WARNA[v.g] || SIFAT_CADANGAN[0];
  const kata = (c: { t: string; tr?: string; arti?: string }, k: number, awas = false) => {
    const kelas = "flex min-w-0 flex-col rounded-[0.55em] px-[0.5em] py-[0.2em] leading-tight";
    const gaya: React.CSSProperties = awas
      ? { background: "#FFFFFF", border: "1px solid #FCD34D" }
      : { background: "#FFFFFF", border: `1px solid color-mix(in srgb, ${w} 25%, #FFFFFF)` };
    const isiKata = (
      <>
        <span className="text-[1em] font-extrabold" style={{ color: "#111827" }}><TeksPil t={c.t} w={awas ? "#B45309" : w} /></span>
        {c.tr && <span className="text-[0.72em] font-bold" style={{ color: w }}>{c.tr}</span>}
        {c.arti && <span className="text-[0.72em]" style={{ color: "#6B7280" }}>{c.arti}</span>}
      </>
    );
    return ucap
      ? <Bunyi key={k} teks={polosSifat(c.t)} tr={c.tr} ucap={ucap} siapkan={siapkan} className={kelas} style={gaya}>{isiKata}</Bunyi>
      : <div key={k} className={kelas} style={gaya}>{isiKata}</div>;
  };
  const kolom = v.ciri.length > 3 ? 2 : 1;
  return (
    <div className="flex h-full flex-col gap-[0.8cqh]">
      <style>{MUNCUL}</style>
      <div className="sv-anim flex shrink-0 items-center gap-[0.7em] rounded-[0.8em] px-[0.8em] py-[0.4em] text-white"
        style={{ background: `linear-gradient(120deg, ${w}, color-mix(in srgb, ${w} 70%, #000))`, animation: "slideVisMuncul .35s ease-out both" }}>
        <span className="text-[1.35em] font-black uppercase tracking-wide">{v.label}</span>
        {v.artikel && <span dir="auto" className="rounded-full bg-white px-[0.7em] py-[0.05em] text-[1.1em] font-extrabold" style={{ color: w }}>{v.artikel}</span>}
      </div>
      <div ref={kotak} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        <div ref={isi} className="grid min-h-full gap-[0.5em]" style={{ fontSize: `${skala}em`, gridTemplateColumns: `repeat(${kolom}, minmax(0,1fr))`, gridAutoRows: "minmax(0,1fr)" }}>
          {v.ciri.map((c, i) => (
            <div key={i} className={`sv-anim flex min-w-0 items-center gap-[0.7em] rounded-[0.75em] px-[0.6em] py-[0.4em] ${kolom === 2 && v.ciri.length % 2 === 1 && i === v.ciri.length - 1 ? "col-span-2" : ""}`}
              style={{ background: `color-mix(in srgb, ${w} 7%, #FFFFFF)`, borderLeft: `0.3em solid ${w}`, animation: `slideVisMuncul .3s ease-out ${0.1 + i * 0.08}s both` }}>
              <div className="flex w-[30%] shrink-0 flex-col gap-[0.15em]">
                <span dir="auto" className="self-start rounded-[0.4em] px-[0.5em] py-[0.08em] text-[1.05em] font-extrabold text-white" style={{ background: w }}>{c.ciri}</span>
                {c.ket && <span className="text-[0.74em] font-semibold leading-tight" style={{ color: "#4B5563" }}>{c.ket}</span>}
              </div>
              <div className="flex min-w-0 flex-1 flex-wrap gap-[0.35em]">{c.contoh.map((x, k) => kata(x, k))}</div>
            </div>
          ))}
        </div>
      </div>
      {v.awas && (
        <div className="sv-anim flex shrink-0 items-center gap-[0.6em] rounded-[0.75em] px-[0.6em] py-[0.35em]"
          style={{ background: "#FFFBEB", border: "1px solid #FCD34D", animation: `slideVisMuncul .3s ease-out ${0.1 + v.ciri.length * 0.08}s both` }}>
          <span className="flex shrink-0 items-center gap-[0.3em] text-[0.82em] font-extrabold uppercase tracking-wide" style={{ color: "#B45309" }}>
            <TriangleAlert className="h-[1.1em] w-[1.1em]" strokeWidth={2.4} />{en ? "Exceptions" : "Pengecualian"}
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap gap-[0.35em]">{v.awas.map((x, k) => kata(x, k, true))}</div>
        </div>
      )}
      {v.ket && <p className="shrink-0 text-[0.78em] font-medium" style={{ color: "#4B5563" }}>{v.ket}</p>}
    </div>
  );
}

/* [slide-angka-v1] Rumus bilangan: kata dipotong per peran (satuan · penyambung · puluhan · kali),
   tiap peran berwarna sendiri dan nilainya tertulis kecil di bawah — mis. ein·und·zwanzig = 1 + 20. */
const ANGKA_WARNA: Record<string, string> = { satuan: "#E8590C", puluhan: "#2563EB", ratusan: "#0E7490", ribuan: "#15803D", jutaan: "#B45309", sambung: "#7C3AED", kali: "#0F9D74", kurang: "#DB2777", lain: "#475569" };
const ANGKA_NAMA: Record<string, [string, string]> = {
  satuan: ["satuan", "units"], puluhan: ["puluhan", "tens"], ratusan: ["ratusan", "hundreds"], ribuan: ["ribuan", "thousands"], jutaan: ["jutaan", "millions"], sambung: ["penyambung", "link"],
  kali: ["kali", "times"], kurang: ["kurang", "minus"], lain: ["", ""],
};

function VisualAngka({ v, ucap, siapkan, aksen }: { v: Extract<Visual, { kind: "angka" }>; ucap?: Ucap; siapkan?: (t: string) => void; aksen: string }) {
  const kotak = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(1);
  const en = useSlideEn();
  useLayoutEffect(() => {
    const el = kotak.current, x = isi.current;
    if (!el || !x) return;
    if (x.offsetHeight > el.clientHeight + 1 && skala > 0.6) setSkala((k) => Math.max(0.6, +(k - 0.06).toFixed(2)));
  }, [skala, v]);
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    let lebar = el.clientWidth, tinggi = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === lebar && el.clientHeight === tinggi) return;
      lebar = el.clientWidth; tinggi = el.clientHeight;
      setSkala(1);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const MERAH = "#DC2626";
  const dipakai = Array.from(new Set([...v.rumus, ...v.contoh.flatMap((c) => c.bagian)].map((b) => b.p))).filter((p) => p !== "lain");
  const dua = v.contoh.length > 3;
  return (
    <div className="flex h-full flex-col gap-[0.9cqh]">
      <style>{MUNCUL}</style>
      {v.aturan && (
        <div className="shrink-0 self-center rounded-full px-[1.1em] py-[0.3em] text-center text-[0.9em] font-bold" style={{ background: "#F3F4F6", color: "#374151" }}>
          {v.aturan}
        </div>
      )}
      {v.rumus.length > 0 && (
        <div className="flex shrink-0 flex-wrap items-start justify-center gap-x-[0.5em] gap-y-[0.3em]">
          {v.rumus.map((b, i) => {
            const w = ANGKA_WARNA[b.p];
            return (
              <Fragment key={i}>
                {i > 0 && <span className="pt-[0.25em] text-[1.3em] font-extrabold" style={{ color: "#9CA3AF" }}>+</span>}
                <div className="sv-anim flex flex-col items-center gap-[0.15em]" style={{ animation: `slideVisMuncul .3s ease-out ${i * 0.08}s both` }}>
                  <span dir="auto" className="rounded-[0.6em] px-[0.8em] py-[0.2em] text-[1.3em] font-extrabold text-white" style={{ background: w }}>{en && b.t === ANGKA_NAMA[b.p][0] ? ANGKA_NAMA[b.p][1] : b.t}</span>
                  {b.nilai && <span className="text-[0.74em] font-bold" style={{ color: w }}>{b.nilai}</span>}
                </div>
              </Fragment>
            );
          })}
        </div>
      )}
      {v.indo && (
        <div className="shrink-0 self-center rounded-[0.6em] px-[0.9em] py-[0.25em] text-center text-[0.82em] font-semibold" style={{ background: `color-mix(in srgb, ${aksen} 8%, #FFFFFF)`, color: "#374151", border: `1px dashed color-mix(in srgb, ${aksen} 35%, #FFFFFF)` }}>
          {v.indo}
        </div>
      )}
      <div ref={kotak} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        <div ref={isi} className={`grid min-h-full gap-[0.45em] ${dua ? "grid-cols-2" : "grid-cols-1"}`} style={{ fontSize: `${skala}em`, gridAutoRows: "minmax(0,1fr)" }}>
          {v.contoh.map((c, r) => {
            const teks = (c.tulis || c.bagian.map((b) => b.t).join("")).replace(/\s+/g, " ").trim();
            const gaya: React.CSSProperties = {
              background: c.awas ? "#FEF2F2" : "#FFFFFF", border: `1px solid ${c.awas ? "#FCA5A5" : "#E5E7EB"}`,
              animation: `slideVisMuncul .3s ease-out ${0.15 + r * 0.06}s both`,
            };
            const kelas = "sv-anim flex min-w-0 items-center gap-[0.7em] rounded-[0.8em] px-[0.6em] py-[0.35em] text-left";
            const isiKartu = (
              <>
                <span className="flex h-[2.4em] min-w-[2.7em] shrink-0 items-center justify-center rounded-[0.6em] px-[0.3em] text-[1.45em] font-extrabold"
                  style={{ background: c.awas ? MERAH : `color-mix(in srgb, ${aksen} 12%, #FFFFFF)`, color: c.awas ? "#fff" : aksen }}>{c.n}</span>
                <span className="flex min-w-0 flex-1 flex-col gap-[0.1em]">
                  <span dir="auto" className="flex flex-wrap items-end leading-tight">
                    {c.bagian.map((b, k) => {
                      const w = ANGKA_WARNA[b.p];
                      return (
                        <span key={k} className="relative inline-block pb-[0.85em]">
                          <span className="whitespace-pre text-[1.25em] font-extrabold" style={{ color: w }}>{b.t}</span>
                          {/* Nilai tak ikut melebarkan potongan: "s" (× 20) tetap menempel ke "tre". */}
                          {b.nilai && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-[0.66em] font-bold leading-none" style={{ color: w, opacity: 0.9 }}>{b.nilai}</span>}
                        </span>
                      );
                    })}
                    {ucap && <Volume2 aria-hidden className="mb-[1.1em] ml-[0.35em] h-[0.9em] w-[0.9em] shrink-0" style={{ color: "#9CA3AF" }} />}
                  </span>
                  {c.catatan && <span className="text-[0.76em] font-medium leading-snug" style={{ color: c.awas ? MERAH : "#4B5563" }}>{c.catatan}</span>}
                </span>
              </>
            );
            return ucap && teks
              ? <Bunyi key={r} teks={teks} ucap={ucap} siapkan={siapkan} className={kelas} style={gaya}>{isiKartu}</Bunyi>
              : <div key={r} className={kelas} style={gaya}>{isiKartu}</div>;
          })}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-x-[0.9em] gap-y-[0.2em] text-[0.72em] font-bold">
        {dipakai.map((p) => (
          <span key={p} className="inline-flex items-center gap-[0.3em]" style={{ color: ANGKA_WARNA[p] }}>
            <span className="h-[0.7em] w-[0.7em] rounded-full" style={{ background: ANGKA_WARNA[p] }} />{ANGKA_NAMA[p][en ? 1 : 0]}
          </span>
        ))}
        {v.ket && <span className="font-medium" style={{ color: "#4B5563" }}>{v.ket}</span>}
      </div>
    </div>
  );
}

export function SlideVisual({ visual, aksen, ucap, siapkan, lang }: {
  visual: Visual; aksen: string;
  /** Kode bahasa slide — klip rekaman hanya dipakai untuk Mandarin ("zh"). */
  lang?: string | null;
  /** Bunyikan teks (Hanzi/aksara asli); tanpa ini visual tidak bisa diklik. */
  ucap?: Ucap;
  siapkan?: (teks: string) => void;
}) {
  const klip = !!ucap && /^zh/i.test(lang || "");
  // Klip kata di slide ini diunduh di muka (±5 KB/kata) supaya klik pertama langsung bunyi.
  useEffect(() => {
    if (!klip) return;
    const teks = visual.kind === "kelompok"
      ? visual.groups.flatMap((g) => g.chips.map((c) => c.hanzi || ""))
      : visual.kind === "sejarah" ? visual.peristiwa.map((p) => p.asli || "")
      : visual.kind === "banding" ? visual.rows.flatMap((r) => r.target.map((t) => t.t))
      : visual.kind === "tabel" ? visual.baris.flatMap((b) => b.filter((_, i) => visual.kolom[i]?.target).map((c) => c.t))
      : visual.kind === "sifat" || visual.kind === "artikel" ? visual.baris.flatMap((b) => b.sel.map((c) => (c ? polosSifat(c.t) : "")))
      : visual.kind === "kasus" ? visual.baris.flatMap((b) => [b.dasar.t, b.jadi.t, b.contoh?.t || ""].map(polosSifat))
      : visual.kind === "petakasus" ? visual.baris.flatMap((b) => b.sel.map((c) => (c ? polosSifat(c.t) : "")))
      : visual.kind === "gender" ? [...visual.ciri.flatMap((c) => c.contoh.map((x) => polosSifat(x.t))), ...(visual.awas || []).map((x) => polosSifat(x.t))]
      : visual.kind === "urutan" ? visual.baris.filter((b) => b.target && !b.salah).map((b) => b.kata.filter(Boolean).join(" "))
      : visual.kind === "angka" ? visual.contoh.map((c) => c.tulis || c.bagian.map((b) => b.t).join(""))
      : visual.kind === "plural" ? visual.pola.flatMap((g) => g.contoh.flatMap((c) => [c.tunggal, polosSifat(c.jamak)]))
      : visual.kind === "alfabet" || visual.kind === "bunyi" || visual.kind === "harmoni" || visual.kind === "petavokal" || visual.kind === "isyarat" || visual.kind === "menulis" ? []
      : visual.rows.map((r) => r.hanzi || "");
    teks.forEach((t) => { const u = urlKlip(t); if (u) void fetch(u, { cache: "force-cache" }).catch(() => {}); });
  }, [visual, klip]);
  // Pindah slide = klip yang masih berbunyi dihentikan.
  useEffect(() => () => { try { pemutar?.pause(); } catch { /* diam */ } }, []);
  // Kata yang punya klip tak perlu dipanaskan di TTS biasa.
  const siap = klip && siapkan ? (t: string) => { if (!urlKlip(t)) siapkan(t); } : siapkan;
  return <KlipCtx.Provider value={klip}><Isi visual={visual} aksen={aksen} ucap={ucap} siapkan={siap} /></KlipCtx.Provider>;
}

function Isi({ visual, aksen, ucap, siapkan }: { visual: Visual; aksen: string; ucap?: Ucap; siapkan?: (teks: string) => void }) {
  if (visual.kind === "isyarat") return <Suspense fallback={null}><SlideIsyarat v={visual} aksen={aksen} /></Suspense>;
  if (visual.kind === "nada") return <VisualNada rows={visual.rows} ucap={ucap} siapkan={siapkan} aksen={aksen} />;
  if (visual.kind === "suku-kata") return <VisualSuku rows={visual.rows} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "kelompok") return <VisualKelompok groups={visual.groups} ucap={ucap} siapkan={siapkan} aksen={aksen} />;
  if (visual.kind === "jebakan") return <VisualJebakan rows={visual.rows} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "sejarah") return <VisualSejarah v={visual} ucap={ucap} siapkan={siapkan} aksen={aksen} />;
  if (visual.kind === "banding") return <VisualBanding v={visual} ucap={ucap} siapkan={siapkan} aksen={aksen} />;
  if (visual.kind === "harmoni") return <VisualHarmoni v={visual} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "petavokal") return <VisualPetaVokal v={visual} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "bunyi") return <VisualBunyi v={visual} ucap={ucap} siapkan={siapkan} aksen={aksen} />;
  if (visual.kind === "tabel") return <VisualTabel v={visual} ucap={ucap} siapkan={siapkan} aksen={aksen} />;
  if (visual.kind === "sifat") return <VisualSifat v={visual} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "artikel") return <VisualArtikel v={visual} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "kasus") return <VisualKasus v={visual} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "petakasus") return <VisualPetaKasus v={visual} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "gender") return <VisualGender v={visual} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "urutan") return <VisualUrutan v={visual} ucap={ucap} siapkan={siapkan} aksen={aksen} />;
  if (visual.kind === "angka") return <VisualAngka v={visual} ucap={ucap} siapkan={siapkan} aksen={aksen} />;
  if (visual.kind === "plural") return <VisualPlural v={visual} ucap={ucap} siapkan={siapkan} />;
  if (visual.kind === "alfabet") return <VisualAlfabet v={visual} ucap={ucap} siapkan={siapkan} aksen={aksen} />;
  if (visual.kind === "menulis") return <VisualMenulis v={visual} ucap={ucap} aksen={aksen} />;
  return null;
}

/* [slide-menulis-v1] Latihan Menulis · Part N — ubin contoh tiap huruf (urutan goresan
   bernomor), cara baca, arti; klik ubin = papan latihan mandiri. Di Linguo Meet slide
   ini tayang sebagai gambar, dan pengajar membuka papan Tulis Bersama dari pemilih slide. */
function VisualMenulis({ v, ucap, aksen }: { v: Extract<Visual, { kind: "menulis" }>; ucap?: Ucap; aksen: string }) {
  const [buka, setBuka] = useState<number | null>(null);
  const lang = bahasaAksara(v.aksara);
  const sumber = sumberGoresanPaket(v.aksara, v.set);
  useEffect(() => { muatFontAksara(lang?.font); }, [lang?.font]);
  const paket = paketDariSlide({ type: "points", heading: "", visual: v });
  const en = v.ui === "en";
  return (
    <div style={{ display: "flex", height: "100%", flexDirection: "column", gap: "1.2cqh" }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${v.huruf.length}, minmax(0, 1fr))`, gap: "1.4cqw", flex: 1, minHeight: 0, alignItems: "start" }}>
        {v.huruf.map((h, i) => (
          <button key={i} type="button" onClick={() => setBuka(i)} title={en ? "Click to practise writing" : "Klik untuk berlatih menulis"}
            style={{ all: "unset", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.6cqh", minWidth: 0 }}>
            <PapanAksara huruf={h} sumber={sumber} font={lang?.font} tampil="contoh"
              style={{ width: "min(100%, 40cqh)", boxShadow: `0 0 0 0.15cqw ${aksen}55, 0 0.4cqw 1.2cqw rgba(15,80,90,.12)` }} />
            <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "1.15em", lineHeight: 1.1, textAlign: "center" }}
              onClick={ucap ? (e) => { e.stopPropagation(); void ucap(teksUcap(h)); } : undefined}>
              {h.r}{ucap && <Volume2 size="0.8em" style={{ marginLeft: "0.25em", verticalAlign: "-0.05em", color: aksen }} />}
            </span>
            {h.n && <span style={{ color: "#64748b", fontSize: "0.8em", lineHeight: 1.2, textAlign: "center" }}>{h.n}</span>}
          </button>
        ))}
      </div>
      <p style={{ margin: 0, flexShrink: 0, color: "#475569", fontSize: "0.85em" }}>
        {en
          ? "Numbers show the stroke order. Click a character to practise on the board."
          : "Angka menunjukkan urutan goresan. Klik huruf untuk berlatih menulis di papan."}
      </p>
      {buka !== null && paket && (
        <LatihanAksaraModal paket={paket} mulai={buka} ui={v.ui} onClose={() => setBuka(null)}
          ucap={ucap ? (t) => { void ucap(t); } : undefined} />
      )}
    </div>
  );
}

/* [slide-plural-v1] Pola jamak kata benda: satu kartu per pola (akhiran), tiap contoh
   = ikon emoji 1× + kata tunggal → ikon bertumpuk 3× + kata jamak (bagian `[ ]` = pil warna).
   Label pola ("akhiran -e") hanya tampil; yang dibunyikan cuma katanya. */
const PLURAL_WARNA = ["#E8590C", "#2563EB", "#0F9D74", "#7C3AED", "#DB2777", "#0891B2"];
function VisualPlural({ v, ucap, siapkan }: { v: Extract<Visual, { kind: "plural" }>; ucap?: Ucap; siapkan?: (t: string) => void }) {
  const { kotak, isi, skala } = useMuat(v);
  const n = v.pola.length;
  const kolom = n <= 1 ? 1 : 2;
  const kata = (teks: string, tr: string | undefined, isiKata: React.ReactNode, kelas: string) => ucap
    ? <Bunyi teks={polosSifat(teks)} tr={tr} ucap={ucap} siapkan={siapkan} className={kelas}>{isiKata}</Bunyi>
    : <div className={kelas}>{isiKata}</div>;
  return (
    <div className="flex h-full flex-col gap-[0.9cqh]">
      <style>{MUNCUL}</style>
      {v.aturan && (
        <div className="shrink-0 self-center rounded-full px-[1.1em] py-[0.3em] text-center text-[0.9em] font-bold" style={{ background: "#F3F4F6", color: "#374151" }}>
          {v.aturan}
        </div>
      )}
      <div ref={kotak} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        <div ref={isi} className="grid min-h-full gap-[0.55em]" style={{ fontSize: `${skala}em`, gridTemplateColumns: `repeat(${kolom}, minmax(0,1fr))`, gridAutoRows: "minmax(0,1fr)" }}>
          {v.pola.map((g, i) => {
            const w = PLURAL_WARNA[i % PLURAL_WARNA.length];
            return (
              <div key={i} className={`sv-anim flex min-w-0 flex-col gap-[0.35em] rounded-[0.85em] px-[0.6em] py-[0.45em] ${kolom === 2 && n % 2 === 1 && i === n - 1 ? "col-span-2" : ""}`}
                style={{ background: `color-mix(in srgb, ${w} 6%, #FFFFFF)`, border: `1px solid color-mix(in srgb, ${w} 28%, #FFFFFF)`, animation: `slideVisMuncul .3s ease-out ${i * 0.08}s both` }}>
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-[0.5em] gap-y-[0.1em]">
                  <span dir="auto" className="rounded-[0.45em] px-[0.55em] py-[0.08em] text-[0.95em] font-extrabold text-white" style={{ background: w, boxShadow: `0 0.08em 0 color-mix(in srgb, ${w} 60%, #000)` }}>{g.label}</span>
                  {g.ket && <span className="text-[0.74em] font-semibold leading-tight" style={{ color: "#4B5563" }}>{g.ket}</span>}
                </div>
                <div className="flex min-h-0 flex-1 flex-col justify-center gap-[0.3em]">
                  {g.contoh.map((c, k) => (
                    <div key={k} className="flex min-w-0 items-center gap-[0.4em]">
                      {kata(c.tunggal, c.trT, (
                        <>
                          <span className="text-[1.5em] leading-none">{c.ikon}</span>
                          <span className="flex min-w-0 flex-col leading-tight">
                            <span dir="auto" className="whitespace-nowrap text-[1em] font-bold" style={{ color: "#374151" }}>{c.tunggal}</span>
                            {c.trT && <span className="text-[0.7em] font-semibold" style={{ color: w }}>{c.trT}</span>}
                            {c.arti && <span className="text-[0.7em]" style={{ color: "#6B7280" }}>{c.arti}</span>}
                          </span>
                        </>
                      ), "flex min-w-0 flex-1 items-center gap-[0.35em] rounded-[0.55em] bg-white px-[0.4em] py-[0.15em]")}
                      <span className="shrink-0 text-[1.1em] font-black" style={{ color: w }}>→</span>
                      {kata(c.jamak, c.tr, (
                        <>
                          <span className="relative inline-flex shrink-0 leading-none" aria-hidden>
                            {[0, 1, 2].map((x) => <span key={x} className="text-[1.25em]" style={{ marginLeft: x ? "-0.45em" : 0, transform: `translateY(${x === 1 ? "-0.12em" : "0.06em"})` }}>{c.ikon}</span>)}
                          </span>
                          <span className="flex min-w-0 flex-col leading-tight">
                            <span className="whitespace-nowrap text-[1.08em] font-extrabold" style={{ color: "#111827" }}><TeksPil t={c.jamak} w={w} /></span>
                            {c.tr && <span className="text-[0.7em] font-bold" style={{ color: w }}>{c.tr}</span>}
                          </span>
                        </>
                      ), "flex min-w-0 flex-[1.25] items-center gap-[0.4em] rounded-[0.55em] px-[0.4em] py-[0.15em]")}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {v.ket && <p className="shrink-0 text-[0.78em] font-medium" style={{ color: "#4B5563" }}>{v.ket}</p>}
    </div>
  );
}
