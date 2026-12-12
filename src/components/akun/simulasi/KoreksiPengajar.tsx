"use client";

// [sim-koreksi-pengajar-v1] Koreksi Pengajar (Writing & Speaking IELTS) di halaman
// hasil: tawaran beli → menunggu koreksi → hasil pengajar per kriteria.
// Penilaian AI tetap bawaan; ini layanan tambahan berbayar untuk satu pengerjaan.
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, Loader2, Mic, PenLine, UserCheck } from "lucide-react";
import { supabase } from "@/lib/supabase-client";
import type { ResultItem } from "./ResultView";
import { getUiLang, useT } from "@/lib/uiLang";

const TEAL = "#1A9E9E";
const TEAL_DEEP = "#0F6E56";

type Criteria = Record<string, number | null | undefined>;
type Grades = {
  writing?: Record<string, { criteria?: Criteria; feedback?: string; correction?: string }>;
  speaking?: { criteria?: Criteria; feedback?: string; notes?: Record<string, string> };
};
export type KoreksiStatus = {
  price: number; work_days: number; can_buy: boolean;
  review: null | {
    status: "paid" | "done"; due_at: string | null; done_at: string | null;
    grades?: Grades; writing_band?: number | null; speaking_band?: number | null;
    summary?: string | null; reviewer_name?: string | null;
  };
};

// Kunci kriteria SAMA dengan dashboard admin (components/simulasi/KoreksiPengajarTab).
const W_KRITERIA = (task1: boolean): [string, string][] => [
  ["ta", task1 ? "Task Achievement" : "Task Response"],
  ["cc", "Coherence & Cohesion"], ["lr", "Lexical Resource"], ["gra", "Grammatical Range & Accuracy"],
];
const S_KRITERIA: [string, string][] = [
  ["fc", "Fluency & Coherence"], ["lr", "Lexical Resource"],
  ["gra", "Grammatical Range & Accuracy"], ["p", "Pronunciation"],
];

export function useKoreksi(attemptId: string | null | undefined, aktif: boolean) {
  const [data, setData] = useState<KoreksiStatus | null>(null);
  const muat = useCallback(async () => {
    if (!attemptId || !aktif) return null;
    const { data: d } = await supabase.rpc("sim_review_status", { p_attempt: attemptId });
    setData((d as KoreksiStatus) ?? null);
    return d as KoreksiStatus | null;
  }, [attemptId, aktif]);
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const baruBayar = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("koreksi") === "lunas";
    // Baru kembali dari Xendit: webhook bisa telat beberapa detik → cek ulang sebentar.
    const jalan = async (sisa: number) => {
      const d = await muat();
      if (alive && baruBayar && !d?.review && sisa > 0) timer = setTimeout(() => jalan(sisa - 1), 4000);
    };
    void jalan(8);
    return () => { alive = false; if (timer) clearTimeout(timer); };
  }, [muat]);
  return data;
}

const tanggal = (iso: string) =>
  new Date(iso).toLocaleDateString(getUiLang() === "en" ? "en-GB" : "id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jakarta" });

