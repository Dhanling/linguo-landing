// [lingwords-kelas-otomatis-v1] Kosakata yang diajarkan di Linguo Meet → Lingwords siswa.
//
// SERVER SAJA (service role). Dirakit saat siswa membuka Lingwords dari jejak yang sudah
// tersimpan otomatis selama kelas, jadi pengajar tak perlu menekan apa pun dan sesi yang
// sudah lewat ikut terbawa:
//   • Lingnote `dari-pengajar` — kalimat/kata yang disematkan, opsi jawaban, pertanyaan
//     lanjutan, dan kata yang diklik pengajar. KALIMAT dipecah jadi kosakata lewat AI
//     (di-cache per potongan di bucket ai-cache); kata lepas sudah dibaca lingwords.ts.
//   • live_quiz_log — soal & jawaban benar kuis live.
//   • session_vocab — "Kata baru sesi ini" yang diisi pengajar.
//   • Slide — kosakata dek yang TAYANG lebih dari 5 menit (vc_session_devices
//     .ringkasan.materi). Dibuka sebentar lalu ditutup = tidak dihitung.
// Modul ini hanya MEMBACA; penyimpanan ke student_words lewat lingwords_sync milik siswa.

import { ambilCacheJson, kunciAi, simpanCacheJson } from "@/lib/aiCache";
import { serviceRest } from "@/lib/previewSession";
import { needsTranslit, toLangCode } from "@/lib/quiz/language";

export interface KataKelas {
  lang: string;
  word: string;
  meaning: string;
  translit?: string;
  note?: string;
  at: string;
}

export const MIN_DETIK_SLIDE = 5 * 60;
const VERSI_PROMPT = 1;
const KALIMAT_PER_POTONG = 25;
/** Potongan yang BELUM ada di cache, per panggilan. Sisanya dikerjakan panggilan berikutnya. */
const MAKS_AI = 8;

export interface Materi {
  at: string;
  jenis?: string;
  judul?: string;
  dek?: string;
  sesi?: number | null;
  /** Lama tayang (detik) — dicatat Meet sejak [vc-materi-durasi-v1]. */
  detik?: number;
}

/**
 * Materi yang tayang cukup lama dalam satu pertemuan (bisa beberapa baris perangkat kalau
 * pengajar masuk ulang). Dibuka berkali-kali → dijumlah. Jejak lama tanpa `detik`
 * diperkirakan dari jarak ke materi berikutnya / akhir kelas; tak ada penutup → tak dihitung.
 */
export function materiDiajarkan(baris: { ringkasan: { materi?: Materi[] } | null; ended_at: string | null }[]): Materi[] {
  const total = new Map<string, { m: Materi; detik: number }>();
  baris.forEach((b) => {
    const list = [...(Array.isArray(b.ringkasan?.materi) ? b.ringkasan!.materi! : [])].sort((x, y) => String(x.at).localeCompare(String(y.at)));
    list.forEach((m, i) => {
      if (m.jenis !== "dek" && m.jenis !== "kelas") return;
      let detik = m.detik;
      if (typeof detik !== "number") {
        const akhir = list[i + 1]?.at || b.ended_at;
        detik = akhir ? (new Date(akhir).getTime() - new Date(m.at).getTime()) / 1000 : 0;
      }
      if (!(detik > 0)) return;
      const k = `${m.jenis}|${m.dek || m.judul}|${m.sesi ?? ""}`;
      const ada = total.get(k);
      if (ada) ada.detik += detik;
      else total.set(k, { m, detik });
    });
  });
  return Array.from(total.values()).filter((x) => x.detik > MIN_DETIK_SLIDE).map((x) => x.m);
}

/** Kosakata slide `vocab`. "un băiat (m)" → "un băiat"; kalimat utuh dilewati. */
export function kataSlide(slides: unknown): { word: string; meaning: string; translit?: string }[] {
  if (!Array.isArray(slides)) return [];
  return slides
    .filter((s) => s?.type === "vocab" && Array.isArray(s.items))
    .flatMap((s) => s.items)
    .map((it: { term?: string; meaning?: string; translit?: string }) => ({
      word: String(it?.term || "").replace(/\s*\([^)]*\)\s*$/, "").trim(),
      meaning: String(it?.meaning || "").trim(),
      translit: String(it?.translit || "").trim() || undefined,
    }))
    .filter((k) => k.word && k.word.length <= 60 && k.word.split(/\s+/).length <= 4 && !/[.?!。？！]$/.test(k.word));
}

