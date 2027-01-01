"use client";

// [simulasi-subtes-kartu-v1] Subtes tampil satu kartu besar ala kartu koleksi game:
// geser / tombol Berikutnya untuk melihat subtes lain, kartu miring mengikuti kursor
// dengan kilatan foil. Aturan buka-kunci tetap dihitung di halaman pengerjaan.
import { useRef, useState, type ComponentType, type PointerEvent } from "react";
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Clock, Layers, ListChecks, Lock } from "lucide-react";
import { useT } from "@/lib/uiLang";

export type KartuSubtes = {
  key: string;
  nama: string;
  Icon: ComponentType<{ className?: string }>;
  terjawab: number;
  soal: number;
  menit: number;
  part: number;
  status: "selesai" | "berjalan" | "siap" | "terkunci";
  /** Nama subtes yang harus diselesaikan dulu (hanya saat terkunci). */
  tunggu?: string;
};

const LATAR: Record<KartuSubtes["status"], string> = {
  siap: "linear-gradient(150deg,#1A9E9E 0%,#0F6E56 100%)",
  berjalan: "linear-gradient(150deg,#1A9E9E 0%,#0F6E56 100%)",
  selesai: "linear-gradient(150deg,#10966B 0%,#0B5D45 100%)",
  terkunci: "linear-gradient(150deg,#64748B 0%,#334155 100%)",
};

