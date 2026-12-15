// [audit-kerja-v1] Form "Audit Pekerjaan & Delegasi AI" — Intan, Jia, Rini.
//
// Lanjutan reposisi jobdesk 2027: tiap orang mendaftar SEMUA pekerjaan yang
// dikerjakan sekarang, berapa lama, dan apakah bisa diserahkan ke AI/sistem.
// Jam per minggu dihitung otomatis supaya daftar bisa diurutkan dari yang
// paling menyita waktu. Jawaban tersimpan otomatis (draf) tiap beberapa detik.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  AlertCircle, ArrowDownWideNarrow, Bot, Check, CheckCircle2, ChevronDown, ChevronUp,
  Clock, Copy, Loader2, Plus, Send, Sparkles, Trash2,
} from "lucide-react";

const TEAL = "#1A9E9E";

type Item = {
  id: string;
  task: string;
  category: string;
  frequency: string;
  times: number | null;
  minutes: number | null;
  ai: string;
  ai_part: string;
  human_reason: string;
  tools: string;
  feeling: string;
  priority: string;
  note: string;
};

type Row = {
  respondent: string;
  role_now: string | null;
  items: Item[];
  general_notes: string | null;
  about?: About | null;
  status: "pending" | "draft" | "submitted";
  submitted_at: string | null;
};

// [audit-kerja-v2] Bagian "Tentang kamu & Linguo".
type About = Partial<Record<
  | "plan_1y" | "plan_reason" | "comfort" | "comfort_good" | "comfort_bad"
  | "workload" | "stay_factor" | "role_2027" | "training" | "message_owner",
  string
>>;

const PLAN_1Y = [
  "Ingin tetap di Linguo",
  "Kemungkinan besar tetap",
  "Belum pasti / masih menimbang",
  "Ada rencana resign dalam 6–12 bulan",
  "Ada rencana resign dalam < 6 bulan",
  "Lebih suka tidak menjawab",
];
const COMFORT = [
  "5 — Sangat nyaman",
  "4 — Nyaman",
  "3 — Biasa saja",
  "2 — Kurang nyaman",
  "1 — Tidak nyaman",
];
const WORKLOAD = [
  "Terlalu ringan / sering menganggur",
  "Pas",
  "Agak berat",
  "Terlalu berat / sering lembur",
];
const STAY_FACTOR = [
  "",
  "Gaji / penghasilan",
  "Jenjang karier / naik jabatan",
  "Belajar skill baru",
  "Jam & tempat kerja fleksibel",
  "Suasana tim / atasan",
  "Kejelasan tugas",
  "Beban kerja lebih seimbang",
  "Lainnya (tulis di bawah)",
];

const CATEGORIES = [
  "Chat & balas pesan (WA/DM)",
  "Penjadwalan kelas / pengajar",
  "Tagihan, pembayaran & keuangan",
  "Konten & media sosial",
  "Kurikulum, materi & silabus",
  "Urusan pengajar (rekrut, fee, QA)",
  "Data, input & rekap laporan",
  "Koordinasi internal & rapat",
  "Sales, B2B & kemitraan",
  "Administrasi & dokumen",
  "Menangani masalah / komplain",
  "Lainnya",
];

// Faktor pengali ke "kali per minggu".
const FREQUENCIES: { v: string; label: string; perWeek: number; unit: string }[] = [
  { v: "harian", label: "Setiap hari kerja", perWeek: 5, unit: "kali / hari" },
  { v: "mingguan", label: "Setiap minggu", perWeek: 1, unit: "kali / minggu" },
  { v: "bulanan", label: "Setiap bulan", perWeek: 12 / 52, unit: "kali / bulan" },
  { v: "kadang", label: "Kadang-kadang (tak tentu)", perWeek: 12 / 52, unit: "kali / bulan (kira-kira)" },
];

