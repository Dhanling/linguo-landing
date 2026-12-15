// [audit-kerja-v1] Endpoint form Audit Pekerjaan & Delegasi AI (Intan/Jia/Rini).
// Token di URL = satu-satunya kunci; tabel staff_work_audits tanpa policy anon,
// semua lewat service role (pola sama dengan /api/pendataan).
//
//   GET  /api/audit-kerja?token=<uuid>  -> baris + jawaban tersimpan
//   POST /api/audit-kerja               -> { token, items, general_notes, role_now, final }

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COLS = "respondent,role_now,items,general_notes,status,submitted_at,updated_at";
// [audit-kerja-v2] Kolom `about` (rencana 1 thn, kenyamanan kerja) ditambah belakangan
// lewat sql/staff_audit_kerja_about_20261215.sql — kalau belum jalan, API tetap
// berfungsi tanpa kolom itu.
const COLS_V2 = COLS + ",about";

const ABOUT_KEYS = [
  "plan_1y", "plan_reason", "comfort", "comfort_good", "comfort_bad",
  "workload", "stay_factor", "role_2027", "training", "message_owner",
];

const MAX_ITEMS = 150;
const STR = 2000;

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

function n(v: unknown, max = 10000): number | null {
  const x = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(x) && x >= 0 ? Math.min(x, max) : null;
}

function cleanItem(raw: any) {
  return {
    id: s(raw?.id, 40),
    task: s(raw?.task, 300),
    category: s(raw?.category, 60),
    frequency: s(raw?.frequency, 40),
    times: n(raw?.times, 1000),
    minutes: n(raw?.minutes, 1440),
    ai: s(raw?.ai, 40),
    ai_part: s(raw?.ai_part, STR),
    human_reason: s(raw?.human_reason, 60),
    tools: s(raw?.tools, 300),
    feeling: s(raw?.feeling, 40),
    priority: s(raw?.priority, 40),
    note: s(raw?.note, STR),
  };
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") || "";
  if (!UUID_RE.test(token)) return NextResponse.json({ error: "Link tidak valid" }, { status: 400 });
  let r = await fetch(
    `${SUPABASE_URL}/rest/v1/staff_work_audits?token=eq.${token}&select=${COLS_V2}`,
    { headers: headers(), cache: "no-store" },
  );
  if (!r.ok) {
    r = await fetch(
      `${SUPABASE_URL}/rest/v1/staff_work_audits?token=eq.${token}&select=${COLS}`,
      { headers: headers(), cache: "no-store" },
    );
  }
  if (!r.ok) return NextResponse.json({ error: "Gagal memuat form" }, { status: 500 });
  const rows = await r.json();
  if (!rows?.[0]) return NextResponse.json({ error: "Form tidak ditemukan" }, { status: 404 });
  return NextResponse.json(rows[0]);
}

export async function POST(req: NextRequest) {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Data rusak" }, { status: 400 }); }
  const token = s(body?.token, 40);
  if (!UUID_RE.test(token)) return NextResponse.json({ error: "Link tidak valid" }, { status: 400 });
  const items = Array.isArray(body?.items)
    ? body.items.slice(0, MAX_ITEMS).map(cleanItem).filter((i: any) => i.task.trim())
    : [];
  const final = body?.final === true;
  if (final && items.length === 0) {
    return NextResponse.json({ error: "Isi minimal satu pekerjaan dulu ya" }, { status: 400 });
  }
  const now = new Date().toISOString();
  const patch: Record<string, unknown> = {
    items,
    general_notes: s(body?.general_notes, 5000) || null,
    updated_at: now,
    status: final ? "submitted" : "draft",
  };
  const role = s(body?.role_now, 120);
  if (role) patch.role_now = role;
  if (final) patch.submitted_at = now;
  if (body?.about && typeof body.about === "object") {
    const about: Record<string, string> = {};
    for (const k of ABOUT_KEYS) {
      const v = s(body.about[k], STR);
      if (v) about[k] = v;
    }
    patch.about = about;
  }

  const send = (p: Record<string, unknown>) =>
    fetch(`${SUPABASE_URL}/rest/v1/staff_work_audits?token=eq.${token}`, {
      method: "PATCH",
      headers: { ...headers(), Prefer: "return=representation" },
      body: JSON.stringify(p),
    });
  let r = await send(patch);
  if (!r.ok && "about" in patch) {
    const { about: _drop, ...rest } = patch;
    r = await send(rest);
  }
  if (!r.ok) return NextResponse.json({ error: "Gagal menyimpan" }, { status: 500 });
  const rows = await r.json();
  if (!rows?.[0]) return NextResponse.json({ error: "Form tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ ok: true, status: rows[0].status, updated_at: now });
}
