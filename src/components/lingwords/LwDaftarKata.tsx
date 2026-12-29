'use client';

// [lingwords-daftar-kata-v2] Daftar kosakata yang sudah dipelajari, dikelompokkan per kelas
// kata / abjad / sesi kelas. Kelompok dipilih lewat chip dan isinya dibagi per halaman supaya
// daftar ratusan kata tetap muat satu layar tanpa menggulir.

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Play, Search, Volume2 } from 'lucide-react';
import type { LwSource, LwWord } from '@/lib/lingwords';
import { ensurePos, LW_POS, posOf } from '@/lib/lingwordsTema';
import { speakText } from '@/lib/immersionLearn';
import { LW_COLORS } from './LwCharts';
import type { LwThemePractice } from './LwThemeMap';

const ASAL: Record<LwSource, string> = {
  kelas: 'Kelas',
  materi: 'Materi kelas',
  lingnote: 'Lingnote dari pengajar',
  simpanan: 'Watch & Learn',
  ebook: 'E-book',
  server: 'Perangkat lain',
};
const STATUS = { dikuasai: 'Dikuasai', dilatih: 'Dilatih', dikenal: 'Dikenal' } as const;
const MODE = [{ id: 'kelas', label: 'Kelas kata' }, { id: 'abjad', label: 'Abjad' }, { id: 'sesi', label: 'Sesi' }] as const;
type Mode = (typeof MODE)[number]['id'];
const MODE_KEY = 'linguo:lingwords:kelompok:v1';
/** Kata per halaman = kolom × baris yang muat di tinggi layar (5–12 baris). */
const perHalaman = () => {
  const kolom = window.innerWidth < 640 ? 1 : window.innerWidth < 1024 ? 2 : 3;
  return kolom * Math.max(5, Math.min(12, Math.floor((window.innerHeight - (kolom === 1 ? 560 : 500)) / 50)));
};

