// [review-faq-v1] Halaman review draf FAQ jawaban otomatis — satu link per staf
// (Intan: Lingfluencer, Jia: calon siswa, Rini: pengajar).
//
// Isi draf (keputusan, butir FAQ, daftar "selalu ditangani manusia") datang dari
// baris app_settings `faq_review:<token>`, jadi halaman ini tidak tahu topiknya.
// Staf memilih Setuju / Ubah / Hapus + "bot boleh jawab", bisa langsung menulis
// versi jawabannya sendiri. Tersimpan otomatis (draf) beberapa detik sekali.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  AlertCircle, Bot, Check, CheckCircle2, Loader2, MessageSquarePlus, Plus, Send, Trash2, UserRound,
} from "lucide-react";

const TEAL = "#1A9E9E";

type Decision = { id: string; title: string; detail?: string; proposal?: string; options: string[] };
type FaqItem = {
  id: string; no: number; q: string; a: string; var?: string; note?: string; note_red?: boolean;
  tag?: string; tag_label?: string; freq?: string;
};
type Content = {
  eyebrow?: string; title: string; intro?: string;
  decisions_title?: string; decisions: Decision[];
  sections: { title: string; items: FaqItem[] }[];
  handoff_title?: string; handoff_sub?: string; handoff: { id: string; text: string; reason?: string }[];
};
type ItemAns = { verdict?: "setuju" | "ubah" | "hapus"; bot?: "ya" | "tidak"; answer?: string; note?: string };
type Answers = {
  decisions: Record<string, { choice?: string; note?: string }>;
  items: Record<string, ItemAns>;
  handoff: Record<string, { ok?: boolean; note?: string }>;
  extra: { q: string; a: string }[];
};
type Row = {
  respondent: string; content: Content; answers: Partial<Answers> | null;
  general_notes: string | null; status: "pending" | "draft" | "submitted"; updated_at: string;
};

const EMPTY: Answers = { decisions: {}, items: {}, handoff: {}, extra: [] };

const TAG_TONE: Record<string, string> = {
  sop: "bg-emerald-50 text-emerald-700 border-emerald-200",
  chat: "bg-sky-50 text-sky-700 border-sky-200",
  baru: "bg-amber-50 text-amber-700 border-amber-200",
  cek: "bg-rose-50 text-rose-700 border-rose-200",
};

const inputCls =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-[15px] text-gray-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100";

function norm(a: Partial<Answers> | null | undefined): Answers {
  return {
    decisions: a?.decisions && typeof a.decisions === "object" ? a.decisions : {},
    items: a?.items && typeof a.items === "object" ? (a.items as Answers["items"]) : {},
    handoff: a?.handoff && typeof a.handoff === "object" ? a.handoff : {},
    extra: Array.isArray(a?.extra) ? a!.extra! : [],
  };
}

