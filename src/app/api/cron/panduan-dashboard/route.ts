// [panduan-dashboard-otomatis-v1] Tiap jam 08.25–20.25 WIB (Vercel Cron): WA cara
// masuk Dashboard Siswa + PDF bergambar ke siswa kelas baru, termasuk Trial.
// Aturan penerima ada di lib/panduanDashboardWa.ts. `?uji=1` = hitung saja.
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { kirimPanduanDashboard } from "@/lib/panduanDashboardWa";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET || "";
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
  try {
    const hasil = await kirimPanduanDashboard(db, { uji: req.nextUrl.searchParams.get("uji") === "1" });
    return NextResponse.json({ ok: true, ...hasil });
  } catch (e) {
    console.error("[panduan-dashboard-otomatis]", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
