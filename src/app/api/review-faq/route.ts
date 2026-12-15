// [review-faq-v1] Endpoint halaman review draf FAQ jawaban otomatis per staf.
// Token di URL = satu-satunya kunci. Datanya satu baris app_settings per review
// (key `faq_review:<token>`, value = {respondent, topic, content, answers, ...}).
// app_settings hanya terbaca tim & service role (tanpa policy anon), jadi aman;
// dipilih supaya tak perlu tabel baru (pola sama dengan key microteaching_paket).
//
//   GET  /api/review-faq?token=<uuid>  -> respondent, content (draf), answers tersimpan
//   POST /api/review-faq               -> { token, answers, general_notes, final }

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ID_RE = /^[A-Za-z0-9_-]{1,20}$/;
const STR = 4000;

function headers() {
  return {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    "Content-Type": "application/json",
  };
}

function s(v: unknown, max = 300): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}

/** Ambil map {id: {...}} dengan kunci aman & nilai teks pendek saja. */
function cleanMap(raw: unknown, fields: Record<string, number>, max = 200) {
  const out: Record<string, Record<string, string | boolean>> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [id, v] of Object.entries(raw as Record<string, any>).slice(0, max)) {
    if (!ID_RE.test(id) || !v || typeof v !== "object") continue;
    const row: Record<string, string | boolean> = {};
    for (const [f, len] of Object.entries(fields)) {
      if (len === 0) {
        if (typeof v[f] === "boolean") row[f] = v[f];
      } else {
        const t = s(v[f], len);
        if (t) row[f] = t;
      }
    }
    if (Object.keys(row).length) out[id] = row;
  }
  return out;
}

function cleanAnswers(raw: any) {
  const extra = Array.isArray(raw?.extra)
    ? raw.extra.slice(0, 50)
        .map((e: any) => ({ q: s(e?.q, 500), a: s(e?.a, STR) }))
        .filter((e: any) => e.q.trim() || e.a.trim())
    : [];
  return {
    decisions: cleanMap(raw?.decisions, { choice: 120, note: STR }),
    items: cleanMap(raw?.items, { verdict: 10, bot: 10, answer: STR, note: STR }),
    handoff: cleanMap(raw?.handoff, { ok: 0, note: STR }),
    extra,
  };
}

const keyOf = (token: string) => `faq_review:${token.toLowerCase()}`;

async function load(token: string): Promise<{ ok: boolean; value?: any }> {
  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/app_settings?key=eq.${encodeURIComponent(keyOf(token))}&select=value`,
    { headers: headers(), cache: "no-store" },
  );
  if (!r.ok) return { ok: false };
  const rows = await r.json();
  return { ok: true, value: rows?.[0]?.value };
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") || "";
  if (!UUID_RE.test(token)) return NextResponse.json({ error: "Link tidak valid" }, { status: 400 });
  const { ok, value } = await load(token);
  if (!ok) return NextResponse.json({ error: "Gagal memuat halaman" }, { status: 500 });
  if (!value?.content) return NextResponse.json({ error: "Halaman tidak ditemukan" }, { status: 404 });
  const { respondent, topic, content, answers, general_notes, status, submitted_at, updated_at } = value;
  return NextResponse.json({ respondent, topic, content, answers, general_notes, status, submitted_at, updated_at });
}

export async function POST(req: NextRequest) {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Data rusak" }, { status: 400 }); }
  const token = s(body?.token, 40);
  if (!UUID_RE.test(token)) return NextResponse.json({ error: "Link tidak valid" }, { status: 400 });
  const final = body?.final === true;
  const { ok, value } = await load(token);
  if (!ok) return NextResponse.json({ error: "Gagal menyimpan" }, { status: 500 });
  if (!value?.content) return NextResponse.json({ error: "Halaman tidak ditemukan" }, { status: 404 });
  const now = new Date().toISOString();
  const next = {
    ...value,
    answers: cleanAnswers(body?.answers),
    general_notes: s(body?.general_notes, 5000) || null,
    updated_at: now,
    status: final ? "submitted" : value.status === "submitted" ? "submitted" : "draft",
    submitted_at: final ? now : value.submitted_at ?? null,
  };
  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/app_settings?key=eq.${encodeURIComponent(keyOf(token))}`,
    {
      method: "PATCH",
      headers: { ...headers(), Prefer: "return=minimal" },
      body: JSON.stringify({ value: next, updated_at: now }),
    },
  );
  if (!r.ok) return NextResponse.json({ error: "Gagal menyimpan" }, { status: 500 });
  return NextResponse.json({ ok: true, status: next.status, updated_at: now });
}
