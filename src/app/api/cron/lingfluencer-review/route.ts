// [lingfluencer-review5-v1] Susulan harian (Vercel Cron, 02:00 UTC = 09:00 WIB)
// pengingat ulasan Google ke Lingfluencer yang mengisi form konten tapi belum
// terkirimi — mis. sesi WA `intan` sedang terputus saat form diisi, atau
// panggilan dari form gagal. Hanya isian sejak MULAI_AKTIF dan ≤ 3 hari.
// Aman diulang: antreMintaUlasan menolak nomor yang sudah pernah dikirimi.
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { antreMintaUlasan, BATAS_UMUR_HARI, MULAI_AKTIF } from "@/lib/lingfluencerReview";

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
  const sejak = new Date(
    Math.max(Date.parse(MULAI_AKTIF), Date.now() - BATAS_UMUR_HARI * 86400_000),
  ).toISOString();
  const { data: rows, error } = await db
    .from("lingfluencer_content")
    .select("whatsapp, name, created_at")
    .gte("created_at", sejak)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const hasil: Record<string, number> = {};
  const dilihat = new Set<string>();
  for (const row of rows || []) {
    const key = String(row.whatsapp || "").replace(/\D/g, "");
    if (dilihat.has(key)) continue;
    dilihat.add(key);
    const h = await antreMintaUlasan(db, row);
    hasil[h] = (hasil[h] || 0) + 1;
    if (h === "sesi_terputus" || h === "batas_harian") break;
  }
  return NextResponse.json({ ok: true, diperiksa: dilihat.size, hasil });
}