/** Baris Lingnote yang berupa kalimat/frasa (kata lepas sudah dibaca pengurai Lingwords). */
export function kalimatLingnote(md: string): { teks: string; arti: string }[] {
  return (md || "").split("\n").flatMap((l) => {
    const m = l.match(/^\s*[-*]\s+\*\*(.+?)\*\*\s*(?:\([^)]*\))?(.*)$/);
    const teks = m?.[1].trim() || "";
    const rapat = /[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f]/.test(teks);
    if (!teks || (rapat ? teks.length < 4 : !/\s/.test(teks))) return [];
    const dash = (m![2] || "").indexOf("—");
    return [{ teks: teks.slice(0, 300), arti: dash >= 0 ? m![2].slice(dash + 1).trim().slice(0, 300) : "" }];
  });
}

const SISTEM =
  "You build a vocabulary list from sentences used in a live language lesson for an Indonesian learner. " +
  "From the numbered lines, extract every distinct useful vocabulary item of the TARGET language: nouns, verbs, adjectives, " +
  "adverbs, pronouns, question words, numbers, prepositions, conjunctions and fixed expressions (max 4 words). " +
  "Give each in dictionary form (verbs as the infinitive or citation form, nouns as singular without article) in the target language's normal script. " +
  "Skip personal names, brand names, and any text that is Indonesian or English explanation rather than the target language. " +
  "Only include items whose word actually occurs (in any inflected form) in the lines. " +
  "m = short Indonesian meaning that fits the lesson context. t = romanization ONLY for non-Latin scripts, otherwise empty. " +
  'Reply with ONLY JSON: {"words":[{"w":"...","m":"...","t":"..."}]}';

type KataAi = { word: string; meaning: string; translit?: string };

export function uraiAi(teks: string): KataAi[] | null {
  const a = teks.indexOf("{");
  const b = teks.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  try {
    const p = JSON.parse(teks.slice(a, b + 1)) as { words?: { w?: unknown; m?: unknown; t?: unknown }[] };
    if (!Array.isArray(p.words)) return null;
    return p.words
      .map((x) => ({ word: String(x?.w || "").trim(), meaning: String(x?.m || "").trim().slice(0, 120), translit: String(x?.t || "").trim() || undefined }))
      .filter((x) => x.word && x.word.length <= 60 && x.word.split(/\s+/).length <= 4);
  } catch {
    return null;
  }
}

async function tanyaAi(user: string): Promise<KataAi[] | null> {
  const openai = async (url: string, key: string, model: string) => {
    const r = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model, max_tokens: 4000, temperature: 0, response_format: { type: "json_object" },
        messages: [{ role: "system", content: SISTEM }, { role: "user", content: user }],
      }),
      signal: AbortSignal.timeout(22_000),
    });
    if (!r.ok) throw new Error(`${model} ${r.status}`);
    return String((await r.json())?.choices?.[0]?.message?.content ?? "");
  };
  const gemini = async (key: string) => {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SISTEM }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 4000, responseMimeType: "application/json", thinkingConfig: { thinkingBudget: 0 } },
      }),
      signal: AbortSignal.timeout(22_000),
    });
    if (!r.ok) throw new Error(`gemini ${r.status}`);
    return String((await r.json())?.candidates?.[0]?.content?.parts?.[0]?.text ?? "");
  };
  const { DEEPSEEK_API_KEY: ds, GEMINI_API_KEY: gm } = process.env;
  const rantai = [
    ds && (() => openai("https://api.deepseek.com/chat/completions", ds, "deepseek-chat")),
    gm && (() => gemini(gm)),
  ].filter(Boolean) as (() => Promise<string>)[];
  for (const panggil of rantai) {
    try {
      const hasil = uraiAi(await panggil());
      if (hasil) return hasil;
    } catch (e) {
      console.warn("[kata-kelas]", String((e as Error)?.message || e).slice(0, 120));
    }
  }
  return null;
}

/** Slide dek siap pakai (dipublikasikan dashboard). Nama berkas dari jejak → disaring ketat. */
async function slideDek(dek: string, sesi: number): Promise<unknown> {
  const slug = dek.toLowerCase().replace("|", "-").replace(/\./g, "-");
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) return null;
  try {
    const r = await fetch(`https://teach.linguo.id/dek-silabus/${slug}.json`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    return r.ok ? ((await r.json()) as Record<string, unknown>)?.[String(sesi)] : null;
  } catch {
    return null;
  }
}

