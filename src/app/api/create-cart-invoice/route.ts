// [pustaka-keranjang-v1] Checkout keranjang: BANYAK produk digital → SATU invoice Xendit.
//
// Kenapa route sendiri, bukan edge fn xendit-create-digital-invoice: edge fn itu
// satu-invoice-satu-produk sampai ke akarnya — external_id-nya
// `linguo-digital-<purchase_id>-<ts>` menanam SATU id baris digital_purchases,
// dan webhook-nya (`handleDigitalPurchase` di linguo-app) membacanya dengan
// .single() lalu update .eq("id", id). Keranjang butuh N baris per invoice, jadi
// formatnya memang tak muat di sana. Repo landing sendiri sudah punya
// XENDIT_SECRET_KEY + service role, jadi tak perlu deploy lintas repo.
//
// external_id = `LINGUO-CART-<uuid>-<ts>`. Awalannya sengaja baru: LINGUO-EBOOK-/
// SIM-/INV-/REG- sudah punya arti masing-masing.
//
// ⚠️ Yang MEMENUHI invoice ini adalah edge function `xendit-webhook`
// (linguo-app, handler `handleCartPurchase`) — itu yang terdaftar sebagai
// callback di Xendit. `src/app/api/xendit-webhook/route.ts` di repo ini punya
// fulfillCartPurchase yang isinya sama persis, tapi TAK PERNAH DIPANGGIL; sampai
// 22 Agu 2026 itu berarti tiap checkout keranjang yang lunas cuma tercatat
// sebagai ORPHAN_PAYMENT. Kalau logikanya berubah, ubah di edge function-nya.
//
// ⚠️ Gotcha DB (sama seperti /api/promo-digital): `digital_purchases` punya
// trigger BEFORE INSERT OR UPDATE `sync_digital_purchase_to_registration` yang
// menyalin baris LUNAS ke `registrations` dengan source_digital_purchase_id =
// id baris itu sendiri — pada BEFORE INSERT barisnya belum ada → FK gagal.
// Karena itu baris keranjang lahir sebagai "Belum Bayar", dan baru webhook yang
// mengubahnya jadi Lunas.
//
// ⚠️ `digital_purchases.source` dijaga CHECK constraint. Dipakai "xendit"
// (nilai yang memang sudah ada), BUKAN nilai baru seperti "cart" — nilai baru
// akan ditolak constraint dan seluruh checkout gagal.

// [onboarding-belanja-v1] Keranjang kini boleh berisi SIMULASI TES juga.
// Simulasi tidak punya baris di `digital_products` (aksesnya lewat
// `simulation_entitlements` per email + jenis tes), jadi ia tak bisa jadi baris
// digital_purchases. Yang dititipkan ke invoice ini: satu baris `leads`
// program='simulasi' per jenis tes, ber-xendit_external_id `<extId>-sim-<jenis>`.
// Pemenuhannya di edge fn `xendit-webhook` → `handleCartPurchase`, yang mencari
// lead-lead itu lewat xendit_invoice_id lalu menerbitkan entitlement-nya.
// Kalau pola external_id di sini diubah, ubah juga di sana.

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { fetchProductLangs, materialReady } from "@/lib/digitalAccess";
import { promoAmountFor } from "@/lib/promoMerdeka";
import { SIM_TEST_TYPES, type SimTestType } from "@/lib/simulasiPakets";
import { simTestTypeSellable } from "@/lib/simTersediaServer";
import { KODE_WA_WAJIB, PESAN_WA_WAJIB, pastikanWaPembeli } from "@/lib/waPembeli";
import { hitungPaketLengkap, type ModulDimiliki } from "@/lib/bundelEbook";
import { amanIlike } from "@/lib/amanIlike"; // [audit9-ilike-escape-v1]
import { HARGA_PROMO_AFILIATOR_ELEARNING, hargaDiskonEbookAfiliator, hargaPromoAfiliator, idAfiliatorDariKode, rapikanKode } from "@/lib/elearningPromoAfiliator";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const XENDIT_SECRET_KEY = process.env.XENDIT_SECRET_KEY!;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://linguo.id";

const NO_STORE = { "Cache-Control": "no-store, private, max-age=0" };
const MAKS_ITEM = 20;

