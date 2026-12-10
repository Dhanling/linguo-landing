"use client";

// [silabus-kids-v1] Silabus Kelas Anak per bahasa. Sengaja beda dari CurriculumViewer
// dewasa: tingkatnya Pre-A1 → A1 → A2 (Little Learner / Young Explorer), semua topik
// terbuka (orang tua ingin melihat isinya), dan CTA ke program Kelas Kids.

import { useState } from "react";
import Link from "next/link";
import * as Icons from "lucide-react";
import type { KidsCurriculum, KidsLevel, KidsSublevel } from "@/data/curriculum/kids";
import { kidsTotalSessions } from "@/data/curriculum/kids";
import { getIconForSession } from "@/data/curriculum/sessionIcons";
import { daftarSlugFromLanguageSlug } from "@/lib/funnelRouting";
import { LangSlugFlag } from "@/components/RectFlag";

const WA = "https://wa.me/6282116859493";

interface Theme { dot: string; soft: string; text: string; ring: string; label: string }
const THEMES: Record<string, Theme> = {
  "Pre-A1": { dot: "bg-pink-500", soft: "bg-pink-50", text: "text-pink-700", ring: "ring-pink-500", label: "Little Learner" },
  A1: { dot: "bg-emerald-500", soft: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-500", label: "Young Explorer" },
  A2: { dot: "bg-sky-500", soft: "bg-sky-50", text: "text-sky-700", ring: "ring-sky-500", label: "Young Explorer" },
};

export default function KidsViewer({ kids, langName }: { kids: KidsCurriculum; langName: string }) {
  const [active, setActive] = useState(0);
  const level = kids.levels[active];
  const theme = THEMES[level.code];
  const daftar = daftarSlugFromLanguageSlug(kids.slug);
  const daftarHref = daftar ? `/daftar/${daftar}/kids` : "/kelas-anak";
  const waHref = `${WA}?text=${encodeURIComponent(`Halo, saya mau tanya Kelas Kids Bahasa ${langName} untuk anak saya (usia ... tahun).`)}`;

  return (
    <main className="min-h-screen bg-white pb-16">
      {/* HERO */}
      <section className="pt-20 md:pt-24 pb-8">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
            <Link href="/silabus/kids" className="hover:text-gray-900 inline-flex items-center gap-1 group">
              <Icons.ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              Silabus Kids
            </Link>
            <span className="text-gray-300">·</span>
            <Link href="/kelas-anak" className="hover:text-gray-900">Kelas Anak</Link>
          </div>

          <div className="flex items-center gap-4 mb-5">
            <span className="shrink-0">
              <LangSlugFlag slug={kids.slug} h={44} className="md:hidden" />
              <LangSlugFlag slug={kids.slug} h={56} className="hidden md:inline-flex" />
            </span>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-0.5">Silabus Kids · 5–12 tahun</p>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-gray-900">Bahasa {langName}</h1>
            </div>
          </div>

          <p className="text-base md:text-lg text-gray-700 leading-relaxed mb-6">{kids.overview}</p>

          <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-7">
            <Fact label="Total" value={`${kidsTotalSessions(kids)} sesi`} />
            <Fact label="Tingkat" value="Pre-A1 → A2" />
            <Fact label="5–8 tahun" value="30 menit/sesi" />
            <Fact label="9–12 tahun" value="45 menit/sesi" />
          </dl>

          {(kids.exams || kids.scriptNote) && (
            <div className="space-y-2 mb-7 text-sm text-gray-700">
              {kids.exams && (
                <p className="flex gap-2"><Icons.Award className="w-4 h-4 mt-0.5 text-[#1A9E9E] shrink-0" /><span><b>Ujian anak:</b> {kids.exams}</span></p>
              )}
              {kids.scriptNote && (
                <p className="flex gap-2"><Icons.PenLine className="w-4 h-4 mt-0.5 text-[#1A9E9E] shrink-0" /><span><b>Aksara:</b> {kids.scriptNote}</span></p>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href={daftarHref} className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#1A9E9E] text-white rounded-full font-bold hover:bg-[#147a7a] shadow-lg shadow-[#1A9E9E]/20 transition-colors group">
              Daftar Kelas Kids
              <Icons.ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a href={waHref} target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 px-7 py-4 border-2 border-gray-200 text-gray-700 rounded-full font-semibold hover:border-gray-900 hover:bg-gray-50 transition-colors">
              <Icons.MessageCircle className="w-4 h-4" />
              Tanya via WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* JALUR: 3 tingkat */}
      <section className="border-y border-gray-100 bg-gray-50/60">
        <div className="max-w-3xl mx-auto px-6 py-6">
          <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold mb-3">Jalur belajar</p>
          <div className="grid grid-cols-3 gap-2 md:gap-3" role="tablist">
            {kids.levels.map((l, i) => {
              const t = THEMES[l.code];
              const on = i === active;
              return (
                <button
                  key={l.code}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  className={`text-left rounded-2xl p-3 md:p-4 border transition-colors ${on ? `bg-white border-gray-900 shadow-sm` : "bg-white/60 border-gray-200 hover:border-gray-400"}`}
                >
                  <span className={`inline-block w-2 h-2 rounded-full ${t.dot} mb-2`} />
                  <div className="font-bold text-gray-900 text-sm md:text-base">{l.code}</div>
                  <div className="text-xs text-gray-600">{l.tier}</div>
                  <div className="text-[11px] text-gray-500 mt-1 hidden sm:block">{l.age} · {l.sublevels.length * 16} sesi</div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Anak 5–8 tahun mulai dari Pre-A1. Anak 9–12 tahun yang benar-benar pemula mulai dari A1; pengajar menyesuaikan titik mulai setelah sesi pertama.
          </p>
        </div>
      </section>

      {/* LEVEL AKTIF */}
      <section className="max-w-3xl mx-auto px-6 pt-10">
        <LevelHeader level={level} theme={theme} />
        <div className="space-y-14 mt-10">
          {level.sublevels.map((s, i) => (
            <Chapter key={s.code} sublevel={s} num={i + 1} theme={theme} />
          ))}
        </div>

        <div className="mt-14 flex items-center justify-between gap-3 border-t border-gray-100 pt-8">
          <button
            onClick={() => { setActive((i) => Math.max(0, i - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            disabled={active === 0}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium"
          >
            <Icons.ChevronLeft className="w-4 h-4" /> Tingkat sebelumnya
          </button>
          <button
            onClick={() => { setActive((i) => Math.min(kids.levels.length - 1, i + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            disabled={active === kids.levels.length - 1}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-full ${theme.dot} text-white hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium`}
          >
            Tingkat selanjutnya <Icons.ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* SESUDAH A2 */}
      <section className="max-w-3xl mx-auto px-6 mt-14">
        <div className="rounded-3xl bg-gray-900 text-white p-8 md:p-10">
          <p className="text-xs uppercase tracking-widest text-amber-300 mb-3 font-semibold">Sesudah A2 atau usia 13+</p>
          <h2 className="text-2xl md:text-3xl font-bold mb-4 leading-tight">Lanjut ke silabus remaja &amp; dewasa</h2>
          <p className="text-gray-300 mb-6 max-w-xl">
            Lulus Young Explorer, anak sudah di level A2. Kelas berikutnya memakai silabus Bahasa {langName} reguler (A2 → B1 → B2), dengan topik yang lebih dewasa.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href={`/silabus/${kids.slug}`} className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 rounded-full font-semibold hover:bg-white/20 transition-colors">
              Lihat silabus dewasa <Icons.ArrowRight className="w-4 h-4" />
            </Link>
            <Link href={daftarHref} className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A9E9E] rounded-full font-semibold hover:bg-[#147a7a] transition-colors">
              Daftar Kelas Kids
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50/60 px-4 py-3">
      <dt className="text-[11px] uppercase tracking-wider text-gray-500">{label}</dt>
      <dd className="font-bold text-gray-900 text-sm md:text-base">{value}</dd>
    </div>
  );
}

function LevelHeader({ level, theme }: { level: KidsLevel; theme: Theme }) {
  return (
    <div>
      <p className={`text-xs uppercase tracking-widest font-semibold ${theme.text} mb-1`}>{level.tier} · {level.age} · {level.duration}</p>
      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
        <span className={`inline-block w-2 h-2 rounded-full ${theme.dot}`} />
        {level.code} — {level.name}
      </h2>
      <p className="text-gray-600 mt-2">{level.description}</p>
    </div>
  );
}

function Chapter({ sublevel, num, theme }: { sublevel: KidsSublevel; num: number; theme: Theme }) {
  return (
    <div>
      <div className="mb-4">
        <p className={`text-xs uppercase tracking-widest ${theme.text} font-semibold mb-1`}>Chapter {num} · {sublevel.code}</p>
        <h3 className="text-xl md:text-2xl font-bold text-gray-900">{sublevel.name}</h3>
        <p className="text-sm text-gray-500 mt-1">{sublevel.sessions.length} sesi · klik sesi untuk melihat isinya</p>
      </div>
      <ol className="divide-y divide-gray-100 border-y border-gray-100">
        {sublevel.sessions.map((s, i) => (
          <SessionRow key={s.number} title={s.title} topics={s.topics} idx={i} theme={theme} />
        ))}
      </ol>
    </div>
  );
}

function SessionRow({ title, topics, idx, theme }: { title: string; topics?: string[]; idx: number; theme: Theme }) {
  const [open, setOpen] = useState(false);
  const Icon = ((Icons as any)[getIconForSession(title)] || Icons.BookOpen) as React.FC<{ className?: string; strokeWidth?: number }>;
  return (
    <li>
      <button onClick={() => setOpen((o) => !o)} className="w-full flex items-center gap-4 py-3 text-left group" aria-expanded={open}>
        <span className="w-7 text-xs font-bold text-gray-400 tabular-nums">{String(idx + 1).padStart(2, "0")}</span>
        <span className={`w-10 h-10 rounded-full ${theme.soft} flex items-center justify-center shrink-0`}>
          <Icon className={`w-5 h-5 ${theme.text}`} strokeWidth={1.8} />
        </span>
        <span className="flex-1 font-semibold text-sm md:text-base text-gray-900">{title}</span>
        <Icons.ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && topics && (
        <ul className="pl-[5.25rem] pb-4 space-y-1.5">
          {topics.map((t) => {
            const m = t.match(/^(Kata|Kalimat|Aktivitas|Target):\s*(.*)$/);
            return (
              <li key={t} className="text-sm text-gray-700 leading-snug">
                {m ? (<><span className={`font-semibold ${theme.text}`}>{m[1]}:</span> {m[2]}</>) : t}
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}
