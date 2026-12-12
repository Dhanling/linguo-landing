// [sim-koreksi-pengajar-v1] Checkout "Koreksi Pengajar" (Writing & Speaking IELTS)
// dari halaman hasil simulasi.
//
// Baris `simulation_reviews` status='pending' dibuat di sini → invoice Xendit
// external_id LINGUO-KOREKSI-<id>-<ts> → edge fn `xendit-webhook` (linguo-app,
// handleKoreksiPurchase) mengubahnya jadi 'paid' sehingga masuk antrean pengajar.
// Harga dibaca dari simulation_review_settings — klien tak pernah mengirim nominal.

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { xenditMobile } from "@/lib/xenditMobile";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const XENDIT_SECRET_KEY = process.env.XENDIT_SECRET_KEY!;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://linguo.id";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const tolak = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const accessToken = String(body?.accessToken ?? "");
    const attemptId = String(body?.attemptId ?? "");
    if (!UUID_RE.test(attemptId)) return tolak("Pengerjaan tidak valid.", 400);
    if (!accessToken) return tolak("Sesi tidak terbaca. Muat ulang halaman lalu coba lagi.", 401);

    const opt = { auth: { persistSession: false, autoRefreshToken: false } };
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      ...opt, global: { headers: { Authorization: `Bearer ${accessToken}` } },
    });
    const { data: { user } } = await userClient.auth.getUser(accessToken);
    if (!user) return tolak("Sesimu sudah habis. Masuk lagi lalu coba ulang.", 401);

    // Kepemilikan pengerjaan + kelayakan + harga, semuanya dari RPC yang sama
    // dengan yang dipakai kartunya.
    const { data: st, error: stErr } = await userClient.rpc("sim_review_status", { p_attempt: attemptId });
    if (stErr) { console.error("[koreksi] status:", stErr.message); return tolak("Gagal memeriksa pengerjaan. Coba lagi ya.", 500); }
    if (!st) return tolak("Pengerjaan ini bukan milik akunmu.", 403);
    if (st.review) return tolak("Koreksi untuk pengerjaan ini sudah dibayar.", 409);
    if (!st.can_buy) return tolak("Koreksi pengajar belum tersedia untuk pengerjaan ini.", 409);

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, opt);
    const { data: att } = await admin
      .from("simulation_attempts").select("student_name, student_email, student_whatsapp").eq("id", attemptId).single();
    const email = String(att?.student_email || user.email || "").trim().toLowerCase();
    if (!email) return tolak("Akun ini belum punya email. Hubungi admin Linguo lewat WhatsApp ya.", 400);

    // Invoice yang masih berlaku dipakai lagi (klik dobel tak bikin tagihan kembar).
    const { data: lama } = await admin
      .from("simulation_reviews").select("invoice_url, amount")
      .eq("attempt_id", attemptId).eq("status", "pending").not("invoice_url", "is", null)
      .gt("invoice_expires_at", new Date(Date.now() + 10 * 60_000).toISOString())
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (lama?.invoice_url && lama.amount === st.price) return NextResponse.json({ invoice_url: lama.invoice_url });

    let wa = String(att?.student_whatsapp ?? "").trim();
    if (!wa) {
      const { data: siswa } = await admin
        .from("students").select("whatsapp").ilike("email", email.replace(/[\\%_]/g, "\\$&"))
        .not("whatsapp", "is", null).limit(1).maybeSingle();
      wa = String(siswa?.whatsapp ?? "").trim();
    }
    const nama = String(att?.student_name || "Siswa Linguo");

    const { data: rev, error: revErr } = await admin
      .from("simulation_reviews")
      .insert({ attempt_id: attemptId, student_name: nama, email, whatsapp: wa || null, amount: st.price, source: "landing" })
      .select("id").single();
    if (revErr || !rev) { console.error("[koreksi] insert:", revErr?.message); return tolak("Gagal membuat pesanan. Coba lagi ya.", 500); }

    const externalId = `LINGUO-KOREKSI-${rev.id}-${Date.now()}`;
    const hasil = `${BASE_URL}/akun/simulasi/hasil/${attemptId}`;
    const notif = wa ? ["email", "whatsapp"] : ["email"];
    const res = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(XENDIT_SECRET_KEY + ":").toString("base64")}`,
      },
      body: JSON.stringify({
        external_id: externalId,
        amount: st.price,
        payer_email: email,
        description: "Koreksi Pengajar Simulasi IELTS (Writing & Speaking) + konsultasi 30 menit",
        currency: "IDR",
        invoice_duration: 86400,
        should_send_email: true,
        customer_notification_preference: { invoice_created: notif, invoice_reminder: notif, invoice_paid: notif },
        customer: { given_names: nama, email, ...(wa ? { mobile_number: xenditMobile(wa) } : {}) },
        success_redirect_url: `${hasil}?koreksi=lunas`,
        failure_redirect_url: hasil,
        items: [{ name: "Koreksi Pengajar Simulasi IELTS", quantity: 1, price: st.price }],
      }),
    });
    if (!res.ok) {
      console.error("[koreksi] xendit:", await res.text());
      await admin.from("simulation_reviews").delete().eq("id", rev.id);
      return tolak("Gagal membuat tagihan. Coba lagi ya.", 502);
    }
    const inv = await res.json();
    await admin.from("simulation_reviews")
      .update({ external_id: externalId, invoice_url: inv.invoice_url, invoice_expires_at: inv.expiry_date })
      .eq("id", rev.id);
    return NextResponse.json({ invoice_url: inv.invoice_url });
  } catch (err) {
    console.error("[koreksi] error:", err);
    return tolak("Terjadi kesalahan. Coba lagi ya.", 500);
  }
}
