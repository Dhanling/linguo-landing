// [watch-word-deep-v1] Mode "Belajar Mendalami Kata" untuk player Watch & Learn.
//
// Kenapa route ini ada: tooltip kata hanya kasih arti singkat + analisa grammar
// (lewat Edge Function word-info yang dipakai bareng app mobile). Untuk mode layar
// penuh kita butuh yang lebih kaya — tingkat kesopanan (register), kapan dipakai,
// nuansa, dan perbandingan dengan kata mirip — plus tanya-jawab lanjutan bebas.
// Semua digenerate di sini (DeepSeek utama; cadangan Gemini → Groq → Claude) biar
// tak perlu ubah Edge Function bersama.
//
// Dua mode:
//   overview → JSON terstruktur (register + usage + nuance + similar + examples)
//   ask      → jawaban teks bebas atas pertanyaan lanjutan tentang kata itu
//
// Best-effort: balikin { error } / teks kosong saat gagal biar UI tetap jalan.

import { NextRequest, NextResponse, after } from "next/server";
import { batasLaju, ipPemanggil } from "@/lib/rateLimit"; // [audit9-ai-pagar-v1]
import { ambilCacheJson, kunciAi, simpanCacheJson } from "@/lib/aiCache"; // [ai-cache-bersama-v1]

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// [word-deep-deepseek-first-v1] Lapis PERTAMA sejak 23 Agu 2026. Alasannya dua:
// (a) biaya — per 1000 analisa kata ongkosnya jauh di bawah Gemini/Claude, dan
// (b) tagihannya kantong TERPISAH dari Gemini, Groq, maupun Anthropic, jadi ia
// tak ikut tumbang saat kredit prepaid Gemini habis — persis insiden 23 Agu 2026
// (semua model Gemini 429 "prepayment credits are depleted" → drawer analisa kata
// mati total, "Gagal memuat materi"). API-nya ala OpenAI, jadi bentuk panggilannya
// sama dengan Groq di bawah. Model bawaan `deepseek-chat` (alias; per Agu 2026
// dilayani deepseek-v4-flash) — bisa ditimpa lewat env DEEPSEEK_MODEL.
// ⚠️ Tanpa DEEPSEEK_API_KEY di Vercel, lapis ini dilewati DIAM-DIAM dan rantainya
// balik seperti sebelumnya (Gemini → Groq → Claude).
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || "";
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || "deepseek-chat";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
// Rantai model fallback. Kuota free-tier Gemini dihitung PER-MODEL per hari
// (limit ~10k/model). Saat model utama kena 429 RESOURCE_EXHAUSTED (mentok
// harian) — gejalanya drawer "Gagal memuat materi" — kita jatuh ke model
// berikutnya yang punya jatah harian sendiri, jadi fitur tetap hidup.
// (gemini-2.0-flash & 2.0-flash-lite kini "no longer available" → 404, jadi tak
// dipakai sebagai cadangan; gemini-flash-lite-latest auto-ikut model lite terbaru.)
const MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-lite-latest"];

// [word-deep-claude-fallback-v1] Cadangan LINTAS-PROVIDER. Rantai MODELS di atas
// TIDAK menolong saat kuota Gemini habis seakun: kuota harian per-model boleh beda,
// tapi saldo/prepaid-credit dipakai bareng — insiden 1 Agu 2026 semua model balas
// 429 sekaligus ("quota exceeded" + "prepayment credits are depleted"), jadi drawer
// analisa kata & kalimat mati total ("Gagal memuat materi"). Claude jadi jaring
// terakhir: kunci ANTHROPIC_API_KEY sudah ada di Vercel (dipakai chat Ling &
// Lingbook), akun terpisah, jadi tak ikut tumbang. Pola sama dgn lib/translit-gemini.
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";
const CLAUDE_MODEL = "claude-haiku-4-5";

// [word-deep-groq-tier-v1] Lapis TENGAH: model open-weight lewat Groq. Alasannya
// biaya — Claude dipakai sebagai satu-satunya cadangan bikin ongkos melonjak saat
// Gemini habis (~Rp77rb per 1000 analisa vs ~Rp10rb di sini), padahal kerjanya
// cuma mengarang JSON terstruktur. `openai/gpt-oss-120b` sudah dipakai produksi di
// linguo-app (transcript-worker), jadi model & kuncinya terbukti. Akun Groq
// TERPISAH dari Gemini, jadi tak ikut tumbang saat kuota Gemini mentok.
// ⚠️ Groq pernah men-deprecate model diam-diam (llama-3.3-70b) → makanya Claude
// TETAP dipertahankan sebagai jaring terakhir di bawah ini.
const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
const GROQ_MODEL = "openai/gpt-oss-120b";
// Hanya seri 2.5+/3 (dan alias *-latest yang menunjuk ke sana) yang menerima
// thinkingConfig; model 2.0 akan 400 kalau dikirim.
function supportsThinking(model: string): boolean {
  return (
    model.startsWith("gemini-2.5") ||
    model.startsWith("gemini-3") ||
    model.endsWith("-latest")
  );
}
// Bahasa penjelasan default (saat klien tak mengirim baseCode) — pengguna Linguo
// berbahasa Indonesia. Kalau baseCode dikirim (bahasa terjemahan pilihan pengguna),
// materi & jawaban ditulis dalam bahasa itu (lihat `explanationLanguage` di bawah).
const DEFAULT_EXPLANATION_LANGUAGE = "Indonesian";

