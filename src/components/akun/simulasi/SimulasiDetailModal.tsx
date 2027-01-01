"use client";

// [simulasi-kartu-ringkas-v1] Popup rincian saat kartu di katalog Simulasi Tes diklik.
// Kartunya sendiri cuma memuat sampul, nama, ikon angka, dan tombol; semua teks
// penjelas (deskripsi, sisa kesempatan, email akses) pindah ke sini.
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useT } from "@/lib/uiLang";

export function SimulasiDetailModal({ cover, title, subtitle, onClose, children, footer }: {
  cover: ReactNode; title: string; subtitle?: string | null; onClose: () => void; children: ReactNode; footer: ReactNode;
}) {
  const t = useT();
  const tutupRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });
  useEffect(() => {
    const asal = document.activeElement as HTMLElement | null;
    tutupRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onCloseRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); asal?.focus?.({ preventScroll: true }); };
  }, []);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 backdrop-blur-sm md:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="relative shrink-0">
          {cover}
          <button ref={tutupRef} onClick={onClose} aria-label={t("Tutup")}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/70">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <h3 className="text-lg font-extrabold leading-snug text-slate-900">{title}</h3>
            {subtitle && <p className="text-[13px] text-slate-500">{subtitle}</p>}
          </div>
          {children}
        </div>
        <div className="shrink-0 p-5 pt-0">{footer}</div>
      </div>
    </div>
  );
}

/** Ikon + angka pendek; artinya muncul sebagai tooltip saat disorot. */
export function IkonInfo({ icon, nilai, tip }: { icon: ReactNode; nilai: ReactNode; tip: string }) {
  return (
    <span className="group/tip relative inline-flex items-center gap-1 text-xs font-medium tabular-nums text-slate-500" aria-label={tip}>
      {icon}{nilai}
      <span aria-hidden className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#12172B] px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity group-hover/tip:opacity-100">
        {tip}
      </span>
    </span>
  );
}

/** Kotak angka di dalam popup rincian. */
export function KotakInfo({ icon, nilai, label }: { icon: ReactNode; nilai: ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-xl bg-slate-50 px-2 py-3 text-center">
      <span className="text-teal-700">{icon}</span>
      <span className="text-sm font-bold tabular-nums text-slate-900">{nilai}</span>
      <span className="text-[11px] text-slate-500">{label}</span>
    </div>
  );
}
