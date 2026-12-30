// [lingcore-beta-intern-v1] Siapkan profil siswa untuk penguji Lingcore (anak intern aktif).
//
// Akun yang baru login TIDAK bisa membuat baris `students`-nya sendiri dari browser (RLS:
// hanya self-update & staf). Tanpa baris itu /akun berhenti di layar "Mulai Onboarding" —
// padahal penguji harus langsung masuk dashboard dan melihat kartu Lingcore. Route ini
// (service role) memeriksa bahwa email akun = intern berstatus `active`, lalu membuat /
// melengkapi baris students dari data intern (nama + nomor WA) supaya onboarding dan
// permintaan nomor WA sama-sama terlewati.
//
// Yang dibuat hanya baris students — tanpa registrasi, tanpa lead (intern bukan calon siswa).

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const KOLOM = "id, name, email, whatsapp, avatar_url, created_at";

const rapikanWa = (raw: string | null | undefined): string | null => {
  const d = (raw || "").replace(/\D/g, "");
  if (d.length < 9) return null;
  if (d.startsWith("0")) return "62" + d.slice(1);
  if (d.startsWith("8")) return "62" + d;
  return d;
};

export async function POST(req: NextRequest) {
  try {
    const { accessToken } = await req.json();
    if (!accessToken) return NextResponse.json({ error: "Perlu masuk dulu" }, { status: 401 });

    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authErr } = await userClient.auth.getUser();
    const email = (user?.email || "").trim().toLowerCase();
    if (authErr || !email) {
      return NextResponse.json({ error: "Sesi tidak valid atau sudah habis" }, { status: 401 });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const pola = email.replace(/[\\%_]/g, "\\$&");

    const { data: interns, error: iErr } = await admin
      .from("interns")
      .select("name, phone")
      .ilike("email", pola)
      .eq("status", "active")
      .limit(1);
    if (iErr) throw iErr;
    let intern: { name: string | null; phone: string | null } | undefined = interns?.[0];
    if (!intern) {
      // [lingfluencer-lingcore-v1] Lingfluencer program Lingcore yang aksesnya sedang berjalan
      // (syarat yang sama dengan RPC lingcore_beta_akses).
      const hariIniWib = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
      const { data: lf, error: lErr } = await admin
        .from("lingfluencers")
        .select("name, whatsapp")
        .ilike("email", pola)
        .eq("type", "lingcore")
        .not("elearning_sent_at", "is", null)
        .is("elearning_removed_at", null)
        .gte("elearning_expires_at", hariIniWib)
        .limit(1);
      if (lErr) throw lErr;
      if (lf?.[0]) intern = { name: lf[0].name, phone: lf[0].whatsapp };
    }
    if (!intern) return NextResponse.json({ penguji: false });

    const wa = rapikanWa(intern.phone);
    const { data: ada, error: sErr } = await admin
      .from("students")
      .select(KOLOM)
      .ilike("email", pola)
      .order("created_at", { ascending: true });
    if (sErr) throw sErr;

    let student = ada?.[0] ?? null;
    if (!student) {
      const meta = (user?.user_metadata || {}) as Record<string, unknown>;
      const { data: baru, error: insErr } = await admin
        .from("students")
        .insert({
          name: (intern.name || "").trim() || (meta.full_name as string) || email.split("@")[0],
          email,
          ...(wa ? { whatsapp: wa } : {}),
        })
        .select(KOLOM)
        .single();
      if (insErr) throw insErr;
      student = baru;
    } else if (!student.whatsapp && wa && (ada?.length ?? 0) === 1) {
      const { data: lengkap } = await admin
        .from("students")
        .update({ whatsapp: wa })
        .eq("id", student.id)
        .select(KOLOM)
        .single();
      if (lengkap) student = lengkap;
    }

    return NextResponse.json({ penguji: true, student });
  } catch (e) {
    console.error("[lingcore-beta]", e);
    return NextResponse.json({ error: "Gagal menyiapkan akses" }, { status: 500 });
  }
}