// Nama Inggris tiap bahasa — dimasukkan langsung ke prompt ("... in French").
const ENGLISH_NAME: Record<string, string> = {
  en: "English", ja: "Japanese", ko: "Korean", zh: "Chinese", es: "Spanish",
  fr: "French", de: "German", it: "Italian", pt: "Portuguese", nl: "Dutch",
  ru: "Russian", ar: "Arabic", tr: "Turkish", th: "Thai", vi: "Vietnamese",
  hi: "Hindi", he: "Hebrew", fa: "Persian", el: "Greek", ka: "Georgian",
  sv: "Swedish", no: "Norwegian", da: "Danish", fi: "Finnish", pl: "Polish",
  cs: "Czech", hu: "Hungarian", ro: "Romanian", bg: "Bulgarian", uk: "Ukrainian",
  is: "Icelandic", id: "Indonesian", jv: "Javanese", su: "Sundanese",
  fil: "Filipino", km: "Khmer", lo: "Lao", my: "Burmese", ur: "Urdu",
  sw: "Swahili", am: "Amharic", hy: "Armenian",
};

const NON_LATIN = new Set([
  "ja", "ko", "zh", "ar", "ru", "hi", "th", "he", "fa", "el", "ka", "bg", "uk",
  "km", "lo", "my", "ur", "am", "hy",
]);

// Perbaiki JSON dari model yang lupa meng-escape newline/tab MENTAH di dalam
// nilai string — kasus paling sering saat model menyisipkan tabel markdown ke
// field "answer" (baris baru asli bikin JSON.parse gagal, lalu seluruh blob
// {"answer":...,"followups":...} bocor mentah ke gelembung chat). Kita jalan per
// karakter dan hanya meng-escape kontrol saat sedang berada DI DALAM string,
// supaya newline struktural antar-token JSON tak ikut dirusak.
function repairJson(raw: string): string {
  let out = "";
  let inStr = false;
  let esc = false;
  for (const ch of raw) {
    if (esc) {
      out += ch;
      esc = false;
      continue;
    }
    if (ch === "\\") {
      out += ch;
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      out += ch;
      continue;
    }
    if (inStr) {
      if (ch === "\n") { out += "\\n"; continue; }
      if (ch === "\r") { out += "\\r"; continue; }
      if (ch === "\t") { out += "\\t"; continue; }
    }
    out += ch;
  }
  return out;
}

// Parse JSON longgar: coba apa adanya dulu, lalu perbaiki kontrol mentah dalam
// string. Balikin null kalau tetap gagal.
function parseJsonLoose(raw: string): Record<string, unknown> | null {
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    try {
      return JSON.parse(repairJson(raw)) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}

// Satu panggilan generateContent ke SATU model. Balikin teks (atau "" saat
// gagal — termasuk 429 kuota harian, yang jadi sinyal untuk coba model berikut).
async function callModel(model: string, prompt: string, json: boolean): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        ...(json ? { responseMimeType: "application/json" } : {}),
        ...(supportsThinking(model) ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      },
    }),
  });
  if (!res.ok) return "";
  const data = await res.json();
  return (
    data?.candidates?.[0]?.content?.parts
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ?.map((p: any) => (typeof p?.text === "string" ? p.text : ""))
      .join("") ?? ""
  );
}

// [word-deep-claude-fallback-v1] Saat kuota Gemini habis, KETIGA model balas 429 dan
// itu bertahan berjam-jam (reset harian / isi ulang saldo). Tanpa penanda, tiap
// permintaan tetap mengetuk 3 model dulu (3 round-trip sia-sia) sebelum jatuh ke
// Claude — drawer terasa lelet padahal cadangannya sehat. Begitu satu putaran Gemini
// gagal total, lewati Gemini sementara di instance ini.
const GEMINI_COOLDOWN_MS = 10 * 60 * 1000;
let geminiCooldownUntil = 0;

// Coba tiap model di MODELS berurutan sampai ada yang membalas teks non-kosong.
// Jadi saat model utama mentok kuota harian (429 → ""), fitur tetap jalan lewat
// model cadangan yang punya jatah harian sendiri. Balikin "" hanya bila semua habis.
async function callGemini(prompt: string, json: boolean): Promise<string> {
  if (!GEMINI_API_KEY || Date.now() < geminiCooldownUntil) return "";
  for (const model of MODELS) {
    try {
      const text = await callModel(model, prompt, json);
      if (text.trim()) {
        geminiCooldownUntil = 0;
        return text;
      }
    } catch {
      /* coba model berikutnya */
    }
  }
  geminiCooldownUntil = Date.now() + GEMINI_COOLDOWN_MS;
  return "";
}

