"use client";

// [tarik-tambang-v1] Tarik Tambang — adu cepat menebak arti kata lawan komputer.
// Jawaban benar menarik tali ke sisi siswa (makin cepat makin kuat), jawaban salah
// membuat siswa terseret, dan komputer menarik terus dengan tempo sesuai kekuatannya.
// Menang = simpul tali melewati garis; waktu habis = yang unggul menang.
//
// Sama seperti Kuis Arti Kata & Hujan Kata, ini MURNI latihan — tidak menyentuh SRS.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Bot, Check, Clock, RotateCcw, Swords, Trophy, Volume2, X } from "lucide-react";
import { speakText, type SavedWord } from "@/lib/immersionLearn";
import { createQuizAudio } from "@/lib/quizSound";
import { useT } from "@/lib/uiLang";

const TEAL = "#1A9E9E";
const TEAL_DARK = "#127d7d";
const ORANGE = "#E8973D";
const GREEN = "#16A34A";
const RED = "#EB5757";
const CARD = "#161A1C";
const BORDER = "rgba(255,255,255,0.12)";
const SUB = "rgba(255,255,255,0.6)";

const OPSI = 4;
const DURASI_MS = 90_000;
const CEPAT_MS = 7_000; // dijawab di bawah ini dapat tenaga tambahan
const LAWAN = [
  { id: "santai", label: "Santai", jeda: 5200 },
  { id: "sedang", label: "Sedang", jeda: 3600 },
  { id: "tangguh", label: "Tangguh", jeda: 2500 },
] as const;

interface Soal { word: SavedWord; opsi: string[]; benar: number }

const norm = (s: string) => s.trim().toLowerCase();
const kunci = (w: SavedWord) => `${w.langCode}::${norm(w.word)}`;

function acak<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buatSoal(word: SavedWord, bahan: SavedWord[]): Soal {
  const arti = word.meaning.trim();
  const dipakai = new Set([norm(arti)]);
  const pengecoh: string[] = [];
  for (const c of acak(bahan)) {
    const m = c.meaning.trim();
    // Kata sama dengan arti lain (homonim) juga jawaban sah → jangan jadi pengecoh.
    if (dipakai.has(norm(m)) || norm(c.word) === norm(word.word)) continue;
    dipakai.add(norm(m));
    pengecoh.push(m);
    if (pengecoh.length === OPSI - 1) break;
  }
  const opsi = acak([arti, ...pengecoh]);
  return { word, opsi, benar: opsi.indexOf(arti) };
}

