'use client';

// [lingwords-daftar-kata-v1] Daftar lengkap kosakata yang sudah dipelajari: cari, saring
// per asal, dikelompokkan per sesi kelas / sumber, ketuk suara untuk mendengar.

import { useMemo, useState } from 'react';
import { BookOpenText, Search, Volume2 } from 'lucide-react';
import type { LwSource, LwWord } from '@/lib/lingwords';
import { speakText } from '@/lib/immersionLearn';
import { LW_COLORS } from './LwCharts';

const ASAL: Record<LwSource, string> = {
  kelas: 'Kelas',
  materi: 'Materi kelas',
  lingnote: 'Lingnote dari pengajar',
  simpanan: 'Watch & Learn',
  ebook: 'E-book',
  server: 'Perangkat lain',
};
const STATUS = { dikuasai: 'Dikuasai', dilatih: 'Dilatih', dikenal: 'Dikenal' } as const;
const AWAL = 60;

export default function LwDaftarKata({ words, lang, className, t }: {
  words: LwWord[]; lang: string; className: string; t: (s: string) => string;
}) {
  const [cari, setCari] = useState('');
  const [asal, setAsal] = useState<LwSource | null>(null);
  const [batas, setBatas] = useState(AWAL);

  const sumber = useMemo(() => (Object.keys(ASAL) as LwSource[])
    .map((id) => ({ id, n: words.filter((w) => w.source === id).length })).filter((s) => s.n > 0), [words]);
  const aktif = asal && sumber.some((s) => s.id === asal) ? asal : null;

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return words
      .filter((w) => (!aktif || w.source === aktif) &&
        (!q || [w.word, w.translit, w.meaning].some((x) => x?.toLowerCase().includes(q))))
      .sort((a, b) => b.firstSeen - a.firstSeen);
  }, [words, aktif, cari]);
  const grup = useMemo(() => {
    const m = new Map<string, LwWord[]>();
    tampil.slice(0, batas).forEach((w) => {
      const k = w.source === 'kelas' && w.note ? `${t('Kelas')} · ${w.note}` : t(ASAL[w.source]);
      const g = m.get(k);
      if (g) g.push(w); else m.set(k, [w]);
    });
    return Array.from(m.entries());
  }, [tampil, batas, t]);

  if (!words.length) return null;
  const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-[12px] font-bold transition ${
    on ? 'bg-[#1A9E9E] text-white' : 'bg-slate-100 text-gray-500 hover:text-[#16796E]'}`;

  return (
    <section className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[15px] font-extrabold text-[#12172B]">
          <BookOpenText className="h-[18px] w-[18px] text-[#1A9E9E]" /> {t('Kosakata yang sudah dipelajari')} ({words.length})
        </h2>
        <label className="flex w-full items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 sm:w-64">
          <Search className="h-4 w-4 shrink-0 text-gray-400" />
          <input value={cari} onChange={(e) => { setCari(e.target.value); setBatas(AWAL); }}
            placeholder={t('Cari kata atau arti…')} aria-label={t('Cari kata atau arti…')}
            className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold text-[#12172B] outline-none" />
        </label>
      </div>
      {sumber.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button type="button" aria-pressed={!aktif} onClick={() => { setAsal(null); setBatas(AWAL); }} className={chip(!aktif)}>{t('Semua')}</button>
          {sumber.map((s) => (
            <button key={s.id} type="button" aria-pressed={aktif === s.id} onClick={() => { setAsal(s.id); setBatas(AWAL); }} className={chip(aktif === s.id)}>
              {t(ASAL[s.id])} {s.n}
            </button>
          ))}
        </div>
      )}
      {!tampil.length && <p className="mt-4 text-[13px] text-gray-500">{t('Tidak ada kata yang cocok.')}</p>}
      {grup.map(([label, ws]) => (
        <div key={label} className="mt-4">
          <p className="mb-1.5 text-[11.5px] font-bold uppercase tracking-wide text-gray-400">{label}</p>
          <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {ws.map((w) => (
              <div key={w.word} className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2">
                <i className="h-2 w-2 shrink-0 rounded-full" style={{ background: LW_COLORS[w.stage] }} title={t(STATUS[w.stage])} />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-[14px] font-bold leading-snug text-[#12172B]">
                    {w.word}{w.translit && <span className="ml-1.5 text-[12px] font-medium text-gray-500">{w.translit}</span>}
                  </p>
                  {w.meaning && <p className="break-words text-[12.5px] leading-snug text-gray-500">{w.meaning}</p>}
                </div>
                <button type="button" onClick={() => void speakText(w.word, lang)} aria-label={`${t('Dengar')} ${w.word}`}
                  className="shrink-0 rounded-full p-1.5 text-[#16796E] transition hover:bg-[#1A9E9E]/10">
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
      {tampil.length > batas && (
        <button type="button" onClick={() => setBatas((b) => b + 120)}
          className="mt-4 w-full rounded-xl bg-slate-100 py-2.5 text-[13px] font-bold text-[#16796E]">
          {t('Tampilkan lebih banyak')} ({tampil.length - batas})
        </button>
      )}
    </section>
  );
}