export default function ReviewFaqPage() {
  const params = useParams<{ token: string }>();
  const token = String(params?.token || "");
  const [row, setRow] = useState<Row | null>(null);
  const [ans, setAns] = useState<Answers>(EMPTY);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const dirty = useRef(false);
  const lsKey = `review-faq:${token}`;

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`/api/review-faq?token=${encodeURIComponent(token)}`, { cache: "no-store" });
        const d = await r.json();
        if (!r.ok) throw new Error(d?.error || "Gagal memuat");
        setRow(d);
        let a = norm(d.answers);
        let nt = d.general_notes || "";
        // Draf lokal yang lebih baru (mis. sinyal putus) menang.
        try {
          const local = JSON.parse(localStorage.getItem(lsKey) || "null");
          if (local && local.at > Date.parse(d.updated_at || 0) && local.ans) {
            a = norm(local.ans);
            nt = local.notes ?? nt;
          }
        } catch {}
        setAns(a);
        setNotes(nt);
        setSubmitted(d.status === "submitted");
      } catch (e: any) {
        setErr(e?.message || "Gagal memuat halaman");
      } finally {
        setLoading(false);
      }
    })();
  }, [token, lsKey]);

  const save = useCallback(
    async (final: boolean) => {
      const r = await fetch("/api/review-faq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, answers: ans, general_notes: notes, final }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d?.error || "Gagal menyimpan");
      return d;
    },
    [token, ans, notes],
  );

  // Simpan otomatis: lokal seketika, server 2,5 detik sesudah berhenti mengubah.
  useEffect(() => {
    if (loading || !row || !dirty.current) return;
    try { localStorage.setItem(lsKey, JSON.stringify({ at: Date.now(), ans, notes })); } catch {}
    setSaveState("saving");
    const t = setTimeout(async () => {
      try {
        await save(submitted);
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, 2500);
    return () => clearTimeout(t);
  }, [ans, notes, loading, row, save, lsKey, submitted]);

  const touch = () => { dirty.current = true; };
  const setItem = (id: string, patch: ItemAns) => {
    touch();
    setAns((a) => ({ ...a, items: { ...a.items, [id]: { ...a.items[id], ...patch } } }));
  };
  const setDecision = (id: string, patch: { choice?: string; note?: string }) => {
    touch();
    setAns((a) => ({ ...a, decisions: { ...a.decisions, [id]: { ...a.decisions[id], ...patch } } }));
  };
  const setHandoff = (id: string, patch: { ok?: boolean; note?: string }) => {
    touch();
    setAns((a) => ({ ...a, handoff: { ...a.handoff, [id]: { ...a.handoff[id], ...patch } } }));
  };
  const setExtra = (extra: Answers["extra"]) => { touch(); setAns((a) => ({ ...a, extra })); };

  const allItems = useMemo(() => row?.content?.sections?.flatMap((s) => s.items) ?? [], [row]);
  const decisions = row?.content?.decisions ?? [];
  const reviewed = allItems.filter((i) => ans.items[i.id]?.verdict).length;
  const botYes = allItems.filter((i) => ans.items[i.id]?.bot === "ya" && ans.items[i.id]?.verdict !== "hapus").length;
  const decided = decisions.filter((d) => ans.decisions[d.id]?.choice || ans.decisions[d.id]?.note?.trim()).length;
  const todo = allItems.length - reviewed + (decisions.length - decided);

  const submit = async () => {
    if (todo > 0 && !window.confirm(`Masih ada ${todo} butir yang belum dipilih. Kirim sekarang saja?`)) return;
    setSubmitting(true);
    setErr("");
    try {
      await save(true);
      setSubmitted(true);
      setSaveState("saved");
      try { localStorage.removeItem(lsKey); } catch {}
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
          <p className="font-semibold text-gray-900">{err || "Halaman tidak ditemukan"}</p>
          <p className="mt-1 text-sm text-gray-500">Minta link baru ke Kak Dhani ya.</p>
        </div>
      </div>
    );
  }

  const c = row.content;

  return (
    <div className="min-h-screen bg-gray-50 pb-40 text-gray-900" style={{ colorScheme: "light" }}>
      <header className="bg-white">
        <div className="mx-auto max-w-3xl px-4 pb-6 pt-8">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: TEAL }}>
            {c.eyebrow || "Linguo · Review FAQ"}
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Hai {row.respondent}, {c.title.charAt(0).toLowerCase() + c.title.slice(1)}</h1>
          {c.intro && <p className="mt-3 text-[15px] leading-relaxed text-gray-600">{c.intro}</p>}
          <ul className="mt-3 space-y-1 text-sm text-gray-500">
            <li>• Mulai dari bagian <b>Keputusan</b> paling atas, karena menentukan isi jawaban di bawahnya.</li>
            <li>• Tiap jawaban: pilih <b>Setuju</b>, <b>Ubah</b> (langsung tulis versimu), atau <b>Hapus</b>, lalu apakah <b>bot boleh menjawab sendiri</b>.</li>
            <li>• Tersimpan otomatis. Boleh dicicil, tutup, lalu buka link ini lagi.</li>
          </ul>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4">
        {submitted && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <b>Terima kasih, sudah terkirim!</b> Kalau ada yang mau diubah lagi, ubah saja. Perubahan tetap tersimpan otomatis.
            </div>
          </div>
        )}

        <section className="mt-4 grid grid-cols-3 gap-2">
          <Stat label="Sudah direview" value={`${reviewed}/${allItems.length}`} />
          <Stat label="Bot boleh jawab" value={String(botYes)} />
          <Stat label="Keputusan" value={`${decided}/${decisions.length}`} />
        </section>

        {/* Keputusan */}
        {decisions.length > 0 && (
          <section className="mt-6">
            <h2 className="text-lg font-bold">{c.decisions_title || "Perlu diputuskan dulu"}</h2>
            <p className="mt-0.5 text-sm text-gray-500">Info yang masih beda-beda antara aturan, website, dan chat.</p>
            <div className="mt-3 space-y-3">
              {decisions.map((d) => {
                const v = ans.decisions[d.id] || {};
                const done = !!(v.choice || v.note?.trim());
                return (
                  <div key={d.id} className={`rounded-xl border-l-4 bg-white p-4 shadow-sm ${done ? "border-teal-500" : "border-amber-400"}`}>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-bold text-gray-400">{d.id}</span>
                      <h3 className="font-semibold">{d.title}</h3>
                    </div>
                    {d.detail && <p className="mt-1 text-sm text-gray-600">{d.detail}</p>}
                    {d.proposal && (
                      <p className="mt-2 rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-900">
                        <b>Usulan:</b> {d.proposal}
                      </p>
                    )}
                    {d.options.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {d.options.map((o) => (
                          <Pill key={o} active={v.choice === o} onClick={() => setDecision(d.id, { choice: v.choice === o ? "" : o })}>
                            {o}
                          </Pill>
                        ))}
                      </div>
                    )}
                    <input
                      className={`${inputCls} mt-3 text-sm`}
                      placeholder={d.options.length ? "Catatan (opsional)" : "Tulis jawabanmu di sini"}
                      value={v.note || ""}
                      onChange={(e) => setDecision(d.id, { note: e.target.value })}
                    />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Butir FAQ */}
        {c.sections.map((s) => (
          <section key={s.title} className="mt-8">
            <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: TEAL }}>{s.title}</h2>
            <div className="mt-3 space-y-3">
              {s.items.map((it) => (
                <ItemCard key={it.id} it={it} v={ans.items[it.id] || {}} onChange={(p) => setItem(it.id, p)} />
              ))}
            </div>
          </section>
        ))}

        {/* Selalu manusia */}
        {c.handoff?.length > 0 && (
          <section className="mt-8 rounded-xl bg-white p-4 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <UserRound className="h-5 w-5" style={{ color: TEAL }} /> {c.handoff_title || "Selalu ditangani manusia"}
            </h2>
            {c.handoff_sub && <p className="mt-0.5 text-sm text-gray-500">{c.handoff_sub} Centang yang kamu setujui.</p>}
            <ul className="mt-3 divide-y divide-gray-100">
              {c.handoff.map((h) => {
                const v = ans.handoff[h.id] || {};
                return (
                  <li key={h.id} className="py-2.5">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        className="mt-1 h-4 w-4 accent-teal-600"
                        checked={!!v.ok}
                        onChange={(e) => setHandoff(h.id, { ok: e.target.checked })}
                      />
                      <span className="text-[15px]">
                        {h.text}
                        {h.reason && <span className="block text-xs text-gray-500">{h.reason}</span>}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Pertanyaan tambahan */}
        <section className="mt-4 rounded-xl bg-white p-4 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <MessageSquarePlus className="h-5 w-5" style={{ color: TEAL }} /> Pertanyaan yang belum ada di sini
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">Pertanyaan yang sering kamu terima tapi belum masuk daftar di atas, beserta jawaban yang biasa kamu kirim.</p>
          <div className="mt-3 space-y-3">
            {ans.extra.map((e, i) => (
              <div key={i} className="rounded-lg border border-gray-200 p-3">
                <div className="flex gap-2">
                  <input
                    className={`${inputCls} text-sm`}
                    placeholder="Pertanyaan"
                    value={e.q}
                    onChange={(ev) => setExtra(ans.extra.map((x, j) => (j === i ? { ...x, q: ev.target.value } : x)))}
                  />
                  <button
                    type="button"
                    aria-label="Hapus"
                    onClick={() => setExtra(ans.extra.filter((_, j) => j !== i))}
                    className="shrink-0 rounded-lg border border-gray-200 px-2.5 text-gray-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  className={`${inputCls} mt-2 min-h-[70px] text-sm`}
                  placeholder="Jawaban yang biasa kamu kirim"
                  value={e.a}
                  onChange={(ev) => setExtra(ans.extra.map((x, j) => (j === i ? { ...x, a: ev.target.value } : x)))}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setExtra([...ans.extra, { q: "", a: "" }])}
            className="mt-3 flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-600 hover:border-teal-400 hover:text-teal-700"
          >
            <Plus className="h-4 w-4" /> Tambah pertanyaan
          </button>
        </section>

        <section className="mt-4 rounded-xl bg-white p-4 shadow-sm">
          <label className="mb-1 block text-sm font-semibold text-gray-800">Catatan umum (opsional)</label>
          <textarea className={`${inputCls} min-h-[90px]`} value={notes} onChange={(e) => { touch(); setNotes(e.target.value); }} />
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1 text-xs text-gray-500">
            {saveState === "saving" && <span className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Menyimpan…</span>}
            {saveState === "saved" && <span className="flex items-center gap-1 text-emerald-600"><Check className="h-3 w-3" /> Tersimpan</span>}
            {saveState === "error" && <span className="text-rose-600">Gagal menyimpan. Cek sinyal (draf aman di HP ini)</span>}
            {saveState === "idle" && <span>{reviewed} dari {allItems.length} jawaban direview</span>}
            {todo > 0 && <div className="truncate text-amber-600">{todo} butir belum dipilih</div>}
            {err && <div className="text-rose-600">{err}</div>}
          </div>
          <button
            type="button"
            disabled={submitting}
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

function ItemCard({ it, v, onChange }: { it: FaqItem; v: ItemAns; onChange: (p: ItemAns) => void }) {
  const [showNote, setShowNote] = useState(!!v.note);
  const border = v.verdict === "hapus" ? "border-gray-300" : v.verdict ? "border-teal-500" : "border-transparent";
  return (
    <div className={`rounded-xl border-l-4 bg-white p-4 shadow-sm ${border} ${v.verdict === "hapus" ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-2">
        <span className="mt-0.5 min-w-[22px] text-sm font-bold" style={{ color: TEAL }}>{it.no}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-semibold leading-snug">{it.q}</h3>
            {it.tag_label && (
              <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TAG_TONE[it.tag || ""] || "border-gray-200 text-gray-600"}`}>
                {it.tag_label}
              </span>
            )}
            {it.freq && <span className="text-[11px] text-gray-500">{it.freq}</span>}
          </div>
          {it.var && <p className="mt-1 text-xs italic text-gray-500">{it.var}</p>}

          {/* Draf jawaban sebagai gelembung chat */}
          <div className="mt-3 flex">
            <div className="max-w-full whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-[#e7f8ee] px-3.5 py-2.5 text-[14.5px] leading-relaxed text-gray-900 shadow-[0_1px_0_rgba(0,0,0,0.05)]">
              {it.a}
            </div>
          </div>
          {it.note && (
            <p className={`mt-2 text-[13px] leading-snug ${it.note_red ? "text-rose-700" : "text-amber-700"}`}>{it.note}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex gap-1.5">
              <Pill active={v.verdict === "setuju"} onClick={() => onChange({ verdict: "setuju" })}>Setuju</Pill>
              <Pill
                active={v.verdict === "ubah"}
                onClick={() => onChange({ verdict: "ubah", answer: v.answer || it.a })}
              >
                Ubah
              </Pill>
              <Pill active={v.verdict === "hapus"} tone="rose" onClick={() => onChange({ verdict: "hapus" })}>Hapus</Pill>
            </div>
            {v.verdict !== "hapus" && (
              <div className="flex items-center gap-1.5">
                <span className="flex items-center gap-1 text-xs font-medium text-gray-500"><Bot className="h-3.5 w-3.5" /> Bot boleh jawab?</span>
                <Pill small active={v.bot === "ya"} onClick={() => onChange({ bot: "ya" })}>Ya</Pill>
                <Pill small active={v.bot === "tidak"} onClick={() => onChange({ bot: "tidak" })}>Tidak</Pill>
              </div>
            )}
          </div>

          {v.verdict === "ubah" && (
            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold text-gray-600">Versi jawabanmu</label>
              <textarea
                className={`${inputCls} min-h-[110px] text-sm`}
                value={v.answer ?? it.a}
                onChange={(e) => onChange({ answer: e.target.value })}
              />
            </div>
          )}

          {showNote ? (
            <input
              className={`${inputCls} mt-3 text-sm`}
              placeholder="Catatan (opsional)"
              value={v.note || ""}
              onChange={(e) => onChange({ note: e.target.value })}
            />
          ) : (
            <button type="button" onClick={() => setShowNote(true)} className="mt-2 text-xs text-gray-500 hover:text-teal-700">
              + Tambah catatan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Pill({
  active, onClick, children, tone = "teal", small = false,
}: { active: boolean; onClick: () => void; children: React.ReactNode; tone?: "teal" | "rose"; small?: boolean }) {
  const on = tone === "rose" ? "border-rose-500 bg-rose-500 text-white" : "border-teal-600 bg-teal-600 text-white";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border font-semibold transition ${small ? "px-2.5 py-0.5 text-xs" : "px-3.5 py-1.5 text-sm"} ${
        active ? on : "border-gray-200 bg-white text-gray-700 hover:border-teal-400"
      }`}
    >
      {children}
    </button>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-3 shadow-sm">
      <div className="text-[11px] font-medium text-gray-500">{label}</div>
      <div className="mt-0.5 text-lg font-bold text-gray-900">{value}</div>
    </div>
  );
}