// [word-deep-deepseek-first-v1] Panggilan DeepSeek (API ala OpenAI). Kontraknya SAMA
// dengan jalur lain — balikin teks mentah (JSON mentah saat json=true) — jadi parser di
// bawah tak perlu tahu siapa yang menjawab. Dikasih batas waktu 20 dtk sendiri: route ini
// maxDuration 30, dan kalau DeepSeek menggantung, lapis cadangan tak akan kebagian
// giliran sebelum Vercel memutus permintaan (gejalanya sama: "Gagal memuat materi").
async function callDeepSeek(prompt: string, json: boolean): Promise<string> {
  if (!DEEPSEEK_API_KEY) return "";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20_000);
  try {
    const res = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        "Content-Type": "application/json",
      },
      signal: ctrl.signal,
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        temperature: 0.4,
        max_tokens: 4000,
        messages: [
          {
            role: "system",
            content:
              "You are a language tutor API. Reply with ONLY the JSON object requested — " +
              "no prose, no explanation, no markdown fences.",
          },
          { role: "user", content: prompt },
        ],
        ...(json ? { response_format: { type: "json_object" } } : {}),
      }),
    });
    if (!res.ok) return "";
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return typeof text === "string" ? text : "";
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}

// [word-deep-groq-tier-v1] Lapis tengah: Groq (API ala OpenAI). Sama seperti jalur
// lain, balikin teks mentah — parser di bawah tak peduli asalnya. Mode JSON dipakai
// saat json=true; prompt kita sudah menyebut "Return ONLY a JSON object" (syarat
// json_object di API ala OpenAI).
async function callGroq(prompt: string, json: boolean): Promise<string> {
  if (!GROQ_API_KEY) return "";
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.4,
        max_completion_tokens: 4000,
        messages: [
          {
            role: "system",
            content:
              "You are a language tutor API. Reply with ONLY the JSON object requested — " +
              "no prose, no explanation, no markdown fences.",
          },
          { role: "user", content: prompt },
        ],
        ...(json ? { response_format: { type: "json_object" } } : {}),
      }),
    });
    if (!res.ok) return "";
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return typeof text === "string" ? text : "";
  } catch {
    return "";
  }
}

// [word-deep-claude-fallback-v1] Jaring terakhir: Claude (Messages API). Kontraknya
// SAMA dengan jalur Gemini — balas teks (JSON mentah saat json=true) — jadi semua
// parser di bawah tak perlu tahu jawabannya datang dari provider yang mana.
async function callClaude(prompt: string, json: boolean): Promise<string> {
  if (!ANTHROPIC_API_KEY) return "";
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        // Kartu analisa kata bisa panjang (tabel konjugasi 6-8 baris + contoh).
        max_tokens: 4000,
        ...(json
          ? {
              system:
                "You are a language tutor API. Reply with ONLY the JSON object requested — " +
                "no prose, no explanation, no markdown fences.",
            }
          : {}),
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) return "";
    const data = await res.json();
    return Array.isArray(data?.content)
      ? data.content
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((b: any) => (b?.type === "text" && typeof b.text === "string" ? b.text : ""))
          .join("")
      : "";
  } catch {
    return "";
  }
}

// Satu pintu untuk semua pemanggil, EMPAT lapis lintas-akun:
// DeepSeek (utama, termurah) → Gemini → Groq/open-weight → Claude (jaring terakhir).
// Tiap lapis baru dicoba kalau lapis di atasnya balik kosong, jadi satu penyedia
// tumbang tak lagi mematikan drawer analisa kata/kalimat.
async function generate(prompt: string, json: boolean): Promise<string> {
  return (
    (await callDeepSeek(prompt, json)) ||
    (await callGemini(prompt, json)) ||
    (await callGroq(prompt, json)) ||
    (await callClaude(prompt, json))
  );
}