function Kriteria({ daftar, nilai }: { daftar: [string, string][]; nilai?: Criteria }) {
  return (
    <dl className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
      {daftar.map(([k, label]) => (
        <div key={k} className="flex items-baseline justify-between gap-3 text-sm">
          <dt className="text-slate-600">{label}</dt>
          <dd className="font-bold tabular-nums text-slate-900">{nilai?.[k] == null ? "-" : Number(nilai[k]).toFixed(1)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Catatan({ judul, isi }: { judul: string; isi?: string | null }) {
  if (!isi?.trim()) return null;
  return (
    <div className="mt-3">
      <p className="text-xs font-bold text-slate-500">{judul}</p>
      <p className="mt-0.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{isi}</p>
    </div>
  );
}

export default function KoreksiPengajar({ attemptId, status, results }: {
  attemptId: string; status: KoreksiStatus | null; results: ResultItem[];
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  if (!status || (!status.review && !status.can_buy)) return null;
  const r = status.review;

  const beli = async () => {
    setBusy(true); setErr(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/simulasi/koreksi", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, accessToken: session?.access_token }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.invoice_url) throw new Error(d.error || t("Gagal membuat tagihan. Coba lagi ya."));
      window.location.href = d.invoice_url;
    } catch (e) {
      setErr((e as Error).message); setBusy(false);
    }
  };

  if (!r) {
    return (
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <UserCheck className="h-5 w-5" style={{ color: TEAL }} />{t("Koreksi Writing & Speaking oleh pengajar")}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {t("Nilai Writing dan Speaking di atas berasal dari AI. Pengajar bisa menilai ulang jawabanmu per kriteria resmi IELTS dan menuliskan apa yang perlu diperbaiki. Skor simulasimu ikut diperbarui. Sudah termasuk konsultasi 30 menit dengan pengajar untuk membahas hasilnya.")}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <button type="button" onClick={beli} disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition active:scale-95 disabled:opacity-60"
            style={{ background: TEAL_DEEP }}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}{t("Minta koreksi pengajar")}
          </button>
          <p className="text-sm text-slate-600">
            <b className="text-slate-900">Rp {status.price.toLocaleString("id-ID")}</b> · {t("selesai maksimal")} {status.work_days} {t("hari kerja")}
          </p>
        </div>
        {err && <p role="alert" className="mt-3 text-sm font-medium text-rose-600">{err}</p>}
      </section>
    );
  }

  if (r.status === "paid") {
    return (
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Clock className="h-5 w-5" style={{ color: TEAL }} />{t("Jawabanmu sedang dikoreksi pengajar")}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {r.due_at && <>{t("Selesai paling lambat")} <b>{tanggal(r.due_at)}</b>. </>}
          {t("Hasilnya muncul di halaman ini. Sementara itu, nilai Writing dan Speaking di atas masih dari AI.")}
        </p>
      </section>
    );
  }

  const g = r.grades ?? {};
  const esai = results.filter((x) => x.skill === "writing" && g.writing?.[x.question.id]);
  return (
    <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <CheckCircle2 className="h-5 w-5" style={{ color: TEAL }} />{t("Hasil koreksi pengajar")}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {r.reviewer_name && <>{t("Dikoreksi oleh")} {r.reviewer_name}. </>}{t("Skor di atas sudah memakai nilai ini.")}
        </p>
        <p className="mt-1 text-sm text-slate-500">{t("Konsultasi 30 menit dengan pengajar dijadwalkan lewat WhatsApp admin Linguo.")}</p>
        <Catatan judul={t("Ringkasan")} isi={r.summary} />
      </div>
      {esai.map((x, i) => {
        const w = g.writing![x.question.id];
        return (
          <div key={x.question.id} className="border-t border-slate-100 p-5 sm:px-6">
            <h3 className="flex items-center justify-between gap-3 text-sm font-bold text-slate-800">
              <span className="flex items-center gap-2"><PenLine className="h-4 w-4 text-slate-400" />Writing Task {i + 1}</span>
              {i === 0 && r.writing_band != null && <span style={{ color: TEAL_DEEP }}>Writing band {Number(r.writing_band).toFixed(1)}</span>}
            </h3>
            <Kriteria daftar={W_KRITERIA(i === 0 && esai.length > 1)} nilai={w.criteria} />
            <Catatan judul={t("Catatan pengajar")} isi={w.feedback} />
            <Catatan judul={t("Perbaikan kalimat")} isi={w.correction} />
          </div>
        );
      })}
      {g.speaking && r.speaking_band != null && (
        <div className="border-t border-slate-100 p-5 sm:px-6">
          <h3 className="flex items-center justify-between gap-3 text-sm font-bold text-slate-800">
            <span className="flex items-center gap-2"><Mic className="h-4 w-4 text-slate-400" />Speaking</span>
            <span style={{ color: TEAL_DEEP }}>Speaking band {Number(r.speaking_band).toFixed(1)}</span>
          </h3>
          <Kriteria daftar={S_KRITERIA} nilai={g.speaking.criteria} />
          <Catatan judul={t("Catatan pengajar")} isi={g.speaking.feedback} />
        </div>
      )}
    </section>
  );
}
