// [sim-ujian-bahasa-v1] GET /api/simulasi/tersedia → { keys: ["hsk:hsk1", ...] }
// Level Simulasi Tes yang sudah terbit. Publik (tak ada isi soal) dan boleh
// dibaca lintas origin — dashboard.linguo.id (WA Inbox) memakainya untuk
// menandai paket "segera" secara otomatis.
import { NextResponse } from "next/server";
import { fetchPublishedSimKeys } from "@/lib/simTersediaServer";

export const revalidate = 60;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function GET() {
  const keys = await fetchPublishedSimKeys();
  if (!keys) {
    return NextResponse.json({ ok: false, keys: null }, { status: 503, headers: { ...CORS, "Cache-Control": "no-store" } });
  }
  return NextResponse.json(
    { ok: true, keys: [...keys].sort() },
    { headers: { ...CORS, "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
