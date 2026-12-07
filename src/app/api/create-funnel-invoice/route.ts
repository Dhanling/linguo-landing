// =============================================================================
// /api/create-funnel-invoice
// [linguo-patch:funnel-xendit-v1]
// Checkout funnel "Mulai Belajar" (FunnelModal) — bikin invoice Xendit untuk
// pendaftaran kelas. Total dihitung ULANG di server (anti-tamper): JANGAN
// pernah percaya `amount` dari client.
//
// Model harga:
//   - Kelas Private : harga/sesi (kategori bahasa × durasi × pengajar) × jumlah sesi
//   - Kelas Kids    : harga/sesi (tier × durasi) × jumlah sesi
//   - Kelas Reguler : flat getRegulerPrice() — EB Rp250.000 s.d. 20 Des 2026, lalu Rp300.000 (8 sesi)
//   - IELTS/TOEFL   : flat getEtpPrice() — EB Rp500.000 s.d. 20 Des 2026, lalu Rp600.000 (16 sesi @90 menit)
//   - Test Prep     : HSK/JLPT/TOPIK/Goethe — semi-private (paket 12 sesi,
//                     harga/orang) atau private (harga/sesi × sesi), lihat testPrep.ts
// Formula per-sesi WAJIB identik dengan FunnelModal biar total yang tampil =
// total yang ditagih.
// =============================================================================

import { getRegulerPrice } from "@/lib/regulerPricing";
import { getEtpPrice } from "@/lib/etpPricing";
import { NextRequest, NextResponse } from "next/server";
import {
  getPrivateBase60,
  wajibCekPengajar,
  PESAN_CEK_PENGAJAR,
  computeKidsPerSession,
  applyNativeMultiplier,
  isNativeAvailable,
  getSemiPrivatePrice,
  applyOfflineSurcharge,
  normalizeClassMode,
  supportsOffline,
  offersTeacherTypeChoice,
  supportsAddon,
  normalizeAddonPick,
  addonPickAmount,
  addonPickLabel,
  addonPickLeadType,
  ADDON_EBOOK_PRICE,
  ADDON_RECORDING_PRICE,
  ADDON_EBOOK_LABEL,
  ADDON_RECORDING_LABEL,
  KIDS_PRICE_LEVELS,
} from "@/lib/trial-pricing";
import {
  getTestPrepProduct,
  quoteTestPrep,
  type TestPrepFormat,
} from "@/lib/testPrep";
import { recordAdAttribution } from "@/lib/adAttributionServer";
// [reguler-lang-gate-server-v1] Gerbang program × bahasa. UI sudah menyaring,
// tapi endpoint ini bisa dipanggil langsung — tanpa ini lahir invoice & lead
// "Kelas Reguler Danish" untuk batch yang tidak pernah ada.
import { programLangRejection } from "@/lib/programLanguages";
import { regulerClosedRejection } from "@/lib/regulerOpen";
import { xenditMobile } from "@/lib/xenditMobile";

const XENDIT_SECRET_KEY = process.env.XENDIT_SECRET_KEY!;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://linguo.id";

// Konstanta harus sinkron dengan FunnelModal.tsx. Markup native (2×) hidup di
// @/lib/trial-pricing → applyNativeMultiplier, dipakai Private & Kids.
const SESSION_OPTS = [4, 8, 12, 16, 24];
const PRIVATE_DURATIONS = [30, 45, 60, 75, 90];
const KIDS_DURATIONS = [30, 45, 60];

type PriceResult = { amount: number; perSession: number; description: string };