export default function SubtesKartu({ kartu, awal, onMulai }: {
  kartu: KartuSubtes[]; awal: number; onMulai: (key: string) => void;
}) {
  const t = useT();
  const [idx, setIdx] = useState(Math.max(0, awal));
  const [arah, setArah] = useState(1);
  const ref = useRef<HTMLDivElement>(null);
  const sentuhX = useRef<number | null>(null);
  const k = kartu[Math.min(idx, kartu.length - 1)];
  if (!k) return null;

  const ke = (i: number) => {
    if (i < 0 || i >= kartu.length || i === idx) return;
    setArah(i > idx ? 1 : -1);
    setIdx(i);
  };
  // Posisi kursor ditulis langsung ke variabel CSS supaya tidak memicu render.
  const gerak = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
  };
  const lepas = () => {
    ref.current?.style.setProperty("--ry", "0deg");
    ref.current?.style.setProperty("--rx", "0deg");
  };

  const label = { selesai: t("Selesai"), berjalan: t("Sedang dikerjakan"), siap: t("Belum Dikerjakan"), terkunci: t("Terkunci") }[k.status];
  const info = [
    { Icon: ListChecks, n: `${k.terjawab}/${k.soal}`, l: t("Soal") },
    { Icon: Clock, n: String(k.menit), l: t("Menit") },
    { Icon: Layers, n: String(k.part), l: "Part" },
  ];
  const sisaDiBelakang = Math.min(2, kartu.length - 1 - idx);
  const panah = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-30";

  return (
    <div
      role="group"
      aria-label={t("Subtes yang diujikan")}
      onKeyDown={(e) => { if (e.key === "ArrowRight") ke(idx + 1); if (e.key === "ArrowLeft") ke(idx - 1); }}
      onTouchStart={(e) => { sentuhX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = sentuhX.current == null ? 0 : e.changedTouches[0].clientX - sentuhX.current;
        sentuhX.current = null;
        if (Math.abs(dx) > 45) ke(idx + (dx < 0 ? 1 : -1));
      }}
    >
      <style>{`
        .sk-panggung { perspective: 1100px; }
        .sk-kartu { --rx:0deg; --ry:0deg; --mx:50%; --my:50%; transform: rotateX(var(--rx)) rotateY(var(--ry)); transition: transform .18s ease-out, box-shadow .25s; box-shadow: 0 18px 36px -18px rgba(15,60,55,.55); }
        .sk-kartu:hover { box-shadow: 0 28px 50px -18px rgba(15,60,55,.7); }
        .sk-foil, .sk-kilat { position:absolute; inset:0; pointer-events:none; opacity:0; transition: opacity .25s; }
        .sk-foil { background:
          radial-gradient(circle at var(--mx) var(--my), rgba(255,255,255,.5), rgba(255,255,255,0) 45%),
          repeating-linear-gradient(115deg, rgba(255,201,60,.22) 0 14px, rgba(120,255,235,.2) 14px 28px, rgba(190,170,255,.2) 28px 42px, transparent 42px 64px);
          background-position: 0 0, var(--mx) var(--my); mix-blend-mode: soft-light; }
        .sk-kilat { background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,.55) 50%, transparent 60%); transform: translateX(-100%); }
        .sk-kartu:hover .sk-foil { opacity:1; }
        .sk-kartu:hover .sk-kilat { opacity:1; animation: sk-sapu .9s ease-out 1; }
        @keyframes sk-sapu { to { transform: translateX(100%); } }
        .sk-masuk { animation: sk-masuk .38s cubic-bezier(.2,.9,.3,1.15); }
        @keyframes sk-masuk { from { opacity:0; transform: translateX(calc(var(--arah) * 70px)) rotate(calc(var(--arah) * 5deg)) scale(.94); } }
        @media (prefers-reduced-motion: reduce) {
          .sk-kartu { transform:none; transition:none; }
          .sk-masuk, .sk-kartu:hover .sk-kilat { animation:none; }
        }
      `}</style>

      <div className="flex items-center justify-center gap-3 sm:gap-6">
        <button type="button" onClick={() => ke(idx - 1)} disabled={idx === 0} aria-label={t("Sebelumnya")} className={`${panah} hidden sm:flex`}>
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="sk-panggung relative w-full max-w-[320px] pb-5">
          {/* Tumpukan kartu berikutnya di belakang */}
          {Array.from({ length: sisaDiBelakang }, (_, i) => sisaDiBelakang - i).map((n) => (
            <div key={n} aria-hidden className="absolute inset-x-0 top-0 bottom-5 rounded-3xl"
              style={{ background: n === 1 ? "#94A3B8" : "#CBD5E1", transformOrigin: "bottom", transform: `translateY(${n * 10}px) scale(${1 - n * 0.06})`, opacity: 0.6 }} />
          ))}
          <div key={k.key} className="sk-masuk relative" style={{ ["--arah" as string]: arah }}>
            <div ref={ref} onPointerMove={gerak} onPointerLeave={lepas}
              className="sk-kartu relative flex min-h-[400px] flex-col overflow-hidden rounded-3xl p-6 text-white" style={{ background: LATAR[k.status] }}>
              <div className="sk-foil" /><div className="sk-kilat" />
              <div className="relative flex items-center justify-between text-xs font-bold">
                <span className="tabular-nums">{idx + 1}/{kartu.length}</span>
                <span className="rounded-full bg-black/25 px-2.5 py-1">{label}</span>
              </div>
              <div className="relative flex flex-1 flex-col items-center justify-center py-5">
                <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white/15">
                  {k.status === "selesai" ? <CheckCircle2 className="h-12 w-12" /> : <k.Icon className="h-12 w-12" />}
                </span>
                <p className="mt-4 text-center text-2xl font-extrabold" aria-live="polite">{k.nama}</p>
              </div>
              <div className="relative mb-4 grid grid-cols-3 gap-2 text-center">
                {info.map((x) => (
                  <div key={x.l} className="rounded-xl bg-black/20 py-2">
                    <x.Icon className="mx-auto h-4 w-4" />
                    <p className="mt-0.5 text-sm font-bold tabular-nums">{x.n}</p>
                    <p className="text-[11px] text-white/85">{x.l}</p>
                  </div>
                ))}
              </div>
              {k.status === "siap" || k.status === "berjalan" ? (
                <button type="button" onClick={() => onMulai(k.key)}
                  className="relative flex w-full items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-extrabold transition active:scale-95" style={{ background: "#FFC93C", color: "#12172B" }}>
                  {k.status === "berjalan" ? t("Lanjutkan") : t("Mulai")} <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <p className="relative flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-black/20 px-3 py-2 text-center text-[13px] font-semibold">
                  {k.status === "selesai" ? <><CheckCircle2 className="h-4 w-4 shrink-0" />{t("Selesai")}</> : (
                    <><Lock className="h-4 w-4 shrink-0" />{k.tunggu ? `${t("Selesaikan subtes")} ${k.tunggu} ${t("dulu")}` : t("Terkunci")}</>
                  )}
                </p>
              )}
            </div>
          </div>
        </div>

        <button type="button" onClick={() => ke(idx + 1)} disabled={idx === kartu.length - 1} aria-label={t("Berikutnya")} className={`${panah} hidden sm:flex`}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {kartu.length > 1 && (
        <div className="mt-3 flex items-center justify-center gap-4">
          <button type="button" onClick={() => ke(idx - 1)} disabled={idx === 0} aria-label={t("Sebelumnya")} className={`${panah} sm:hidden`}><ChevronLeft className="h-5 w-5" /></button>
          <div className="flex items-center gap-1">
            {kartu.map((x, i) => (
              <button key={x.key} type="button" onClick={() => ke(i)} aria-label={x.nama} title={x.nama} aria-current={i === idx} className="flex h-8 items-center px-1">
                <span className={`block h-2 rounded-full transition-all ${i === idx ? "w-6" : "w-2"}`} style={{ background: i === idx ? "#1A9E9E" : x.status === "selesai" ? "#10966B" : "#94A3B8" }} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => ke(idx + 1)} disabled={idx === kartu.length - 1} aria-label={t("Berikutnya")} className={`${panah} sm:hidden`}><ChevronRight className="h-5 w-5" /></button>
        </div>
      )}
    </div>
  );
}
