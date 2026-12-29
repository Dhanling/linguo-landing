'use client';

// [lingwords-v1] Hook bersama kartu Beranda & halaman Lingwords: muat kata dari
// semua sumber, ikut berubah saat siswa menyimpan/mereview kata di tab lain.

import { useEffect, useMemo, useState } from 'react';
import { getSavedWords, onSavedWordsChanged, type SavedWord } from '@/lib/immersionLearn';
import { fetchKelasWords, langsOf, loadLingwords, loadPreviewLingwords, mergeWords, syncKelasWords, type LwActivity, type LwGagal, type LwWord, type RegLike } from '@/lib/lingwords';
import { primePos, primeThemes } from '@/lib/lingwordsTema';

// Hasil terakhir ditahan di memori modul → balik ke Beranda tak bikin kartu kedip.
type Isi = { words: LwWord[]; activity: LwActivity[]; server: boolean; regs?: RegLike[]; gagal?: LwGagal };
const memo = new Map<string, Isi>();

export function useLingwords(
  userId: string | null | undefined,
  regs: RegLike[],
  opts: { sync?: boolean; previewStudentId?: string | null } = {}
) {
  // [lingwords-pratinjau-v1] Pratinjau POV: data asli siswa dari server, bukan simpanan browser staf.
  const preview = opts.previewStudentId || null;
  const key = preview ? `preview:${preview}` : userId || '';
  const [saved, setSaved] = useState<SavedWord[] | null>(null);
  /* [lingwords-kosong-palsu-v1] Data ditandai pemiliknya: hasil "belum login" tak boleh tampil
     sebagai "Lingwords masih kosong" selagi data siswanya masih dimuat. */
  const [hasil, setHasil] = useState<{ key: string; isi: Isi } | null>(null);
  const data = hasil?.key === key ? hasil.isi : memo.get(key) || null;
  const setData = (isi: Isi) => setHasil({ key, isi });

  useEffect(() => {
    const refresh = () => setSaved(getSavedWords());
    refresh();
    return onSavedWordsChanged(refresh);
  }, []);

  useEffect(() => {
    if (!saved) return;
    let alive = true;
    const h = setTimeout(async () => {
      const res: Isi = preview
        ? await loadPreviewLingwords(preview).then((r) => { primeThemes(r.themes); primePos(r.pos); return r; })
        : await loadLingwords(userId, saved, opts);
      if (!alive) return;
      if (res.gagal) { setData(res); return; } // tak disimpan → dicoba lagi saat dibuka ulang
      // Muat ulang (kata lain disimpan): jangan sampai kata kelas yang sudah tampil hilang sekejap.
      if (!memo.has(key)) { memo.set(key, res); setData(res); }
      // [lingwords-kelas-otomatis-v1] Kosakata dari kelas menyusul.
      const kelas = await fetchKelasWords(preview ? null : userId, preview);
      if (!preview && userId && opts.sync !== false && kelas.length) void syncKelasWords(userId, kelas, res.words).catch(() => {});
      if (!alive) return;
      const lengkap = { ...res, words: mergeWords(kelas, res.words) };
      memo.set(key, lengkap);
      setData(lengkap);
    }, data ? 600 : 0); // perubahan beruntun (review flashcard) digabung
    return () => { alive = false; clearTimeout(h); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved, key]);

  // Pratinjau tanpa daftar kelas dari halaman → pakai kelas siswa dari server.
  const effRegs = regs.length ? regs : data?.regs || [];
  const regKey = effRegs.map((r) => `${r.language}|${r.level}`).join(',');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const langs = useMemo(() => (data ? langsOf(data.words, effRegs) : []), [data, regKey]);
  return { loading: !data, words: data?.words || [], activity: data?.activity || [], server: !!data?.server, gagal: data?.gagal || null, langs, regs: effRegs };
}

const LANG_PICK_KEY = 'linguo:lingwords:lang:v1';

export function useLangPick(langs: string[]): [string | null, (l: string) => void] {
  const [pick, setPick] = useState<string | null>(null);
  useEffect(() => {
    try { setPick(localStorage.getItem(LANG_PICK_KEY)); } catch { /* abaikan */ }
  }, []);
  const lang = pick && langs.includes(pick) ? pick : langs[0] || null;
  const set = (l: string) => {
    setPick(l);
    try { localStorage.setItem(LANG_PICK_KEY, l); } catch { /* abaikan */ }
  };
  return [lang, set];
}