function computeFunnelAmount(input: {
  program: string;
  language: string;
  level: string;
  duration: number;
  teacherType: string;
  sessions: number;
  classSize: number;
  testPrepId: string;
  testPrepFormat: string;
  classMode: string;
  classCity: string;
  kidsLevel: string;
}): PriceResult | null {
  const { program, language, level, duration, teacherType, sessions, classSize, testPrepId, testPrepFormat, kidsLevel } = input;
  // offline-private-class-v1 — offline (pengajar datang) cuma untuk Private,
  // Semi Private & Kids [kids-offline-v1]; program lain dipaksa online biar tak ada tagihan +50rb yang
  // tak pernah bisa dijalankan.
  const classMode = supportsOffline(program) ? normalizeClassMode(input.classMode) : "online";
  const isOffline = classMode === "offline";
  const offlineSuffix = isOffline
    ? ` [OFFLINE — pengajar datang${input.classCity ? `, ${input.classCity}` : ""}]`
    : "";

  // ── test-prep-v1: Persiapan Ujian (HSK/JLPT/TOPIK/Goethe) ────────────────
  // Semi-private = paket tetap 12 sesi (harga/orang). Private = harga/sesi ×
  // jumlah sesi. Harga dari sumber tunggal @/lib/testPrep (anti-tamper).
  if (program === "Test Prep") {
    const product = getTestPrepProduct(testPrepId);
    if (!product) return null;
    const format: TestPrepFormat = testPrepFormat === "private" ? "private" : "semi";
    const q = quoteTestPrep(product, format, level, Number(sessions) || undefined);
    if (q.amount <= 0) return null;
    return { amount: q.amount, perSession: q.perSession, description: q.description };
  }

  if (program === "Semi Private") {
    if (!PRIVATE_DURATIONS.includes(duration)) return null;
    if (!SESSION_OPTS.includes(sessions)) return null;
    if (!(classSize >= 2 && classSize <= 10)) return null;
    const sp = getSemiPrivatePrice(language, level || "A1", classSize, duration);
    if (!sp.perStudent) return null;
    const perSession = applyOfflineSurcharge(sp.perStudent, classMode);
    return {
      amount: perSession * sessions,
      perSession,
      description:
        `Semi Private ${language} — ${sessions} sesi @${duration} menit (grup ${classSize} orang, harga/orang)` +
        offlineSuffix,
    };
  }

  if (program === "Kelas Private") {
    if (!PRIVATE_DURATIONS.includes(duration)) return null;
    if (!SESSION_OPTS.includes(sessions)) return null;
    // funnel-private-level-price-v1 — harga/sesi mengikuti level tier (bukan flat A1).
    const base60 = getPrivateBase60(language, level || "A1");
    // offline-private-class-v1 — selisih offline ditambahkan SETELAH markup native,
    // sama persis dengan urutan hitung di funnel (client cuma display).
    const perSession = applyOfflineSurcharge(
      applyNativeMultiplier(Math.round((base60 * duration) / 60), teacherType),
      classMode
    );
    return {
      amount: perSession * sessions,
      perSession,
      description:
        `Kelas Private ${language} — Level ${level || "A1"} — ${sessions} sesi @${duration} menit` +
        (teacherType === "native" ? " (Pengajar Native)" : "") +
        offlineSuffix,
    };
  }

  if (program === "Kelas Kids") {
    if (!KIDS_DURATIONS.includes(duration)) return null;
    if (!SESSION_OPTS.includes(sessions)) return null;
    const key =
      level === "Little Learner"
        ? "little-learner"
        : level === "Young Explorer"
        ? "young-explorer"
        : null;
    if (!key) return null;
    // native-pricing-v1 — Kids ikut aturan yang sama dengan dewasa: native = 2× lokal.
    // kids-lang-pricing-v1 — tarif dasar ikut kategori bahasa (Belanda ≠ Inggris),
    // jadi `language` WAJIB ikut dihitung; tanpa itu semua bahasa ketagih tarif kat. C.
    // kids-cefr-level-v1 — level kemampuan bahasa anak jadi parameter harga juga.
    // Nilai di luar daftar dianggap A1 (bukan ditolak): itu perilaku lama, dan
    // tarif A1 adalah yang termurah, jadi tidak ada celah menekan tagihan.
    const lvl = KIDS_PRICE_LEVELS.includes(kidsLevel) ? kidsLevel : "A1";
    const onlinePerSession = computeKidsPerSession(key, duration, teacherType, language, lvl);
    if (!onlinePerSession) return null;
    // [kids-offline-v1] selisih offline ditambah SETELAH markup native, sama dgn Private.
    const perSession = applyOfflineSurcharge(onlinePerSession, classMode);
    return {
      amount: perSession * sessions,
      perSession,
      description:
        `Kelas Kids ${language} — ${level} — Level ${lvl} — ${sessions} sesi @${duration} menit` +
        (teacherType === "native" ? " (Pengajar Native)" : "") +
        offlineSuffix,
    };
  }

  if (program === "Kelas Reguler") {
    // Reguler = kelas batch. Bahasa tanpa batch tidak boleh dijual di sini.
    if (programLangRejection(program, language)) return null;
    return {
      amount: getRegulerPrice(), // [reguler-jan27-harga-v1]
      perSession: 0,
      description: `Kelas Reguler ${language} — Level A1 (8 sesi, ±2 bulan)`,
    };
  }

  if (program === "IELTS/TOEFL Prep") {
    return {
      amount: getEtpPrice(), // [etp-jan27-harga-v1]
      perSession: 0,
      description: `IELTS/TOEFL Prep ${language} (16 sesi @90 menit)`,
    };
  }

  return null;
}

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
      program,
      language,
      level,
      duration,
      teacher_type,
      sessions,
      class_size,
      ref_code,
      test_prep_id,
      test_prep_format,
      class_mode,
      class_city,
      kids_level,
      schedule_preference,
    } = body || {};

    // ── 1. Validasi minimal ────────────────────────────────────────────────
    if (!name || !email || !wa_number || !program || !language) {
      return NextResponse.json(
        { error: "Data belum lengkap. Mohon isi semua kolom wajib." },
        { status: 400 }
      );
    }

    // offline-private-class-v1 — mode kelas. Offline hanya sah untuk Private &
    // Semi Private, dan WAJIB bawa kota/area: itu dasar admin mengecek ada
    // tidaknya pengajar yang bisa datang ke sana.
    const classMode = supportsOffline(program)
      ? normalizeClassMode(class_mode)
      : "online";
    const classCity =
      typeof class_city === "string" ? class_city.trim().slice(0, 200) : "";
    // [jadwal-publik-v1] jam mingguan pilihan dari /jadwal/<bahasa> (teks bebas, dibatasi).
    const schedulePreference =
      program === "Kelas Private" && typeof schedule_preference === "string"
        ? schedule_preference.trim().slice(0, 500) || null
        : null;
    if (classMode === "offline" && classCity.length < 3) {
      return NextResponse.json(
        { error: "Isi kota/area kelas dulu untuk kelas offline ya." },
        { status: 400 }
      );
    }

    // [reguler-lang-gate-server-v1] Program × bahasa dulu, sebelum harga —
    // biar pesannya jelas ("Reguler nggak ada bahasa Denmark"), bukan sekadar
    // "kombinasi tidak valid".
    if (wajibCekPengajar(language)) {
      return NextResponse.json({ error: PESAN_CEK_PENGAJAR }, { status: 400 }); // [isyarat-sibi-v1]
    }
    const langRejection = programLangRejection(program, language);
    if (langRejection) {
      return NextResponse.json({ error: langRejection }, { status: 400 });
    }
    // [reguler-buka-dari-batch-v1] batch reguler bahasa ini sedang tidak dibuka.
    const closedRejection = await regulerClosedRejection(program, language);
    if (closedRejection) {
      return NextResponse.json({ error: closedRejection, code: "reguler_tutup" }, { status: 400 });
    }

    // ── 2. Hitung harga SERVER-SIDE (anti-tamper) ──────────────────────────
    // native-pricing-v1 — "native" cuma dihormati untuk bahasa yang memang punya
    // pengajar native; selain itu turunkan ke lokal supaya tidak ada tagihan 2×
    // untuk kelas yang tetap diajar pengajar lokal.
    // bahasa-daerah-teacher-type-v1 — bahasa daerah Nusantara tidak menawarkan
    // pilihan tipe pengajar sama sekali (pengajarnya penutur asli lokal), jadi
    // apa pun yang dikirim client dikunci ke "lokal" di sini juga.
    const teacherType =
      teacher_type === "native" &&
      isNativeAvailable(language) &&
      offersTeacherTypeChoice(language)
        ? "native"
        : "lokal";

    const priced = computeFunnelAmount({
      program,
      language,
      level: level || "",
      duration: Number(duration) || 0,
      teacherType,
      sessions: Number(sessions) || 0,
      classSize: Number(class_size) || 0,
      testPrepId: typeof test_prep_id === "string" ? test_prep_id : "",
      testPrepFormat: typeof test_prep_format === "string" ? test_prep_format : "",
      classMode,
      classCity,
      kidsLevel: typeof kids_level === "string" ? kids_level.toUpperCase() : "",
    });
    if (!priced || priced.amount <= 0) {
      return NextResponse.json(
        { error: "Kombinasi kelas tidak valid. Cek pilihanmu ya." },
        { status: 400 }
      );
    }

    // [private-addon-ebook-recording-v1] Add-on modul + recording. Nominalnya
    // TIDAK pernah diambil dari client — cuma "mau / tidak mau" yang dipercaya.
    // [addon-harga-per-jenis-v1] sejak 16 Sep 2026 keduanya add-on terpisah:
    // Modul Rp150.000, Recording Rp100.000 (dua-duanya Rp250.000).
    const addonPick = supportsAddon(program)
      ? normalizeAddonPick(body)
      : { ebook: false, recording: false };
    const wantsAddon = addonPick.ebook || addonPick.recording;
    const addonAmount = addonPickAmount(addonPick);
    const amount = priced.amount + addonAmount;
    const description = priced.description + (wantsAddon ? ` + ${addonPickLabel(addonPick)}` : "");

    // [funnel-etp-sessions-v1] Paket ETP itu tetap: 16 sesi @90 menit (harga
    // paket, bukan per sesi). Form funnel tidak menanyakannya, jadi tanpa ini
    // kolom Sesi & Durasi registrasi hasil konversi kosong "—" di admin.
    const isEtp = program === "IELTS/TOEFL Prep";
    const leadSessions = isEtp ? 16 : Number(sessions) || null;
    const leadDuration = isEtp ? 90 : Number(duration) || null;

    const supaHeaders = {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    };

    // ── 3. Resolusi referral → affiliate_id (last-touch: input > cookie) ────
    let affiliateRefCode: string | null = null;
    let affiliateId: string | null = null;
    const refCookie = req.cookies.get("linguo_ref")?.value;
    const refValue =
      (typeof ref_code === "string" && ref_code.trim()) || refCookie || null;
    if (refValue) {
      try {
        const affRes = await fetch(
          `${SUPABASE_URL}/rest/v1/affiliates?referral_code=ilike.${encodeURIComponent(
            refValue
          )}&select=id&limit=1`,
          { headers: supaHeaders }
        );
        if (affRes.ok) {
          const rows = await affRes.json();
          if (Array.isArray(rows) && rows[0]?.id) {
            affiliateRefCode = refValue;
            affiliateId = rows[0].id as string;
          }
        }
      } catch (e) {
        console.warn("Affiliate lookup failed (non-fatal):", e);
      }
    }

    const externalId = `LINGUO-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    // ── 4. Insert lead (CRM funnel) ────────────────────────────────────────
    const leadRes = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: { ...supaHeaders, Prefer: "return=representation" },
      body: JSON.stringify({
        name,
        email,
        wa_number,
        language,
        program,
        level: level || null,
        duration: leadDuration, // leads-lang-level-duration-v1 — menit/sesi utk tampil di admin Leads
        // funnel-sessions-sync-v1 — simpan jumlah sesi + tipe pengajar biar webhook bisa isi
        // registrations.sessions_total/duration/price_per_session otomatis (bukan null lagi).
        sessions: leadSessions,
        // Simpan tipe pengajar yang SUDAH dinormalisasi server (bukan yang dikirim
        // client) — kalau tidak, registrasi bahasa daerah bisa tercatat "native"
        // padahal ditagih & diajar sebagai lokal.
        teacher_type: program === "Kelas Private" || program === "Kelas Kids" ? teacherType : null,
        // offline-private-class-v1 — dibawa webhook ke registrations biar admin
        // langsung lihat mana kelas offline & di kota mana.
        class_mode: classMode,
        class_city: classMode === "offline" ? classCity : null,
        // [jadwal-publik-v1] dibawa xendit-webhook ke registrations.preferred_schedule.
        schedule_preference: schedulePreference,
        source: "landing-page",
        payment_status: "PENDING",
        xendit_external_id: externalId,
        amount,
        affiliate_ref_code: affiliateRefCode,
        affiliate_id: affiliateId,
        // [private-addon-ebook-recording-v1] kolom add-on cuma ditulis kalau
        // memang opt-in — mirror /api/create-invoice (jalur Kelas Reguler).
        // [addon-harga-per-jenis-v1] `addon_ebook_recording` = REKAMAN ikut
        // (dipakai gerbang akses rekaman), jadi pembeli modul-saja tidak
        // menyalakannya; jenis pastinya dibawa `addon_type`.
        ...(wantsAddon
          ? {
              addon_ebook_recording: addonPick.recording,
              addon_amount: addonAmount,
              addon_type: addonPickLeadType(program, addonPick),
            }
          : {}),
      }),
    });
    if (!leadRes.ok) {
      const err = await leadRes.text();
      console.error("Lead insert error (funnel):", err);
      return NextResponse.json(
        { error: `Gagal menyimpan data: ${err}` },
        { status: 500 }
      );
    }

    // ── 5. Buat invoice Xendit ─────────────────────────────────────────────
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
        description,
        currency: "IDR",
        invoice_duration: 86400,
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
        success_redirect_url: `${BASE_URL}/payment/success?id=${externalId}`,
        failure_redirect_url: `${BASE_URL}/payment/failed?id=${externalId}`,
        items: [
          { name: priced.description, quantity: 1, price: priced.amount },
          // [addon-harga-per-jenis-v1] modul & rekaman jadi baris sendiri.
          ...(addonPick.ebook ? [{ name: ADDON_EBOOK_LABEL, quantity: 1, price: ADDON_EBOOK_PRICE }] : []),
          ...(addonPick.recording ? [{ name: ADDON_RECORDING_LABEL, quantity: 1, price: ADDON_RECORDING_PRICE }] : []),
        ],
      }),
    });

    if (!xenditRes.ok) {
      const err = await xenditRes.text();
      console.error("Xendit error (funnel):", err);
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

    // ── 6. Patch lead dengan data invoice ──────────────────────────────────
    try {
      await fetch(
        `${SUPABASE_URL}/rest/v1/leads?xendit_external_id=eq.${externalId}`,
        {
          method: "PATCH",
          headers: supaHeaders,
          body: JSON.stringify({
            xendit_invoice_id: invoice.id,
            xendit_invoice_url: invoice.invoice_url,
            payment_deadline: invoice.expiry_date,
          }),
        }
      );
    } catch (e) {
      console.warn("Lead patch (invoice) non-fatal:", e);
    }

    return NextResponse.json({
      invoice_url: invoice.invoice_url,
      invoice_id: invoice.id,
      external_id: externalId,
    });
  } catch (error) {
    console.error("create-funnel-invoice error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
