import { NextRequest, NextResponse } from "next/server";
import { ebookSkuPrices } from "@/lib/ebookPricing";
import { getPlan, hargaFinal, type LmsPlanId } from "../../../data/lms-pricing";
import { recordAdAttribution } from "@/lib/adAttributionServer";
import { promoAmountFor } from "@/lib/promoMerdeka";
import { regulerClosedRejection } from "@/lib/regulerOpen";
import { getRegulerPrice } from "@/lib/regulerPricing";
import { getEtpPrice, etpBatchPrice } from "@/lib/etpPricing";
import { createClient } from "@supabase/supabase-js";
import { PAKET, SIM_TEST_TYPES } from "@/lib/simulasiPakets";
import { simTestTypeSellable } from "@/lib/simTersediaServer";

// [sim-ujian-bahasa-v1] productKey simulasi → test_type (dipakai external_id LINGUO-SIM-<test_type>-<ts>).
const SIM_PRODUCT_RE = new RegExp(`^simulasi-(${SIM_TEST_TYPES.join("|")})$`);
import { KODE_WA_WAJIB, PESAN_WA_WAJIB, normalisasiWa, pastikanWaPembeli } from "@/lib/waPembeli";
import {
  normalizeAddonPick,
  addonPickAmount,
  addonPickLabel,
  addonPickLeadType,
  ADDON_EBOOK_PRICE,
  ADDON_RECORDING_PRICE,
  ADDON_EBOOK_LABEL,
  ADDON_RECORDING_LABEL,
} from "@/lib/trial-pricing";
import { xenditMobile } from "@/lib/xenditMobile";

const XENDIT_SECRET_KEY = process.env.XENDIT_SECRET_KEY!;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://linguo-landing.vercel.app";

const PRODUCT_PRICES: Record<string, { amount: number; description: string }> = {
  "private-a1": { amount: 1440000, description: "Kelas Private - Level A1 (16 sesi)" },
  "private-a2": { amount: 1440000, description: "Kelas Private - Level A2 (16 sesi)" },
  "private-b1": { amount: 1440000, description: "Kelas Private - Level B1 (16 sesi)" },
  "private-b2": { amount: 1440000, description: "Kelas Private - Level B2 (16 sesi)" },
  // [reguler-jan27-harga-v1] amount di sini hanya placeholder — nominal yang
  // ditagih dihitung saat request lewat getRegulerPrice() (EB 250rb s.d. 20 Des, lalu 300rb).
  "reguler-a1": { amount: 250000, description: "Kelas Reguler - Level A1 (8 sesi, ±2 bulan)" },
  // [etp-jan27-harga-v1] placeholder — ditagih lewat getEtpPrice()/etpBatchPrice() (EB 500rb s.d. 20 Des, lalu 600rb).
  "ielts-toefl": { amount: 500000, description: "IELTS/TOEFL Prep (16 sesi @90min)" },
  "kids-little-learner": { amount: 900000, description: "Kelas Kids Little Learner (12 sesi @30min, usia 5-8 thn)" },
  "kids-young-explorer": { amount: 1020000, description: "Kelas Kids Young Explorer (12 sesi @45min, usia 9-12 thn)" },
  "e-learning": { amount: 29000, description: "E-Learning 1 Bulan" },
    "e-learning-6": { amount: 99000, description: "E-Learning 6 Bulan" },
    "e-learning-12": { amount: 179000, description: "E-Learning 12 Bulan" },
  "e-book": { amount: 29000, description: "E-Book Digital" },
  // ── simulasi-paywall-v1: produk simulasi tes berbayar (akses lifetime, dinilai AI) ──
  "simulasi-toefl": { amount: 79000, description: "Simulasi TOEFL iBT — penilaian AI (akses lifetime)" },
  "simulasi-ielts": { amount: 79000, description: "Simulasi IELTS — penilaian AI (akses lifetime)" },
  "simulasi-pte": { amount: 79000, description: "Simulasi PTE Academic — penilaian AI (akses lifetime)" }, // [pte-sim-beli-v1]
  // [sim-ujian-bahasa-v1] Ujian bahasa non-Inggris — harga sama dengan PTE; 1x bayar
  // = semua level ujian itu (entitlement per test_type). Level yang belum terbit
  // tak bisa dibeli: lihat simTestTypeSellable() di bawah.
  "simulasi-hsk": { amount: 79000, description: "Simulasi HSK 1–9 (HSK 3.0) — penilaian AI (akses lifetime)" },
  "simulasi-jlpt": { amount: 79000, description: "Simulasi JLPT N5–N1 — akses lifetime" },
  "simulasi-topik": { amount: 79000, description: "Simulasi TOPIK I & II — penilaian AI (akses lifetime)" },
  "simulasi-goethe": { amount: 79000, description: "Simulasi Goethe-Zertifikat A1–C1 — penilaian AI (akses lifetime)" },
  "simulasi-tocfl": { amount: 79000, description: "Simulasi TOCFL Band A & B — akses lifetime" },
  "simulasi-delf": { amount: 79000, description: "Simulasi DELF A1–B2 — penilaian AI (akses lifetime)" },
  "simulasi-dele": { amount: 79000, description: "Simulasi DELE A1–B2 — penilaian AI (akses lifetime)" },
  // ── ebook-xendit-v3: SKU bundle e-book per-edisi (id=Bahasa Indonesia, en=English) ──
  // [ebook-harga-katalog-sync-v1] angkanya TIDAK lagi ditulis di sini — halaman
  // /produk/ebook dan route ini membaca tabel yang sama (src/lib/ebookPricing),
  // supaya harga di layar tak bisa lagi berbeda dari harga yang ditagih.
  ...ebookSkuPrices(),
};