// Kata depan kamus yang tak ikut diurutkan: "a merge" di M, "das Haus" di H.
const AWALAN: Record<string, RegExp> = {
  ro: /^(a se|a|un|o)\s+/i, de: /^(der|die|das|ein|eine|sich)\s+/i, en: /^(to|the|an|a)\s+/i,
  es: /^(el|la|los|las|un|una)\s+/i, it: /^(il|lo|la|i|gli|le|un|uno|una)\s+|^(l|un)['’]/i,
  fr: /^(le|la|les|un|une|se)\s+|^(l|s)['’]/i, pt: /^(o|a|os|as|um|uma)\s+/i, nl: /^(de|het|een)\s+/i,
};
const intiKata = (w: LwWord) => w.word.trim().replace(AWALAN[w.lang] || /^$/, '');

function huruf(w: LwWord): string {
  // Aksara tanpa abjad (Mandarin, Jepang, Korea) → huruf bacaan Latinnya.
  const teks = /^[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(w.word.trim()) && w.translit ? w.translit : intiKata(w);
  const c = Array.from(teks.trim())[0] || '';
  const polos = c.normalize('NFD')[0] || '';
  const h = /[a-z]/i.test(polos) ? polos : c;
  return /\p{L}/u.test(h) ? h.toLocaleUpperCase() : '#';
}

interface Grup { id: string; label: string; words: LwWord[] }

export default function LwDaftarKata({ words, lang, className, onPractice, t }: {
  words: LwWord[]; lang: string; className: string; onPractice: (p: LwThemePractice) => void; t: (s: string) => string;
}) {
  const [cari, setCari] = useState('');
  const [mode, setMode] = useState<Mode>('kelas');
  const [pilih, setPilih] = useState<string | null>(null);
  const [hal, setHal] = useState(0);
  const [muat, setMuat] = useState(21);
  const [ver, setVer] = useState(0);
  const [menandai, setMenandai] = useState(false);

  useEffect(() => {
    try {
      const m = localStorage.getItem(MODE_KEY);
      if (MODE.some((x) => x.id === m)) setMode(m as Mode);
    } catch { /* abaikan */ }
  }, []);
  useEffect(() => {
    const ukur = () => setMuat(perHalaman());
    ukur();
    window.addEventListener('resize', ukur);
    return () => window.removeEventListener('resize', ukur);
  }, []);
  useEffect(() => setHal(0), [mode, pilih, cari]);
  const gantiMode = (m: Mode) => {
    setMode(m);
    setPilih(null);
    try { localStorage.setItem(MODE_KEY, m); } catch { /* abaikan */ }
  };

  // Kelas kata yang belum diketahui ditandai AI per batch (cache bersama per kata).
  const wordKey = words.map((w) => w.word).join('|');
  useEffect(() => {
    if (mode !== 'kelas' || !words.length) return;
    let alive = true;
    setMenandai(true);
    (async () => {
      for (let i = 0; alive && i < 3 && (await ensurePos(lang, words)); i++) if (alive) setVer((v) => v + 1);
    })().catch(() => {}).finally(() => { if (alive) setMenandai(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, wordKey, mode]);

  const grup = useMemo<Grup[]>(() => {
    const urut = new Intl.Collator(lang, { sensitivity: 'base' });
    const q = cari.trim().toLowerCase();
    const m = new Map<string, Grup>();
    words
      .filter((w) => !q || [w.word, w.bentuk, w.translit, w.meaning].some((x) => x?.toLowerCase().includes(q)))
      .sort((a, b) => urut.compare(intiKata(a), intiKata(b)))
      .forEach((w) => {
        let id: string;
        let label: string;
        if (mode === 'kelas') {
          id = posOf(lang, w.word) || 'belum';
          label = t(LW_POS.find((p) => p.id === id)?.label || 'Belum dikelompokkan');
        } else if (mode === 'abjad') {
          id = label = huruf(w);
        } else {
          id = w.source === 'kelas' && w.note ? w.note : w.source;
          label = id === w.source ? t(ASAL[w.source]) : id;
        }
        const g = m.get(id);
        if (g) g.words.push(w); else m.set(id, { id, label, words: [w] });
      });
    const list = Array.from(m.values());
    const posisi = (id: string) => { const i = LW_POS.findIndex((p) => p.id === id); return i < 0 ? 99 : i; };
    const sesi = (id: string) => Number(id.match(/\d+/)?.[0] || -1);
    return list.sort((a, b) =>
      mode === 'kelas' ? posisi(a.id) - posisi(b.id) : mode === 'sesi' ? sesi(b.id) - sesi(a.id) : urut.compare(a.id, b.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, lang, cari, mode, ver, t]);

  if (!words.length) return null;
  const aktif = grup.find((g) => g.id === pilih) || null;
  // "Semua": per abjad urut A–Z; per kelas kata / sesi mengikuti urutan kelompoknya.
  const isi = aktif ? aktif.words : grup.flatMap((g) => g.words);
  const nHal = Math.max(1, Math.ceil(isi.length / muat));
  const h = Math.min(hal, nHal - 1);
  const tampil = isi.slice(h * muat, (h + 1) * muat);
  const chip = (on: boolean) => `rounded-full px-2.5 py-1 text-[12px] font-bold transition ${
    on ? 'bg-[#1A9E9E] text-white' : 'bg-slate-100 text-gray-500 hover:text-[#16796E]'}`;

  const panah = 'flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-[#16796E] disabled:opacity-35';

  return (
    <section className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex rounded-full bg-slate-100 p-1" role="group" aria-label={t('Kelompokkan')}>
            {MODE.map((m) => (
              <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => gantiMode(m.id)}
                className={`rounded-full px-3 py-1 text-[12px] font-bold transition ${mode === m.id ? 'bg-[#1A9E9E] text-white' : 'text-gray-500 hover:text-[#16796E]'}`}>
                {t(m.label)}
              </button>
            ))}
          </div>
          <label className="flex min-w-[180px] flex-1 items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 sm:w-56 sm:flex-none">
            <Search className="h-4 w-4 shrink-0 text-gray-400" />
            <input value={cari} onChange={(e) => { setCari(e.target.value); setPilih(null); }}
              placeholder={t('Cari kata atau arti…')} aria-label={t('Cari kata atau arti…')}
              className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold text-[#12172B] outline-none" />
          </label>
        </div>
      </div>

      {grup.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button type="button" aria-pressed={!aktif} onClick={() => setPilih(null)} className={chip(!aktif)}>{t('Semua')}</button>
          {grup.map((g) => (
            <button key={g.id} type="button" aria-pressed={aktif?.id === g.id} onClick={() => setPilih(g.id)} className={chip(aktif?.id === g.id)}>
              {g.label} <span className="font-semibold opacity-70">{g.words.length}</span>
            </button>
          ))}
        </div>
      )}
      {mode === 'kelas' && menandai && grup.some((g) => g.id === 'belum') && (
        <p className="mt-3 flex items-center gap-2 text-[12.5px] text-gray-500">
          <Loader2 className="h-4 w-4 animate-spin text-[#1A9E9E]" /> {t('Mengelompokkan kata…')}
        </p>
      )}
      {!grup.length && <p className="mt-4 text-[13px] text-gray-500">{t('Tidak ada kata yang cocok.')}</p>}

      <div className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
        {tampil.map((w) => (
          <div key={w.word} className="flex h-[50px] items-center gap-2 border-b border-slate-100">
            <div className="min-w-0 flex-1" title={[w.word, w.bentuk && `→ ${w.bentuk}`, w.translit, w.meaning && `— ${w.meaning}`].filter(Boolean).join(' ')}>
              <p className="truncate text-[14px] font-bold leading-snug text-[#12172B]">
                {w.word}
                {w.bentuk && <span className="ml-1.5 text-[12.5px] font-medium text-gray-400">→ {w.bentuk}</span>}
                {w.translit && <span className="ml-1.5 text-[12px] font-medium text-gray-500">{w.translit}</span>}
                {w.stage !== 'dikenal' && (
                  <i className="ml-2 inline-block h-2 w-2 rounded-full align-middle" style={{ background: LW_COLORS[w.stage] }}
                    role="img" title={t(STATUS[w.stage])} aria-label={t(STATUS[w.stage])} />
                )}
              </p>
              {w.meaning && <p className="truncate text-[12.5px] leading-snug text-gray-500">{w.meaning}</p>}
            </div>
            <button type="button" onClick={() => void speakText(w.word, lang)} aria-label={`${t('Dengar')} ${w.word}`}
              className="shrink-0 rounded-full p-1.5 text-[#16796E] transition hover:bg-[#1A9E9E]/10">
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {isi.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 lg:justify-start">{/* kiri: pojok kanan ditempati gelembung chat */}
          <button type="button" onClick={() => onPractice({ label: aktif?.label || t('Semua'), words: isi })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1A9E9E]/10 px-3 py-1.5 text-[12.5px] font-bold text-[#16796E] hover:bg-[#1A9E9E] hover:text-white">
            <Play className="h-3.5 w-3.5" /> {t('Latih')} {aktif ? aktif.label : t('kata')}
          </button>
          <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-gray-500">
            <span>{h * muat + 1}–{h * muat + tampil.length} / {isi.length}</span>
            <button type="button" disabled={h === 0} onClick={() => setHal(h - 1)} aria-label={t('Sebelumnya')} className={panah}><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" disabled={h >= nHal - 1} onClick={() => setHal(h + 1)} aria-label={t('Berikutnya')} className={panah}><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </section>
  );
}
