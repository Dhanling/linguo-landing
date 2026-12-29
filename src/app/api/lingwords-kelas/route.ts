// [lingwords-kelas-otomatis-v1] Kosakata yang diajarkan di kelas, untuk Lingwords.
// Siswa: token login → baris students dengan email akun itu. Pratinjau POV: ?student= yang
// dikunci cookie pratinjau. Hanya membaca — lihat src/lib/kataKelas.ts.

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { kataKelasSiswa } from "@/lib/kataKelas";
import { previewStudentId, serviceRest } from "@/lib/previewSession";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const EMAIL_AMAN = /^[^\s,()"'\\%*]+@[^\s,()"'\\%*]+$/;

/** Satu email bisa punya beberapa baris students (akun-student-kembar). `_` = wildcard ILIKE → dicocokkan ulang persis. */
async function siswaDariEmail(email: string): Promise<string[]> {
  const e = email.trim().toLowerCase();
  if (!EMAIL_AMAN.test(e)) return [];
  const rows = ((await serviceRest(`students?email=ilike.${encodeURIComponent(e)}&select=id,email`)) || []) as { id: string; email: string }[];
  return rows.filter((r) => (r.email || "").trim().toLowerCase() === e).map((r) => r.id);
}

export async function GET(req: NextRequest) {
  const student = req.nextUrl.searchParams.get("student");
  let ids: string[] = [];
  if (student) {
    const boleh = await previewStudentId(req);
    if (!boleh || boleh !== student) return NextResponse.json({ error: "preview session required" }, { status: 403 });
    const row = ((await serviceRest(`students?id=eq.${boleh}&select=email`)) || [])[0];
    ids = Array.from(new Set([boleh, ...(await siswaDariEmail(String(row?.email || "")))]));
  } else {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return NextResponse.json({ error: "harus login" }, { status: 401 });
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await sb.auth.getUser(token);
    if (error || !data.user?.email || !data.user.email_confirmed_at) return NextResponse.json({ error: "sesi tidak sah" }, { status: 401 });
    ids = await siswaDariEmail(data.user.email);
  }
  return NextResponse.json(await kataKelasSiswa(ids), { headers: { "Cache-Control": "private, no-store" } });
}