export default function TugOfWar({ words, onExit }: { words: SavedWord[]; onExit: () => void }) {
  const t = useT();
  const bahan = useMemo(() => words.filter((w) => w.word.trim() && w.meaning.trim()), [words]);
  const jumlahArti = useMemo(() => new Set(bahan.map((w) => norm(w.meaning))).size, [bahan]);
  const audio = useRef(createQuizAudio());

  const [fase, setFase] = useState<"intro" | "main" | "hasil">("intro");
  const [lawan, setLawan] = useState(1);
  const [soal, setSoal] = useState<Soal | null>(null);
  const [pilih, setPilih] = useState<number | null>(null);
  const [posisi, setPosisi] = useState(0); // -1 = komputer menang, 1 = siswa menang
  const [sisa, setSisa] = useState(DURASI_MS);
  const [benar, setBenar] = useState<SavedWord[]>([]);
  const [salah, setSalah] = useState<SavedWord[]>([]);

  const pos = useRef(0);
  const antre = useRef<SavedWord[]>([]);
  const mulaiSoal = useRef(0);
  const selesai = useRef(false);

  const tarik = useCallback((d: number) => {
    if (selesai.current) return;
    pos.current = Math.max(-1, Math.min(1, pos.current + d));
    setPosisi(pos.current);
    if (Math.abs(pos.current) >= 0.999) {
      selesai.current = true;
      if (pos.current > 0) audio.current.finish();
      else audio.current.gameOver();
      setTimeout(() => setFase("hasil"), 900);
    }
  }, []);

  const soalBaru = useCallback(() => {
    if (!antre.current.length) antre.current = acak(bahan);
    const w = antre.current.shift();
    if (!w) return;
    setPilih(null);
    setSoal(buatSoal(w, bahan));
    mulaiSoal.current = Date.now();
  }, [bahan]);

  const mulai = () => {
    audio.current.unlock();
    pos.current = 0;
    selesai.current = false;
    antre.current = acak(bahan);
    setPosisi(0);
    setSisa(DURASI_MS);
    setBenar([]);
    setSalah([]);
    soalBaru();
    setFase("main");
  };

  // Waktu pertandingan + tarikan komputer.
  useEffect(() => {
    if (fase !== "main") return;
    const jeda = LAWAN[lawan].jeda;
    const akhir = Date.now() + DURASI_MS;
    const acakJeda = () => jeda * (0.75 + Math.random() * 0.5);
    let berikut = Date.now() + acakJeda() + 1500; // siswa dapat awalan sebentar
    const iv = setInterval(() => {
      if (selesai.current) return;
      const now = Date.now();
      setSisa(Math.max(0, akhir - now));
      if (now >= akhir) {
        selesai.current = true;
        if (pos.current > 0) audio.current.finish();
        else audio.current.gameOver();
        setFase("hasil");
        return;
      }
      if (now >= berikut) {
        berikut = now + acakJeda();
        tarik(-0.13);
      }
    }, 100);
    return () => clearInterval(iv);
  }, [fase, lawan, tarik]);

  const jawab = useCallback(
    (i: number) => {
      if (!soal || pilih != null || selesai.current) return;
      setPilih(i);
      if (i === soal.benar) {
        const cepat = Math.max(0, 1 - (Date.now() - mulaiSoal.current) / CEPAT_MS);
        audio.current.correct();
        setBenar((b) => [...b, soal.word]);
        tarik(0.15 + 0.12 * cepat);
      } else {
        audio.current.wrong();
        setSalah((s) => (s.some((w) => kunci(w) === kunci(soal.word)) ? s : [...s, soal.word]));
        antre.current.splice(Math.min(3, antre.current.length), 0, soal.word); // muncul lagi sebentar lagi
        tarik(-0.1);
      }
    },
    [soal, pilih, tarik]
  );

  // Soal berikut; sesudah salah diberi waktu melihat jawaban benarnya.
  useEffect(() => {
    if (fase !== "main" || pilih == null || !soal) return;
    const h = setTimeout(() => { if (!selesai.current) soalBaru(); }, pilih === soal.benar ? 450 : 1500);
    return () => clearTimeout(h);
  }, [fase, pilih, soal, soalBaru]);

  useEffect(() => {
    if (fase !== "main") return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (soal && n >= 1 && n <= soal.opsi.length) jawab(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fase, soal, jawab]);

  const kurang = jumlahArti < OPSI;
  const total = benar.length + salah.length;
  const menang = posisi > 0.001;
  const seri = Math.abs(posisi) <= 0.001;

  return (
    <div className="flex min-h-0 flex-1 flex-col text-white" style={{ backgroundColor: "#0B0F11" }}>
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
        <button onClick={onExit} className="shrink-0 rounded-full p-2 transition-colors hover:bg-white/10" aria-label={t("Tutup")}>
          <X className="h-5 w-5" />
        </button>
        <p className="flex-1 text-[15px] font-extrabold">{t("Tarik Tambang")}</p>
        {fase === "main" && (
          <span className="inline-flex items-center gap-1.5 text-[14px] font-bold tabular-nums" style={{ color: sisa < 10_000 ? RED : "#fff" }}>
            <Clock className="h-4 w-4" /> {Math.ceil(sisa / 1000)}
          </span>
        )}
      </div>

      {fase === "intro" && (
        <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-6 py-6 text-center">
          <div className="my-auto w-full max-w-md">
            <Arena posisi={0} t={t} />
            <h2 className="mt-6 text-[26px] font-extrabold">{t(kurang ? "Belum bisa main" : "Tarik Tambang")}</h2>
            {kurang ? (
              <p className="mt-2 text-[14px] leading-relaxed" style={{ color: SUB }}>
                {t("Tarik Tambang butuh minimal")} {OPSI} {t("kata")}. {t("Kamu baru punya")} {jumlahArti}.
              </p>
            ) : (
              <>
                <p className="mt-2 text-[14px] leading-relaxed" style={{ color: SUB }}>
                  {t("Jawaban benar menarik tali ke arahmu — makin cepat, makin kuat. Jawaban salah membuatmu terseret.")}
                </p>
                <p className="mt-6 text-[13px] font-bold">{t("Pilih kekuatan lawan")}</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {LAWAN.map((l, i) => (
                    <button key={l.id} type="button" aria-pressed={lawan === i} onClick={() => setLawan(i)}
                      className="rounded-2xl py-3 text-[14px] font-bold transition-colors"
                      style={{ backgroundColor: lawan === i ? TEAL_DARK : CARD, border: `1px solid ${lawan === i ? TEAL : BORDER}` }}>
                      {t(l.label)}
                    </button>
                  ))}
                </div>
              </>
            )}
            <button onClick={kurang ? onExit : mulai}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-[15px] font-extrabold hover:opacity-90"
              style={{ backgroundColor: TEAL_DARK }}>
              {t(kurang ? "Mengerti" : "Mulai tarik")} {!kurang && <ArrowRight className="h-5 w-5" />}
            </button>
          </div>
        </div>
      )}

      {fase === "main" && soal && (
        <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col overflow-y-auto px-4 pb-24 sm:px-6 sm:pb-5">
          <Arena posisi={posisi} t={t} />
          <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
            <button onClick={() => void speakText(soal.word.word, soal.word.langCode)} aria-label={t("Dengar kata")}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12.5px] font-semibold hover:bg-white/10" style={{ color: SUB }}>
              {t("Apa artinya?")} <Volume2 className="h-4 w-4" />
            </button>
            <p className="mt-1 max-w-full break-words text-[32px] font-extrabold leading-tight sm:text-[40px]">{soal.word.word}</p>
            {soal.word.translit && <p className="mt-1 text-[15px] italic" style={{ color: "#7FE0E0" }}>{soal.word.translit}</p>}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {soal.opsi.map((o, i) => {
              const jadiBenar = pilih != null && i === soal.benar;
              const jadiSalah = pilih === i && i !== soal.benar;
              return (
                <button key={i} disabled={pilih != null} onClick={() => jawab(i)}
                  className="flex min-h-[56px] items-center gap-3 rounded-2xl px-4 py-3 text-left text-[15px] font-bold transition-colors enabled:hover:bg-white/10"
                  style={{
                    backgroundColor: jadiBenar ? GREEN : jadiSalah ? RED : CARD,
                    border: `1px solid ${BORDER}`,
                    opacity: pilih != null && !jadiBenar && !jadiSalah ? 0.45 : 1,
                  }}>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[13px]">
                    {jadiBenar ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">{o}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {fase === "hasil" && (
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto w-full max-w-lg text-center">
            <Arena posisi={posisi} t={t} />
            <span className="mx-auto mt-5 flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: menang ? TEAL_DARK : CARD }}>
              {menang ? <Trophy className="h-7 w-7" /> : seri ? <Swords className="h-7 w-7" /> : <Bot className="h-7 w-7" style={{ color: ORANGE }} />}
            </span>
            <h2 className="mt-3 text-[26px] font-extrabold">{t(menang ? "Kamu menang!" : seri ? "Seri" : "Komputer menang")}</h2>
            {(posisi >= 0.999 || (!menang && salah.length > 0)) && (
              <p className="mt-1 text-[14px]" style={{ color: SUB }}>
                {t(menang ? "Tali berhasil kamu tarik sampai garis." : "Coba lagi — ulangi dulu kata di bawah ini.")}
              </p>
            )}
            <p className="mt-4 text-[15px] font-bold">
              {t("Benar")} {benar.length} · {t("Perlu diulang")} {salah.length}
              {total > 0 && <> · {t("Akurasi")} {Math.round((benar.length / total) * 100)}%</>}
            </p>
            {salah.length > 0 && (
              <ul className="mt-5 space-y-2 text-left">
                {salah.map((w) => (
                  <li key={kunci(w)} className="flex items-center gap-3 rounded-2xl px-4 py-2.5" style={{ backgroundColor: CARD }}>
                    <span className="min-w-0 flex-1">
                      <b className="block text-[15px]">{w.word}{w.translit ? <span className="ml-2 text-[13px] font-medium italic" style={{ color: "#7FE0E0" }}>{w.translit}</span> : null}</b>
                      <span className="block text-[13px]" style={{ color: SUB }}>{w.meaning}</span>
                    </span>
                    <button onClick={() => void speakText(w.word, w.langCode)} aria-label={`${t("Dengar")} ${w.word}`} className="shrink-0 rounded-full p-2 hover:bg-white/10">
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex gap-3">
              <button onClick={mulai} className="flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-bold hover:opacity-90" style={{ backgroundColor: TEAL_DARK }}>
                <RotateCcw className="h-4 w-4" /> {t("Main lagi")}
              </button>
              <button onClick={onExit} className="flex-1 rounded-2xl py-3.5 text-[15px] font-bold hover:bg-white/10" style={{ border: `1px solid ${BORDER}` }}>
                {t("Selesai")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Arena ───────────────────────────────────────────────────────────────────
// Siswa di KIRI: posisi positif menggeser tali (dan semua orang) ke kiri.
function Orang({ x, warna, arah }: { x: number; warna: string; arah: 1 | -1 }) {
  return (
    <g transform={`translate(${x} 0) scale(${arah} 1)`} stroke={warna} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx={-17} cy={36} r={9} fill={warna} stroke="none" />
      <path d="M-13 50 L-3 82" />
      <path d="M-11 56 L6 65 L20 64" />
      <path d="M-3 82 L10 94 L14 112" />
      <path d="M-3 82 L-2 100 L6 113" />
    </g>
  );
}

function Arena({ posisi, t }: { posisi: number; t: (s: string) => string }) {
  const geser = -posisi * 70;
  return (
    <div className="w-full shrink-0">
      <div className="flex justify-between text-[13px] font-extrabold">
        <span style={{ color: "#5EEAD4" }}>{t("Kamu")}</span>
        <span style={{ color: ORANGE }}>{t("Komputer")}</span>
      </div>
      <svg viewBox="0 0 600 128" className="mt-1 block w-full" role="img" aria-label={t("Tarik Tambang")}>
        <rect x={0} y={114} width={600} height={4} rx={2} fill="rgba(255,255,255,0.14)" />
        {/* Garis menang kedua sisi + tengah */}
        <path d="M230 22V114" stroke="#5EEAD4" strokeWidth={2} strokeDasharray="5 6" />
        <path d="M370 22V114" stroke={ORANGE} strokeWidth={2} strokeDasharray="5 6" />
        <path d="M300 96V114" stroke="rgba(255,255,255,0.4)" strokeWidth={2} />
        <g style={{ transform: `translateX(${geser}px)`, transition: "transform 380ms cubic-bezier(.2,.9,.3,1)" }}>
          <path d="M88 64H512" stroke="#C9A36B" strokeWidth={5} strokeLinecap="round" />
          <path d="M300 64V88" stroke={RED} strokeWidth={5} strokeLinecap="round" />
          <circle cx={300} cy={64} r={7} fill={RED} />
          {[110, 160, 210].map((x) => <Orang key={x} x={x} warna="#2BB5B0" arah={1} />)}
          {[390, 440, 490].map((x) => <Orang key={x} x={x} warna={ORANGE} arah={-1} />)}
        </g>
      </svg>
    </div>
  );
}