// [onboarding-belanja-v1] Simulasi Tes. Harga normalnya sama dengan
// PRODUCT_PRICES di /api/create-invoice (79.000) dan tetap ditentukan SERVER;
// promoAmountFor menutup jendela promonya sendiri tanpa deploy.
// [sim-ujian-bahasa-v1] Daftar jenis tes kini dari lib/simulasiPakets (satu sumber).
const SIM_HARGA_NORMAL = 79000;
const hargaSimulasi = (t: SimTestType) => promoAmountFor(`simulasi-${t}`) ?? SIM_HARGA_NORMAL;
const SIM_LABEL: Record<SimTestType, string> = {
  toefl: "Simulasi TOEFL — ITP & iBT (3x pengerjaan)",
  ielts: "Simulasi IELTS — Academic & General (3x pengerjaan)",
  pte: "Simulasi PTE Academic (3x pengerjaan)",
  // [sim-ujian-bahasa-v1]
  hsk: "Simulasi HSK 1–9, standar HSK 3.0 (3x pengerjaan)",
  jlpt: "Simulasi JLPT N5–N1 (3x pengerjaan)",
  topik: "Simulasi TOPIK I & II (3x pengerjaan)",
  goethe: "Simulasi Goethe-Zertifikat A1–C1 (3x pengerjaan)",
  tocfl: "Simulasi TOCFL Band A & B (3x pengerjaan)",
  delf: "Simulasi DELF A1–B2 (3x pengerjaan)",
  dele: "Simulasi DELE A1–B2 (3x pengerjaan)",
};

// [ebook-modul-dashboard-v1] Tab Pembayaran WA Inbox (dashboard.linguo.id) memakai
// route ini lewat jalur TAMU untuk menagih modul e-book atas nama siswa — satu
// link untuk banyak modul, dan saat lunas barisnya langsung jadi akses
// Perpustakaan (beda dengan create-manual-invoice yang cuma membuat registrasi).
// Beda origin → butuh CORS; yang diizinkan cuma subdomain internal Linguo.
const ORIGIN_INTERNAL = /^https:\/\/(dashboard|teach|meet)\.linguo\.id$|^http:\/\/localhost:\d+$/;
function corsUntuk(req: NextRequest): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  if (!ORIGIN_INTERNAL.test(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    Vary: "Origin",
  };
}

export function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsUntuk(req) });
}

export async function POST(req: NextRequest) {
  // Tanpa try/catch, exception tak terduga jadi 500 TANPA header CORS → browser
  // dashboard cuma melihat "Failed to fetch" dan penyebab aslinya hilang.
  let res: NextResponse;
  try {
    res = await buatInvoice(req);
  } catch (e) {
    console.error("[create-cart-invoice] error tak terduga:", e);
    res = tolak("Server gagal memproses invoice — coba lagi sebentar.", 500);
  }
  for (const [k, v] of Object.entries(corsUntuk(req))) res.headers.set(k, v);
  return res;
}

function tolak(pesan: string, status: number, code?: string) {
  return NextResponse.json({ ok: false, error: pesan, ...(code ? { code } : {}) }, { status, headers: NO_STORE });
}

interface ItemMasuk { productId: string; pricingId: string }

// [elearning-keranjang-tamu-v1] Identitas pembeli yang BELUM login. Etalase
// e-learning (/toko/paket-elearning) terbuka untuk publik — memaksa login dulu
// cuma memindahkan orang keluar dari alur beli. Barisnya lahir tanpa
// auth_user_id; kepemilikan tetap ketemu karena Perpustakaan mencocokkan
// buyer_email juga (akun yang dibuat sesudah bayar auth_user_id-nya NULL).
interface Tamu { nama: string; email: string; telepon: string | null }

