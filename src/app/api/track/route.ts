// landing-analytics-v1 — endpoint pencatatan analytics landing (page view + durasi).
// Menerima beacon dari <AnalyticsTracker /> lalu insert ke Supabase pakai
// service_role (bypass RLS) — pola sama dgn /api/save-lead. Sengaja tak pakai
// anon INSERT supaya tabel tak bisa di-spam & sendBeacon tetap jalan saat unload.
import { NextRequest, NextResponse } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Analytics tak boleh ganggu UX: apa pun error, balas 204 (No Content).
const ok = () => new NextResponse(null, { status: 204 });

function clampStr(v: unknown, max: number): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}

// landing-sumber-utm-v1 — crawler yang menjalankan JS (Googlebot, GPTBot,
// Lighthouse/PageSpeed harian kita sendiri) dulu ikut tercatat sebagai sesi.
// (?<!cu) — "CUBOT" itu merek HP Android, bukan bot.
const BOT_UA_RE =
  /(?<!cu)bot\b|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|python|curl|wget|axios|node-fetch|go-http/i;
const CLICK_IDS = ["gclid", "ttclid", "msclkid"];

function insert(table: string, row: Record<string, unknown>) {
  return fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
}

export async function POST(req: NextRequest) {
  try {
    if (BOT_UA_RE.test(req.headers.get("user-agent") ?? "")) return ok();

    const body = await req.json().catch(() => ({}));

    const path = clampStr(body.path, 300);
    const session_id = clampStr(body.session_id, 64);
    if (!path || !session_id) return ok(); // payload tak valid → diamkan

    // landing-klik-v1 — klik tombol/link masuk tabel terpisah, bukan dihitung view.
    if (body.type === "click") {
      const KINDS = ["whatsapp", "cta", "nav", "outbound", "button"];
      const click = {
        session_id,
        path,
        label: clampStr(body.label, 120),
        href: clampStr(body.href, 500),
        kind: KINDS.includes(body.kind) ? body.kind : "button",
        device: body.device === "mobile" ? "mobile" : "desktop",
      };
      await insert("landing_click_events", click);
      return ok();
    }

    // duration_ms: angka wajar 0..6 jam (buang NaN/negatif/keterlaluan).
    let duration_ms = Number(body.duration_ms);
    if (!Number.isFinite(duration_ms) || duration_ms < 0) duration_ms = 0;
    duration_ms = Math.min(Math.round(duration_ms), 6 * 60 * 60 * 1000);

    const device = body.device === "mobile" ? "mobile" : "desktop";

    const row = {
      session_id,
      path,
      title: clampStr(body.title, 300),
      referrer: clampStr(body.referrer, 500),
      duration_ms,
      device,
    };

    // landing-sumber-utm-v1 — kolom sumber hanya dikirim kalau ada isinya, dan
    // kalau insert-nya ditolak (kolom belum ada: SQL 20261001 belum dijalankan)
    // barisnya tetap dicatat tanpa kolom itu — view tak boleh hilang.
    const sumber: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign"]) {
      const v = clampStr(body[k], 80).trim().toLowerCase();
      if (v) sumber[k] = v;
    }
    if (CLICK_IDS.includes(body.click_id)) sumber.click_id = body.click_id;

    const res = await insert("landing_page_events", { ...row, ...sumber });
    if (!res.ok && Object.keys(sumber).length) await insert("landing_page_events", row);

    return ok();
  } catch {
    return ok();
  }
}
