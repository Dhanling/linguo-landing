// [lingwords-v2] Tema kata untuk Peta Kata Lingwords (makanan, keluarga, …).
//
// Klien (src/lib/lingwordsTema.ts) mengirim kata yang belum punya tema di cache
// lokalnya. Rute ini:
//   1. menjawab dari tabel bersama word_themes (siswa lain sudah pernah menandai);
//   2. sisanya diklasifikasi AI SEKALIGUS satu batch (bukan per kata), lalu
//      disimpan ke word_themes lewat service role — kata yang sama tak pernah
//      ditanyakan dua kali ke AI.
// Tabel belum dibuat → tetap menjawab dari AI (klien menyimpannya di localStorage).
//
// [sesi-cukup] Untuk semua siswa yang login (bukan staf): cuma mengklasifikasi
// kata milik pemanggil, maks 120 kata per panggilan, dan hasilnya di-cache global.
// Urutan penyedia bisa digeser lewat env LINGWORDS_TEMA_ORDER (pola EBOOK_KATA_ORDER).
//
// [lingwords-kelas-kata-v1] body.jenis = "kelas" → kelas kata (benda/kerja/sifat/lainnya)
// untuk bar kartu Lingwords, cache bersama di tabel word_pos (kolom pos). Jawaban
// {pos:{…}} alih-alih {themes:{…}}. Tanpa jenis = tema seperti semula.

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { LW_POS_IDS, LW_THEME_IDS } from "@/lib/lingwordsTemaDaftar";
import { previewStudentId } from "@/lib/previewSession";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jbtgciepdmqxxcjflrxz.supabase.co";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || "";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";

type Penyedia = "deepseek" | "gemini" | "groq" | "claude";
const URUTAN_BAWAAN: Penyedia[] = ["deepseek", "gemini", "claude", "groq"];

function urutan(): Penyedia[] {
  const sah = new Set<string>(URUTAN_BAWAAN);
  const dari = (process.env.LINGWORDS_TEMA_ORDER || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s): s is Penyedia => sah.has(s));
  return dari.length ? dari : URUTAN_BAWAAN;
}

type Jenis = "tema" | "kelas";
const POTONG = 40; // kata per panggilan AI, dijalankan paralel

const SISTEM_KELAS =
  "You tag the part of speech of vocabulary saved by a language learner. " +
  `Allowed ids: ${LW_POS_IDS.join(", ")}. ` +
  "benda = noun (including proper nouns and noun phrases); kerja = verb (any form, including infinitives and conjugated forms); " +
  "sifat = adjective; lainnya = adverbs, pronouns, numbers, prepositions, conjunctions, particles, greetings, " +
  "interjections and multi-word expressions or sentences. Judge by the word in the given language, using the meaning to disambiguate. " +
  'Reply with ONLY a JSON object {"pos":{"1":"<id>","2":"<id>", ...}} keyed by the input line number, one id for every line.';

const SISTEM =
  "You sort vocabulary of a language learner into topic groups. " +
  `Allowed theme ids: ${LW_THEME_IDS.join(", ")}. ` +
  "Meaning of each id: makanan = food, drinks, cooking, eating; keluarga = family, people, body, professions as persons, pronouns for people; " +
  "angka_waktu = numbers, days, months, time, dates, frequency; transportasi = vehicles, travel, directions, places in a city; " +
  "rumah = house, rooms, furniture, household items; cuaca = weather, seasons, nature, animals, plants; " +
  "belanja = shopping, money, prices, clothes, colors, sizes; sekolah_kerja = school, study, office, work, tools, technology; " +
  "sapaan = greetings, polite phrases, fixed expressions, interjections; kata_umum = common verbs, adjectives, adverbs, " +
  "prepositions, conjunctions and grammar words that do not belong to a topic above; lainnya = anything else. " +
  "Prefer a concrete topic over kata_umum when the word clearly belongs to it. " +
  'Reply with ONLY a JSON object {"themes":{"1":"<id>","2":"<id>", ...}} keyed by the input line number, one id for every line.';

const pesan = (bahasa: string, kata: { word: string; meaning: string }[]) =>
  `Language code: ${bahasa}\n` + kata.map((k, i) => `${i + 1}. ${k.word}${k.meaning ? ` — ${k.meaning}` : ""}`).join("\n");

async function lewatOpenAICompat(endpoint: string, key: string, model: string, user: string, sistem: string): Promise<string> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      max_tokens: 2000,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: sistem },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`${model} ${res.status}`);
  const data = await res.json().catch(() => null);
  return String(data?.choices?.[0]?.message?.content ?? "");
}

async function lewatGemini(user: string, sistem: string): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sistem }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 2000, responseMimeType: "application/json", thinkingConfig: { thinkingBudget: 0 } },
      }),
      signal: AbortSignal.timeout(20_000),
    }
  );
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const data = await res.json().catch(() => null);
  return String(data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "");
}

async function lewatClaude(user: string, sistem: string): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-haiku-5-5",
      max_tokens: 2000,
      temperature: 0,
      system: sistem,
      messages: [{ role: "user", content: user }],
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`claude ${res.status}`);
  const data = await res.json().catch(() => null);
  return String(data?.content?.[0]?.text ?? "");
}

