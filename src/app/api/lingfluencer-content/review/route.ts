// [lingfluencer-review5-v1] Dipanggil public/lingfluencer-content.html tepat
// sesudah insert ke lingfluencer_content berhasil. Hanya menerima nomor WA;
// barisnya dicari sendiri (harus baru diisi ≤ 15 menit), jadi endpoint ini
// tak bisa dipakai mengirim WA ke nomor sembarang. Logika: src/lib/lingfluencerReview.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { antreMintaUlasan, normalisasiWa } from "@/lib/lingfluencerReview";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let wa = "";
  let mentah = "";
  try {
    const body = await req.json();
    mentah = String(body?.whatsapp || "").replace(/\D/g, "");
    wa = normalisasiWa(mentah);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!/^\d{10,15}$/.test(wa)) return NextResponse.json({ ok: false }, { status: 400 });

  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
  // Kolom whatsapp diisi form dalam bentuk ternormalisasi (normalizeWa di HTML).
  const { data: rows } = await db
    .from("lingfluencer_content")
    .select("whatsapp, name, created_at")
    .in("whatsapp", Array.from(new Set([wa, mentah])))
    .gte("created_at", new Date(Date.now() - 15 * 60_000).toISOString())
    .order("created_at", { ascending: false })
    .limit(1);
  const row = rows?.[0];
  if (!row) return NextResponse.json({ ok: false, hasil: "tidak_ada_isian" });

  const hasil = await antreMintaUlasan(db, row);
  return NextResponse.json({ ok: true, hasil });
}