async function buatInvoice(req: NextRequest): Promise<NextResponse> {
  let accessToken = "";
  let items: ItemMasuk[] = [];
  let simMinta: SimTestType[] = [];
  let referralCode: string | null = null;
  let tamu: Tamu | null = null;
  // [wa-wajib-digital-v1] nomor dari form — dibaca untuk tamu MAUPUN sesi login
  let teleponKiriman: string | null = null;
  try {
    const body = await req.json();
    accessToken = String(body.accessToken ?? "");
    teleponKiriman = body.buyer_phone ? String(body.buyer_phone).trim() : null;
    referralCode = body.referral_code ? String(body.referral_code) : null;
    const email = String(body.buyer_email ?? "").trim().toLowerCase();
    const nama = String(body.buyer_name ?? "").trim();
    if (!accessToken && email) {
      tamu = { nama, email, telepon: body.buyer_phone ? String(body.buyer_phone).trim() : null };
    }
    items = Array.isArray(body.items)
      ? body.items
          .map((x: unknown) => {
            const o = (x ?? {}) as Record<string, unknown>;
            return { productId: String(o.productId ?? ""), pricingId: String(o.pricingId ?? "") };
          })
          .filter((x: ItemMasuk) => x.productId && x.pricingId)
      : [];
    simMinta = Array.isArray(body.sim_items)
      ? Array.from(
          new Set(
            body.sim_items
              .map((x: unknown) => String((x as Record<string, unknown>)?.testType ?? "").toLowerCase())
              .filter((t: string): t is SimTestType => (SIM_TEST_TYPES as readonly string[]).includes(t)),
          ),
        )
      : [];
  } catch {
    return tolak("Permintaan tidak terbaca", 400);
  }
  if (!accessToken && !tamu) return tolak("Sesi tidak terbaca — coba muat ulang halaman.", 401);
  if (tamu && (!tamu.nama || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(tamu.email))) {
    return tolak("Nama dan email yang valid wajib diisi.", 400);
  }
  if (items.length === 0 && simMinta.length === 0) return tolak("Keranjang kosong.", 400);
  if (items.length + simMinta.length > MAKS_ITEM) {
    return tolak(`Maksimal ${MAKS_ITEM} produk sekali checkout.`, 400);
  }

  // Produk kembar di satu keranjang = dua baris kepemilikan untuk barang yang
  // sama. Dibuang di sini, bukan cuma di UI.
  const unik = new Map<string, ItemMasuk>();
  for (const it of items) if (!unik.has(it.productId)) unik.set(it.productId, it);
  items = [...unik.values()];

  // ── 1. Siapa yang meminta? ────────────────────────────────────────────────
  // Dua jalur: sesi login (Perpustakaan) atau tamu (etalase publik). Sisa alur
  // di bawah cuma memakai `email`, `pembeliNama`, `authUserId` — jadi tak ada
  // percabangan lain sesudah blok ini.
  let email: string;
  let pembeliNama: string;
  let pembeliTelepon: string | null = null;
  let authUserId: string | null = null;

  if (accessToken) {
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authErr } = await userClient.auth.getUser();
    if (authErr || !user?.email) return tolak("Sesi tidak valid atau sudah habis", 401);
    email = user.email.toLowerCase();
    authUserId = user.id;
    pembeliNama =
      (user.user_metadata?.full_name as string) ||
      (user.user_metadata?.name as string) ||
      email.split("@")[0];
    pembeliTelepon =
      (user.user_metadata?.phone as string) || (user.phone ? `+${user.phone}` : null);
  } else {
    email = tamu!.email;
    pembeliNama = tamu!.nama;
    pembeliTelepon = tamu!.telepon;
  }

  const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // [wa-wajib-digital-v1] Tanpa nomor WA pembelinya tak bisa di-follow-up —
  // lead & baris pembelian lahir cuma dengan email. Nomor dicari dari form
  // dulu, lalu profil siswa yang sudah tersimpan; kosong dua-duanya = ditolak
  // dan klien memunculkan kolom WA-nya (KODE_WA_WAJIB).
  pembeliTelepon = await pastikanWaPembeli(admin, { email, authUserId, kiriman: teleponKiriman ?? pembeliTelepon });
  if (!pembeliTelepon) return tolak(PESAN_WA_WAJIB, 400, KODE_WA_WAJIB);

  // ── 2. Produk & harganya dibaca ULANG dari DB ─────────────────────────────
  // Harga yang dikirim klien sengaja tidak dipakai sama sekali. Yang dipercaya
  // cuma pasangan (productId, pricingId); nominalnya dari digital_product_pricing.
  const ids = items.map((x) => x.productId);
  const { data: prods, error: prodErr } = ids.length
    ? await admin
        .from("digital_products")
        .select("id, type, title, slug, language, is_active, file_url, video_playlist_url, digital_product_pricing ( id, price, duration_days, display_label, is_active )")
        .in("id", ids)
    : { data: [], error: null };
  if (prodErr) return tolak("Gagal membaca katalog produk", 500);

  type Tier = { id: string; price: number | null; duration_days: number | null; display_label: string | null; is_active: boolean };
  type Prod = {
    id: string; type: string; title: string; slug: string | null; language: string | null;
    is_active: boolean; file_url: string | null; video_playlist_url: string | null;
    digital_product_pricing?: Tier[];
  };
  const katalog = (prods ?? []) as unknown as Prod[];

  // ── 3. Sudah dimiliki? ────────────────────────────────────────────────────
  // Kepemilikan dicocokkan persis seperti Perpustakaan: auth_user_id ATAU email
  // (akun yang dibuat sesudah bayar punya auth_user_id NULL).
  const { data: milik } = await admin
    .from("digital_purchases")
    .select("product_id, source, digital_products ( title, language, type )")
    .eq("payment_status", "Lunas")
    .or(
      authUserId
        ? `auth_user_id.eq.${authUserId},buyer_email.ilike.${amanIlike(email)}`
        : `buyer_email.ilike.${amanIlike(email)}`,
    );
  type BarisMilik = { product_id: string; source: string | null; digital_products: ModulDimiliki | ModulDimiliki[] | null };
  const barisMilik = (milik ?? []) as unknown as BarisMilik[];
  // [ebook-paket-lengkap-v1] Baris cicip ('preview', Rp0, Unit 1 saja) juga
  // berstatus Lunas, tapi BUKAN kepemilikan — yang pernah mencicip A1 harus tetap
  // bisa membelinya (termasuk sebagai bagian Paket Lengkap).
  const milikPenuh = barisMilik.filter((r) => r.source !== "preview");
  const dimiliki = new Set(milikPenuh.map((r) => r.product_id));
  // Modul yang sudah dimiliki ikut menutup syarat A1–B2 Paket Lengkap.
  const modulDimiliki: ModulDimiliki[] = milikPenuh
    .map((r) => (Array.isArray(r.digital_products) ? r.digital_products[0] : r.digital_products))
    .filter((d): d is ModulDimiliki => !!d);

  // [onboarding-belanja-v1] Simulasi yang masih bisa dikerjakan tidak dijual ulang.
  // [simulasi-batas-3x-v1] Jatah 3x-nya habis → boleh dibeli lagi (menambah 3).
  // Kuncinya EMAIL (sama seperti has_simulation_access()).
  const simSah: SimTestType[] = [];
  const simDitolak: string[] = [];
  if (simMinta.length > 0) {
    const jatah = await Promise.all(
      simMinta.map(async (t) => {
        const { data, error } = await admin.rpc("sim_jatah", { p_uid: null, p_email: email, p_test_type: t });
        if (error) throw error;
        return [t, data as { blocked: boolean } | null] as const;
      }),
    );
    const punya = new Set(jatah.filter(([, j]) => j && !j.blocked).map(([t]) => t));
    for (const t of simMinta) {
      if (punya.has(t)) simDitolak.push(`Simulasi ${t.toUpperCase()} sudah bisa kamu akses`);
      // [sim-ujian-bahasa-v1] belum ada satu pun paket terbit → jangan ditagih.
      else if (!(await simTestTypeSellable(t))) simDitolak.push(`Simulasi ${t.toUpperCase()} masih disiapkan`);
      else simSah.push(t);
    }
  }

  const langs = ids.length ? await fetchProductLangs(admin, ids) : {};

  // ── 4. Susun baris yang sah ───────────────────────────────────────────────
  const sah: { prod: Prod; tier: Tier }[] = [];
  const ditolak: string[] = [...simDitolak];
  for (const it of items) {
    const p = katalog.find((x) => x.id === it.productId);
    if (!p || p.is_active === false) { ditolak.push("produk tidak ditemukan"); continue; }
    if (dimiliki.has(p.id)) { ditolak.push(`${p.title} sudah ada di Perpustakaan kamu`); continue; }
    // Alasan sama dengan tombol Beli satuan: menjual modul yang berkasnya belum
    // diunggah cuma memindahkan kekecewaan ke sesudah pembayaran.
    if (!materialReady(p as Parameters<typeof materialReady>[0], langs[p.id])) {
      ditolak.push(`${p.title} materinya belum siap`); continue;
    }
    const tier = (p.digital_product_pricing ?? []).find(
      (t) => t.id === it.pricingId && t.is_active !== false,
    );
    // Tier WAJIB milik produk itu sendiri — tanpa cek ini, pricingId e-book
    // termurah bisa dipasang ke produk termahal dari console browser.
    if (!tier || typeof tier.price !== "number" || tier.price <= 0) {
      ditolak.push(`${p.title} paket harganya tidak berlaku`); continue;
    }
    sah.push({ prod: p, tier });
  }

  if (sah.length === 0 && simSah.length === 0) {
    return tolak(
      ditolak.length > 0 ? `Tak ada yang bisa dibayar: ${ditolak.join("; ")}.` : "Keranjang kosong.",
      409,
    );
  }

  // [ebook-paket-lengkap-v1] Harga final per baris — modul yang masuk Paket
  // Lengkap A1–B2 dibagi rata; sisanya harga tiernya sendiri.
  const paket = hitungPaketLengkap(
    sah.map((x) => ({
      productId: x.prod.id,
      title: x.prod.title,
      language: x.prod.language,
      type: x.prod.type,
      durationDays: x.tier.duration_days,
      price: x.tier.price ?? 0,
    })),
    modulDimiliki,
  );
  // [elearning-promo-afiliator-v1] E-Learning 6 bulan + kode afiliator aktif → Rp29.000.
  // affiliate_id ikut diisi: mesin komisi di xendit-webhook (processAffiliateCommission)
  // melewati baris tanpa affiliate_id — dulu komisi keranjang tak pernah tercatat.
  const affiliateId = referralCode ? await idAfiliatorDariKode(admin, referralCode) : null;
  let kodeSah = affiliateId !== null;
  if (kodeSah) referralCode = rapikanKode(referralCode);
  // [elearning-promo-afiliator-v3] Harga Rp29rb hanya SEKALI per pembeli: email yang
  // sudah pernah LUNAS memakai promo ini (baris afiliator + amount promo) tidak
  // dapat lagi — cegah satu orang mengulang beli murah dengan kode yang sama/beda.
  // Bagi keranjang yang berisi baris promo: tolak jelas (bukan diam-diam harga normal,
  // itu yang bikin pembeli kaget di invoice).
  if (kodeSah && sah.some((x) => hargaPromoAfiliator(x.prod.type, x.tier.duration_days, true, x.tier.price ?? 0) !== null)) {
    const { data: pernah } = await admin
      .from("digital_purchases")
      .select("id")
      .ilike("buyer_email", email)
      .eq("payment_status", "Lunas")
      .eq("amount", HARGA_PROMO_AFILIATOR_ELEARNING)
      .not("affiliate_id", "is", null)
      .limit(1);
    if ((pernah?.length ?? 0) > 0) {
      return tolak(
        "Kode afiliator ini hanya berlaku sekali per pembeli, dan email ini sudah pernah memakainya. Kosongkan kolom kode untuk lanjut dengan harga normal.",
        409,
        "PROMO_SUDAH_DIPAKAI",
      );
    }
  }
  // [elearning-promo-afiliator-v2] paket.harga berisi SEMUA baris (yang tak kena
  // paket = harga normal tiernya), jadi `paket.harga.get(id) ?? promo` dulu selalu
  // berhenti di harga normal — promo Rp29rb tak pernah terpasang (laporan #fba1eba0,
  // invoice Rp79rb padahal kodenya sah). Paket hanya menang untuk baris dalamPaket.
  const hargaBaris = (x: { prod: Prod; tier: Tier }) =>
    (paket.dalamPaket.has(x.prod.id) ? paket.harga.get(x.prod.id) : undefined) ??
    hargaPromoAfiliator(x.prod.type, x.tier.duration_days, kodeSah, x.tier.price ?? 0) ??
    // [ebook-diskon-afiliator-v1] e-book + kode afiliator/Lingfluencer → potong Rp10rb
    hargaDiskonEbookAfiliator(x.prod.type, kodeSah, x.tier.price ?? 0) ??
    x.tier.price ?? 0;
  const promoAfiliator = (x: { prod: Prod; tier: Tier }) =>
    !paket.dalamPaket.has(x.prod.id) && (
      hargaPromoAfiliator(x.prod.type, x.tier.duration_days, kodeSah, x.tier.price ?? 0) !== null ||
      hargaDiskonEbookAfiliator(x.prod.type, kodeSah, x.tier.price ?? 0) !== null
    );

  const simBaris = simSah.map((t) => ({ testType: t, harga: hargaSimulasi(t) }));
  const total =
    sah.reduce((n, x) => n + hargaBaris(x), 0) +
    simBaris.reduce((n, x) => n + x.harga, 0);
  if (total <= 0) return tolak("Total belanja tidak valid.", 400);

  // ── 5. Baris kepemilikan lahir dulu sebagai "Belum Bayar" ─────────────────
  // Urutannya: baris dulu → invoice. Kalau invoice gagal, barisnya dihapus lagi
  // (bersih). Kalau dibalik, invoice yang gagal dicatat akan jadi tagihan hidup
  // yang tak punya baris kepemilikan — persis pembayaran yatim yang dihindari.
  const extId = `LINGUO-CART-${crypto.randomUUID()}-${Date.now()}`;
  const payload = sah.map((x, i) => ({
    product_id: x.prod.id,
    pricing_id: x.tier.id,
    buyer_email: email,
    buyer_name: pembeliNama,
    buyer_phone: pembeliTelepon,
    amount: hargaBaris(x),
    payment_status: "Belum Bayar",
    xendit_status: "PENDING",
    // Baris ke-2 dst diberi sufiks: kolom ini dipakai sebagai kunci match 1:1 di
    // tempat lain, jadi satu external_id tak boleh punya banyak baris identik.
    // Pola sufiks yang sama dipakai fulfillEbookLead di webhook.
    xendit_external_id: i === 0 ? extId : `${extId}-${i + 1}`,
    access_granted: false,
    source: "xendit",
    ...(authUserId ? { auth_user_id: authUserId } : {}),
    ...(referralCode ? { affiliate_ref_code: referralCode } : {}),
    ...(affiliateId ? { affiliate_id: affiliateId } : {}),
  }));

  let barisIds: string[] = [];
  if (payload.length > 0) {
    const { data: baris, error: insErr } = await admin
      .from("digital_purchases")
      .insert(payload)
      .select("id");
    if (insErr || !baris || baris.length === 0) {
      console.error("[create-cart-invoice] insert gagal:", insErr);
      return tolak(
        `Gagal menyiapkan pesanan${insErr?.code ? ` (kode ${insErr.code})` : ""}. Coba lagi sebentar.`,
        500,
      );
    }
    barisIds = baris.map((r: { id: string }) => r.id);
  }

  // [onboarding-belanja-v1] Baris `leads` untuk tiap Simulasi Tes di keranjang.
  // Bentuknya sengaja sama dengan lead yang dibuat /api/create-invoice untuk
  // pembelian simulasi satuan (program='simulasi', level=<jenis tes>) — itu satu-
  // satunya sumber baris "Simulasi Tes" di Overview, dan webhook membacanya untuk
  // tahu email siapa yang berhak.
  let simLeadIds: string[] = [];
  if (simBaris.length > 0) {
    const { data: leadRows, error: leadErr } = await admin
      .from("leads")
      .insert(simBaris.map((x) => ({
        name: pembeliNama,
        email,
        wa_number: pembeliTelepon,
        program: "simulasi",
        level: x.testType,
        source: "landing-page",
        payment_status: "PENDING",
        xendit_external_id: `${extId}-sim-${x.testType}`,
        amount: x.harga,
        ...(referralCode ? { affiliate_ref_code: referralCode } : {}),
      })))
      .select("id");
    if (leadErr || !leadRows || leadRows.length === 0) {
      console.error("[create-cart-invoice] lead simulasi gagal:", leadErr);
      if (barisIds.length > 0) await admin.from("digital_purchases").delete().in("id", barisIds);
      return tolak("Gagal menyiapkan pesanan Simulasi Tes. Coba lagi sebentar.", 500);
    }
    simLeadIds = leadRows.map((r: { id: string }) => r.id);
  }

  /** Bersih-bersih saat invoice gagal — jangan tinggalkan pesanan tanpa tagihan. */
  const batalkanBaris = async () => {
    if (barisIds.length > 0) await admin.from("digital_purchases").delete().in("id", barisIds);
    if (simLeadIds.length > 0) await admin.from("leads").delete().in("id", simLeadIds);
  };

  // ── 6. Invoice Xendit ─────────────────────────────────────────────────────
  const rapiTipe = (t: string) => (t === "ebook" ? "E-Book" : t === "elearning" ? "E-Learning" : "Produk");
  try {
    const xres = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(XENDIT_SECRET_KEY + ":").toString("base64")}`,
      },
      body: JSON.stringify({
        external_id: extId,
        amount: total,
        payer_email: email,
        description:
          sah.length + simBaris.length === 1
            ? `Linguo — ${sah[0] ? sah[0].prod.title : SIM_LABEL[simBaris[0].testType]}`
            : paket.bahasa.length > 0
              ? `Linguo — Paket Lengkap A1–B2 ${paket.bahasa.join(", ")}${sah.length + simBaris.length > paket.dalamPaket.size ? ` + ${sah.length + simBaris.length - paket.dalamPaket.size} produk lain` : ""}`
              : `Linguo — ${sah.length + simBaris.length} produk digital (Perpustakaan)`,
        currency: "IDR",
        invoice_duration: 86400,
        should_send_email: true,
        customer_notification_preference: {
          invoice_created: ["email", "whatsapp"],
          invoice_reminder: ["email", "whatsapp"],
          invoice_paid: ["email", "whatsapp"],
        },
        success_redirect_url: authUserId
          ? `${BASE_URL}/akun?menu=pustaka&bayar=sukses`
          : `${BASE_URL}/toko/success`,
        failure_redirect_url: authUserId ? `${BASE_URL}/akun?menu=pustaka` : `${BASE_URL}/toko/failed`,
        // Rinciannya ikut ke halaman Xendit + email tagihan, jadi pembeli bisa
        // memeriksa isi keranjangnya sebelum membayar.
        items: [
          ...sah.map((x) => ({
            name: `${rapiTipe(x.prod.type)} — ${x.prod.title}${x.tier.display_label ? ` (${x.tier.display_label})` : ""}${paket.dalamPaket.has(x.prod.id) ? " · Paket Lengkap A1–B2" : ""}${promoAfiliator(x) ? " · Promo kode afiliator" : ""}`,
            quantity: 1,
            price: hargaBaris(x),
          })),
          ...simBaris.map((x) => ({ name: SIM_LABEL[x.testType], quantity: 1, price: x.harga })),
        ],
      }),
    });

    if (!xres.ok) {
      const errTeks = await xres.text();
      console.error("[create-cart-invoice] Xendit gagal:", errTeks);
      let detail = errTeks;
      try { const j = JSON.parse(errTeks); detail = j.message || j.error_code || errTeks; } catch {}
      await batalkanBaris();
      return tolak(`Gagal membuat invoice: ${detail}`, 502);
    }

    const invoice = await xres.json();
    if (barisIds.length > 0) {
      await admin
        .from("digital_purchases")
        .update({ xendit_invoice_id: invoice.id })
        .in("id", barisIds);
    }
    // Kunci pencarian webhook untuk lead simulasi = xendit_invoice_id.
    if (simLeadIds.length > 0) {
      await admin.from("leads").update({ xendit_invoice_id: invoice.id }).in("id", simLeadIds);
    }

    return NextResponse.json(
      {
        ok: true,
        invoice_url: invoice.invoice_url,
        invoice_id: invoice.id,
        external_id: extId,
        total,
        jumlah: sah.length + simBaris.length,
        paket_lengkap: paket.bahasa,
        hemat: paket.hemat,
        // Item yang gugur dilaporkan apa adanya supaya UI bisa bilang mana yang
        // tak ikut dibayar — bukan diam-diam menagih lebih sedikit.
        ditolak,
      },
      { headers: NO_STORE },
    );
  } catch (e) {
    console.error("[create-cart-invoice] error:", e);
    await batalkanBaris();
    return tolak("Gagal menghubungi Xendit. Coba lagi sebentar.", 502);
  }
}