// Prompt tanya-jawab lanjutan bebas — dipakai baik untuk KATA maupun KALIMAT.
// `subject` = kalimat pembuka yang menyebut apa yang sedang dipelajari (kata vs
// kalimat); sisanya (aturan gaya jawaban, tabel, «guillemets», 3 usulan lanjutan)
// identik supaya kedua jalur konsisten.
function buildAskPrompt(opts: {
  language: string;
  explanationLanguage: string;
  nonLatin: boolean;
  subject: string;
  question: string;
}): string {
  const { language, explanationLanguage, nonLatin, subject, question } = opts;
  // Sapaan netral & santai: pakai "kamu", JANGAN "Anda" (khusus penjelasan
  // Indonesia). Sisi klien menyorot kata target dengan warna, jadi model tak
  // perlu—dan tak boleh—menaruh «guillemets» di sekitar arti/kata bahasa penjelasan.
  const idAddress =
    explanationLanguage === "Indonesian"
      ? `Address the learner as "kamu" (neutral, friendly) — NEVER "Anda". `
      : "";
  // Usulan lanjutan sering menyisipkan kata bahasa target dalam «guillemets».
  // Untuk bahasa non-Latin (mis. Arab) minta "tl": bacaan Latin kata target
  // itu saja, biar chip bisa menampilkan transliterasi di bawah pertanyaan.
  const followupSpec = nonLatin
    ? `each an object { "q": a SHORT question in ${explanationLanguage} (max ~9 words) ` +
      `that wraps any cited ${language} word in «guillemets», "tl": the Latin phonetic ` +
      `reading of ONLY the ${language} (non-Latin) words inside «guillemets» in "q", in order ` +
      `(empty string if none) }`
    : `each a SHORT question in ${explanationLanguage} (max ~9 words)`;
  const followupShape = nonLatin
    ? `[{"q":"...","tl":"..."}, {"q":"...","tl":"..."}, {"q":"...","tl":"..."}]`
    : `["...", "...", "..."]`;
  return (
    `You are a warm, concise ${language} tutor helping a learner whose language is ${explanationLanguage}. ` +
    `${subject} ` +
    `${idAddress}` +
    `Answer their question in ${explanationLanguage}, clearly and briefly ` +
    `(2-4 short paragraphs max). Do NOT open with a greeting or filler ` +
    `("Halo", "Tentu", "Pertanyaan bagus", "Great question", etc.) — start ` +
    `immediately with the substance, straight to the point. ` +
    `Use concrete examples when helpful. When you cite a ` +
    `${language} word or phrase, wrap ONLY that ${language} word/phrase in «guillemets» ` +
    `(the app renders it in a highlight color) and put its meaning right after in plain ` +
    `parentheses. NEVER wrap ${explanationLanguage} words, meanings, or anything else in ` +
    `«guillemets» — they are reserved strictly for ${language} target text.` +
    `${nonLatin ? " Include Latin readings for non-Latin script." : ""} ` +
    `When the answer is naturally tabular — e.g. comparing forms, listing the tenses/` +
    `moods/aspects, a conjugation paradigm, or several items each with a few attributes — ` +
    `present THAT part as a GitHub-style markdown pipe table: a header row "| Column | Column |", ` +
    `a separator row "|---|---|", then the data rows. Precede the table with one short prose ` +
    `sentence. Use a table ONLY when it genuinely aids understanding; otherwise plain prose. ` +
    `Keep tables compact (2-4 columns). You may still wrap ${language} words in «guillemets» ` +
    `inside cells. No markdown headings. ALSO propose exactly 3 natural follow-up questions the learner ` +
    `would likely ask NEXT — ${followupSpec}, ` +
    `directly related to THIS question and answer, without repeating them. ` +
    `If your answer introduced a grammatical term the learner may not know (e.g. a case, ` +
    `mood, aspect, gender), make ONE follow-up ask what that term means in the context of ` +
    `${language} — phrased in ${explanationLanguage}, naming the language (e.g. in Indonesian "Apa itu vokatif dalam bahasa Georgia?"). ` +
    `Return ONLY a JSON object: {"answer": "...", "followups": ${followupShape}}.` +
    `\n\nQuestion: ${question}`
  );
}

// Parse balasan Gemini mode ask → { answer, followups }. Toleran: JSON longgar,
// terima followups bentuk string[] (lama) maupun { q, tl }[] (baru), dan jangan
// bocorkan blob JSON rusak mentah-mentah ke gelembung chat.
function parseAsk(raw: string): { answer: string; followups: { q: string; tl?: string }[] } {
  const s = raw.indexOf("{");
  const e = raw.lastIndexOf("}");
  let answer = "";
  let followups: { q: string; tl?: string }[] = [];
  if (s !== -1 && e > s) {
    const parsed = parseJsonLoose(raw.slice(s, e + 1));
    if (parsed) {
      answer = typeof parsed.answer === "string" ? parsed.answer.trim() : "";
      followups = Array.isArray(parsed.followups)
        ? (parsed.followups as unknown[])
            .map((it) => {
              if (typeof it === "string") return { q: it.trim(), tl: "" };
              const o = it as Record<string, unknown>;
              return {
                q: typeof o?.q === "string" ? o.q.trim() : "",
                tl: typeof o?.tl === "string" ? o.tl.trim() : "",
              };
            })
            .filter((it) => it.q)
            .slice(0, 3)
        : [];
    }
  }
  // Kalau JSON tetap gagal: pakai teks mentah HANYA bila ia bukan blob JSON
  // (kalau diawali "{" berarti JSON rusak — jangan bocorkan mentah ke chat).
  if (!answer) {
    const t = raw.trim();
    answer = t.startsWith("{") ? "Maaf, jawaban gagal dimuat. Coba tanya lagi." : t;
  }
  return { answer, followups };
}

