"use client";

// [lingwords-v1] Halaman Lingwords — dulu "Kosakata Saya" yang langsung membuka
// FlashcardDeck layar penuh. Sekarang halaman progres kosakata (target per level,
// grafik, heatmap, tonggak) di dalam shell dashboard siswa; flashcard dibuka dari
// tombol "Latih kosakata" atau langsung lewat /kosakata?latih=1.

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Layers } from "lucide-react";
import FlashcardDeck from "@/components/watch/FlashcardDeck";
import StudentShell, { type AkunTab } from "@/components/akun/StudentShell";
import LingwordsDashboard from "@/components/lingwords/LingwordsDashboard";
import { supabase, peekSessionUser } from "@/lib/supabase-client";
import { langsOf, toCard, type LwWord, type RegLike } from "@/lib/lingwords";
import type { LwThemePractice } from "@/components/lingwords/LwThemeMap";
import { getSavedWords, type SavedWord } from "@/lib/immersionLearn";

// Sama dgn WatchAndLearn — bahasa terakhir dipilih, untuk filter awal deck.
const LANG_KEY = "linguo:watch:lang:v1";

export default function KosakataPage() {
  const router = useRouter();
  const [deckLang, setDeckLang] = useState<string | null>(null);
  const [deckOnly, setDeckOnly] = useState<{ label: string; keys: string[] } | null>(null);
  const [deckGame, setDeckGame] = useState<{ mode: "quiz" | "rain" | "tug"; words: SavedWord[] } | null>(null);
  const [lwWords, setLwWords] = useState<LwWord[]>([]);
  const latihOtomatis = useRef(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [regs, setRegs] = useState<RegLike[]>([]);
  const [siap, setSiap] = useState(false); // sesi login/pratinjau sudah dipastikan

  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    setPreviewId(qs.get("preview"));
    if (qs.get("latih")) {
      let l = "en";
      try { l = localStorage.getItem(LANG_KEY) || l; } catch { /* abaikan */ }
      setDeckLang(l);
      latihOtomatis.current = true;
    }
    setUserId(peekSessionUser()?.id || null);
    if (qs.get("preview")) setSiap(true);

    let alive = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!alive) return;
      setUserId(user?.id || null);
      /* [preview-ingat-tab-v1] Staf yang sedang "Lihat sebagai Siswa" tapi ?preview= hilang
         dari URL: pulihkan dari tab ini. Datanya tetap dijaga cookie pratinjau di server. */
      if (!user && !qs.get("preview")) {
        let pid: string | null = null;
        try { pid = sessionStorage.getItem("linguo_preview_aktif"); } catch { /* abaikan */ }
        if (pid) {
          qs.set("preview", pid);
          window.history.replaceState(null, "", `/kosakata?${qs}`);
          setPreviewId(pid);
        }
      }
      setSiap(true);
      if (!user) return;
      if (qs.get("preview") || !user.email) return;
      // Level kelas → target kosakata per bahasa. Gagal = target jatuh ke A1, tetap jalan.
      const { data: st } = await supabase.from("students").select("id").eq("email", user.email);
      const ids = ((st as { id: string }[] | null) || []).map((s) => s.id);
      if (!ids.length) return;
      const { data: rg } = await supabase
        .from("registrations")
        .select("language, level, pipeline_status, archived_at")
        .in("student_id", ids)
        .is("archived_at", null);
      if (!alive) return;
      setRegs(((rg as (RegLike & { pipeline_status?: string })[] | null) || []).filter((r) => r.pipeline_status !== "Batal"));
    })();
    return () => { alive = false; };
  }, []);

  const goTab = (t: AkunTab) => {
    router.push(`/akun?menu=${t}${previewId ? `&preview=${encodeURIComponent(previewId)}` : ""}`);
  };

  /* [lingwords-latih-semua-v1] Flashcard & game memakai SEMUA kata Lingwords (pool),
     bukan cuma simpanan perangkat ini. Kartu baru masuk simpanan saat dinilai. */
  const pool = useMemo(() => lwWords.map(toCard), [lwWords]);
  const practiceTheme = (lang: string, p: LwThemePractice) => {
    const key = (w: string) => `${lang}::${w.trim().toLowerCase()}`;
    if (p.mode && p.mode !== "flashcard") {
      // Simpanan lokal didahulukan: sering punya translit (wajib di Hujan Kata non-Latin).
      const local = new Map((previewId ? [] : getSavedWords()).map((w) => [key(w.word), w]));
      const words = p.words
        .filter((w) => w.meaning?.trim())
        .map((w) => {
          const s = local.get(key(w.word));
          return s && s.langCode === lang
            ? { ...s, meaning: s.meaning || w.meaning, translit: s.translit || w.translit }
            : toCard(w);
        });
      setDeckOnly(null);
      setDeckGame({ mode: p.mode, words });
    } else {
      setDeckGame(null);
      setDeckOnly({ label: p.label, keys: p.words.map((w) => key(w.word)) });
    }
    setDeckLang(lang);
  };
  // /kosakata?latih=1: bahasa tontonan terakhir belum tentu punya kata → pakai yang terbanyak.
  useEffect(() => {
    if (!latihOtomatis.current || !lwWords.length) return;
    latihOtomatis.current = false;
    setDeckLang((l) => (!l || lwWords.some((w) => w.lang === l) ? l : langsOf(lwWords, [])[0] || l));
  }, [lwWords]);

  const closeDeck = () => {
    setDeckLang(null);
    setDeckOnly(null);
    setDeckGame(null);
    const qs = new URLSearchParams(window.location.search);
    if (qs.has("latih")) {
      qs.delete("latih");
      window.history.replaceState(null, "", `/kosakata${qs.toString() ? `?${qs}` : ""}`);
    }
  };

  return (
    <StudentShell active="kosakata" onTabChange={goTab} previewStudentId={previewId}>
      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-5 sm:px-6 lg:pb-4 lg:pt-4">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900 sm:text-2xl">
            <Layers className="h-6 w-6 text-[#1A9E9E]" /> Lingwords
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Semua kosakatamu — dari kelas, materi, e-book, Lingnote, dan Watch &amp; Learn — dan seberapa dekat kamu dengan target level.
          </p>
        </div>
        <LingwordsDashboard
          siap={siap}
          userId={userId}
          regs={regs}
          previewMode={!!previewId}
          previewStudentId={previewId}
          onPractice={(l) => setDeckLang(l)}
          onPracticeTheme={practiceTheme}
          onWords={setLwWords}
        />
      </main>
      {deckLang && <FlashcardDeck initialLang={deckLang} onClose={closeDeck} only={deckOnly} game={deckGame} pool={pool} pratinjau={!!previewId} />}
    </StudentShell>
  );
}
