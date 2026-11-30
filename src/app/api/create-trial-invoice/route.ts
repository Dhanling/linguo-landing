// =============================================================================
// /api/create-trial-invoice
// [linguo-patch:trial-class-v1]
// Fitur Trial Class — terima pendaftaran trial, hitung harga server-side,
// soft dedup, insert trial_registrations + leads, buat invoice Xendit.
// Model: src/app/api/create-invoice/route.ts
// =============================================================================

import { NextRequest, NextResponse } from "next/server";
import {
  computePrivateTrialPrice,
  wajibCekPengajar,
  PESAN_CEK_PENGAJAR,
  computeKidsTrialPrice,
  KIDS_DURATION,
  TRIAL_DURATIONS,
  TRIAL_LEVEL_IDS,
  isNativeAvailable,
} from "@/lib/trial-pricing";
import { recordAdAttribution } from "@/lib/adAttributionServer";
import { xenditMobile } from "@/lib/xenditMobile";
import { amanIlike } from "@/lib/amanIlike"; // [audit9-ilike-escape-v1]

const XENDIT_SECRET_KEY = process.env.XENDIT_SECRET_KEY!;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://linguo.id";

const PROGRAM_LABEL: Record<string, string> = {
  private: "Kelas Private",
  kids: "Kelas Kids",
};

