"use client";

// [kode-afiliator-semua-gerbang-v1] Satu kolom "kode afiliator / referral" untuk
// SEMUA gerbang pembelian. Dulu kolom ini cuma ada di sebagian checkout (funnel
// /daftar, toko, trial, simulasi, Watch & Learn); modal Kelas Reguler/ETP,
// keranjang /harga & /persiapan-tes, wizard /akun dan Perpustakaan hanya membaca
// cookie `linguo_ref` — pemegang kode yang tidak datang lewat tautan ?ref= tak
// punya tempat mengetik kodenya dan mengira langkah itu muncul sesudah bayar.
//
// Kolomnya terlipat di balik satu tautan (yang mengisi cuma segelintir orang),
// dan kodenya dicek ke /api/affiliate/validate begitu selesai diketik supaya
// pembeli tahu kodenya dikenali SEBELUM menekan bayar. Kode yang tak dikenali
// tidak menghalangi pembayaran: server memutuskan sendiri atribusinya.

import { useEffect, useState } from "react";
import { Check, Loader2, Ticket } from "lucide-react";

/** Kode dari tautan afiliator: ?ref= di URL, cookie `linguo_ref`, atau localStorage. */
export function refTersimpan(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const u = new URLSearchParams(window.location.search).get("ref");
    if (u && u.trim()) return u.trim();
    const c = ("; " + document.cookie).split("; linguo_ref=")[1]?.split(";")[0];
    if (c) return decodeURIComponent(c);
    return localStorage.getItem("linguo_ref") || undefined;
  } catch {
    return undefined;
  }
}

/** Kode yang dikirim ke server: ketikan pembeli menang atas tautan afiliator. */
export function kodeRefKirim(ketikan: string): string | undefined {
  return ketikan.trim() || refTersimpan();
}

type Status = "cek" | "sah" | "tidak" | null;

export default function KodeAfiliatorField({
  value,
  onChange,
  disabled,
  className = "",
  // [kode-afiliator-tanpa-potongan-v1] Bawaan = gerbang KELAS: kode hanya mencatat
  // afiliatornya, harga kelas tidak dipotong. Dulu centang hijaunya dikira tanda
  // potongan sudah berlaku (Bug Tracker 2518771b).
  catatanSah = "Kode dikenali dan tercatat. Harga kelas tetap sama, kode ini tidak memberi potongan.",
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  className?: string;
  /** Kalimat saat kode sah — gerbang yang punya potongan afiliator menyebutnya di sini. */
  catatanSah?: string;
}) {
  const [buka, setBuka] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const kode = value.trim();

  useEffect(() => {
    if (kode.length < 3) { setStatus(null); return; }
    let batal = false;
    setStatus("cek");
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/affiliate/validate?code=${encodeURIComponent(kode)}`);
        const j = await res.json().catch(() => ({}));
        if (!batal) setStatus(j?.valid ? "sah" : "tidak");
      } catch {
        if (!batal) setStatus(null);
      }
    }, 500);
    return () => { batal = true; clearTimeout(t); };
  }, [kode]);

  if (!buka && !value) {
    return (
      <button
        type="button"
        onClick={() => setBuka(true)}
        disabled={disabled}
        className={`inline-flex items-center gap-1.5 text-left text-[13px] font-medium text-slate-500 underline decoration-dotted underline-offset-2 hover:text-teal-700 disabled:opacity-50 ${className}`}
      >
        <Ticket className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
        Punya kode afiliator / referral?
      </button>
    );
  }

  return (
    <div className={className}>
      <label className="mb-1 block text-xs font-medium text-slate-600">
        Kode afiliator / referral <span className="font-normal text-slate-400">(opsional)</span>
      </label>
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          autoFocus={buka}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="Masukkan kode jika ada"
          aria-label="Kode afiliator atau referral"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40 disabled:opacity-50"
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
          {status === "cek" && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
          {status === "sah" && <Check className="h-4 w-4 text-emerald-600" strokeWidth={3} />}
        </span>
      </div>
      {status === "sah" && (
        <p className="mt-1 text-[11.5px] font-semibold text-emerald-700">{catatanSah}</p>
      )}
      {status === "tidak" && (
        <p className="mt-1 text-[11.5px] font-medium text-amber-700">
          Kode tidak ditemukan. Cek lagi ejaannya, atau kosongkan kolom ini.
        </p>
      )}
    </div>
  );
}