const AI_OPTIONS = [
  { v: "penuh", label: "Bisa — AI/sistem kerjakan penuh", tone: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { v: "besar", label: "Sebagian besar (aku cukup cek/ACC)", tone: "bg-teal-50 text-teal-700 border-teal-200" },
  { v: "kecil", label: "Sebagian kecil (AI bantu draf/riset)", tone: "bg-amber-50 text-amber-700 border-amber-200" },
  { v: "tidak", label: "Tidak bisa — harus manusia", tone: "bg-rose-50 text-rose-700 border-rose-200" },
  { v: "sudah", label: "Sudah otomatis, tapi aku masih cek/benahi", tone: "bg-sky-50 text-sky-700 border-sky-200" },
  { v: "ragu", label: "Belum tahu", tone: "bg-gray-50 text-gray-600 border-gray-200" },
];

const HUMAN_REASONS = [
  "",
  "Butuh empati / hubungan personal",
  "Butuh penilaian / keputusan",
  "Negosiasi / jualan",
  "Kreativitas / selera",
  "Tatap muka / telepon / di lokasi",
  "Tanggung jawab uang / legal",
  "Datanya tidak ada di sistem",
  "Sistem sering salah / error",
  "Belum ada fiturnya",
  "Lainnya (tulis di catatan)",
];

const FEELINGS = ["", "Suka mengerjakannya", "Biasa saja", "Melelahkan / membosankan", "Ingin dilepas"];
const PRIORITIES = ["", "Tinggi — segera diotomasi", "Sedang", "Rendah"];

// Contoh supaya cepat — tinggal ketuk, lalu diubah sesuai kenyataan.
const SUGGEST: Record<string, string[]> = {
  Jia: [
    "Balas chat calon siswa (tanya harga/program)",
    "Follow-up calon siswa yang belum bayar",
    "Buat & kirim invoice / tagihan",
    "Cek pembayaran masuk & konfirmasi",
    "Cari pengajar & cocokkan jadwal siswa",
    "Input / update data registrasi",
    "Kirim pengingat kelas & link",
    "Urus siswa izin / ganti jadwal",
    "Urus refund / komplain",
    "Buat grup WA kelas",
    "Kirim form pendataan & sertifikat",
    "Penawaran & follow-up klien B2B",
    "Rekap laporan penjualan ke owner",
  ],
  Rini: [
    "Blast cari pengajar untuk kelas baru",
    "Cari pengajar pengganti mendadak",
    "Cek & ACC fee / pencairan pengajar",
    "Cek rapor / presensi dari pengajar",
    "Rekrut: seleksi lamaran & interview pengajar",
    "Micro-teaching / onboarding pengajar baru",
    "Cek & revisi materi / silabus / slide",
    "Observasi kelas / cek rekaman",
    "Tindak lanjut rating & komplain pengajar",
    "Rekap keuangan / gajian",
    "Balas pertanyaan pengajar di grup",
    "Rekap laporan ke owner",
  ],
  Intan: [
    "Cari ide & tulis caption konten",
    "Desain carousel / banner",
    "Edit video Reels / TikTok",
    "Jadwalkan & posting konten",
    "Balas komentar & DM IG/TikTok",
    "Cari & hubungi influencer / KOL",
    "Negosiasi & brief kerja sama KOL",
    "Pantau kompetitor & tren",
    "Rekap performa sosmed",
    "Arahkan & cek tugas anak magang",
    "Kelola Lingfluencer / afiliator",
    "Balas ulasan Google / forum",
  ],
};
const COMMON = ["Rapat / koordinasi tim", "Laporan harian ke owner", "Cek & baca semua grup WA", "Membenahi kesalahan sistem / data dobel"];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function blank(task = ""): Item {
  return {
    id: uid(), task, category: "", frequency: "", times: null, minutes: null,
    ai: "", ai_part: "", human_reason: "", tools: "", feeling: "", priority: "", note: "",
  };
}

function hoursPerWeek(i: Item): number {
  const f = FREQUENCIES.find((x) => x.v === i.frequency);
  if (!f || !i.times || !i.minutes) return 0;
  return (i.times * f.perWeek * i.minutes) / 60;
}

function fmtH(h: number) {
  if (!h) return "–";
  if (h < 1) return `${Math.round(h * 60)} mnt`;
  return `${h.toFixed(h < 10 ? 1 : 0).replace(".", ",")} jam`;
}

const inputCls =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-[15px] text-gray-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100";
const labelCls = "mb-1 block text-xs font-semibold text-gray-600";

export default function AuditKerjaPage() {
  const params = useParams<{ token: string }>();
  const token = String(params?.token || "");
  const [row, setRow] = useState<Row | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [notes, setNotes] = useState("");
  const [role, setRole] = useState("");
  const [about, setAbout] = useState<About>({});
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const dirty = useRef(false);
  const lsKey = `audit-kerja:${token}`;

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`/api/audit-kerja?token=${encodeURIComponent(token)}`, { cache: "no-store" });
        const d = await r.json();
        if (!r.ok) throw new Error(d?.error || "Gagal memuat");
        setRow(d);
        let its: Item[] = Array.isArray(d.items) ? d.items : [];
        let nt = d.general_notes || "";
        // Draf lokal yang lebih baru (mis. sinyal putus) menang.
        try {
          const local = JSON.parse(localStorage.getItem(lsKey) || "null");
          if (local && local.at > Date.parse(d.updated_at || 0) && Array.isArray(local.items)) {
            its = local.items;
            nt = local.notes ?? nt;
          }
        } catch {}
        setItems(its.length ? its : [blank()]);
        setNotes(nt);
        setRole(d.role_now || "");
        let ab: About = d.about && typeof d.about === "object" ? d.about : {};
        try {
          const local = JSON.parse(localStorage.getItem(lsKey) || "null");
          if (local && local.at > Date.parse(d.updated_at || 0) && local.about) ab = local.about;
        } catch {}
        setAbout(ab);
        setSubmitted(d.status === "submitted");
        if (!its.length) setOpen(null);
      } catch (e: any) {
        setErr(e?.message || "Gagal memuat form");
      } finally {
        setLoading(false);
      }
    })();
  }, [token, lsKey]);

  const save = useCallback(
    async (final = false) => {
      const body = { token, items, general_notes: notes, role_now: role, about, final };
      const r = await fetch("/api/audit-kerja", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d?.error || "Gagal menyimpan");
      return d;
    },
    [token, items, notes, role, about],
  );

  // Simpan otomatis: lokal seketika, server 3 detik sesudah berhenti mengetik.
  useEffect(() => {
    if (loading || !row) return;
    if (!dirty.current) return;
    try { localStorage.setItem(lsKey, JSON.stringify({ at: Date.now(), items, notes, about })); } catch {}
    setSaveState("saving");
    const t = setTimeout(async () => {
      try {
        await save(submitted);
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, 3000);
    return () => clearTimeout(t);
  }, [items, notes, role, about, loading, row, save, lsKey, submitted]);

  const touch = () => { dirty.current = true; };
  const setA = (k: keyof About, v: string) => { touch(); setAbout((a) => ({ ...a, [k]: v })); };

  const update = (id: string, patch: Partial<Item>) => {
    touch();
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  };
  const add = (task = "") => {
    touch();
    const it = blank(task);
    setItems((xs) => {
      // Ganti baris kosong pertama kalau ada, supaya tidak menumpuk kartu kosong.
      const emptyIdx = xs.findIndex((x) => !x.task.trim());
      if (task && emptyIdx >= 0) {
        const copy = [...xs];
        copy[emptyIdx] = { ...copy[emptyIdx], task };
        setOpen(copy[emptyIdx].id);
        return copy;
      }
      setOpen(it.id);
      return [...xs, it];
    });
  };
  const remove = (id: string) => {
    touch();
    setItems((xs) => (xs.length > 1 ? xs.filter((x) => x.id !== id) : [blank()]));
  };
  const duplicate = (id: string) => {
    touch();
    setItems((xs) => {
      const i = xs.findIndex((x) => x.id === id);
      const c = { ...xs[i], id: uid(), task: xs[i].task + " (salinan)" };
      setOpen(c.id);
      return [...xs.slice(0, i + 1), c, ...xs.slice(i + 1)];
    });
  };
  const sortByTime = () => {
    touch();
    setItems((xs) => [...xs].sort((a, b) => hoursPerWeek(b) - hoursPerWeek(a)));
  };

  const filled = items.filter((i) => i.task.trim());
  const total = filled.reduce((a, i) => a + hoursPerWeek(i), 0);
  const aiHours = filled.reduce((a, i) => {
    const h = hoursPerWeek(i);
    if (i.ai === "penuh") return a + h;
    if (i.ai === "besar") return a + h * 0.7;
    if (i.ai === "kecil") return a + h * 0.3;
    return a;
  }, 0);
  const incomplete = filled.filter((i) => !i.frequency || !i.times || !i.minutes || !i.ai);
  const suggestions = useMemo(() => {
    const have = new Set(items.map((i) => i.task.trim().toLowerCase()));
    const base = SUGGEST[row?.respondent || ""] || [];
    return [...base, ...COMMON].filter((s) => !have.has(s.toLowerCase()));
  }, [items, row]);

  const submit = async () => {
    setSubmitting(true);
    setErr("");
    try {
      await save(true);
      setSubmitted(true);
      setSaveState("saved");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) {
      setErr(e?.message || "Gagal mengirim");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-6 w-6 animate-spin" style={{ color: TEAL }} />
      </div>
    );
  }
  if (!row) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
        <div className="max-w-sm rounded-2xl bg-white p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-rose-500" />
          <p className="font-semibold text-gray-900">{err || "Form tidak ditemukan"}</p>
          <p className="mt-1 text-sm text-gray-500">Minta link baru ke Kak Dhani ya.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-40 text-gray-900" style={{ colorScheme: "light" }}>
      <header className="bg-white">
        <div className="mx-auto max-w-3xl px-4 pb-6 pt-8">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: TEAL }}>
            Linguo · Persiapan jobdesk 2027
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Hai {row.respondent}, pekerjaanmu sekarang apa saja?
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-gray-600">
            Tulis <b>sebanyak-banyaknya</b> pekerjaan yang kamu kerjakan sekarang — yang besar sampai yang kecil
            (balas chat, cek data, benahi kesalahan, dll). Untuk tiap pekerjaan, isi kira-kira berapa sering dan berapa
            lama, lalu menurutmu <b>bisa diserahkan ke AI/sistem atau tidak</b>. Tidak ada jawaban salah; ini untuk
            menyusun peran baru supaya waktumu dipakai untuk kerja yang memang butuh manusia.
          </p>
          <ul className="mt-3 space-y-1 text-sm text-gray-500">
            <li>• Tersimpan otomatis — boleh dicicil, tutup, lalu buka link ini lagi.</li>
            <li>• Angka cukup perkiraan. Kalau ragu, pilih “Belum tahu”.</li>
            <li>• Ketuk contoh di bawah untuk mengisi cepat, lalu sesuaikan.</li>
          </ul>
          <div className="mt-4">
            <label className={labelCls}>Posisi / tugas utamamu saat ini</label>
            <input
              className={inputCls}
              value={role}
              onChange={(e) => { touch(); setRole(e.target.value); }}
              placeholder="mis. Customer Service"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4">
        {submitted && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <b>Terima kasih, sudah terkirim!</b> Kalau ada pekerjaan yang teringat belakangan, tambahkan saja —
              perubahan tetap tersimpan otomatis.
            </div>
          </div>
        )}

        {/* Ringkasan */}
        <section className="mt-4 grid grid-cols-3 gap-2">
          <Stat label="Pekerjaan" value={String(filled.length)} />
          <Stat label="Total / minggu" value={fmtH(total)} />
          <Stat label="Bisa dibantu AI" value={total ? `≈ ${fmtH(aiHours)}` : "–"} hint={total ? `${Math.round((aiHours / total) * 100)}%` : ""} />
        </section>

        {/* Contoh cepat */}
        {suggestions.length > 0 && (
          <section className="mt-5">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
              <Sparkles className="h-4 w-4" style={{ color: TEAL }} /> Contoh cepat (ketuk untuk menambah)
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => add(s)}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:border-teal-400 hover:text-teal-700"
                >
                  + {s}
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-lg font-bold">Daftar pekerjaan</h2>
          <button
            type="button"
            onClick={sortByTime}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
          >
            <ArrowDownWideNarrow className="h-4 w-4" /> Urutkan: paling menyita waktu
          </button>
        </div>

        <ol className="mt-3 space-y-3">
          {items.map((it, idx) => (
            <ItemCard
              key={it.id}
              idx={idx}
              it={it}
              open={open === it.id || (!it.task && items.length === 1)}
              onToggle={() => setOpen(open === it.id ? null : it.id)}
              onChange={(p) => update(it.id, p)}
              onRemove={() => remove(it.id)}
              onDuplicate={() => duplicate(it.id)}
            />
          ))}
        </ol>

        <button
          type="button"
          onClick={() => add()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-white py-3 text-sm font-semibold text-gray-600 hover:border-teal-400 hover:text-teal-700"
        >
          <Plus className="h-4 w-4" /> Tambah pekerjaan lain
        </button>

        {/* [audit-kerja-v2] Tentang kamu & Linguo */}
        <section className="mt-8 rounded-xl bg-white p-4 shadow-sm">
          <h2 className="text-lg font-bold">Tentang kamu & Linguo</h2>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Jawab sejujurnya ya. Ini hanya dibaca Kak Dhani dan dipakai untuk menyusun tim 2027,
            supaya peran & dukungannya pas buat kamu.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label className={labelCls}>Selama ini, seberapa nyaman kerja di Linguo?</label>
              <Select value={about.comfort || ""} onChange={(v) => setA("comfort", v)} options={asOpts(COMFORT)} placeholder="Pilih" />
            </div>
            <div>
              <label className={labelCls}>Yang bikin nyaman / betah</label>
              <textarea className={`${inputCls} min-h-[70px]`} value={about.comfort_good || ""} onChange={(e) => setA("comfort_good", e.target.value)} placeholder="mis. tim enak diajak kerja sama, jam fleksibel" />
            </div>
            <div>
              <label className={labelCls}>Yang bikin kurang nyaman / perlu diperbaiki</label>
              <textarea className={`${inputCls} min-h-[70px]`} value={about.comfort_bad || ""} onChange={(e) => setA("comfort_bad", e.target.value)} placeholder="mis. tugas sering mendadak, sistem sering error" />
            </div>
            <div>
              <label className={labelCls}>Beban kerja sekarang</label>
              <Select value={about.workload || ""} onChange={(v) => setA("workload", v)} options={asOpts(WORKLOAD)} placeholder="Pilih" />
            </div>
            <div>
              <label className={labelCls}>Rencana 1 tahun ke depan</label>
              <Select value={about.plan_1y || ""} onChange={(v) => setA("plan_1y", v)} options={asOpts(PLAN_1Y)} placeholder="Pilih" />
            </div>
            {about.plan_1y && about.plan_1y !== "Lebih suka tidak menjawab" && (
              <div>
                <label className={labelCls}>
                  {/resign|Belum pasti/.test(about.plan_1y) ? "Boleh cerita alasannya / rencana berikutnya?" : "Ada yang ingin dicapai di Linguo setahun ke depan?"}
                </label>
                <textarea className={`${inputCls} min-h-[70px]`} value={about.plan_reason || ""} onChange={(e) => setA("plan_reason", e.target.value)} />
              </div>
            )}
            <div>
              <label className={labelCls}>Hal paling penting supaya kamu betah lebih lama</label>
              <Select value={about.stay_factor || ""} onChange={(v) => setA("stay_factor", v)} options={asOpts(STAY_FACTOR)} placeholder="Pilih" />
            </div>
            <div>
              <label className={labelCls}>Peran / pekerjaan yang ingin kamu pegang di 2027</label>
              <textarea className={`${inputCls} min-h-[70px]`} value={about.role_2027 || ""} onChange={(e) => setA("role_2027", e.target.value)} placeholder="mis. lebih banyak ketemu klien, pegang tim magang" />
            </div>
            <div>
              <label className={labelCls}>Pelatihan / skill yang ingin dipelajari</label>
              <input className={inputCls} value={about.training || ""} onChange={(e) => setA("training", e.target.value)} placeholder="mis. pakai AI untuk kerja, sales B2B, public speaking" />
            </div>
            <div>
              <label className={labelCls}>Pesan untuk Kak Dhani (opsional)</label>
              <textarea className={`${inputCls} min-h-[70px]`} value={about.message_owner || ""} onChange={(e) => setA("message_owner", e.target.value)} />
            </div>
          </div>
        </section>

        <section className="mt-4 rounded-xl bg-white p-4 shadow-sm">
          <label className="mb-1 block text-sm font-semibold text-gray-800">
            Catatan umum (opsional)
          </label>
          <p className="mb-2 text-xs text-gray-500">
            Mis. pekerjaan yang paling bikin capek, yang ingin kamu pelajari, peran yang kamu minati di 2027, atau
            bagian sistem/AI yang menurutmu masih sering salah.
          </p>
          <textarea
            className={`${inputCls} min-h-[110px]`}
            value={notes}
            onChange={(e) => { touch(); setNotes(e.target.value); }}
          />
        </section>
      </main>

      {/* Bilah bawah */}
      <div className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1 text-xs text-gray-500">
            {saveState === "saving" && <span className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Menyimpan…</span>}
            {saveState === "saved" && <span className="flex items-center gap-1 text-emerald-600"><Check className="h-3 w-3" /> Tersimpan</span>}
            {saveState === "error" && <span className="text-rose-600">Gagal menyimpan — cek sinyal (draf aman di HP ini)</span>}
            {saveState === "idle" && <span>{filled.length} pekerjaan</span>}
            {incomplete.length > 0 && (
              <div className="truncate text-amber-600">{incomplete.length} pekerjaan belum lengkap (frekuensi/durasi/AI)</div>
            )}
            {err && <div className="text-rose-600">{err}</div>}
          </div>
          <button
            type="button"
            disabled={submitting || filled.length === 0}
            onClick={submit}
            className="flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
            style={{ background: TEAL }}
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {submitted ? "Kirim ulang" : "Kirim"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl bg-white p-3 shadow-sm">
      <div className="text-[11px] font-medium text-gray-500">{label}</div>
      <div className="mt-0.5 text-lg font-bold text-gray-900">
        {value} {hint ? <span className="text-xs font-semibold text-teal-600">{hint}</span> : null}
      </div>
    </div>
  );
}

function Select({
  value, onChange, options, placeholder,
}: { value: string; onChange: (v: string) => void; options: { v: string; label: string }[]; placeholder: string }) {
  return (
    <div className="relative">
      <select
        className={`${inputCls} appearance-none pr-8 ${value ? "" : "text-gray-400"}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.v} value={o.v} className="text-gray-900">{o.label}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
    </div>
  );
}

const asOpts = (xs: string[]) => xs.filter(Boolean).map((x) => ({ v: x, label: x }));

function ItemCard({
  idx, it, open, onToggle, onChange, onRemove, onDuplicate,
}: {
  idx: number;
  it: Item;
  open: boolean;
  onToggle: () => void;
  onChange: (p: Partial<Item>) => void;
  onRemove: () => void;
  onDuplicate: () => void;
}) {
  const h = hoursPerWeek(it);
  const ai = AI_OPTIONS.find((a) => a.v === it.ai);
  const freq = FREQUENCIES.find((f) => f.v === it.frequency);
  const done = !!(it.task && it.frequency && it.times && it.minutes && it.ai);
  const showHuman = it.ai && it.ai !== "penuh";
  const showAiPart = it.ai && it.ai !== "tidak";

  return (
    <li className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "text-white" : "bg-gray-100 text-gray-500"}`}
          style={done ? { background: TEAL } : undefined}
        >
          {done ? <Check className="h-4 w-4" /> : idx + 1}
        </span>
        <div className="min-w-0 flex-1">
          <div className={`truncate font-semibold ${it.task ? "text-gray-900" : "text-gray-400"}`}>
            {it.task || "Pekerjaan baru…"}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {fmtH(h)}/minggu</span>
            {ai && (
              <span className={`flex items-center gap-1 rounded-full border px-2 py-0.5 ${ai.tone}`}>
                <Bot className="h-3 w-3" /> {ai.label.split(" — ")[0].split(" (")[0]}
              </span>
            )}
          </div>
        </div>
        {open ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
      </button>

      {open && (
        <div className="space-y-4 border-t border-gray-100 px-4 pb-4 pt-4">
          <div>
            <label className={labelCls}>Nama pekerjaan *</label>
            <input
              className={inputCls}
              value={it.task}
              autoFocus={!it.task}
              onChange={(e) => onChange({ task: e.target.value })}
              placeholder="mis. Balas chat calon siswa yang tanya harga"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Kategori</label>
              <Select value={it.category} onChange={(v) => onChange({ category: v })} options={asOpts(CATEGORIES)} placeholder="Pilih kategori" />
            </div>
            <div>
              <label className={labelCls}>Seberapa sering? *</label>
              <Select
                value={it.frequency}
                onChange={(v) => onChange({ frequency: v })}
                options={FREQUENCIES.map((f) => ({ v: f.v, label: f.label }))}
                placeholder="Pilih frekuensi"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Berapa kali? * <span className="font-normal text-gray-400">{freq ? `(${freq.unit})` : ""}</span></label>
              <input
                type="number" inputMode="decimal" min={0}
                className={inputCls}
                value={it.times ?? ""}
                onChange={(e) => onChange({ times: e.target.value === "" ? null : Number(e.target.value) })}
                placeholder="mis. 20"
              />
            </div>
            <div>
              <label className={labelCls}>Menit per kali *</label>
              <input
                type="number" inputMode="decimal" min={0}
                className={inputCls}
                value={it.minutes ?? ""}
                onChange={(e) => onChange({ minutes: e.target.value === "" ? null : Number(e.target.value) })}
                placeholder="mis. 5"
              />
            </div>
          </div>
          {h > 0 && (
            <p className="-mt-2 text-xs text-gray-500">
              ≈ <b className="text-gray-800">{fmtH(h)} per minggu</b> ({fmtH(h * 52 / 12)} per bulan)
            </p>
          )}

          <div>
            <label className={labelCls}>Bisa didelegasikan ke AI / sistem? *</label>
            <Select value={it.ai} onChange={(v) => onChange({ ai: v })} options={AI_OPTIONS} placeholder="Pilih jawaban" />
          </div>

          {showAiPart && (
            <div>
              <label className={labelCls}>
                {it.ai === "sudah" ? "Yang masih harus kamu cek/benahi apa?" : "Bagian mana yang bisa dikerjakan AI?"}
              </label>
              <textarea
                className={`${inputCls} min-h-[70px]`}
                value={it.ai_part}
                onChange={(e) => onChange({ ai_part: e.target.value })}
                placeholder={it.ai === "sudah" ? "mis. bot salah kirim jadwal, jadi tiap pagi aku cek ulang" : "mis. jawab pertanyaan harga standar; yang nego tetap aku"}
              />
            </div>
          )}

          {showHuman && (
            <div>
              <label className={labelCls}>Kenapa tetap butuh manusia?</label>
              <Select value={it.human_reason} onChange={(v) => onChange({ human_reason: v })} options={asOpts(HUMAN_REASONS)} placeholder="Pilih alasan utama" />
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Perasaanmu soal pekerjaan ini</label>
              <Select value={it.feeling} onChange={(v) => onChange({ feeling: v })} options={asOpts(FEELINGS)} placeholder="Pilih" />
            </div>
            <div>
              <label className={labelCls}>Seberapa perlu diotomasi?</label>
              <Select value={it.priority} onChange={(v) => onChange({ priority: v })} options={asOpts(PRIORITIES)} placeholder="Pilih prioritas" />
            </div>
          </div>

          <div>
            <label className={labelCls}>Aplikasi / alat yang dipakai</label>
            <input
              className={inputCls}
              value={it.tools}
              onChange={(e) => onChange({ tools: e.target.value })}
              placeholder="mis. WA Inbox dashboard, HP Linguo, Canva, Excel"
            />
          </div>

          <div>
            <label className={labelCls}>Catatan</label>
            <textarea
              className={`${inputCls} min-h-[60px]`}
              value={it.note}
              onChange={(e) => onChange({ note: e.target.value })}
              placeholder="Kendala, contoh kasus, atau ide perbaikan"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <button type="button" onClick={onRemove} className="flex items-center gap-1.5 text-sm text-rose-600 hover:underline">
              <Trash2 className="h-4 w-4" /> Hapus
            </button>
            <div className="flex items-center gap-4">
              <button type="button" onClick={onDuplicate} className="flex items-center gap-1.5 text-sm text-gray-600 hover:underline">
                <Copy className="h-4 w-4" /> Duplikat
              </button>
              <button type="button" onClick={onToggle} className="text-sm font-semibold" style={{ color: TEAL }}>
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}
