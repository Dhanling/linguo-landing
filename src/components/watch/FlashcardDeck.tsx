"use client";

// Flashcard kosakata — versi web dari deck hafalan di app Linguo, kini dengan
// SRS (spaced repetition, varian SM-2) + dashboard analisa. Menarik kata yang
// disimpan saat menonton (localStorage, lewat WordTooltip → saveWord).
//
// Dua tab:
//   • "Belajar"  → alur review SRS: hero "Review Harian" (kartu jatuh tempo),
//                  statistik tahap (Baru/Belajar/Dikuasai), daftar kata, lalu
//                  sesi review kartu-per-kartu dengan 4 tombol nilai ala Anki
//                  (Lagi/Sulit/Bagus/Mudah) yang menjadwal ulang tiap kartu.
//   • "Analisa"  → dashboard: total kata, jatuh tempo, dikuasai, total ulangan,
//                  plus grafik kata dipelajari per hari/minggu/bulan/tahun.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Download,
  Info,
  Swords,
  Layers,
  PartyPopper,
  Repeat2,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
  Zap,
  CloudRain,
} from "lucide-react";
import DeckLibrary from "./DeckLibrary";
import { useWlPanel } from "@/lib/wlAnalytics";
import VocabQuiz from "./VocabQuiz";
import WordRain from "./WordRain";
import TugOfWar from "./TugOfWar";
import {
  FREE_SAVE_LIMIT,
  getSavedWords,
  getWordMeaning,
  gradeSavedWord,
  isNonLatin,
  isWatchPremium,
  onSavedWordsChanged,
  SavedWord,
  setSavedWordMeaning,
  setSavedWordTranslit,
  speakText,
  transliterateLines,
} from "@/lib/immersionLearn";
import {
  cardStage,
  gradeCard,
  gradePreviewLabel,
  isDue,
  MASTERED_INTERVAL_DAYS,
  newSrsState,
  type CardStage,
  type SrsGrade,
  type SrsState,
} from "@/lib/srs";
import { getImmersionLang } from "@/lib/immersion";
import { RectFlag } from "@/components/RectFlag";
import { useT, useUiLang } from "@/lib/uiLang"; // [ui-lang-switcher-v1]

/** [ui-lang-switcher-v1] Label jadwal SRS ("3 hari", "<1 mnt") lahir di lib/srs —
 *  bukan komponen, jadi tak bisa pakai hook. Satuannya ditukar di sini. */
function durEn(s: string): string {
  return s
    .replace("segera", "soon")
    .replace("<1 mnt", "<1 min")
    .replace(/^1 hari$/, "1 day")
    .replace(" hari", " days")
    .replace(" bln", " mo")
    .replace(" thn", " yr");
}

const TEAL = "#1A9E9E";
const TEAL_DARK = "#127d7d";
const GOLD = "#F4B740";
const RED = "#FF6B6B";
const ORANGE = "#E8973D";
const GREEN = "#16A34A";
const PURPLE = "#7C6BE0";
const CARD = "#161A1C";
const SURFACE_ALT = "#10161A";
const BORDER = "rgba(255,255,255,0.08)";
const SUB = "rgba(255,255,255,0.5)";

// Aksen per tahap kematangan (titik + badge) — dipakai daftar kata & statistik.
const STAGE: Record<CardStage, { label: string; color: string }> = {
  new: { label: "Baru", color: PURPLE },
  learning: { label: "Belajar", color: ORANGE },
  mastered: { label: "Dikuasai", color: TEAL },
};

// Empat respons review, urut tampil, dengan warna + nilai SRS.
const GRADES: { grade: SrsGrade; label: string; color: string }[] = [
  { grade: "again", label: "Lagi", color: RED },
  { grade: "hard", label: "Sulit", color: ORANGE },
  { grade: "good", label: "Bagus", color: TEAL },
  { grade: "easy", label: "Mudah", color: GREEN },
];

// ── Statistik deck ────────────────────────────────────────────────────────────
interface DeckStats {
  total: number;
  newCount: number;
  learningCount: number;
  masteredCount: number;
  dueCount: number;
}

function statsFor(words: SavedWord[]): DeckStats {
  let newCount = 0;
  let learningCount = 0;
  let masteredCount = 0;
  let dueCount = 0;
  for (const w of words) {
    const stage = cardStage(w.srs);
    if (stage === "new") newCount++;
    else if (stage === "learning") learningCount++;
    else masteredCount++;
    if (isDue(w.srs)) dueCount++;
  }
  return { total: words.length, newCount, learningCount, masteredCount, dueCount };
}

function isToday(iso?: string | null): boolean {
  if (!iso) return false;
  return new Date(iso).toDateString() === new Date().toDateString();
}