function slideKelas(content: unknown): unknown {
  try {
    const d = typeof content === "string" ? JSON.parse(content) : content;
    return Array.isArray(d) ? d : (d as { slides?: unknown })?.slides;
  } catch {
    return null;
  }
}

/** serviceRest berhalaman — plafon PostgREST 1.000 baris. */
async function semua<T>(path: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < 10_000; from += 1000) {
    const page = ((await serviceRest(path, { headers: { Range: `${from}-${from + 999}` } })) || []) as T[];
    out.push(...page);
    if (page.length < 1000) break;
  }
  return out;
}

async function perPotong<T>(ids: string[], path: (inList: string) => string): Promise<T[]> {
  const kel: string[][] = [];
  for (let i = 0; i < ids.length; i += 60) kel.push(ids.slice(i, i + 60));
  return (await Promise.all(kel.map((k) => semua<T>(path(k.join(",")))))).flat();
}

type Reg = { id: string; language: string | null };
type Jadwal = { id: string; registration_id: string; session_number: number | null; scheduled_at: string | null };
type Asal = { lang: string; note: string; at: string };

/** Semua kosakata kelas milik baris-baris siswa ini. `lanjut` = masih ada kalimat yang belum diolah. */
export async function kataKelasSiswa(studentIds: string[]): Promise<{ words: KataKelas[]; lanjut: boolean }> {
  const kosong = { words: [], lanjut: false };
  if (!studentIds.length) return kosong;
  const regs = (await semua<Reg>(`registrations?student_id=in.(${studentIds.join(",")})&archived_at=is.null&select=id,language&order=id`))
    .filter((r) => toLangCode(r.language));
  if (!regs.length) return kosong;
  const langReg = new Map(regs.map((r) => [r.id, toLangCode(r.language) as string]));
  const ids = regs.map((r) => r.id);

  const [jadwal, catatan, vocab, kuis] = await Promise.all([
    perPotong<Jadwal>(ids, (l) => `schedules?registration_id=in.(${l})&select=id,registration_id,session_number,scheduled_at&order=id`),
    perPotong<{ registration_id: string; session_number: number | null; content: string | null; created_at: string }>(ids, (l) =>
      `student_notes?registration_id=in.(${l})&student_id=in.(${studentIds.join(",")})&archived_at=is.null&tags=cs.{dari-pengajar}&select=registration_id,session_number,content,created_at&order=created_at.asc,id`),
    perPotong<{ registration_id: string; session_number: number | null; term: string; translit: string | null; meaning: string | null; created_at: string }>(ids, (l) =>
      `session_vocab?registration_id=in.(${l})&select=registration_id,session_number,term,translit,meaning,created_at&order=created_at.asc,id`),
    perPotong<{ registration_id: string; session_number: number | null; question: string | null; options: unknown; correct: number | null; updated_at: string }>(ids, (l) =>
      `live_quiz_log?registration_id=in.(${l})&select=registration_id,session_number,question,options,correct,updated_at&order=updated_at.asc,poll_id`),
  ]);
  const asal = (reg: string, sesi: number | null, at: string): Asal => ({ lang: langReg.get(reg)!, note: sesi ? `Sesi ${sesi}` : "", at });

  const out: KataKelas[] = [];

  // 1. Kata yang ditulis pengajar.
  vocab.forEach((v) => v.term?.trim() && out.push({ ...asal(v.registration_id, v.session_number, v.created_at), word: v.term.trim(), meaning: v.meaning || "", translit: v.translit || undefined }));

  // 2. Slide yang tayang > 5 menit.
  const ruang = new Map(jadwal.map((j) => [`sched-${j.id}`, j]));
  const perangkat = await perPotong<{ room_id: string; ringkasan: { materi?: Materi[] } | null; ended_at: string | null }>(
    Array.from(ruang.keys()), (l) => `vc_session_devices?room_id=in.(${l})&select=room_id,ringkasan,ended_at&order=id`);
  const perRuang = new Map<string, typeof perangkat>();
  perangkat.forEach((p) => perRuang.set(p.room_id, (perRuang.get(p.room_id) || []).concat(p)));
  const tayang = Array.from(perRuang).flatMap(([room, b]) => materiDiajarkan(b).map((m) => ({ m, j: ruang.get(room)! })));
  const adaKelas = tayang.some((x) => x.m.jenis === "kelas");
  const milikKelas = adaKelas
    ? await perPotong<{ registration_id: string; session_number: number | null; title: string | null; content: unknown }>(ids, (l) =>
        `class_materials?registration_id=in.(${l})&select=registration_id,session_number,title,content&order=id`)
    : [];
  await Promise.all(tayang.map(async ({ m, j }) => {
    const slides = m.jenis === "dek"
      ? m.dek && m.sesi != null ? await slideDek(m.dek, m.sesi) : null
      : slideKelas(milikKelas.find((c) => c.registration_id === j.registration_id && c.session_number === (m.sesi ?? null) && (!c.title || !m.judul || c.title === m.judul))?.content);
    const a = asal(j.registration_id, j.session_number, m.at);
    kataSlide(slides).forEach((k) => out.push({ ...a, ...k }));
  }));

  // 3. Kalimat sematan, jawaban, pertanyaan lanjutan & kuis live → kosakata lewat AI.
  const bahan = new Map<string, { a: Asal; baris: string[] }>();
  const tambah = (reg: string, sesi: number | null, at: string, baris: string[]) => {
    if (!baris.length) return;
    const k = `${reg}|${sesi ?? "-"}`;
    const ada = bahan.get(k) || { a: asal(reg, sesi, at), baris: [] };
    baris.forEach((b) => { if (!ada.baris.includes(b)) ada.baris.push(b); });
    bahan.set(k, ada);
  };
  catatan.forEach((c) => tambah(c.registration_id, c.session_number, c.created_at, kalimatLingnote(c.content || "").map((k) => k.teks + (k.arti ? ` — ${k.arti}` : ""))));
  kuis.forEach((q) => {
    const opsi = Array.isArray(q.options) && q.correct != null ? q.options[q.correct] : null;
    const benar = typeof opsi === "string" ? opsi : (opsi as { text?: string } | null)?.text;
    tambah(q.registration_id, q.session_number, q.updated_at, [[q.question, benar].filter(Boolean).join(" → ").replace(/\s+/g, " ").slice(0, 400)].filter(Boolean));
  });

  // Potongan berukuran tetap: catatan yang bertambah hanya mengolah ulang potongan terakhir.
  const potong = Array.from(bahan.values()).flatMap(({ a, baris }) => {
    const p: { a: Asal; user: string; kunci: string }[] = [];
    for (let i = 0; i < baris.length; i += KALIMAT_PER_POTONG) {
      const isi = baris.slice(i, i + KALIMAT_PER_POTONG);
      const user = `Target language code: ${a.lang}\n` + isi.map((b, n) => `${n + 1}. ${b}`).join("\n");
      p.push({ a, user, kunci: kunciAi("kata-kelas", [VERSI_PROMPT, user]) });
    }
    return p;
  });
  const hasil = await Promise.all(potong.map((p) => ambilCacheJson<KataAi[]>(p.kunci)));
  const belum = potong.map((_, i) => i).filter((i) => !hasil[i]);
  await Promise.all(belum.slice(0, MAKS_AI).map(async (i) => {
    const r = await tanyaAi(potong[i].user);
    if (!r) return;
    hasil[i] = r;
    await simpanCacheJson(potong[i].kunci, r);
  }));
  potong.forEach((p, i) => (hasil[i] || []).forEach((k) =>
    out.push({ ...p.a, ...k, translit: needsTranslit(p.a.lang) ? k.translit : undefined })));

  return { words: rapikan(out), lanjut: belum.length > MAKS_AI };
}

/** Buang kembar (paling awal menang) + "băiat" kalau "un băiat" sudah ada. */
export function rapikan(list: KataKelas[]): KataKelas[] {
  const map = new Map<string, KataKelas>();
  [...list].sort((a, b) => a.at.localeCompare(b.at)).forEach((k) => {
    const id = `${k.lang}::${k.word.toLowerCase()}`;
    const ada = map.get(id);
    if (!ada) map.set(id, { ...k });
    else {
      ada.meaning ||= k.meaning;
      ada.translit ||= k.translit;
    }
  });
  const berartikel = new Set<string>();
  map.forEach((k) => {
    const t = k.word.toLowerCase().split(/\s+/);
    if (t.length === 2 && t[0].length <= 3) berartikel.add(`${k.lang}::${t[1]}`);
  });
  return Array.from(map).filter(([id]) => !berartikel.has(id)).map(([, k]) => k);
}