function urai(teks: string, n: number, jenis: Jenis): string[] | null {
  const a = teks.indexOf("{");
  const b = teks.lastIndexOf("}");
  if (a === -1 || b <= a) return null;
  try {
    const p = JSON.parse(teks.slice(a, b + 1)) as { themes?: unknown; pos?: unknown };
    const arr = jenis === "kelas" ? p.pos : p.themes;
    const ids: string[] = jenis === "kelas" ? LW_POS_IDS : LW_THEME_IDS;
    if (!arr || typeof arr !== "object") return null;
    if (Array.isArray(arr) && arr.length !== n) return null; // tanpa nomor, urutannya tak bisa dipercaya
    const nilai = Array.isArray(arr)
      ? arr
      : Array.from({ length: n }, (_, i) => (arr as Record<string, unknown>)[String(i + 1)]);
    // [lingwords-tema-nomor-v1] Baris yang terlewat AI = "" (dicoba lagi lain kali), bukan membuang semuanya.
    if (nilai.filter(Boolean).length < n * 0.7) return null;
    return nilai.map((x) => (!x ? "" : ids.includes(String(x)) ? String(x) : "lainnya"));
  } catch {
    return null;
  }
}

async function klasifikasi(bahasa: string, kata: { word: string; meaning: string }[], jenis: Jenis): Promise<string[]> {
  const user = pesan(bahasa, kata);
  const sistem = jenis === "kelas" ? SISTEM_KELAS : SISTEM;
  const galat: string[] = [];
  for (const p of urutan()) {
    try {
      let teks = "";
      if (p === "deepseek") {
        if (!DEEPSEEK_API_KEY) continue;
        teks = await lewatOpenAICompat("https://api.deepseek.com/chat/completions", DEEPSEEK_API_KEY, "deepseek-chat", user, sistem);
      } else if (p === "gemini") {
        if (!GEMINI_API_KEY) continue;
        teks = await lewatGemini(user, sistem);
      } else if (p === "claude") {
        if (!ANTHROPIC_API_KEY) continue;
        teks = await lewatClaude(user, sistem);
      } else {
        if (!GROQ_API_KEY) continue;
        teks = await lewatOpenAICompat("https://api.groq.com/openai/v1/chat/completions", GROQ_API_KEY, "llama-3.1-8b-instant", user, sistem);
      }
      const hasil = urai(teks, kata.length, jenis);
      if (hasil) return hasil;
      galat.push(`${p}: jawaban tak sesuai`);
    } catch (e) {
      galat.push(String((e as Error)?.message || e).slice(0, 120));
    }
  }
  throw new Error(galat.join(" | ") || "tak ada penyedia");
}

function admin() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return null;
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function POST(req: NextRequest) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  // Pratinjau POV staf: cookie pratinjau yang sah menggantikan login siswa. Yang ditulis cuma
  // cache bersama per kata, tak ada data siswa.
  const staf = !token && !!(await previewStudentId(req));
  if (!token && !staf) return NextResponse.json({ error: "harus login" }, { status: 401 });
  if (token) {
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: u, error: authErr } = await userClient.auth.getUser();
    if (authErr || !u.user) return NextResponse.json({ error: "sesi tidak sah" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { lang?: string; jenis?: string; words?: { word?: string; meaning?: string }[] };
  const jenis: Jenis = body.jenis === "kelas" ? "kelas" : "tema";
  const tabel = jenis === "kelas" ? "word_pos" : "word_themes";
  const kolom = jenis === "kelas" ? "pos" : "theme";
  const kunciJawab = jenis === "kelas" ? "pos" : "themes";
  const lang = String(body.lang || "").toLowerCase().trim().slice(0, 12);
  if (!/^[a-z-]{2,12}$/.test(lang)) return NextResponse.json({ error: "lang tidak sah" }, { status: 400 });
  const seen = new Set<string>();
  const kata = (Array.isArray(body.words) ? body.words : [])
    .map((w) => ({ word: String(w?.word || "").trim().slice(0, 80), meaning: String(w?.meaning || "").trim().slice(0, 80) }))
    .filter((w) => {
      const k = w.word.toLowerCase();
      if (!w.word || seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 120);
  if (!kata.length) return NextResponse.json({ [kunciJawab]: {} });

  const themes: Record<string, string> = {};
  const sb = admin();
  if (sb) {
    // Tabel word_pos belum dibuat → error diabaikan, semua jatuh ke AI.
    const { data } = await sb
      .from(tabel)
      .select(`word_key,${kolom}`)
      .eq("lang", lang)
      .in("word_key", kata.map((k) => k.word.toLowerCase()));
    ((data as Record<string, string>[] | null) || []).forEach((r) => (themes[r.word_key] = r[kolom]));
  }
  const belum = kata.filter((k) => !themes[k.word.toLowerCase()]);
  if (belum.length) {
    const hasil: string[] = new Array(belum.length).fill("");
    const potong: number[] = [];
    for (let i = 0; i < belum.length; i += POTONG) potong.push(i);
    const jadi = await Promise.allSettled(
      potong.map(async (i) => {
        const h = await klasifikasi(lang, belum.slice(i, i + POTONG), jenis);
        h.forEach((x, k) => (hasil[i + k] = x));
      })
    );
    const gagal = jadi.find((x): x is PromiseRejectedResult => x.status === "rejected");
    if (gagal && !hasil.some(Boolean)) {
      const e = gagal.reason;
      // Sebagian sudah terjawab dari cache → tetap dikirim; klien coba lagi lain kali.
      if (Object.keys(themes).length) return NextResponse.json({ [kunciJawab]: themes, partial: true });
      return NextResponse.json({ error: String((e as Error)?.message || e).slice(0, 300) }, { status: 502 });
    }
    const baris = belum
      .map((k, i) => ({ lang, word_key: k.word.toLowerCase(), [kolom]: hasil[i] }))
      .filter((b) => b[kolom]);
    belum.forEach((k, i) => { if (hasil[i]) themes[k.word.toLowerCase()] = hasil[i]; });
    if (sb) await sb.from(tabel).upsert(baris, { onConflict: "lang,word_key", ignoreDuplicates: true }).then(() => {}, () => {});
  }
  return NextResponse.json({ [kunciJawab]: themes });
}