// Urutkan kartu untuk sesi: yang jatuh tempo dulu (atau semua kalau review lebih
// awal / tak ada yang jatuh tempo), lalu diacak.
function buildOrder(words: SavedWord[], reviewAhead: boolean): SavedWord[] {
  const due = words.filter((w) => isDue(w.srs));
  const cards = reviewAhead || due.length === 0 ? words.slice() : due;
  return cards
    .map((c) => ({ c, k: Math.random() }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.c)
    .slice(0, SESI_MAKS);
}

/** Kartu per sesi review — dompet Lingwords bisa ratusan kata, sesi harus tetap bisa selesai. */
const SESI_MAKS = 20;
/** Jumlah kata yang ditampilkan per tahap di daftar. */
const DAFTAR_MUAT = 60;
const kunciKata = (w: { word: string; langCode: string }) => `${w.langCode}::${w.word.trim().toLowerCase()}`;

const srsOf = (w: SavedWord): SrsState => w.srs ?? newSrsState();

// Pastikan bacaan Latin (romaji/pinyin/hangul-romanisasi/dll) SELALU tersedia untuk
// kata beraksara non-Latin (Jepang, Mandarin, Korea, Arab, dst). Kalau `initial`
// kosong — kata baru disimpan / backfill dashboard belum sempat jalan — ambil lazily
// via /api/translit lalu persist ke localStorage. Dipakai kartu review & popup detail
// supaya transliterasi tampil di mana pun kartu dibuka, bukan cuma di daftar dashboard.
function useTranslit(word: string, langCode: string, initial?: string): string {
  const [translit, setTranslit] = useState(initial ?? "");
  useEffect(() => {
    setTranslit(initial ?? "");
    if ((initial && initial.trim()) || !isNonLatin(langCode)) return;
    let cancelled = false;
    void transliterateLines([word], langCode)
      .then((readings) => {
        const r = readings[0];
        if (cancelled || !r) return;
        setTranslit(r);
        setSavedWordTranslit(word, langCode, r);
      })
      .catch(() => {
        /* kuota/gagal — kartu tetap tampil tanpa bacaan */
      });
    return () => {
      cancelled = true;
    };
  }, [word, langCode, initial]);
  return translit;
}

// ── Ekspor PDF ────────────────────────────────────────────────────────────────
// Unduh kosakata sebagai PDF berbentuk kolom (Kata | Arti | Contoh) — mirip
// tabel kosakata di menu obrolan Lingcore pada app Linguo. Sengaja lewat jendela
// cetak browser (bukan jsPDF) supaya SEMUA aksara ikut terbaca dengan benar
// (Jepang, Korea, Arab, Mandarin, Thai, dsb) memakai font sistem — jsPDF hanya
// mendukung Latin tanpa menyematkan font.
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Judul ekspor dari bahasa kata yang tampil: nama bahasa kalau seragam, selain
// itu "Semua bahasa".
function exportTitle(words: SavedWord[]): string {
  const codes = new Set(words.map((w) => w.langCode));
  if (codes.size === 1) {
    const code = [...codes][0];
    return getImmersionLang(code)?.name ?? code;
  }
  return "Semua bahasa";
}

function exportVocabPdf(words: SavedWord[], title: string) {
  if (typeof window === "undefined" || words.length === 0) return;
  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const rows = words
    .map((w, i) => {
      const stage = STAGE[cardStage(w.srs)];
      return `<tr>
        <td class="no">${i + 1}</td>
        <td class="kata">${escapeHtml(w.word)}${
          w.translit ? `<div class="baca">${escapeHtml(w.translit)}</div>` : ""
        }</td>
        <td class="arti">${escapeHtml(w.meaning || "—")}</td>
        <td class="contoh">${w.example ? escapeHtml(w.example) : ""}</td>
        <td class="tahap"><span class="badge">${stage.label}</span></td>
      </tr>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8" />
<title>Kosakata Linguo — ${escapeHtml(title)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif; color: #1a1a1a; margin: 40px; }
  header { display: flex; align-items: baseline; justify-content: space-between; border-bottom: 3px solid ${TEAL}; padding-bottom: 12px; margin-bottom: 20px; }
  h1 { font-size: 20px; margin: 0; color: ${TEAL_DARK}; }
  .sub { font-size: 12px; color: #888; }
  .meta { font-size: 12px; color: #666; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; background: ${TEAL}; color: #fff; padding: 9px 10px; font-size: 12px; }
  td { padding: 8px 10px; border-bottom: 1px solid #e6e6e6; vertical-align: top; }
  tr:nth-child(even) td { background: #f6fbfb; }
  .no { width: 34px; color: #999; text-align: right; }
  .kata { font-weight: 700; white-space: nowrap; }
  .baca { font-weight: 400; font-style: italic; font-size: 11px; color: ${TEAL_DARK}; margin-top: 2px; }
  .arti { color: #b8860b; font-weight: 600; }
  .contoh { color: #666; font-style: italic; }
  .tahap { width: 78px; }
  .badge { display: inline-block; font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: #eef2f7; color: #555; }
  footer { margin-top: 22px; font-size: 10px; color: #aaa; text-align: center; }
  @media print { body { margin: 18px; } th { -webkit-print-color-adjust: exact; print-color-adjust: exact; } tr:nth-child(even) td { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style></head>
<body>
  <header>
    <div><h1>Kosakata Saya</h1><div class="sub">${escapeHtml(title)}</div></div>
    <div class="sub">Linguo · linguo.id</div>
  </header>
  <div class="meta">${words.length} kata · diekspor ${today}</div>
  <table>
    <thead><tr><th class="no">#</th><th>Kata</th><th>Arti</th><th>Contoh</th><th>Tahap</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <footer>Dibuat dengan Linguo Watch &amp; Learn — linguo.id</footer>
</body></html>`;

  const win = window.open("", "_blank");
  if (!win) {
    alert("Aktifkan pop-up untuk mengunduh PDF.");
    return;
  }
  win.document.write(html);
  win.document.close();
  win.focus();
  // Beri waktu render aksara/font sebelum dialog cetak muncul.
  setTimeout(() => win.print(), 350);
}

type Tab = "belajar" | "deck" | "analisa";
type ViewMode = "home" | "review" | "done" | "quiz" | "rain" | "tug";

export default function FlashcardDeck({
  initialLang,
  onClose,
  onChange,
  only,
  game,
  pool,
  pratinjau = false,
}: {
  initialLang: string;
  onClose: () => void;
  onChange?: () => void;
  /** [lingwords-v2] Saring dek ke sekumpulan kata (mis. satu tema Peta Kata).
   *  `keys` = "kode::kata huruf kecil". Bisa dilepas siswa lewat tombol "Semua kata". */
  only?: { label: string; keys: string[] } | null;
  /** [lingwords-v3] Langsung buka Kuis Arti / Hujan Kata dengan kata ini (mis. semua
   *  kata satu tema, termasuk yang sudah dikuasai & belum ada di simpanan). Keluar
   *  dari permainan = tutup dek, kembali ke Lingwords. */
  game?: { mode: "quiz" | "rain" | "tug"; words: SavedWord[] } | null;
  /** [lingwords-latih-semua-v1] Seluruh kata Lingwords (kelas, materi, Lingnote,
   *  perangkat lain) — digabung dengan simpanan perangkat ini supaya bisa dilatih. */
  pool?: SavedWord[];
  /** Pratinjau staf: hanya kata siswa (pool); nilai kartu cukup di memori, tak disimpan. */
  pratinjau?: boolean;
}) {
  const t = useT(); // [ui-lang-switcher-v1]
  const [lokal, setAll] = useState<SavedWord[]>([]);
  // Tambahan di memori: translit/arti hasil backfill kata pool, dan nilai kartu saat pratinjau.
  const [ekstra, setEkstra] = useState<Record<string, Partial<SavedWord>>>({});
  const tambahEkstra = useCallback((baru: Record<string, Partial<SavedWord>>) => {
    setEkstra((e) => {
      const n = { ...e };
      for (const [k, v] of Object.entries(baru)) n[k] = { ...n[k], ...v };
      return n;
    });
  }, []);
  const dicoba = useRef(new Set<string>()); // backfill sekali per kata per pembukaan
  const all = useMemo(() => {
    if (!pool) return lokal;
    const m = new Map<string, SavedWord>();
    for (const w of pool) m.set(kunciKata(w), w);
    if (!pratinjau) {
      for (const w of lokal) {
        const p = m.get(kunciKata(w));
        m.set(kunciKata(w), p ? { ...w, meaning: w.meaning || p.meaning, translit: w.translit || p.translit } : w);
      }
    }
    return [...m.entries()].map(([k, w]) => (ekstra[k] ? { ...w, ...ekstra[k] } : w));
  }, [pool, lokal, ekstra, pratinjau]);
  const [filter, setFilter] = useState<string>("all"); // "all" atau kode bahasa
  const [tab, setTab] = useState<Tab>("belajar");

  // State sesi review (dibekukan saat sesi mulai).
  const [view, setView] = useState<ViewMode>(game?.mode ?? "home");
  const [deck, setDeck] = useState<SavedWord[]>([]);

  // Analitik WL: kuis kosakata & pustaka Deck komunitas.
  useWlPanel("watch_vocab_quiz", view === "quiz");
  useWlPanel("watch_word_rain", view === "rain");
  useWlPanel("watch_tug_of_war", view === "tug");
  useWlPanel("watch_deck_library", tab === "deck");
  const [pos, setPos] = useState(0);
  const [knew, setKnew] = useState(0);
  // Kata yang NAIK status jadi "Dikuasai" selama sesi ini → dipakai layar ringkasan
  // buat memberi tahu pengguna kapan sebuah kata berpindah status (jawaban langsung
  // atas kebingungan "kok Dikuasai tetap 0?").
  const [masteredThisSession, setMasteredThisSession] = useState<string[]>([]);

  // Hidrasi kosakata + pilih filter awal. Selalu buka pada SATU bahasa (bukan
  // "Semua bahasa") supaya dashboard tak langsung mencampur semua flashcard.
  // Prioritas: bahasa yang SEDANG ditonton — walau belum punya kata tersimpan
  // (mis. baru mulai belajar Inggris) dashboard tetap default ke bahasa itu &
  // menampilkan empty state siap diisi, bukan lompat ke deck bahasa lain.
  // Fallback ke bahasa dengan kata terbanyak hanya bila bahasa tontonan tak
  // valid; "all" hanya saat belum ada kata sama sekali.
  useEffect(() => {
    const list = getSavedWords();
    setAll(list);
    if (pool || getImmersionLang(initialLang)) {
      setFilter(initialLang);
    } else if (list.length > 0) {
      const counts: Record<string, number> = {};
      for (const w of list) counts[w.langCode] = (counts[w.langCode] ?? 0) + 1;
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
      setFilter(top);
    } else {
      setFilter("all");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLang]);

  // [watch-vocab-durable-v1] Ikut segar saat kosakata berubah dari tempat lain —
  // impor deck, tab lain, atau kata baru yang disimpan selagi dashboard terbuka.
  // Tanpa ini daftar cuma dihidrasi sekali saat mount → kata baru "tidak muncul".
  useEffect(() => onSavedWordsChanged(() => setAll(getSavedWords())), []);

  // Bahasa yang punya kata tersimpan — buat chip filter. Sertakan juga bahasa
  // yang sedang ditonton walau belum punya kata (mis. Inggris), supaya bisa
  // dipilih & tampil di pemilih bahasa (count 0, empty state siap diisi).
  const langCodes = useMemo(() => {
    const seen = new Set<string>();
    for (const w of all) seen.add(w.langCode);
    if (getImmersionLang(initialLang)) seen.add(initialLang);
    return [...seen];
  }, [all, initialLang]);

  // Jumlah kata per bahasa — dipakai sidebar desktop.
  const langCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const w of all) counts[w.langCode] = (counts[w.langCode] ?? 0) + 1;
    return counts;
  }, [all]);

  const [onlyOn, setOnlyOn] = useState(!!only);
  const onlySet = useMemo(() => (only && onlyOn ? new Set(only.keys) : null), [only, onlyOn]);
  const words = useMemo(() => {
    const byLang = filter === "all" ? all : all.filter((w) => w.langCode === filter);
    return onlySet ? byLang.filter((w) => onlySet.has(`${w.langCode}::${w.word.trim().toLowerCase()}`)) : byLang;
  }, [all, filter, onlySet]);

  const stats = useMemo(() => statsFor(words), [words]);
  const reviewedToday = useMemo(
    () => words.filter((w) => isToday(w.srs?.lastReviewedAt)).length,
    [words]
  );

  // Backfill bacaan Latin (romaji/pinyin/dll) untuk kata beraksara non-Latin yang
  // belum punya `translit` — kata lama disimpan sebelum fitur ini, jadi dashboard
  // mengisinya lazily via /api/translit lalu men-persist ke localStorage. Best-effort:
  // gagal = kartu tetap tampil tanpa bacaan. Hanya menyentuh kata yang kosong.
  useEffect(() => {
    const missing = words.filter((w) => isNonLatin(w.langCode) && !w.translit && !dicoba.current.has(`t:${kunciKata(w)}`));
    if (!missing.length) return;
    missing.forEach((w) => dicoba.current.add(`t:${kunciKata(w)}`));
    // Kelompokkan per bahasa — transliterateLines memproses satu bahasa per panggilan.
    const byLang = new Map<string, SavedWord[]>();
    for (const w of missing) {
      const arr = byLang.get(w.langCode) ?? [];
      arr.push(w);
      byLang.set(w.langCode, arr);
    }
    void Promise.all(
      [...byLang.entries()].map(async ([code, ws]) => {
        const readings = await transliterateLines(
          ws.map((w) => w.word),
          code
        );
        const baru: Record<string, Partial<SavedWord>> = {};
        const simpan = new Set(pratinjau ? [] : getSavedWords().map(kunciKata));
        ws.forEach((w, i) => {
          const r = readings[i];
          if (!r) return;
          baru[kunciKata(w)] = { translit: r };
          if (simpan.has(kunciKata(w))) setSavedWordTranslit(w.word, w.langCode, r);
        });
        tambahEkstra(baru);
      })
    ).catch(() => {
      /* kuota/gagal — kartu tetap tampil tanpa bacaan */
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words]);

  // Backfill ARTI untuk kata yang tersimpan tanpa arti — mis. kata fungsi ("です")
  // yang lookup-nya balik kosong saat disimpan. Sekali per kata (hasil di-persist),
  // best-effort & serial biar tak menembak word-info beramai-ramai / kena kuota.
  useEffect(() => {
    // Maks 20 kata per pembukaan: dompet Lingwords bisa memuat banyak kata tanpa arti.
    const missing = words
      .filter((w) => !w.meaning && !dicoba.current.has(`a:${kunciKata(w)}`))
      .slice(0, Math.max(0, 20 - [...dicoba.current].filter((k) => k.startsWith("a:")).length));
    if (!missing.length) return;
    missing.forEach((w) => dicoba.current.add(`a:${kunciKata(w)}`));
    void (async () => {
      for (const w of missing) {
        try {
          const m = await getWordMeaning({
            word: w.word,
            sentence: w.example || "",
            langCode: w.langCode,
          });
          if (m.meaning) {
            tambahEkstra({ [kunciKata(w)]: { meaning: m.meaning } });
            if (!pratinjau && getSavedWords().some((s) => kunciKata(s) === kunciKata(w)))
              setSavedWordMeaning(w.word, w.langCode, m.meaning);
          }
        } catch {
          /* kuota/gagal — biarkan kosong, coba lagi lain kali */
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words]);

  // Ganti filter/tab saat sesi tak aktif → kembali ke home.
  useEffect(() => {
    if (game) return; // [lingwords-v3] mode permainan langsung: jangan dilempar ke home
    if (view !== "home") setView("home");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  // ── Kontrol sesi ────────────────────────────────────────────────────────────
  const startReview = useCallback(
    (reviewAhead: boolean) => {
      const order = buildOrder(words, reviewAhead);
      if (order.length === 0) return;
      setDeck(order);
      setPos(0);
      setKnew(0);
      setMasteredThisSession([]);
      setView("review");
    },
    [words]
  );

  const onGrade = useCallback(
    (grade: SrsGrade) => {
      const card = deck[pos];
      if (card) {
        const before = cardStage(card.srs);
        let srsBaru: SrsState | undefined;
        if (pratinjau) {
          srsBaru = gradeCard(srsOf(card), grade);
          tambahEkstra({ [kunciKata(card)]: { srs: srsBaru } });
        } else {
          const next = gradeSavedWord(card.word, card.langCode, grade, card);
          setAll(next);
          onChange?.();
          srsBaru = next.find((w) => kunciKata(w) === kunciKata(card))?.srs;
        }
        if (grade !== "again") setKnew((k) => k + 1);
        // Deteksi kenaikan status → "Dikuasai" (interval kartu ≥ 21 hari). `card.srs`
        // masih state pra-nilai (deck dibekukan saat sesi mulai), jadi bandingkan
        // dengan state baru dari daftar hasil.
        if (before !== "mastered" && cardStage(srsBaru) === "mastered") {
          setMasteredThisSession((m) => (m.includes(card.word) ? m : [...m, card.word]));
        }
      }
      setPos((p) => p + 1);
    },
    [deck, pos, onChange, pratinjau, tambahEkstra]
  );

  // Deck habis → layar ringkasan.
  const finished = view === "review" && pos >= deck.length && deck.length > 0;
  useEffect(() => {
    if (finished) setView("done");
  }, [finished]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (game) onClose();
        else if (view === "review" || view === "done" || view === "quiz" || view === "rain" || view === "tug") setView("home");
        else onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, onClose, game]);

  const totalWords = all.length;

  // Deck habis tapi efek belum menggeser ke "done" — jangan kedip ke home dulu.
  if (finished) return <Shell />;

  // ── REVIEW ────────────────────────────────────────────────────────────────
  if (view === "review" && pos < deck.length) {
    const card = deck[pos];
    return (
      <Shell>
        <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={() => setView("home")}
            className="shrink-0 rounded-full p-2 transition-colors hover:bg-white/10"
            aria-label={t("Tutup review")}
          >
            <X className="h-5 w-5 text-white" />
          </button>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: SURFACE_ALT }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${(pos / deck.length) * 100}%`, backgroundColor: TEAL }}
            />
          </div>
          <span className="shrink-0 text-[13px] font-bold" style={{ color: SUB }}>
            {pos + 1}/{deck.length}
          </span>
        </div>
        <ReviewCard key={`${card.langCode}::${card.word}::${pos}`} card={card} onGrade={onGrade} />
      </Shell>
    );
  }

  // ── DONE ──────────────────────────────────────────────────────────────────
  if (view === "done") {
    const accuracy = deck.length > 0 ? Math.round((knew / deck.length) * 100) : 0;
    return (
      <Shell>
        <DoneScreen
          cards={deck.length}
          accuracy={accuracy}
          masteredWords={masteredThisSession}
          onDone={() => setView("home")}
          onReplay={() => startReview(stats.dueCount === 0)}
        />
      </Shell>
    );
  }

  // ── KUIS ────────────────────────────────────────────────────────────────────
  if (view === "quiz") {
    return (
      <Shell>
        {game ? <VocabQuiz words={game.words} onExit={onClose} /> : <VocabQuiz words={words} onExit={() => setView("home")} />}
      </Shell>
    );
  }

  // ── HUJAN KATA ──────────────────────────────────────────────────────────────
  if (view === "rain") {
    return (
      <Shell>
        {game ? <WordRain words={game.words} onExit={onClose} /> : <WordRain words={words} onExit={() => setView("home")} />}
      </Shell>
    );
  }

  // ── TARIK TAMBANG ───────────────────────────────────────────────────────────
  if (view === "tug") {
    return (
      <Shell>
        <TugOfWar words={game ? game.words : words} onExit={game ? onClose : () => setView("home")} />
      </Shell>
    );
  }

  // ── HOME (tabbed) ──────────────────────────────────────────────────────────
  // Mobile: header + tab + chip filter (layout lama). Desktop (lg+): dashboard
  // dengan sidebar kiri (nav tab, filter bahasa, ringkasan penguasaan) + konten
  // lebar di kanan — memanfaatkan ruang layar PC yang tadinya kosong.
  const masteredPctAll = stats.total > 0 ? Math.round((stats.masteredCount / stats.total) * 100) : 0;
  return (
    <Shell>
      <div className="flex min-h-0 flex-1">
        {/* Sidebar — desktop saja */}
        <aside
          className="hidden w-72 shrink-0 flex-col lg:flex"
          style={{ backgroundColor: SURFACE_ALT, borderRight: `1px solid ${BORDER}` }}
        >
          <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ background: `linear-gradient(135deg,${TEAL},${TEAL_DARK})` }}
            >
              <Layers className="h-5 w-5" color="#fff" />
            </span>
            <div>
              <p className="text-[15px] font-extrabold text-white">{t("Kosakata Saya")}</p>
              <p className="text-[11.5px]" style={{ color: SUB }}>
                {pool || isWatchPremium()
                  ? `${totalWords} ${t(pool ? "kata" : "kata tersimpan")}`
                  : `${totalWords}/${FREE_SAVE_LIMIT} ${t("kata gratis")}`}
              </p>
            </div>
          </div>

          <nav className="space-y-1 px-3">
            <SideNavBtn active={tab === "belajar"} onClick={() => setTab("belajar")} icon={<Layers className="h-4 w-4" />}>
              {t("Belajar")}
            </SideNavBtn>
            <SideNavBtn active={tab === "deck"} onClick={() => setTab("deck")} icon={<Sparkles className="h-4 w-4" />}>
              {t("Deck")}
            </SideNavBtn>
            <SideNavBtn active={tab === "analisa"} onClick={() => setTab("analisa")} icon={<BarChart3 className="h-4 w-4" />}>
              {t("Analisa")}
            </SideNavBtn>
          </nav>

          {/* Daftar bahasa dipindah ke pemilih dropdown pojok kanan atas — sidebar
              cukup untuk nav + ringkasan penguasaan. */}
          <div className="mt-auto px-4 py-5">
            <div className="rounded-2xl p-4" style={{ backgroundColor: CARD }}>
              <div className="flex items-center justify-between">
                <span className="text-[12px]" style={{ color: SUB }}>
                  {t("Dikuasai")}
                </span>
                <span className="text-[12px] font-bold" style={{ color: "#7FE0E0" }}>
                  {stats.masteredCount}/{stats.total} · {masteredPctAll}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: SURFACE_ALT }}>
                <div className="h-full rounded-full" style={{ width: `${masteredPctAll}%`, backgroundColor: TEAL }} />
              </div>
            </div>
          </div>
        </aside>

        {/* Konten utama */}
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Header + tab + chip — mobile/tablet (layout lama) */}
          <div className="lg:hidden">
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ background: `linear-gradient(135deg,${TEAL},${TEAL_DARK})` }}
                >
                  <Layers className="h-4 w-4" color="#fff" />
                </span>
                <div>
                  <p className="text-[15px] font-extrabold text-white">{t("Kosakata Saya")}</p>
                  <p className="text-[11.5px]" style={{ color: SUB }}>
                    {totalWords} {t("kata • hafalan dengan pengulangan berjarak")}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="shrink-0 rounded-full p-2 transition-colors hover:bg-white/10"
                aria-label={t("Tutup")}
              >
                <X className="h-5 w-5 text-white" />
              </button>
            </div>

            <div className="flex gap-1 px-4 sm:px-6">
              <TabBtn active={tab === "belajar"} onClick={() => setTab("belajar")}>
                <Layers className="h-4 w-4" /> {t("Belajar")}
              </TabBtn>
              <TabBtn active={tab === "deck"} onClick={() => setTab("deck")}>
                <Sparkles className="h-4 w-4" /> {t("Deck")}
              </TabBtn>
              <TabBtn active={tab === "analisa"} onClick={() => setTab("analisa")}>
                <BarChart3 className="h-4 w-4" /> {t("Analisa")}
              </TabBtn>
            </div>

            {langCodes.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
                  {t("Semua")}
                </FilterChip>
                {langCodes.map((code) => {
                  const l = getImmersionLang(code);
                  return (
                    <FilterChip key={code} active={filter === code} onClick={() => setFilter(code)}>
                      <RectFlag code={l?.country} h={14} />
                      {l?.name ?? code}
                    </FilterChip>
                  );
                })}
              </div>
            )}
          </div>

          {/* Topbar — desktop saja */}
          <div
            className="hidden items-center justify-between px-8 py-4 lg:flex"
            style={{ borderBottom: `1px solid ${BORDER}` }}
          >
            <div>
              <p className="text-[18px] font-extrabold leading-tight text-white">
                {tab === "belajar" ? t("Belajar") : tab === "deck" ? t("Deck") : t("Analisa")}
              </p>
              <p className="text-[12px]" style={{ color: SUB }}>
                {tab === "belajar"
                  ? `${words.length} ${t("kata • hafalan dengan pengulangan berjarak")}`
                  : tab === "deck"
                  ? t("Deck tematik AI, dari video, buatan sendiri & komunitas")
                  : t("Statistik & progres belajarmu")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {langCodes.length > 1 && (
                <LangSelect
                  filter={filter}
                  onSelect={setFilter}
                  langCodes={langCodes}
                  langCounts={langCounts}
                  allCount={all.length}
                />
              )}
              <button
                onClick={onClose}
                className="shrink-0 rounded-full p-2 transition-colors hover:bg-white/10"
                aria-label={t("Tutup")}
              >
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
            <div className="mx-auto w-full max-w-lg lg:mx-0 lg:max-w-none">
              {only && onlyOn && tab !== "deck" && (
                <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-[#1A9E9E]/15 px-3 py-2 text-[12.5px] font-semibold text-[#7fe3e0]">
                  <span>{t("Tema")}: {only.label} · {words.length} {t("kata")}</span>
                  <button type="button" onClick={() => setOnlyOn(false)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[#3ED9C0] hover:bg-white/10">
                    <X className="h-3.5 w-3.5" /> {t("Semua kata")}
                  </button>
                </div>
              )}
              {tab === "deck" ? (
                // Tab Deck tetap tampil walau belum ada kata tersimpan — justru
                // deck (AI/komunitas) jadi jalan tercepat mengisi kosakata.
                <DeckLibrary
                  lang={filter !== "all" ? filter : initialLang}
                  onVocabChange={() => {
                    setAll(getSavedWords());
                    onChange?.();
                  }}
                />
              ) : totalWords === 0 ? (
                <EmptyState />
              ) : tab === "belajar" && words.length === 0 ? (
                // Bahasa yang dipilih (mis. baru mulai ditonton) belum punya kata —
                // arahkan menyimpan kata, bukan tampil "Semua kartu sudah diulang".
                // Kalau kata ADA tapi di bahasa lain (mis. kata dari baris penjelas
                // berbahasa Inggris di video Jepang tersimpan sebagai "en"), beri
                // jalan keluar: lihat semua bahasa — supaya tak terasa "hilang".
                <EmptyState otherCount={totalWords} onShowAll={() => setFilter("all")} />
              ) : tab === "belajar" ? (
                <BelajarTab
                  words={words}
                  stats={stats}
                  reviewedToday={reviewedToday}
                  onStart={startReview}
                  onQuiz={() => setView("quiz")}
                  onRain={() => setView("rain")}
                  onTug={() => setView("tug")}
                />
              ) : (
                <AnalisaTab words={words} stats={stats} />
              )}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

// ── Tab Belajar (home review) ─────────────────────────────────────────────────
function BelajarTab({
  words,
  stats,
  reviewedToday,
  onStart,
  onQuiz,
  onRain,
  onTug,
}: {
  words: SavedWord[];
  stats: DeckStats;
  reviewedToday: number;
  onStart: (reviewAhead: boolean) => void;
  onQuiz: () => void;
  onRain: () => void;
  onTug: () => void;
}) {
  const t = useT(); // [ui-lang-switcher-v1]
  const due = stats.dueCount;
  const todayTarget = due + reviewedToday;
  const todayPct = todayTarget > 0 ? Math.round((reviewedToday / todayTarget) * 100) : 0;
  const masteredPct = stats.total > 0 ? Math.round((stats.masteredCount / stats.total) * 100) : 0;

  // Kartu yang sedang dibuka detailnya (popup) — null = tertutup.
  const [detail, setDetail] = useState<SavedWord | null>(null);
  const [muat, setMuat] = useState(DAFTAR_MUAT);

  return (
    // Desktop: 2 kolom — panel review (kiri, sticky) + daftar kata (kanan, grid).
    <div className="space-y-4 lg:grid lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="space-y-4 lg:sticky lg:top-0">
      {/* Hero Review Harian */}
      <div
        className="rounded-3xl p-5"
        style={{ background: `linear-gradient(135deg,${TEAL},${TEAL_DARK})` }}
      >
        <p className="text-[11px] font-semibold uppercase tracking-wide text-white/80">{t("Review Harian")}</p>
        <p className="mt-1 text-[24px] font-extrabold leading-tight text-white">
          {due > 0 ? `${due} ${t("kartu jatuh tempo")}` : t("Semua kartu sudah diulang")}
        </p>
        {due > 0 ? (
          <>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[13px] text-white/80">{t("Progres hari ini")}</span>
              <span className="text-[13px] font-bold text-white">
                {reviewedToday} / {todayTarget}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-white" style={{ width: `${todayPct}%` }} />
            </div>
          </>
        ) : (
          <p className="mt-1.5 text-[13px] text-white/80">{t("Kamu bisa mengulang lebih awal kapan saja.")}</p>
        )}
        <button
          onClick={() => onStart(due === 0)}
          className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-2xl py-3.5 text-[15px] font-bold transition-opacity hover:opacity-90"
          style={{ backgroundColor: "#fff", color: TEAL_DARK }}
        >
          {due > 0 ? t("Mulai review") : t("Ulang lebih awal")} · {Math.min(SESI_MAKS, due || stats.total)} {t("kartu")}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Progres penguasaan */}
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px]" style={{ color: SUB }}>
              {stats.masteredCount} {t("dari")} {stats.total} {t("sudah dikuasai")}
            </span>
            <MasteryInfo />
          </div>
          <span className="text-[13px] font-bold" style={{ color: "#7FE0E0" }}>
            {masteredPct}%
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ backgroundColor: SURFACE_ALT }}>
          <div className="h-full rounded-full" style={{ width: `${masteredPct}%`, backgroundColor: TEAL }} />
        </div>
      </div>

      {/* Statistik tahap */}
      <div className="flex gap-2.5">
        <StageTile value={stats.newCount} label={t("Baru")} color={PURPLE} />
        <StageTile value={stats.learningCount} label={t("Belajar")} color={ORANGE} />
        <StageTile value={stats.masteredCount} label={t("Dikuasai")} color={TEAL} />
      </div>

      {/* Game: Kuis Arti Kata + Hujan Kata — 2 kartu berdampingan biar kolom
          kiri (sticky di desktop) tidak kepanjangan & tidak saling tindih. */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={onQuiz}
          className="flex min-w-0 flex-col gap-2 rounded-2xl p-3.5 text-left transition-opacity hover:opacity-90"
          style={{ background: `linear-gradient(135deg,${PURPLE},#5B4BC4)` }}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
            <Zap className="h-4 w-4 text-white" />
          </span>
          <p className="text-[14px] font-extrabold leading-tight text-white">{t("Main Kuis Arti Kata")}</p>
          <p className="text-[11.5px] leading-snug text-white/80">{t("Tebak arti lawan waktu — poin, streak & efek suara")}</p>
        </button>
        <button
          onClick={onRain}
          className="flex min-w-0 flex-col gap-2 rounded-2xl p-3.5 text-left transition-opacity hover:opacity-90"
          style={{ background: "linear-gradient(135deg,#2D9CDB,#1B5E8C)" }}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
            <CloudRain className="h-4 w-4 text-white" />
          </span>
          <p className="text-[14px] font-extrabold leading-tight text-white">{t("Main Hujan Kata")}</p>
          <p className="text-[11.5px] leading-snug text-white/80">{t("Ketik kata sebelum jatuh ke tanah — makin lama makin deras")}</p>
        </button>
        <button
          onClick={onTug}
          className="col-span-2 flex min-w-0 items-center gap-3 rounded-2xl p-3.5 text-left transition-opacity hover:opacity-90"
          style={{ background: "linear-gradient(135deg,#D9822B,#A8521A)" }}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <Swords className="h-4 w-4 text-white" />
          </span>
          <span className="min-w-0">
            <span className="block text-[14px] font-extrabold leading-tight text-white">{t("Main Tarik Tambang")}</span>
            <span className="mt-0.5 block text-[11.5px] leading-snug text-white/85">{t("Jawab benar & cepat untuk menarik tali — lawan komputer")}</span>
          </span>
        </button>
      </div>
      </div>

      {/* Daftar kata */}
      <div>
        <div className="mb-3 mt-2 flex items-center justify-between gap-2 lg:mt-0">
          <p className="text-[14px] font-bold text-white">{t("Kata")} ({stats.total})</p>
          {words.length > 0 && (
            <button
              onClick={() => exportVocabPdf(words, exportTitle(words))}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold transition-colors hover:bg-white/10"
              style={{ border: `1px solid ${BORDER}`, color: "#7FE0E0" }}
              aria-label={t("Unduh kosakata sebagai PDF")}
              title={t("Unduh sebagai PDF (kolom kata & arti)")}
            >
              <Download className="h-3.5 w-3.5" /> {t("Unduh PDF")}
            </button>
          )}
        </div>
        <div className="space-y-2.5 xl:grid xl:grid-cols-2 xl:gap-2.5 xl:space-y-0">
          {words.slice(0, muat).map((w) => (
            <WordListCard key={`${w.langCode}::${w.word}`} word={w} onOpen={() => setDetail(w)} />
          ))}
        </div>
        {words.length > muat && (
          <button
            type="button"
            onClick={() => setMuat((m) => m + DAFTAR_MUAT)}
            className="mt-3 w-full rounded-2xl py-3 text-[13px] font-bold transition-colors hover:bg-white/10"
            style={{ border: `1px solid ${BORDER}`, color: "#7FE0E0" }}
          >
            {t("Tampilkan lebih banyak")} ({words.length - muat})
          </button>
        )}
      </div>

      {detail && <WordDetailModal word={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}

// ── Kartu kata di daftar ──────────────────────────────────────────────────────
// Satu baris kata: titik tahap, kata + transliterasi + arti, tombol dengar, badge
// tahap, bendera. Diketuk → buka popup detail. Bacaan Latin yang belum ada
// dilengkapi backfill sekali jalan di FlashcardDeck (bukan satu panggilan per kartu).
function WordListCard({ word, onOpen }: { word: SavedWord; onOpen: () => void }) {
  const t = useT(); // [ui-lang-switcher-v1]
  const accent = STAGE[cardStage(word.srs)];
  const lang = getImmersionLang(word.langCode);
  const translit = word.translit; // dilengkapi backfill sekali jalan di induk
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className="flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors hover:bg-white/[0.06]"
      style={{ backgroundColor: CARD }}
    >
      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: accent.color }} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-bold text-white">{word.word}</p>
        {translit && (
          <p className="truncate text-[12px] italic" style={{ color: TEAL }}>
            {translit}
          </p>
        )}
        {word.meaning && (
          <p className="truncate text-[13px]" style={{ color: SUB }}>
            {word.meaning}
          </p>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          speakText(word.word, word.langCode);
        }}
        aria-label={t("Dengar")}
        className="shrink-0 rounded-full p-2 transition-colors hover:bg-white/10"
      >
        <Volume2 className="h-4 w-4" style={{ color: SUB }} />
      </button>
      <span
        className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold"
        style={{ backgroundColor: `${accent.color}22`, color: accent.color }}
      >
        {t(accent.label)}
      </span>
      <RectFlag code={lang?.country} h={13} />
    </div>
  );
}

// ── Popup detail kata (dari daftar) ───────────────────────────────────────────
// Ketuk kartu di daftar → munculkan detail lengkap: bahasa + tahap, kata besar,
// transliterasi (romaji/pinyin/dll — diambil lazily kalau belum ada), tombol dengar,
// arti (terjemahan Indonesia), contoh kalimat, dan ringkasan progres SRS.
function WordDetailModal({ word, onClose }: { word: SavedWord; onClose: () => void }) {
  const t = useT(); // [ui-lang-switcher-v1]
  const uiLang = useUiLang();
  const lang = getImmersionLang(word.langCode);
  const translit = useTranslit(word.word, word.langCode, word.translit);
  const stage = STAGE[cardStage(word.srs)];
  const srs = word.srs;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(6,9,10,0.72)" }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl p-6"
        style={{ backgroundColor: CARD }}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full p-2 transition-colors hover:bg-white/10"
          aria-label={t("Tutup")}
        >
          <X className="h-5 w-5 text-white" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-2" style={{ color: SUB }}>
            <RectFlag code={lang?.country} h={16} />
            <span className="text-[12px] font-semibold">{lang?.name ?? word.langCode}</span>
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-bold"
              style={{ backgroundColor: `${stage.color}22`, color: stage.color }}
            >
              {t(stage.label)}
            </span>
          </div>
          <p className="mt-3 text-[38px] font-extrabold leading-tight text-white">{word.word}</p>
          {translit && (
            <p className="mt-1 text-[16px] italic" style={{ color: TEAL }}>
              {translit}
            </p>
          )}
          <button
            onClick={() => speakText(word.word, word.langCode)}
            className="mt-3 flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"
            style={{ backgroundColor: SURFACE_ALT }}
            aria-label={t("Dengar")}
          >
            <Volume2 className="h-5 w-5" style={{ color: TEAL }} />
          </button>
        </div>

        <div className="mt-5 h-px w-full" style={{ backgroundColor: BORDER }} />

        <p className="mt-4 text-[11px] font-bold uppercase tracking-wider" style={{ color: TEAL }}>
          {t("Arti")}
        </p>
        <p className="mt-1 text-[20px] font-extrabold" style={{ color: GOLD }}>
          {word.meaning || "—"}
        </p>

        {word.example && (
          <>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider" style={{ color: SUB }}>
              {t("Contoh")}
            </p>
            <p className="mt-1 text-[14px] italic" style={{ color: "rgba(255,255,255,0.85)" }}>
              “{word.example}”
            </p>
          </>
        )}

        {srs && srs.reviewCount > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]" style={{ color: SUB }}>
            <span>{t("Diulang")} {srs.reviewCount}×</span>
            {srs.dueAt && (
              <span>
                {t("Jatuh tempo")}{" "}
                {isDue(srs)
                  ? t("sekarang")
                  : new Date(srs.dueAt).toLocaleDateString(uiLang === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "short" })}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Kartu review (tap untuk lihat arti → nilai) ───────────────────────────────
function ReviewCard({ card, onGrade }: { card: SavedWord; onGrade: (g: SrsGrade) => void }) {
  const t = useT(); // [ui-lang-switcher-v1]
  const uiLang = useUiLang();
  const [revealed, setRevealed] = useState(false);
  const lang = getImmersionLang(card.langCode);
  const srs = srsOf(card);
  // Bacaan Latin — diambil lazily kalau kata non-Latin belum punya (biar transliterasi
  // tampil di kartu flashcard, tak cuma di daftar dashboard).
  const translit = useTranslit(card.word, card.langCode, card.translit);

  // Otomatis bunyikan kata begitu kartu muncul.
  useEffect(() => {
    const t = setTimeout(() => void speakText(card.word, card.langCode), 250);
    return () => clearTimeout(t);
  }, [card.word, card.langCode]);

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 py-4 sm:px-6">
      <div className="flex flex-1 items-center justify-center">
        <button
          onClick={() => setRevealed((v) => !v)}
          className="relative w-full max-w-lg rounded-3xl p-6 text-left"
          style={{ backgroundColor: CARD, minHeight: 280 }}
          aria-label={t("Balik kartu")}
        >
          {/* Depan */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2" style={{ color: SUB }}>
              <RectFlag code={lang?.country} h={16} />
              <span className="text-[12px] font-semibold">{lang?.name ?? card.langCode}</span>
            </div>
            <p className="mt-3 text-center text-[34px] font-extrabold leading-tight text-white sm:text-[40px]">
              {card.word}
            </p>
            {translit && (
              <p className="mt-1.5 text-center text-[15px] italic" style={{ color: TEAL }}>
                {translit}
              </p>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                speakText(card.word, card.langCode);
              }}
              className="mt-4 flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"
              style={{ backgroundColor: SURFACE_ALT }}
              aria-label={t("Dengar")}
            >
              <Volume2 className="h-5 w-5" style={{ color: TEAL }} />
            </button>
          </div>

          {/* Belakang */}
          {revealed ? (
            <div className="mt-6 flex flex-col items-center">
              <div className="h-px w-full" style={{ backgroundColor: BORDER }} />
              <p className="mt-5 text-[11px] font-bold uppercase tracking-wider" style={{ color: TEAL }}>
                {t("Arti")}
              </p>
              <p className="mt-2 text-center text-[24px] font-extrabold leading-tight" style={{ color: GOLD }}>
                {card.meaning || "—"}
              </p>
              {card.example && (
                <div
                  className="mt-4 w-full rounded-2xl px-4 py-3 text-center text-[13px] italic"
                  style={{ backgroundColor: SURFACE_ALT, color: SUB }}
                >
                  “{card.example}”
                </div>
              )}
            </div>
          ) : (
            <p className="mt-6 text-center text-[13px]" style={{ color: SUB }}>
              {t("Ketuk kartu untuk lihat arti")}
            </p>
          )}
        </button>
      </div>

      {/* Kontrol bawah */}
      <div className="mx-auto w-full max-w-lg pt-4">
        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="w-full rounded-2xl py-4 text-[15px] font-bold transition-opacity hover:opacity-90"
            style={{ border: `1px solid ${TEAL}`, color: "#7FE0E0", backgroundColor: CARD }}
          >
            {t("Tampilkan jawaban")}
          </button>
        ) : (
          <>
            <p className="mb-2.5 text-center text-[13px]" style={{ color: SUB }}>
              {t("Seberapa baik kamu mengingatnya?")}
            </p>
            <div className="flex gap-2">
              {GRADES.map(({ grade, label, color }) => (
                <button
                  key={grade}
                  onClick={() => onGrade(grade)}
                  className="flex-1 rounded-2xl py-3 text-center transition-opacity hover:opacity-90"
                  style={{ backgroundColor: color }}
                >
                  <span className="block text-[14px] font-bold text-white">{t(label)}</span>
                  <span className="mt-0.5 block text-[10px] font-medium text-white/85">
                    {uiLang === "en" ? durEn(gradePreviewLabel(srs, grade)) : gradePreviewLabel(srs, grade)}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Ringkasan sesi ────────────────────────────────────────────────────────────
function DoneScreen({
  cards,
  accuracy,
  masteredWords,
  onDone,
  onReplay,
}: {
  cards: number;
  accuracy: number;
  masteredWords: string[];
  onDone: () => void;
  onReplay: () => void;
}) {
  const t = useT(); // [ui-lang-switcher-v1]
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-8 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full" style={{ backgroundColor: TEAL }}>
        <Check className="h-9 w-9 text-white" strokeWidth={3} />
      </div>
      <p className="mt-6 text-[26px] font-extrabold text-white">{t("Sesi selesai!")}</p>
      <p className="mt-2 text-[15px]" style={{ color: SUB }}>
        {t("Kerja bagus — kamu mereview")} {cards} {t("kartu.")}
      </p>

      {/* Feedback penguasaan — jawaban langsung atas "kapan kata jadi Dikuasai?". */}
      {masteredWords.length > 0 ? (
        <div
          className="mt-5 flex w-full max-w-sm items-start gap-2.5 rounded-2xl px-4 py-3 text-left"
          style={{ backgroundColor: `${TEAL}1c`, border: `1px solid ${TEAL}55` }}
        >
          <PartyPopper className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "#7FE0E0" }} />
          <p className="text-[13px] leading-snug text-white">
            <span className="font-bold">{masteredWords.length} {t("kata naik jadi “Dikuasai”")}</span>
            {": "}
            <span style={{ color: "#7FE0E0" }}>{masteredWords.slice(0, 6).join(", ")}</span>
            {masteredWords.length > 6 ? ` +${masteredWords.length - 6} ${t("lagi")}` : ""}.
          </p>
        </div>
      ) : (
        <p className="mt-4 max-w-sm text-[12.5px] leading-snug" style={{ color: SUB }}>
          {t("Belum ada kata baru dikuasai sesi ini. Kata jadi “Dikuasai” setelah beberapa kali kamu nilai “Bagus”/“Mudah” di hari yang berbeda — tiap ulangan benar menjadwalkannya makin jauh sampai jaraknya mencapai")} {MASTERED_INTERVAL_DAYS} {t("hari.")}
        </p>
      )}

      <div
        className="mt-8 flex w-full max-w-sm items-center justify-around rounded-3xl px-4 py-5"
        style={{ backgroundColor: CARD }}
      >
        <div>
          <p className="text-[24px] font-extrabold" style={{ color: "#7FE0E0" }}>
            {cards}
          </p>
          <p className="mt-0.5 text-[12px]" style={{ color: SUB }}>
            {t("Kartu")}
          </p>
        </div>
        <div className="h-8 w-px" style={{ backgroundColor: BORDER }} />
        <div>
          <p className="text-[24px] font-extrabold" style={{ color: GREEN }}>
            {accuracy}%
          </p>
          <p className="mt-0.5 text-[12px]" style={{ color: SUB }}>
            {t("Akurasi")}
          </p>
        </div>
      </div>

      <div className="mt-8 w-full max-w-sm space-y-3">
        <button
          onClick={onDone}
          className="w-full rounded-2xl py-4 text-[15px] font-bold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: TEAL }}
        >
          {t("Selesai")}
        </button>
        <button
          onClick={onReplay}
          className="w-full rounded-2xl py-3.5 text-[14px] font-bold text-white transition-colors hover:bg-white/10"
          style={{ border: `1px solid ${BORDER}` }}
        >
          {t("Review lagi")}
        </button>
      </div>
    </div>
  );
}

// ── Tab Analisa (dashboard) ───────────────────────────────────────────────────
type Range = "day" | "week" | "month" | "year";

const RANGES: { id: Range; label: string }[] = [
  { id: "day", label: "Hari" },
  { id: "week", label: "Minggu" },
  { id: "month", label: "Bulan" },
  { id: "year", label: "Tahun" },
];

interface Bucket {
  label: string;
  count: number;
  start: number;
  end: number;
}

// Bangun bucket grafik untuk rentang tertentu. Selalu menengok ke belakang sejumlah
// bucket tetap yang berakhir "sekarang" → grafik terbaca kiri→kanan lama→baru.
function buildBuckets(range: Range, now: Date): Bucket[] {
  const buckets: Bucket[] = [];
  if (range === "day") {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const end = new Date(d);
      end.setDate(end.getDate() + 1);
      buckets.push({ label: ["M", "S", "S", "R", "K", "J", "S"][d.getDay()], count: 0, start: d.getTime(), end: end.getTime() });
    }
  } else if (range === "week") {
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - d.getDay() - i * 7);
      const end = new Date(d);
      end.setDate(end.getDate() + 7);
      buckets.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, count: 0, start: d.getTime(), end: end.getTime() });
    }
  } else if (range === "month") {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      buckets.push({ label: ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"][d.getMonth()], count: 0, start: d.getTime(), end: end.getTime() });
    }
  } else {
    for (let i = 4; i >= 0; i--) {
      const y = now.getFullYear() - i;
      const d = new Date(y, 0, 1);
      const end = new Date(y + 1, 0, 1);
      buckets.push({ label: `${y}`, count: 0, start: d.getTime(), end: end.getTime() });
    }
  }
  return buckets;
}

function AnalisaTab({ words, stats }: { words: SavedWord[]; stats: DeckStats }) {
  const t = useT(); // [ui-lang-switcher-v1]
  const [range, setRange] = useState<Range>("day");
  const now = useMemo(() => new Date(), []);

  const buckets = useMemo(() => {
    const bs = buildBuckets(range, now);
    for (const w of words) {
      const t = w.ts;
      if (!t || Number.isNaN(t)) continue;
      const b = bs.find((x) => t >= x.start && t < x.end);
      if (b) b.count++;
    }
    return bs;
  }, [words, range, now]);

  const periodTotal = buckets.reduce((s, b) => s + b.count, 0);
  const maxCount = Math.max(1, ...buckets.map((b) => b.count));
  const reviews = useMemo(() => words.reduce((s, w) => s + (w.srs?.reviewCount ?? 0), 0), [words]);
  const notReviewed = stats.newCount; // belum pernah direview (reps 0)

  const periodLabel =
    range === "day" ? t("7 hari terakhir") : range === "week" ? t("8 minggu terakhir") : range === "month" ? t("12 bulan terakhir") : t("5 tahun terakhir");

  return (
    <div className="space-y-4">
      {/* Kartu ringkasan SRS */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={<BookOpen className="h-[18px] w-[18px]" style={{ color: TEAL }} />} value={stats.total} label={t("Total kata")} />
        <StatCard icon={<Clock className="h-[18px] w-[18px]" style={{ color: ORANGE }} />} value={stats.dueCount} label={t("Jatuh tempo")} />
        <StatCard icon={<Award className="h-[18px] w-[18px]" style={{ color: GREEN }} />} value={stats.masteredCount} label={t("Dikuasai")} />
        <StatCard icon={<RotateCcw className="h-[18px] w-[18px]" style={{ color: PURPLE }} />} value={notReviewed} label={t("Belum direview")} />
        <StatCard icon={<Repeat2 className="h-[18px] w-[18px]" style={{ color: "#7FE0E0" }} />} value={reviews} label={t("Total ulangan")} />
        <StatCard icon={<Layers className="h-[18px] w-[18px]" style={{ color: ORANGE }} />} value={stats.learningCount} label={t("Sedang belajar")} />
      </div>

      {/* Filter rentang */}
      <div className="flex gap-1 rounded-2xl p-1" style={{ backgroundColor: SURFACE_ALT }}>
        {RANGES.map((r) => {
          const active = range === r.id;
          return (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className="flex-1 rounded-xl py-2.5 text-[13px] font-bold transition-colors"
              style={{ backgroundColor: active ? CARD : "transparent", color: active ? "#7FE0E0" : SUB }}
            >
              {t(r.label)}
            </button>
          );
        })}
      </div>

      {/* Total periode */}
      <div className="text-center">
        <p className="text-[36px] font-extrabold leading-none text-white">{periodTotal}</p>
        <p className="mt-1.5 text-[13px]" style={{ color: SUB }}>
          {t("kata dipelajari")} · {periodLabel}
        </p>
      </div>

      {/* Grafik batang */}
      <div className="rounded-3xl p-4" style={{ backgroundColor: CARD }}>
        <div className="flex h-40 items-end justify-between gap-1">
          {buckets.map((b, i) => {
            const h = Math.round((b.count / maxCount) * 128);
            return (
              <div key={i} className="flex flex-1 flex-col items-center justify-end" style={{ height: 150 }}>
                {b.count > 0 && (
                  <span className="mb-1 text-[10px] font-bold" style={{ color: SUB }}>
                    {b.count}
                  </span>
                )}
                <div
                  className="w-[60%] rounded-md"
                  style={{
                    height: Math.max(4, h),
                    backgroundColor: b.count > 0 ? TEAL : BORDER,
                  }}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between gap-1">
          {buckets.map((b, i) => {
            const step = buckets.length > 8 ? Math.ceil(buckets.length / 5) : 1;
            const show = i % step === 0 || i === buckets.length - 1;
            return (
              <div key={i} className="flex-1 text-center">
                <span className="text-[9px]" style={{ color: show ? SUB : "transparent" }}>
                  {b.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {words.length === 0 && (
        <p className="text-center text-[13px]" style={{ color: SUB }}>
          {t("Belum ada data. Simpan kosakata saat menonton untuk melihat progresmu.")}
        </p>
      )}
    </div>
  );
}

// ── Bagian bersama ────────────────────────────────────────────────────────────
function Shell({ children }: { children?: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[92] flex flex-col" style={{ backgroundColor: "rgba(6,9,10,0.97)" }}>
      {children}
    </div>
  );
}

function EmptyState({
  otherCount = 0,
  onShowAll,
}: {
  /** Jumlah kata tersimpan di SELURUH bahasa — >0 berarti kata ada, cuma tak di
   *  bahasa yang sedang difilter. */
  otherCount?: number;
  onShowAll?: () => void;
}) {
  const t = useT(); // [ui-lang-switcher-v1]
  return (
    <div className="mx-auto max-w-sm pt-10 text-center">
      <div
        className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
        style={{ backgroundColor: CARD }}
      >
        <Layers className="h-6 w-6" color={SUB} />
      </div>
      <p className="text-[16px] font-bold text-white">{t("Belum ada kata tersimpan")}</p>
      <p className="mx-auto mt-1.5 text-[13px] leading-relaxed" style={{ color: SUB }}>
        {t("Saat menonton, ketuk kata mana pun di transkrip lalu tekan")}{" "}
        <span style={{ color: TEAL }}>{t("Simpan")}</span>. {t("Kata itu akan muncul di sini sebagai flashcard untuk dihafal.")}
      </p>
      {otherCount > 0 && onShowAll && (
        <button
          onClick={onShowAll}
          className="mt-4 rounded-full px-4 py-2 text-[13px] font-bold transition-colors"
          style={{ backgroundColor: "rgba(26,158,158,0.18)", color: "#7FE0E0" }}
        >
          {t("Lihat")} {otherCount} {t("kata di bahasa lain")}
        </button>
      )}
    </div>
  );
}

function TabBtn({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-t-xl border-b-2 px-4 py-2.5 text-[13.5px] font-bold transition-colors"
      style={{
        borderColor: active ? TEAL : "transparent",
        color: active ? "#fff" : SUB,
      }}
    >
      {children}
    </button>
  );
}

// Tombol nav vertikal di sidebar desktop (tab Belajar / Analisa).
function SideNavBtn({
  children,
  icon,
  active,
  onClick,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-bold transition-colors hover:bg-white/5"
      style={{
        backgroundColor: active ? `${TEAL}26` : "transparent",
        color: active ? "#7FE0E0" : SUB,
      }}
    >
      {icon}
      {children}
    </button>
  );
}

// Item filter bahasa di sidebar desktop — bendera + nama + jumlah kata.
function SideLangBtn({
  active,
  onClick,
  flag,
  label,
  count,
}: {
  active?: boolean;
  onClick: () => void;
  flag?: string;
  label: string;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-semibold transition-colors hover:bg-white/5"
      style={{
        backgroundColor: active ? `${TEAL}26` : "transparent",
        color: active ? "#fff" : "rgba(255,255,255,0.75)",
      }}
    >
      {flag ? <RectFlag code={flag} h={13} /> : <span className="h-[13px] w-[19px] rounded-sm" style={{ backgroundColor: BORDER }} />}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span
        className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold"
        style={{ backgroundColor: active ? `${TEAL}44` : SURFACE_ALT, color: active ? "#7FE0E0" : SUB }}
      >
        {count}
      </span>
    </button>
  );
}

// Dropdown pemilih bahasa di pojok kanan atas — cara utama & jelas mengganti
// bahasa yang dipelajari (senada dengan daftar bahasa di sidebar desktop).
function LangSelect({
  filter,
  onSelect,
  langCodes,
  langCounts,
  allCount,
}: {
  filter: string;
  onSelect: (code: string) => void;
  langCodes: string[];
  langCounts: Record<string, number>;
  allCount: number;
}) {
  const t = useT(); // [ui-lang-switcher-v1]
  const [open, setOpen] = useState(false);
  const current = filter === "all" ? null : getImmersionLang(filter);
  const label = filter === "all" ? t("Semua bahasa") : current?.name ?? filter;
  const count = filter === "all" ? allCount : langCounts[filter] ?? 0;

  const pick = (code: string) => {
    onSelect(code);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-[13px] font-bold text-white transition-colors hover:bg-white/5"
        style={{ border: `1px solid ${BORDER}`, backgroundColor: CARD }}
        aria-label={t("Pilih bahasa")}
      >
        {filter === "all" ? (
          <Layers className="h-4 w-4" style={{ color: SUB }} />
        ) : (
          <RectFlag code={current?.country} h={14} />
        )}
        <span className="max-w-[150px] truncate">{label}</span>
        <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold" style={{ backgroundColor: SURFACE_ALT, color: SUB }}>
          {count}
        </span>
        <ChevronDown className="h-4 w-4 transition-transform" style={{ color: SUB, transform: open ? "rotate(180deg)" : "none" }} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-[95]" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 z-[96] mt-2 w-64 space-y-1 overflow-y-auto rounded-2xl p-1.5 shadow-2xl"
            style={{ backgroundColor: CARD, maxHeight: "60vh" }}
          >
            <SideLangBtn active={filter === "all"} onClick={() => pick("all")} label={t("Semua bahasa")} count={allCount} />
            {langCodes.map((code) => {
              const l = getImmersionLang(code);
              return (
                <SideLangBtn
                  key={code}
                  active={filter === code}
                  onClick={() => pick(code)}
                  flag={l?.country}
                  label={l?.name ?? code}
                  count={langCounts[code] ?? 0}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// Penjelasan cara kerja indikator "Dikuasai" — popover kecil di sebelah angka
// penguasaan. Menjawab kebingungan umum: "sudah beberapa kali review tapi Dikuasai
// tetap 0". Kuncinya interval SRS dihitung dalam HARI, jadi review berkali-kali di
// hari yang sama tak mempercepat (kartu belum jatuh tempo lagi).
function MasteryInfo() {
  const t = useT(); // [ui-lang-switcher-v1]
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
        aria-label={t("Cara kerja indikator Dikuasai")}
        className="rounded-full p-0.5 transition-colors hover:bg-white/10"
      >
        <Info className="h-3.5 w-3.5" style={{ color: SUB }} />
      </button>
      {open && (
        <div
          className="absolute left-0 top-6 z-20 w-72 rounded-2xl p-3.5 text-left shadow-xl"
          style={{ backgroundColor: CARD }}
        >
          <p className="text-[12.5px] font-bold text-white">{t("Cara sebuah kata jadi “Dikuasai”")}</p>
          <p className="mt-1.5 text-[12px] leading-relaxed" style={{ color: SUB }}>
            {t("Tiap kali kamu menilai kartu")} <b className="text-white">{t("“Bagus”")}</b> {t("atau")}{" "}
            <b className="text-white">{t("“Mudah”")}</b> {t("saat review, jadwal munculnya kembali makin jauh (1 hari → beberapa hari → berminggu-minggu). Begitu jaraknya mencapai")}{" "}
            <b style={{ color: "#7FE0E0" }}>{MASTERED_INTERVAL_DAYS} {t("hari")}</b>, {t("kata itu dihitung")}{" "}
            <b style={{ color: "#7FE0E0" }}>{t("Dikuasai")}</b>.
          </p>
          <p className="mt-2 text-[12px] leading-relaxed" style={{ color: SUB }}>
            {t("Jaraknya dihitung dalam hari, jadi mengulang kata yang sama berkali-kali di hari yang sama tak mempercepat — kartu baru jatuh tempo lagi setelah jaraknya lewat. Butuh beberapa hari review benar yang konsisten. Nilai")}{" "}
            <b style={{ color: RED }}>{t("“Lagi”")}</b> {t("mengembalikannya ke awal.")}
          </p>
        </div>
      )}
    </span>
  );
}

function StageTile({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div
      className="flex-1 rounded-2xl py-3.5 text-center"
      style={{ backgroundColor: CARD }}
    >
      <p className="text-[20px] font-extrabold" style={{ color }}>
        {value}
      </p>
      <p className="mt-0.5 text-[12px]" style={{ color: SUB }}>
        {label}
      </p>
    </div>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="rounded-2xl p-3.5" style={{ backgroundColor: CARD }}>
      {icon}
      <p className="mt-2 text-[22px] font-extrabold text-white">{value}</p>
      <p className="text-[12px]" style={{ color: SUB }}>
        {label}
      </p>
    </div>
  );
}

function FilterChip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-bold transition-colors"
      style={{
        backgroundColor: active ? TEAL : CARD,
        border: `1px solid ${active ? TEAL : BORDER}`,
        color: active ? "#fff" : "rgba(255,255,255,0.8)",
      }}
    >
      {children}
    </button>
  );
}