// [speaking-test-bayar-v1] Speaking Test (jalur ke-2 placement test) = 1 sesi
// Private 60 menit level A1 dengan pengajar lokal — harganya persis trial
// Private A1 60 menit, jadi menumpang alur trial (baris trial_registrations
// program "private", muncul di menu Trial Class untuk dijadwalkan). Dibedakan
// lewat source "landing-speaking-test" + lead source "Speaking Test".
const SPEAKING_TEST_SOURCE = "landing-speaking-test";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // ads-conversion-sync — ikat identitas ke click ID iklan (non-fatal).
    recordAdAttribution(
      req,
      { email: body?.email, phone: body?.wa_number },
      body?.attribution,
    );

    const {
      name,
      email,
      wa_number,
      language,
      kids_type,
      preferred_schedule,
      affiliate_id, // referral-code-trial-v1 — hasil validasi di client (opsional)
      affiliate_ref_code, // kode referral mentah, disimpan untuk audit (opsional)
      jenis, // speaking-test-bayar-v1 — "speaking_test" | undefined (trial biasa)
      return_slug, // speaking-test-bayar-v1 — slug silabus untuk tombol kembali
    } = body || {};
    const isSpeaking = jenis === "speaking_test";
    const backSlug =
      typeof return_slug === "string" && /^[a-z0-9-]{2,40}$/.test(return_slug)
        ? return_slug
        : null;
    // Speaking Test: paksa parameter tetap — jangan percaya pilihan klien.
    const program = isSpeaking ? "private" : body?.program;
    const level = isSpeaking ? "A1" : body?.level;
    const duration_minutes = isSpeaking ? 60 : body?.duration_minutes;
    const teacher_type = isSpeaking ? "lokal" : body?.teacher_type;

    // ── 1. Validasi minimal ────────────────────────────────────────────────
    if (!name || !email || !wa_number || !program || !language) {
      return NextResponse.json(
        { error: "Data belum lengkap. Mohon isi semua kolom wajib." },
        { status: 400 }
      );
    }
    if (wajibCekPengajar(language)) {
      return NextResponse.json({ error: PESAN_CEK_PENGAJAR }, { status: 400 }); // [isyarat-sibi-v1]
    }
    if (program !== "private" && program !== "kids") {
      return NextResponse.json(
        { error: "Program tidak valid." },
        { status: 400 }
      );
    }

    // ── 2. Hitung harga SERVER-SIDE (jangan percaya amount dari client) ────
    let amount: number | null = null;
    let durationMin = 0;
    // trial-level-price-v1 — level cuma relevan untuk Private (Kids ikut tier usia).
    let trialLevel: string | null = null;
    // native-pricing-v1 — markup native (2×) cuma berlaku untuk bahasa yang
    // memang punya pengajar native; selain itu paksa lokal.
    const teacherType =
      teacher_type === "native" && isNativeAvailable(language)
        ? "native"
        : "lokal";

    if (program === "private") {
      durationMin = Number(duration_minutes) || 0;
      if (!TRIAL_DURATIONS.includes(durationMin)) {
        return NextResponse.json(
          { error: "Durasi sesi tidak valid." },
          { status: 400 }
        );
      }
      // trial-level-price-v1 — tarif per sesi beda tiap level, jadi level WAJIB
      // dan harus dari daftar resmi (jangan biarkan level asing diam-diam jatuh
      // ke tarif A1 — itu bug yang bikin siswa B1 English ketagih Rp100rb).
      trialLevel = typeof level === "string" ? level.trim().toUpperCase() : "";
      if (!TRIAL_LEVEL_IDS.includes(trialLevel)) {
        return NextResponse.json(
          { error: "Level tidak valid. Pilih level kelas dulu ya." },
          { status: 400 }
        );
      }
      amount = computePrivateTrialPrice(
        language,
        durationMin,
        teacherType,
        trialLevel
      );
      if (amount == null) {
        return NextResponse.json(
          {
            error:
              "Bahasa ini belum tersedia untuk trial. Hubungi admin via WhatsApp ya.",
          },
          { status: 400 }
        );
      }
    } else {
      if (kids_type !== "little-learner" && kids_type !== "young-explorer") {
        return NextResponse.json(
          { error: "Tipe kelas Kids tidak valid." },
          { status: 400 }
        );
      }
      // kids-lang-pricing-v1 — tarif Kids ikut kategori bahasa (Belanda kat. B
      // ≠ Inggris kat. C). Tanpa `language` semua bahasa ketagih tarif kat. C.
      amount = computeKidsTrialPrice(kids_type, teacherType, language);
      durationMin = KIDS_DURATION[kids_type];
    }

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "Gagal menghitung harga trial." },
        { status: 500 }
      );
    }

    const supaHeaders = {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    };

    // ── 3. Soft dedup — 1 email boleh trial lagi, asal beda bahasa ─────────
    // Speaking Test tidak ikut dedup: boleh tes ulang, dan tidak memblok trial.
    if (!isSpeaking) try {
      const dupRes = await fetch(
        `${SUPABASE_URL}/rest/v1/trial_registrations` +
          `?email=ilike.${encodeURIComponent(amanIlike(email))}` +
          `&language=eq.${encodeURIComponent(language)}` +
          `&archived_at=is.null&status=neq.dropped&select=id&limit=1`,
        { headers: supaHeaders }
      );
      if (dupRes.ok) {
        const dup = await dupRes.json();
        if (Array.isArray(dup) && dup.length > 0) {
          return NextResponse.json(
            {
              error:
                `Email ini sudah pernah daftar trial ${language}. ` +
                `Satu siswa boleh trial lagi untuk bahasa yang berbeda. ` +
                `Kalau ada kendala, hubungi admin via WhatsApp ya.`,
            },
            { status: 409 }
          );
        }
      }
    } catch (e) {
      console.warn("Trial dedup check failed (non-fatal):", e);
    }

    // Prefix tetap "LINGUO-TRIAL-" — xendit-reconcile-registration menyaring itu.
    const externalId = `${isSpeaking ? "LINGUO-TRIAL-SPEAK" : "LINGUO-TRIAL"}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    const programLabel = isSpeaking ? "Speaking Test" : PROGRAM_LABEL[program];

    // ── 4. Insert trial_registrations (WAJIB sukses) ───────────────────────
    const trialRes = await fetch(
      `${SUPABASE_URL}/rest/v1/trial_registrations`,
      {
        method: "POST",
        headers: { ...supaHeaders, Prefer: "return=representation" },
        body: JSON.stringify({
          name,
          email,
          wa_number,
          program,
          language,
          level: trialLevel, // trial-level-price-v1
          kids_type: program === "kids" ? kids_type : null,
          duration_minutes: durationMin,
          teacher_type: teacherType, // native-pricing-v1
          preferred_schedule: preferred_schedule || null,
          status: "registered",
          payment_status: "PENDING",
          amount,
          xendit_external_id: externalId,
          source: isSpeaking ? SPEAKING_TEST_SOURCE : "landing-kelas-trial",
          notes: isSpeaking ? "Speaking Test (placement test dengan pengajar, 60 menit)" : null,
          // referral-code-trial-v1 — simpan attribusi di row trial supaya bertahan
          // setelah redirect. Komisi dicatat saat PAID (lihat verify-trial-payment).
          affiliate_id: affiliate_id || null,
          affiliate_ref_code: affiliate_ref_code || null,
        }),
      }
    );

    if (!trialRes.ok) {
      const err = await trialRes.text();
      console.error("trial_registrations insert error:", err);
      return NextResponse.json(
        { error: "Gagal menyimpan pendaftaran. Coba lagi atau hubungi admin." },
        { status: 500 }
      );
    }
    const trialRows = await trialRes.json();
    const trialId: string | null =
      Array.isArray(trialRows) && trialRows[0]?.id ? trialRows[0].id : null;

    // ── 4b. Konversi affiliate dicatat saat pembayaran LUNAS ───────────────
    // Bukan di sini: trial belum dibayar, dan affiliate_conversions butuh
    // gross/komisi yang final. Lihat /api/verify-trial-payment yang memanggil
    // recordTrialConversion() begitu invoice PAID (idempoten, anti self-referral).

    // ── 5. Insert ke leads juga (CRM funnel) — non-fatal ───────────────────
    let leadId: string | null = null;
    try {
      const leadRes = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
        method: "POST",
        headers: { ...supaHeaders, Prefer: "return=representation" },
        body: JSON.stringify({
          name,
          email,
          wa_number,
          language,
          level: trialLevel, // trial-level-price-v1
          program: programLabel,
          source: isSpeaking ? "Speaking Test" : "Trial Class",
          payment_status: "PENDING",
          xendit_external_id: externalId,
          amount,
          teacher_type: teacherType, // native-pricing-v1
          schedule_preference: preferred_schedule || null,
        }),
      });
      if (leadRes.ok) {
        const leadRows = await leadRes.json();
        if (Array.isArray(leadRows) && leadRows[0]?.id) {
          leadId = leadRows[0].id;
        }
      } else {
        console.warn(
          "Lead insert (trial) non-fatal error:",
          await leadRes.text()
        );
      }
    } catch (e) {
      console.warn("Lead insert (trial) threw (non-fatal):", e);
    }

    // ── 6. Buat invoice Xendit ─────────────────────────────────────────────
    const desc = isSpeaking
      ? `Speaking Test ${language} — 60 menit 1-on-1 dengan pengajar`
      : `Trial ${programLabel} — ${language}` +
      (program === "kids"
        ? ` (${kids_type})`
        : ` ${trialLevel} (${durationMin} menit/sesi)`) +
      (teacherType === "native" ? " — Pengajar Native" : "");

    const xenditRes = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(
          XENDIT_SECRET_KEY + ":"
        ).toString("base64")}`,
      },
      body: JSON.stringify({
        external_id: externalId,
        amount,
        payer_email: email,
        description: desc,
        currency: "IDR",
        invoice_duration: 86400,
        // invoice-email-notif-v1 — Xendit baru kirim email/WA invoice kalau
        // notifikasi di-set eksplisit. Tanpa ini customer tidak menerima invoice.
        should_send_email: true,
        customer_notification_preference: {
          invoice_created: ["email", "whatsapp"],
          invoice_reminder: ["email", "whatsapp"],
          invoice_paid: ["email", "whatsapp"],
        },
        customer: {
          given_names: name,
          email,
          mobile_number: xenditMobile(wa_number),
        },
        success_redirect_url: `${BASE_URL}/kelas-trial/success?ext=${externalId}` +
          (isSpeaking ? "&jenis=speaking" : ""),
        failure_redirect_url: isSpeaking
          ? `${BASE_URL}/silabus/${backSlug ?? "english"}/coba?gagal=1`
          : `${BASE_URL}/kelas-trial?gagal=1`,
        items: [{ name: desc, quantity: 1, price: amount }],
      }),
    });

    if (!xenditRes.ok) {
      const err = await xenditRes.text();
      console.error("Xendit error (trial):", err);
      let detail = err;
      try {
        const xj = JSON.parse(err);
        detail = xj.message || xj.error_code || err;
      } catch {}
      return NextResponse.json(
        { error: `Gagal membuat invoice: ${detail}` },
        { status: 500 }
      );
    }
    const invoice = await xenditRes.json();

    // ── 7. Patch trial_registrations dengan data invoice + lead_id ─────────
    if (trialId) {
      try {
        await fetch(
          `${SUPABASE_URL}/rest/v1/trial_registrations?id=eq.${trialId}`,
          {
            method: "PATCH",
            headers: supaHeaders,
            body: JSON.stringify({
              xendit_invoice_id: invoice.id,
              xendit_invoice_url: invoice.invoice_url,
              // invoice-payment-deadline-v1 — simpan batas bayar 24 jam dari Xendit
              payment_deadline: invoice.expiry_date,
              lead_id: leadId,
            }),
          }
        );
      } catch (e) {
        console.warn("Trial patch (invoice) non-fatal:", e);
      }
    }

    // ── 7b. Patch lead mirror dengan data invoice ─────────────────────────
    // [trial-paid-sync-v1] Lead dibuat di langkah 5 (sebelum invoice ada), jadi
    // xendit_invoice_id-nya null. Tanpa itu lead trial INVISIBLE buat "Sinkron
    // Xendit" di dashboard (edge fn xendit-reconcile-registration menyaring
    // .not("xendit_invoice_id","is",null)) → lead nyangkut "Menunggu Bayar"
    // walau uangnya sudah masuk. Non-fatal.
    if (leadId) {
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${leadId}`, {
          method: "PATCH",
          headers: supaHeaders,
          body: JSON.stringify({
            xendit_invoice_id: invoice.id,
            xendit_invoice_url: invoice.invoice_url,
            xendit_status: "PENDING",
            xendit_amount: amount,
            xendit_created_at: invoice.created ?? new Date().toISOString(),
            payment_deadline: invoice.expiry_date,
          }),
        });
      } catch (e) {
        console.warn("Lead patch (trial invoice) non-fatal:", e);
      }
    }

    return NextResponse.json({
      invoice_url: invoice.invoice_url,
      invoice_id: invoice.id,
      external_id: externalId,
      trial_id: trialId,
    });
  } catch (error) {
    console.error("create-trial-invoice error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
