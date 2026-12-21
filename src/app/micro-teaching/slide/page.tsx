"use client";

// [mt-materi-linguo-v1] Slide Linguo untuk pelamar micro-teaching — baca saja.
// Gerbang: token micro-teaching yang masih berjalan (bukan login siswa seperti
// /akun/slide). Perlindungan sama dengan /akun/slide: tanpa unduh, klik kanan,
// seret gambar, salin, Ctrl+S/Ctrl+P, dan cetak dikosongkan.

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlideDeckViewer } from "@/components/akun/SlideDeckViewer";
import { loadDekSiswa } from "@/lib/dekSilabusSiswa";
import { toLangCode } from "@/lib/quiz/language";
import { languages as KATALOG } from "@/data/curriculum/languages";
import type { MateriSlide } from "@/lib/materiSlides";

type Status =
  | { tahap: "memuat" }
  | { tahap: "tolak"; pesan: string }
  | { tahap: "siap"; slides: MateriSlide[] };

function urai(kunci: string): { slug: string; code: string } | null {
  const m = /^([a-z-]+)-([abc][12])-(\d)$/.exec(String(kunci || "").toLowerCase());
  return m ? { slug: m[1], code: `${m[2].toUpperCase()}.${m[3]}` } : null;
}

function SlideMtInner() {
  const p = useSearchParams();
  const token = p.get("token") || "";
  const dek = urai(p.get("dek") || "");
  const no = Number(p.get("sesi"));
  const [status, setStatus] = useState<Status>({ tahap: "memuat" });
  const namaBahasa = dek ? KATALOG.find((l) => l.slug === dek.slug)?.name || dek.slug : "";
  const kembali = `/micro-teaching?token=${encodeURIComponent(token)}`;

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!token || !dek || !Number.isInteger(no) || no < 1) {
        setStatus({ tahap: "tolak", pesan: "Link slide tidak valid. Buka lagi dari halaman micro-teaching." });
        return;
      }
      try {
        const r = await fetch(`/api/micro-teaching/applicant?token=${encodeURIComponent(token)}`, { cache: "no-store" });
        const a = await r.json().catch(() => null);
        if (!alive) return;
        if (!r.ok) {
          setStatus({ tahap: "tolak", pesan: a?.error || "Link micro-teaching tidak valid." });
          return;
        }
        if (a?.status === "passed" || a?.status === "failed") {
          setStatus({ tahap: "tolak", pesan: "Micro-teaching kamu sudah dinilai, slide tidak bisa dibuka lagi." });
          return;
        }
        const d = await loadDekSiswa(dek.slug, dek.code);
        if (!alive) return;
        const slides = d?.[no];
        if (!slides?.length) {
          setStatus({ tahap: "tolak", pesan: "Slide sesi ini belum tersedia. Pilih sesi lain." });
          return;
        }
        setStatus({ tahap: "siap", slides });
      } catch {
        if (alive) setStatus({ tahap: "tolak", pesan: "Slide gagal dimuat. Periksa koneksi lalu muat ulang." });
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, p.get("dek"), no]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === "s" || k === "p")) e.preventDefault();
    };
    window.addEventListener("keydown", h, true);
    return () => window.removeEventListener("keydown", h, true);
  }, []);

  if (status.tahap === "siap" && dek) {
    const judul = status.slides[0]?.heading;
    return (
      <div
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        onCopy={(e) => e.preventDefault()}
        style={{ userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" } as React.CSSProperties}
      >
        <style>{`@media print{body *{visibility:hidden !important}}[data-slide-mt] img{-webkit-user-drag:none;user-select:none;}`}</style>
        <div data-slide-mt>
          <SlideDeckViewer
            slides={status.slides}
            title={judul ? (/^Sesi\s*\d/i.test(judul) ? judul : `Sesi ${no} · ${judul}`) : `Sesi ${no}`}
            subtitle={`Slide ${namaBahasa} ${dek.code}`}
            lang={toLangCode(dek.slug)}
            onClose={() => window.location.assign(kembali)}
          />
        </div>
      </div>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white px-6 py-8 text-center shadow-sm">
        {status.tahap === "memuat" ? (
          <p className="text-sm text-gray-400">Membuka slide…</p>
        ) : (
          <>
            <div className="mb-2 text-3xl">🔒</div>
            <p className="text-sm font-semibold text-gray-800">Slide tidak bisa dibuka</p>
            <p className="mt-1 text-sm text-gray-500">{"pesan" in status ? status.pesan : ""}</p>
            <a href={kembali} className="mt-4 inline-block text-sm font-semibold underline" style={{ color: "#1A9E9E" }}>
              Kembali ke halaman micro-teaching
            </a>
          </>
        )}
      </div>
    </main>
  );
}

export default function SlideMicroTeachingPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-gray-50" />}>
      <SlideMtInner />
    </Suspense>
  );
}
