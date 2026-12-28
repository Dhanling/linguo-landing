// [peserta-semi-akun-v1] Kelas Semi Private yang diikuti sebagai peserta tambahan.
//
// Dipanggil /akun, halaman kelas, dan link slide. RLS `registrations`/`schedules` hanya
// mengenal `student_id` (pendaftar), jadi peserta lain membaca kelasnya lewat route ini:
// token diverifikasi, lalu email sesi dicocokkan ke `additional_students`. Baris `students`
// peserta disiapkan sekali dari isian form pendataan supaya onboarding & permintaan nomor
// WA terlewati (pola sama dengan /api/lingcore-beta).
//
// Yang TIDAK dikirim: identitas & tagihan pendaftar. Rapor juga tidak — isinya milik pendaftar.

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { amanIlike } from "@/lib/amanIlike";
import { rekamanUntukSemua, waPeserta } from "@/lib/pesertaSemi";
import { regPesertaDariEmail } from "@/lib/pesertaSemiServer";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const KOLOM_SISWA = "id, name, email, whatsapp, avatar_url, created_at";
const KOLOM_REG =
  "id, student_id, product, product_type, language, level, status, sessions_total, sessions_used, duration, created_at, registration_date, teacher_id, batch_id, test_prep_batch_id, pipeline_status, archived_at, transferred_from_id, addons, addon_ebook_recording, addon_type, last_session_at, class_done_at, expiry_date, silabus_mulai, additional_students, semi_private_size, teachers(name, title, whatsapp, avatar_url)";
const KOLOM_LAMA = "id, student_id, language, level, sessions_used, created_at, batch_id, test_prep_batch_id, is_trial, archived_at";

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
    const milik = await regPesertaDariEmail(admin, email);
    if (!milik.length) return NextResponse.json({ regs: [], student: null });
    const ids = milik.map((m) => m.id);

    const [regRes, addonRes, materiRes, kuisRes, siswaRes] = await Promise.all([
      admin.from("registrations").select(KOLOM_REG).in("id", ids).order("registration_date", { ascending: false }),
      admin.from("registration_addons").select("registration_id, addon_type, payment_status, quantity").in("registration_id", ids),
      admin.from("class_materials").select("id, registration_id, schedule_id, session_number, title, kind, url, note, content, created_at").in("registration_id", ids).order("created_at", { ascending: false }),
      admin.from("live_quiz_log").select("id, registration_id, schedule_id, session_number, language, question, options, correct, naskah, arti, explanation, votes, created_at").in("registration_id", ids).order("created_at", { ascending: true }),
      admin.from("students").select(KOLOM_SISWA).ilike("email", amanIlike(email)).order("created_at", { ascending: true }),
    ]);
    if (regRes.error) throw regRes.error;
    if (siswaRes.error) throw siswaRes.error;
    // Materi & kuis cuma pelengkap: gagal dibaca = kosong, kelasnya tetap tampil.

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const semua = (regRes.data ?? []) as any[];
    // Pendaftar sendiri kadang mengisi emailnya lagi untuk peserta lain → kelasnya sudah
    // terbaca lewat jalur biasa, jangan ditampilkan sebagai kelas peserta.
    const idSaya = new Set((siswaRes.data ?? []).map((s) => s.id));
    const regs = semua.filter((r) => !idSaya.has(r.student_id));
    if (!regs.length) return NextResponse.json({ regs: [], student: null });

    // Bahan hitung titik awal silabus paket lanjutan (lib/silabusKelas) — milik pendaftar,
    // tak terbaca peserta lewat RLS.
    const { data: lama } = await admin.from("registrations").select(KOLOM_LAMA)
      .in("student_id", [...new Set(regs.map((r) => r.student_id))]);

    let student = siswaRes.data?.[0] ?? null;
    if (!student) {
      const p = milik.find((m) => regs.some((r) => r.id === m.id))!.peserta;
      const wa = waPeserta(p);
      const { data: baru, error: insErr } = await admin
        .from("students")
        .insert({ name: String(p.name ?? "").trim() || email.split("@")[0], email, ...(wa ? { whatsapp: wa } : {}) })
        .select(KOLOM_SISWA)
        .single();
      if (insErr) throw insErr;
      student = baru;
    }

    const hasil = regs.map(({ student_id, additional_students, semi_private_size, ...r }) => {
      const addon = (addonRes.data ?? []).filter((a) => a.registration_id === r.id);
      const rekaman = !addonRes.error && rekamanUntukSemua({ additional_students, semi_private_size, addons: r.addons }, addon);
      return {
        ...r,
        peserta: true,
        // Tagihan urusan pendaftar: peserta tak melihat nominal maupun sisa cicilannya.
        payment_status: "Lunas",
        total_amount: 0,
        addons: rekaman ? ["Recording sesi"] : null,
        addon_ebook_recording: rekaman,
        addon_type: null,
        materi_kelas: (materiRes.data ?? []).filter((m) => m.registration_id === r.id),
        kuis_kelas: (kuisRes.data ?? []).filter((k) => k.registration_id === r.id),
        paket_lama: (lama ?? []).filter((l) => l.student_id === student_id && String(l.created_at) < String(r.created_at))
          .map(({ student_id: _pendaftar, ...l }) => l),
      };
    });
    return NextResponse.json({ regs: hasil, student });
  } catch (e) {
    console.error("[akun-peserta]", e);
    return NextResponse.json({ error: "Gagal memuat kelas" }, { status: 500 });
  }
}