// ── lms-subscription-v1 ──────────────────────────────────────────────────
// Checkout akses LMS (access-pass sekali bayar). SKU GENERIK: 1 endpoint, tanpa
// row produk per kombinasi bahasa×plan. Harga DIHITUNG server-side dari
// lms-pricing.ts → client tidak boleh kirim `amount` (anti-tamper).
// Scope: SAAT INI hanya `single_language`. `all_access` belum dijual (harga
// belum diputuskan di lms-pricing.ts) → ditolak 400. Untuk mengaktifkan nanti:
// tambah harga all_access di lms-pricing.ts lalu lepas guard scope di bawah.
async function handleLmsSubscription(body: Record<string, unknown>): Promise<NextResponse> {
  const scope = body.scope as string | undefined;
  const language = (body.language as string | undefined) ?? null;
  const planRaw = body.plan as string | undefined;
  const userId = body.user_id as string | undefined;
  const email = (body.email as string | undefined) || undefined;

  if (!userId) {
    return NextResponse.json({ error: "user_id wajib (harus login)" }, { status: 400 });
  }

  // GUARD: all_access belum tersedia — hanya single_language.
  if (scope !== "single_language") {
    return NextResponse.json(
      { error: "Saat ini hanya tersedia akses per-bahasa." },
      { status: 400 }
    );
  }
  if (!language) {
    return NextResponse.json(
      { error: "language wajib untuk akses per-bahasa." },
      { status: 400 }
    );
  }

  const plan = getPlan(planRaw as LmsPlanId);
  if (!plan) {
    return NextResponse.json({ error: "Paket tidak valid." }, { status: 400 });
  }

  // Harga final dihitung server-side (anti-tamper).
  const amount = hargaFinal(plan);

  // 1. INSERT lms_subscriptions status=pending (started_at/expires_at NULL dulu;
  //    diisi saat webhook PAID).
  const subRes = await fetch(`${SUPABASE_URL}/rest/v1/lms_subscriptions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      user_id: userId,
      scope: "single_language",
      language,
      plan: plan.plan,
      amount,
      status: "pending",
    }),
  });

  if (!subRes.ok) {
    const err = await subRes.text();
    console.error("Subscription insert error:", err);
    return NextResponse.json({ error: `Gagal membuat langganan: ${err}` }, { status: 500 });
  }

  const subRows = await subRes.json();
  const subId = Array.isArray(subRows) ? subRows[0]?.id : subRows?.id;
  if (!subId) {
    return NextResponse.json({ error: "Gagal membaca id langganan." }, { status: 500 });
  }

  // external_id LOWERCASE + embed subId — supaya Edge Function webhook bisa route
  // ke handleLmsSubscription (regex /^linguo-sub-([a-f0-9-]{36})-\d+$/).
  // WAJIB dibuat SETELAH subId ada (dipakai sbg sumber id-nya).
  const externalId = `linguo-sub-${subId}-${Date.now()}`;

  // 2. Buat invoice Xendit.
  const xenditRes = await fetch("https://api.xendit.co/v2/invoices", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(XENDIT_SECRET_KEY + ":").toString("base64")}`,
    },
    body: JSON.stringify({
      external_id: externalId,
      amount,
      ...(email ? { payer_email: email } : {}),
      description: `Linguo LMS — Akses ${plan.label} (Bahasa ${language})`,
      currency: "IDR",
      invoice_duration: 86400,
      // invoice-email-notif-v1 — kirim email invoice ke customer (WA hanya
      // jika mobile_number tersedia; LMS branch hanya punya email).
      should_send_email: true,
      customer_notification_preference: {
        invoice_created: ["email", "whatsapp"],
        invoice_reminder: ["email", "whatsapp"],
        invoice_paid: ["email", "whatsapp"],
      },
      success_redirect_url: `${BASE_URL}/akun`,
      failure_redirect_url: `${BASE_URL}/akun`,
      items: [
        { name: `Akses LMS ${plan.label} — Bahasa ${language}`, quantity: 1, price: amount },
      ],
    }),
  });

  if (!xenditRes.ok) {
    const err = await xenditRes.text();
    console.error("Xendit error (subscription):", err);
    let xfDetail = err;
    try { const xj = JSON.parse(err); xfDetail = xj.message || xj.error_code || err; } catch {}
    // Rollback row pending biar ga nyangkut tanpa invoice.
    await fetch(`${SUPABASE_URL}/rest/v1/lms_subscriptions?id=eq.${subId}`, {
      method: "DELETE",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    return NextResponse.json({ error: `Gagal membuat invoice: ${xfDetail}` }, { status: 500 });
  }

  const invoice = await xenditRes.json();

  // 3. Simpan invoice id ke row subscription. Webhook nanti match by xendit_invoice_id.
  await fetch(`${SUPABASE_URL}/rest/v1/lms_subscriptions?id=eq.${subId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    // invoice-payment-deadline-v1 — simpan batas bayar 24 jam dari Xendit
    body: JSON.stringify({ xendit_invoice_id: invoice.id, payment_deadline: invoice.expiry_date }),
  });

  return NextResponse.json({
    invoice_url: invoice.invoice_url,
    invoice_id: invoice.id,
    external_id: externalId,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // ── ads-conversion-sync ──────────────────────────────────────────────
    // Ikat identitas ini ke click ID iklan (fbclid/gclid/_fbp) yang tersimpan
    // di cookie `linguo_attr`, supaya konversi offline-nya nanti bisa dikirim
    // balik ke Meta/Google. Non-blocking & non-fatal; sengaja SEBELUM branch
    // LMS supaya semua bentuk checkout ikut terekam.
    recordAdAttribution(
      req,
      { email: body?.email, phone: body?.wa_number ?? body?.whatsapp },
      body?.attribution,
    );

    // ── lms-subscription-v1: branch checkout akses LMS (sebelum PRODUCT_PRICES) ──
    if (body?.kind === "lms_subscription") {
      return await handleLmsSubscription(body);
    }

    const { name, email, wa_number: waMasuk, language, program: programMasuk, level, productKey: directKey, ref_code, variant, etp_batch_id } = body;
    let wa_number: string | undefined = waMasuk; // [wa-wajib-digital-v1] bisa diisi dari profil siswa di bawah

    const productKey = directKey || (programMasuk && level ? `${programMasuk}-${String(level).toLowerCase()}` : programMasuk);
    const baseProduct = PRODUCT_PRICES[productKey || ""];
    // [reguler-jan27-harga-v1] harga Reguler ikut tanggal (early bird → normal).
    const product = productKey === "reguler-a1" && baseProduct
      ? { ...baseProduct, amount: getRegulerPrice() }
      : productKey === "ielts-toefl" && baseProduct
        ? { ...baseProduct, amount: getEtpPrice() }
        : baseProduct;
    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 400 });
    }

    // [audit9-invoice-program-v1] Program yang ditulis ke `leads` WAJIB turunan
    // productKey, bukan teks bebas dari body. Dulu body {productKey:"e-learning",
    // program:"Kelas Private", sessions:24} menghasilkan invoice Rp29.000 tapi
    // xendit-webhook (handleFunnelLead) membuat registrasi Kelas Private 24 sesi
    // Lunas+Aktif dari `lead.program`/`lead.sessions`. Sekarang:
    //  - SKU kelas lama (private-*, kids-*) DITOLAK — funnel kelas sudah pindah
    //    ke /api/create-funnel-invoice dan tak ada pemanggil SKU ini lagi.
    //  - program dipaksa ke label kanonik per keluarga productKey; label dari body
    //    hanya dipakai kalau memang salah satu label sah keluarga itu.
    //  - sessions/duration dari body DIBUANG; ETP memakai angka baris etp_batches.
    if (/^(private|kids)-/.test(String(productKey))) {
      return NextResponse.json(
        { error: "Produk ini tidak lagi dijual lewat jalur ini. Silakan daftar lewat linguo.id/daftar." },
        { status: 400 }
      );
    }
    const pk = String(productKey);
    const masuk = typeof programMasuk === "string" ? programMasuk.trim() : "";
    let program: string | null;
    if (pk.startsWith("reguler-")) {
      // RegisterRegulerModal tak mengirim program (webhook mendeteksi Reguler dari
      // kode batch di language) — kosong tetap kosong; FunnelFlow kirim "reguler".
      program = !masuk ? null : ["reguler", "Kelas Reguler"].includes(masuk) ? masuk : "reguler";
    } else if (pk === "ielts-toefl") {
      program = "English Test Preparation (IELTS/TOEFL)";
    } else if (pk.startsWith("simulasi-")) {
      program = "simulasi";
    } else if (pk.startsWith("ebook-") || pk === "e-book") {
      program = "e-book";
    } else if (pk.startsWith("e-learning")) {
      program = "e-learning";
    } else {
      // Produk digital lain (mis. checkout "digital" lama): label bebas boleh,
      // ASAL bukan nama/alias kelas yang akan dibuatkan registrasi oleh webhook.
      program = masuk && !/kelas|private|reguler|regular|kids|ielts|toefl|test prep|translation/i.test(masuk)
        ? masuk
        : "digital";
    }

    // [reguler-buka-dari-batch-v1] Kelas Reguler hanya bisa dibayar untuk bahasa
    // yang batch-nya sedang dibuka (Bug Tracker e384f3be: Reguler Tagalog masih
    // terbayar padahal Batch Oktober hanya Mandarin, Prancis, Jerman).
    if (String(productKey || "").startsWith("reguler")) {
      const closedRejection = await regulerClosedRejection("Kelas Reguler", language);
      if (closedRejection) {
        return NextResponse.json({ error: closedRejection, code: "reguler_tutup" }, { status: 400 });
      }
    }

    // simulasi-paywall-v1: label varian (ITP/iBT/Academic/General) hanya utk
    // deskripsi invoice — entitlement tetap di-grant per test_type oleh webhook.
    const SIM_VARIANT_LABEL: Record<string, string> = {
      itp: "TOEFL ITP", ibt: "TOEFL iBT", academic: "IELTS Academic", general: "IELTS General",
    };
    // [pte-sim-beli-v1] varian "academic" dipakai IELTS DAN PTE — bedakan lewat productKey.
    // [sim-ujian-bahasa-v1] Ujian lain: label dari PAKET (mis. "HSK 3", "DELF B1").
    const isEnglishSim = productKey === "simulasi-toefl" || productKey === "simulasi-ielts" || productKey === "simulasi-pte";
    const variantLabel = productKey === "simulasi-pte"
      ? "PTE Academic"
      : isEnglishSim
      ? (typeof variant === "string" ? SIM_VARIANT_LABEL[variant] : undefined)
      : PAKET.find((p) => p.productKey === productKey && p.variant === variant)?.short;
    const baseDescription = variantLabel
      ? `Simulasi ${variantLabel} — akses lifetime`
      : product.description;

    // ── promo-merdeka-v1: harga promo Kemerdekaan ditegakkan DI SERVER ────────
    // Klien tidak pernah mengirim nominal (anti-tamper), jadi baris ini satu-
    // satunya otoritas harga. Jendela waktunya menutup sendiri (lihat
    // lib/promoMerdeka) — promo berakhir tanpa perlu deploy ulang.
    const promoAmount = promoAmountFor(productKey);
    const unitAmount = promoAmount ?? product.amount;
    // Tandai di deskripsi invoice supaya rekonsiliasi tahu kenapa nominalnya
    // beda dari harga normal — tanpa ini 45.000 terlihat seperti salah bayar.
    const productDescription = promoAmount
      ? `${baseDescription} — Promo Kemerdekaan`
      : baseDescription;

    // ── etp-checkout-v1: harga & judul batch ETP diambil SERVER-SIDE dari baris
    // `etp_batches` (VIEW turunan test_prep_batches). Klien cuma mengirim id-nya,
    // jadi ganti harga di dashboard Test Prep langsung berlaku di checkout tanpa
    // deploy — dan nominalnya tetap tak bisa diutak-atik dari browser.
    // Kalau baris tak ketemu (mis. landing sedang pakai batch cadangan statik),
    // jatuh ke harga PRODUCT_PRICES["ielts-toefl"] di atas.
    let etpAmount: number | null = null;
    let etpDescription: string | null = null;
    // [audit9-invoice-program-v1] jumlah sesi & durasi ETP dari server (baris batch),
    // cadangan 16 sesi @90 menit = deskripsi PRODUCT_PRICES["ielts-toefl"].
    let etpSessions: number | null = productKey === "ielts-toefl" ? 16 : null;
    let etpDuration: number | null = productKey === "ielts-toefl" ? 90 : null;
    if (productKey === "ielts-toefl" && typeof etp_batch_id === "string" && etp_batch_id) {
      try {
        const etpRes = await fetch(
          `${SUPABASE_URL}/rest/v1/etp_batches?id=eq.${encodeURIComponent(etp_batch_id)}&select=title,price,total_sessions,duration_min,start_date,is_active&limit=1`,
          { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
        );
        if (etpRes.ok) {
          const rows = await etpRes.json();
          const row = Array.isArray(rows) ? rows[0] : null;
          if (row && row.is_active !== false && Number(row.price) > 0) {
            // [etp-jan27-harga-v1] batch Jan 2027+ ikut EB/normal berdasar tanggal.
            etpAmount = etpBatchPrice(row);
            if (Number(row.total_sessions) > 0) etpSessions = Number(row.total_sessions);
            if (Number(row.duration_min) > 0) etpDuration = Number(row.duration_min);
            const bulan = new Date(String(row.start_date)).toLocaleDateString("id-ID", {
              month: "long",
              year: "numeric",
            });
            etpDescription = `${row.title} — Batch ${bulan} (${row.total_sessions} sesi @${row.duration_min} menit)`;
          }
        }
      } catch (e) {
        console.warn("ETP batch lookup failed (non-fatal):", e);
      }
    }

    // simulasi-paywall-v1: external_id khusus simulasi (LINGUO-SIM-<test_type>-<ts>)
    // supaya xendit-webhook bisa deteksi & grant simulation_entitlements saat PAID.
    // [sim-ujian-bahasa-v1] daftar jenis tes dari SIM_TEST_TYPES (lib/simulasiPakets).
    const simMatch = SIM_PRODUCT_RE.exec(productKey || "");
    // ebook-fulfillment-v1: external_id e-book membawa SKU (paket + edisi) supaya
    // xendit-webhook bisa bikin baris digital_purchases-nya tanpa menebak dari
    // nominal. Baris `leads` tidak menyimpan productKey, dan harga bundle bisa
    // bentrok antar-edisi (mis. 99.000 = e-book satuan edisi ID *dan* e-learning
    // 6 bulan) — jadi SKU-nya harus ikut di external_id.
    // [ebook-durasi-akses-v1] SKU-nya kini membawa DURASI juga:
    // `ebook-<paket>-id-<6bln|12bln|selamanya>`. Segmen durasi opsional supaya
    // SKU lama (tanpa durasi = akses selamanya) tetap dilayani.
    const ebookMatch =
      /^ebook-(satuan|hemat|populer|all)-(id|en)(?:-(6bln|12bln|selamanya))?$/.exec(productKey || "");
    const externalId = simMatch
      ? `LINGUO-SIM-${simMatch[1]}-${Date.now()}`
      : ebookMatch
      ? `LINGUO-EBOOK-${ebookMatch[1]}-${ebookMatch[2]}-${ebookMatch[3] ?? "selamanya"}-${Date.now()}`
      : `LINGUO-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    // [wa-wajib-digital-v1] Simulasi & e-book: nomor WA WAJIB. Dulu user login
    // boleh checkout tanpa WA → lead lahir cuma dengan email dan tak bisa
    // di-follow-up. Nomor dari form dipakai apa adanya; kalau kosong dicari di
    // profil siswa; kosong dua-duanya → ditolak, klien memunculkan kolomnya.
    // [sim-ujian-bahasa-v1] Jangan menjual simulasi yang belum punya satu pun paket
    // terbit (test_simulations.is_published) — "segera" dibuka otomatis dari DB.
    if (simMatch && !(await simTestTypeSellable(simMatch[1]))) {
      return NextResponse.json(
        { error: "Simulasi ini masih disiapkan dan belum bisa dibeli. Coba lagi nanti ya.", code: "sim_belum_terbit" },
        { status: 400 },
      );
    }

    if (simMatch || ebookMatch) {
      const admin = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
      const waPasti = await pastikanWaPembeli(admin, { email: String(email || ""), kiriman: wa_number });
      if (!waPasti) {
        return NextResponse.json({ error: PESAN_WA_WAJIB, code: KODE_WA_WAJIB }, { status: 400 });
      }
      if (!normalisasiWa(wa_number)) wa_number = `+${waPasti}`;
    }

    // ── addon-ebook-recording-v1 → [addon-harga-per-jenis-v1] ────────────────
    // Modul (E-Book) Rp150.000 dan Recording Kelas Rp100.000 kini add-on
    // TERPISAH (dua-duanya Rp250.000); dulu satu bundel Rp150.000 untuk
    // keduanya — laporan Faujiah 16 Sep 2026. Body lama (`addon: true`) tetap
    // dilayani lewat normalizeAddonPick() = dua-duanya.
    const addonPick = normalizeAddonPick(body);
    const wantsAddon = addonPick.ebook || addonPick.recording;
    const addonAmount = addonPickAmount(addonPick);
    const ADDON_DESC = addonPickLabel(addonPick);
    const finalUnitAmount = etpAmount ?? unitAmount;
    const finalDescription = etpDescription ?? productDescription;
    const totalAmount = finalUnitAmount + addonAmount;

    // ── affiliate-attribution-v1 ─────────────────────────────────────────
    // Last-touch referral: middleware drops a `linguo_ref` cookie when a
    // visitor lands with ?ref=CODE. Resolve it to an affiliate_id here so the
    // lead carries attribution into the xendit-webhook commission engine.
    // Non-fatal: a missing cookie or unknown code just means no attribution.
    // referral-code-field-v1 — a code the user typed into the funnel/checkout
    // form wins over the cookie (explicit intent > last-touch). TODO: ensure
    // ref_code column exists in leads table if you want to persist the raw code.
    let affiliateRefCode: string | null = null;
    let affiliateId: string | null = null;
    const refCookie = req.cookies.get("linguo_ref")?.value;
    const refValue = (typeof ref_code === "string" && ref_code.trim()) || refCookie || null;
    if (refValue) {
      try {
        const affRes = await fetch(
          // ilike (bukan eq) → pencocokan kode case-insensitive. Cookie
          // `linguo_ref` di-uppercase oleh middleware, sedangkan kode di DB
          // bisa bermerek mixed-case (mis. "LinguoTroy") — ilike menjembatani.
          `${SUPABASE_URL}/rest/v1/affiliates?referral_code=ilike.${encodeURIComponent(
            refValue
          )}&select=id&limit=1`,
          {
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
            },
          }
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

    const leadRes = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        name, email, wa_number, language, program, level,
        source: "landing-page",
        payment_status: "PENDING",
        xendit_external_id: externalId,
        amount: totalAmount,
        affiliate_ref_code: affiliateRefCode,
        affiliate_id: affiliateId,
        // funnel-sessions-sync-v1 — dibawa supaya xendit-webhook bisa mengisi
        // registrations.sessions_total / duration / price_per_session.
        // [audit9-invoice-program-v1] TIDAK lagi dari body — hanya ETP (dari server).
        ...(etpSessions ? { sessions: etpSessions } : {}),
        ...(etpDuration ? { duration: etpDuration } : {}),
        // addon fields cuma dikirim kalau opt-in -> pendaftaran normal ga nyentuh kolom baru
        // [addon-harga-per-jenis-v1] `addon_ebook_recording` dibaca sebagai
        // "REKAMAN ikut" (lihat lib/addonAccess + xendit-webhook), jadi pembeli
        // modul-saja TIDAK boleh menyalakannya — jenis pastinya di `addon_type`.
        ...(wantsAddon
          ? {
              addon_ebook_recording: addonPick.recording,
              addon_amount: addonAmount,
              addon_type: addonPickLeadType("Kelas Reguler", addonPick),
            }
          : {}),
      }),
    });

    if (!leadRes.ok) {
      const err = await leadRes.text();
      console.error("Supabase error:", err);
      return NextResponse.json({ error: `Gagal menyimpan data: ${err}` }, { status: 500 });
    }

    const xenditRes = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(XENDIT_SECRET_KEY + ":").toString("base64")}`,
      },
      body: JSON.stringify({
        external_id: externalId,
        amount: totalAmount,
        payer_email: email,
        description: `${finalDescription}${wantsAddon ? ` + ${ADDON_DESC}` : ""}${language ? ` — ${language}` : ""}`,
        currency: "IDR",
        invoice_duration: 86400,
        // invoice-email-notif-v1 — set notifikasi eksplisit supaya Xendit
        // mengirim email/WA invoice ke customer saat invoice dibuat.
        should_send_email: true,
        customer_notification_preference: {
          invoice_created: ["email", "whatsapp"],
          invoice_reminder: ["email", "whatsapp"],
          invoice_paid: ["email", "whatsapp"],
        },
        customer: {
          given_names: name,
          email: email,
          // wa_number opsional (user login bisa checkout tanpa isi WA) —
          // jangan kirim "+62undefined" ke Xendit kalau kosong.
          ...(wa_number ? { mobile_number: xenditMobile(wa_number) } : {}),
        },
        success_redirect_url: `${BASE_URL}/payment/success?id=${externalId}`,
        failure_redirect_url: `${BASE_URL}/payment/failed?id=${externalId}`,
        items: [
          { name: finalDescription, quantity: 1, price: finalUnitAmount },
          // [addon-harga-per-jenis-v1] modul & rekaman jadi baris sendiri di invoice.
          ...(addonPick.ebook ? [{ name: ADDON_EBOOK_LABEL, quantity: 1, price: ADDON_EBOOK_PRICE }] : []),
          ...(addonPick.recording ? [{ name: ADDON_RECORDING_LABEL, quantity: 1, price: ADDON_RECORDING_PRICE }] : []),
        ],
      }),
    });

    if (!xenditRes.ok) {
      const err = await xenditRes.text();
      console.error("Xendit error:", err);
      let xfDetail = err; // invoice-error-detail-v1
      try { const xj = JSON.parse(err); xfDetail = xj.message || xj.error_code || err; } catch {}
      return NextResponse.json({ error: `Gagal membuat invoice: ${xfDetail}` }, { status: 500 });
    }

    const invoice = await xenditRes.json();

    await fetch(
      `${SUPABASE_URL}/rest/v1/leads?xendit_external_id=eq.${externalId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify({
          xendit_invoice_id: invoice.id,
          xendit_invoice_url: invoice.invoice_url,
          // invoice-payment-deadline-v1 — simpan batas bayar 24 jam dari Xendit
          payment_deadline: invoice.expiry_date,
        }),
      }
    );

    return NextResponse.json({
      invoice_url: invoice.invoice_url,
      invoice_id: invoice.id,
      external_id: externalId,
    });
  } catch (error) {
    console.error("Create invoice error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