export async function POST(req: NextRequest) {
  try {
    // [audit9-ai-pagar-v1] LLM dijatah per IP.
    if (!(await batasLaju(`word-deep:${ipPemanggil(req.headers)}`, 3600, 200))) {
      return NextResponse.json({ error: "Terlalu banyak permintaan — coba lagi nanti." }, { status: 429 });
    }
    // [word-deep-claude-fallback-v1] Cukup SALAH SATU provider terpasang — dulu
    // gerbang ini cuma cek kunci Gemini, jadi cadangan tak akan pernah kebagian
    // giliran kalau kunci Gemini hilang/dicabut.
    if (!DEEPSEEK_API_KEY && !GEMINI_API_KEY && !GROQ_API_KEY && !ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: "not_configured" }, { status: 200 });
    }

    const body = await req.json().catch(() => ({}));
    const word = typeof body?.word === "string" ? body.word.trim().slice(0, 120) : "";
    const sentence = typeof body?.sentence === "string" ? body.sentence.trim().slice(0, 500) : "";
    const langCode = typeof body?.langCode === "string" ? body.langCode : "en";
    const mode = body?.mode === "ask" ? "ask" : "overview";
    // [watch-sentence-study-v1] `kind: "sentence"` → subjeknya SATU KALIMAT utuh
    // (dari tombol AI melayang: analisa kalimat yang sedang tayang di video), bukan
    // satu kata. Ditangani terpisah lalu return; sisanya = jalur kata seperti biasa.
    const kind = body?.kind === "sentence" ? "sentence" : "word";

    // [ai-cache-bersama-v1] Kata/kalimat yang sama diketuk banyak siswa → jawaban
    // dipakai bersama. Kuncinya = PROMPT LENGKAP (memuat kata, kalimat, bahasa,
    // pertanyaan, dan seluruh instruksi), jadi mengubah prompt otomatis membuat
    // cache lama tak terpakai — tak ada nomor versi yang harus diingat.
    // Disimpan HANYA jawaban yang jadi (lihat `kirim`).
    const cacheHit = (data: Record<string, unknown>) =>
      NextResponse.json(data, { headers: { "x-ai-cache": "hit" } });
    const kirim = (jalur: string, data: Record<string, unknown>, layak: boolean) => {
      if (layak) after(() => simpanCacheJson(jalur, data));
      return NextResponse.json(data);
    };
    const askLayak = (a: { answer: string }) =>
      !!a.answer && !a.answer.startsWith("Maaf, jawaban gagal");

    const language = ENGLISH_NAME[langCode] ?? ENGLISH_NAME[langCode.split("-")[0]] ?? "English";
    // Bahasa penjelasan = bahasa terjemahan pilihan pengguna (baseCode). Mis. belajar
    // Indonesia dgn terjemahan Inggris → penjelasan drawer dalam bahasa Inggris.
    // Tanpa baseCode → default Indonesia (perilaku lama).
    const baseCode = typeof body?.baseCode === "string" ? body.baseCode : "";
    const explanationLanguage =
      ENGLISH_NAME[baseCode] ?? ENGLISH_NAME[baseCode.split("-")[0]] ?? DEFAULT_EXPLANATION_LANGUAGE;
    const nonLatin = NON_LATIN.has(langCode) || NON_LATIN.has(langCode.split("-")[0]);
    // Sapaan netral utk penjelasan Indonesia: "kamu", bukan "Anda".
    const idAddress =
      explanationLanguage === "Indonesian"
        ? ` Address the learner as "kamu" (neutral, friendly) — NEVER "Anda".`
        : "";

    // ── Kalimat: analisa kalimat utuh + tanya-jawab lanjutan ─────────────────
    if (kind === "sentence") {
      if (!sentence) return NextResponse.json({ error: "no_sentence" }, { status: 200 });

      if (mode === "ask") {
        const question = typeof body?.question === "string" ? body.question.trim().slice(0, 400) : "";
        if (!question) return NextResponse.json({ answer: "", followups: [] }, { status: 200 });
        const prompt = buildAskPrompt({
          language,
          explanationLanguage,
          nonLatin,
          subject: `The learner is studying this ${language} sentence: "${sentence}".`,
          question,
        });
        const jalurCache = kunciAi("word-deep", [prompt]);
        const tersimpan = await ambilCacheJson<Record<string, unknown>>(jalurCache);
        if (tersimpan) return cacheHit(tersimpan);
        const raw = await generate(prompt, true);
        const hasil = parseAsk(raw);
        return kirim(jalurCache, hasil, askLayak(hasil));
      }

      // overview: kartu analisa kalimat (arti, struktur/tata bahasa, nada, pecahan).
      const translitHint = nonLatin
        ? ` For every ${language} chunk, ALSO give its Latin phonetic reading in a "tl" field.`
        : "";
      const prompt =
        `You are a concise ${language} tutor for a learner whose language is ${explanationLanguage}. Analyze this ` +
        `${language} sentence: "${sentence}". Return ONLY a JSON object, all explanatory text ` +
        `in ${explanationLanguage}, with this exact shape:\n` +
        `{\n` +
        `  "translation": a natural ${explanationLanguage} translation of the whole sentence,\n` +
        `  "literal": a more literal word-order gloss in ${explanationLanguage} ONLY if it usefully differs from the natural translation, else empty string,\n` +
        `  "grammar": 1-3 short sentences in ${explanationLanguage} explaining the sentence's structure (word order, particles, tense/aspect, key constructions),\n` +
        `  "tone": one short ${explanationLanguage} sentence on the tone/register/politeness of the whole sentence (empty string if plain/neutral),\n` +
        // [watch-sentence-contextual-v1] Terjemahan kontekstual: bagaimana kalimat ini
        // SEBENARNYA dipakai orang di situasi ini — beda dari terjemahan netral di
        // header (mis. "ahí tiré la ficha" → "di situ aku baru ngeh", bukan "di sana
        // saya melempar kepingan"). `contextNote` menjelaskan KENAPA beda.
        `  "contextual": how a native ${explanationLanguage} speaker would actually say this in the same situation — natural, idiomatic, spoken register, NOT word-for-word. Empty string ONLY if it would be identical to "translation",\n` +
        `  "contextNote": one short ${explanationLanguage} sentence on WHY it lands that way (idiom, ellipsis, implied subject, spoken shorthand, cultural reference). Empty string if "contextual" is empty,\n` +
        // Idiom/ungkapan/slang yang benar-benar ADA di kalimat ini — jangan mengarang.
        `  "idioms": array (0-3) of idioms, fixed expressions, phrasal verbs, or slang that ACTUALLY occur in this sentence, each { "phrase": the ${language} expression exactly as it appears,${nonLatin ? ' "tl": its Latin reading,' : ""} "literal": its word-for-word ${explanationLanguage} reading, "meaning": what it REALLY means in ${explanationLanguage}, "note": one short ${explanationLanguage} sentence on when/how it is used (empty string if obvious) }. Return an EMPTY array if the sentence is plain literal language — NEVER invent an idiom,\n` +
        `  "chunks": array of the sentence's meaningful parts IN ORDER, each { "part": the ${language} chunk (a word or short phrase),${nonLatin ? ' "tl": its Latin reading,' : ""} "role": a SHORT ${explanationLanguage} grammatical role label (e.g. "subjek", "kata kerja", "objek", "partikel", "keterangan"), "gloss": its ${explanationLanguage} meaning },\n` +
        `  "terms": array (0-4) of grammatical terms in ${explanationLanguage} you used that a beginner may not know (e.g. "partikel", "kata bantu", "kala lampau"); empty array if none,\n` +
        // [watch-sentence-followup-grammar-v1] Chip pertanyaan lanjutan HARUS lahir
        // dari tata bahasa kalimat INI (konstruksi/pola/tensesnya), bukan basa-basi
        // generik — mis. untuk "Antes de irme…": "Ajarin pakai 'antes de' + infinitif"
        // atau "Gimana cara bilang 'sebelum' dan 'setelah'?". Maksimal 3 biar ringkas.
        `  "followups": array of EXACTLY 3 short follow-up questions in ${explanationLanguage} that a learner would tap next. Each MUST target a concrete grammar point that actually occurs in THIS sentence — the specific construction/pattern (quote the ${language} words in it), the tense/aspect used, the particle/preposition used, or how to express that same function in general. Phrase them as a learner talking to a tutor (e.g. "Ajarin cara pakai «...»", "Gimana cara bilang ... dalam bahasa ${language}?", "Kapan pakai ...?"). NEVER generic questions like "jelaskan tata bahasanya lebih dalam" or "buat contoh kalimat mirip"\n` +
        `}` + translitHint + idAddress + ` No markdown, no commentary outside the JSON.`;
      const jalurCache = kunciAi("word-deep", [prompt]);
      const tersimpan = await ambilCacheJson<Record<string, unknown>>(jalurCache);
      if (tersimpan) return cacheHit(tersimpan);
      const raw = await generate(prompt, true);
      const s = raw.indexOf("{");
      const e = raw.lastIndexOf("}");
      if (s === -1 || e === -1 || e < s) {
        return NextResponse.json({ error: "parse_failed" }, { status: 200 });
      }
      const parsed = parseJsonLoose(raw.slice(s, e + 1));
      if (!parsed) {
        return NextResponse.json({ error: "parse_failed" }, { status: 200 });
      }
      const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
      const chunks = Array.isArray(parsed.chunks)
        ? (parsed.chunks as unknown[])
            .map((it) => {
              const o = it as Record<string, unknown>;
              return { part: str(o.part), tl: str(o.tl), role: str(o.role), gloss: str(o.gloss) };
            })
            .filter((it) => it.part && it.gloss)
            .slice(0, 24)
        : [];
      // [watch-sentence-contextual-v1] Idiom hanya diterima kalau frasa + maknanya ada.
      const idioms = Array.isArray(parsed.idioms)
        ? (parsed.idioms as unknown[])
            .map((it) => {
              const o = it as Record<string, unknown>;
              return {
                phrase: str(o.phrase),
                tl: str(o.tl),
                literal: str(o.literal),
                meaning: str(o.meaning),
                note: str(o.note),
              };
            })
            .filter((it) => it.phrase && it.meaning)
            .slice(0, 3)
        : [];
      const terms = Array.isArray(parsed.terms)
        ? (parsed.terms as unknown[])
            .map((t) => str(t))
            .filter((t) => t.length > 0 && t.length <= 40)
            .slice(0, 4)
        : [];
      // Chip lanjutan yang nyambung ke grammar kalimat ini (maks 3).
      const followups = Array.isArray(parsed.followups)
        ? (parsed.followups as unknown[])
            .map((it) => (typeof it === "string" ? str(it) : str((it as Record<string, unknown>)?.q)))
            .filter((q) => q.length > 0 && q.length <= 120)
            .slice(0, 3)
        : [];
      const hasilKalimat = {
        translation: str(parsed.translation),
        literal: str(parsed.literal),
        grammar: str(parsed.grammar),
        tone: str(parsed.tone),
        contextual: str(parsed.contextual),
        contextNote: str(parsed.contextNote),
        idioms,
        chunks,
        terms,
        followups,
      };
      return kirim(jalurCache, hasilKalimat, !!hasilKalimat.translation);
    }

    if (!word) return NextResponse.json({ error: "no_word" }, { status: 200 });

    const translitHint = nonLatin
      ? ` For every ${language} word or example, ALSO give its Latin phonetic reading in a "tl" field.`
      : "";
    const ctx = sentence ? ` It appears in this sentence: "${sentence}".` : "";

    // ── Mode ask: tanya-jawab lanjutan bebas ─────────────────────────────────
    // Balikin jawaban + 3 usulan pertanyaan lanjutan yang nyambung dengan
    // pertanyaan & jawaban ini (biar chip "Lanjutan" muncul lagi tiap giliran).
    if (mode === "ask") {
      const question = typeof body?.question === "string" ? body.question.trim().slice(0, 400) : "";
      if (!question) return NextResponse.json({ answer: "", followups: [] }, { status: 200 });
      const prompt = buildAskPrompt({
        language,
        explanationLanguage,
        nonLatin,
        subject: `The learner is studying the ${language} word "${word}".${ctx}`,
        question,
      });
      const jalurCache = kunciAi("word-deep", [prompt]);
      const tersimpan = await ambilCacheJson<Record<string, unknown>>(jalurCache);
      if (tersimpan) return cacheHit(tersimpan);
      const raw = await generate(prompt, true);
      const hasil = parseAsk(raw);
      return kirim(jalurCache, hasil, askLayak(hasil));
    }

    // ── Mode overview: kartu belajar terstruktur ─────────────────────────────
    const prompt =
      `You are a concise ${language} tutor for a learner whose language is ${explanationLanguage}. Analyze the ` +
      `${language} word "${word}".${ctx} Return ONLY a JSON object, all explanatory text ` +
      `in ${explanationLanguage}, with this exact shape:\n` +
      `{\n` +
      `  "register": one of "netral" | "formal" | "casual" | "vulgar" | "sopan",\n` +
      // [watch-word-drawer-slim-v1] "registerNote" & "nuance" tak lagi punya kartu
      // sendiri di drawer (tingkat kesopanan sudah jadi chip di header). Isinya
      // dilebur ke "usage" — satu kartu prosa, bukan tiga kartu yang saling mirip.
      `  "usage": 2-3 sentences on WHEN and HOW this word is typically used, ending with the feeling/connotation it carries if it has a notable one,\n` +
      `  "similar": array (0-3) of { "word": a similar/confusable ${language} word,${nonLatin ? ' "tl": its Latin reading,' : ""} "diff": one short sentence on how it differs from "${word}" },\n` +
      `  "examples": array (exactly 2) of { "target": a natural ${language} example sentence using "${word}",${nonLatin ? ' "tl": its Latin reading,' : ""} "gloss": its ${explanationLanguage} translation },\n` +
      `  "conjugation": include ONLY if "${word}" is a VERB, otherwise null. Object:\n` +
      `    { "caption": short ${explanationLanguage} label of the paradigm shown (e.g. the tense/aspect, like "Kala kini (present)"),\n` +
      `      "note": one short ${explanationLanguage} sentence about the base/dictionary form and what changes,\n` +
      `      "rows": array (the standard subject persons — saya, kamu, dia, kami, kalian, mereka — or the paradigm most useful for this verb) of\n` +
      `        { "label": the ${explanationLanguage} label for this form (the subject/person),\n` +
      `          "parts": ordered text segments that concatenate EXACTLY to the full ${language} conjugated form, WITH all spaces included inside the segment text so the pieces join into a naturally-spaced phrase (e.g. for English "I tethered" use [{"t":"I ","c":false},{"t":"tether","c":false},{"t":"ed","c":true}] — note the trailing space after the pronoun; NEVER let a subject word and the verb run together into one token; for reflexive verbs the reflexive pronoun is its own segment WITH its space, e.g. French "Nous nous inquiétons" → [{"t":"Nous ","c":false},{"t":"nous ","c":true},{"t":"inquiét","c":false},{"t":"ons","c":true}]). Each { "t": the segment text, "c": true ONLY for the segment(s) that CHANGE across the paradigm (the inflected prefix/suffix), false for the invariant stem and for any subject pronoun or space },\n` +
      `          "suffix": the changing affix(es) for this form as a short ${language} string (e.g. "-s"),${nonLatin ? ' "tl": Latin reading of the full form,' : ""} "gloss": short ${explanationLanguage} meaning of this form } },\n` +
      `  "terms": array (0-4) of grammatical terms in ${explanationLanguage} that you used above and that a beginner may not know (e.g. "vokatif", "nominatif", "aspek", "gender gramatikal"); empty array if none\n` +
      `}` + translitHint + idAddress + ` No markdown, no commentary outside the JSON.`;

    const jalurCache = kunciAi("word-deep", [prompt]);
    const tersimpan = await ambilCacheJson<Record<string, unknown>>(jalurCache);
    if (tersimpan) return cacheHit(tersimpan);
    const raw = await generate(prompt, true);
    const s = raw.indexOf("{");
    const e = raw.lastIndexOf("}");
    if (s === -1 || e === -1 || e < s) {
      return NextResponse.json({ error: "parse_failed" }, { status: 200 });
    }
    const parsed = parseJsonLoose(raw.slice(s, e + 1));
    if (!parsed) {
      return NextResponse.json({ error: "parse_failed" }, { status: 200 });
    }

    const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
    const similar = Array.isArray(parsed.similar)
      ? (parsed.similar as unknown[])
          .map((it) => {
            const o = it as Record<string, unknown>;
            return { word: str(o.word), tl: str(o.tl), diff: str(o.diff) };
          })
          .filter((it) => it.word && it.diff)
          .slice(0, 3)
      : [];
    const examples = Array.isArray(parsed.examples)
      ? (parsed.examples as unknown[])
          .map((it) => {
            const o = it as Record<string, unknown>;
            return { target: str(o.target), tl: str(o.tl), gloss: str(o.gloss) };
          })
          .filter((it) => it.target)
          .slice(0, 3)
      : [];

    // Tabel konjugasi — hanya untuk kata kerja (null kalau bukan). Tiap baris
    // membawa `parts` (segmen kata; `c:true` = bagian yang berubah/terkonjugasi)
    // supaya klien bisa mewarnai afiks yang berubah di dalam kata utuh.
    const co = parsed.conjugation as Record<string, unknown> | null | undefined;
    let conjugation: {
      caption: string;
      note: string;
      rows: { label: string; parts: { t: string; c: boolean }[]; suffix: string; tl: string; gloss: string }[];
    } | null = null;
    if (co && typeof co === "object" && Array.isArray(co.rows)) {
      const rows = (co.rows as unknown[])
        .map((r) => {
          const o = r as Record<string, unknown>;
          const parts = Array.isArray(o.parts)
            ? (o.parts as unknown[])
                .map((p) => {
                  const po = p as Record<string, unknown>;
                  return { t: str(po.t), c: po.c === true };
                })
                .filter((p) => p.t)
            : [];
          return { label: str(o.label), parts, suffix: str(o.suffix), tl: str(o.tl), gloss: str(o.gloss) };
        })
        .filter((r) => r.parts.length > 0)
        .slice(0, 8);
      if (rows.length) {
        conjugation = { caption: str(co.caption), note: str(co.note), rows };
      }
    }

    const terms = Array.isArray(parsed.terms)
      ? (parsed.terms as unknown[])
          .map((t) => str(t))
          .filter((t) => t.length > 0 && t.length <= 40)
          .slice(0, 4)
      : [];

    const hasilKata = {
      register: str(parsed.register).toLowerCase(),
      usage: str(parsed.usage),
      similar,
      examples,
      conjugation,
      terms,
    };
    return kirim(jalurCache, hasilKata, !!hasilKata.usage && examples.length > 0);
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 200 });
  }
}
