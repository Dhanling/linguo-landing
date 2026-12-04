// [pustaka-grant-new-edition-v1] Beri akses SELURUH e-book "new edition" ke satu akun,
// tanpa lewat popup Beli / kode promo.
//
// Kenapa manual: pintu satu-satunya kode promo (FREEEBOOK) ada di popup Beli, yang
// cuma muncul kalau produknya punya baris `digital_product_pricing`; lagipula promo
// mengunci akses ke 30 hari. Di sini aksesnya diterbitkan langsung dengan service role
// dan TANPA kedaluwarsa (`expires_at: null` = "Selamanya" di LibraryView.accessInfo).
//
// ⚠️ Pola WAJIB: insert `payment_status:'Belum Bayar'` dulu → UPDATE jadi 'Lunas'.
// Trigger BEFORE INSERT `sync_digital_purchase_to_registration` menyalin baris LUNAS ke
// `registrations` dengan FK ke id baris itu sendiri — saat BEFORE INSERT barisnya belum
// ada, FK gagal (23503). Konsekuensi yang disengaja: tiap baris melahirkan mirror
// `registrations` Rp0.
//
// Pakai: node scripts/grant-ebook-new-edition.mjs [email]

import { createClient } from "@supabase/supabase-js";
import fs from "fs";

const env = Object.fromEntries(
  fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
    }),
);

const s = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);

const EMAIL = (process.argv[2] || "mlutfiramadhani1@gmail.com").toLowerCase();

// --- 1. akun tujuan ---------------------------------------------------------
let uid = null;
for (let page = 1; page <= 20 && !uid; page++) {
  const { data, error } = await s.auth.admin.listUsers({ page, perPage: 1000 });
  if (error) { console.error("listUsers gagal:", error.message); process.exit(1); }
  uid = data.users.find((u) => (u.email || "").toLowerCase() === EMAIL)?.id ?? null;
  if (data.users.length < 1000) break;
}
if (!uid) { console.error("Akun auth tidak ditemukan:", EMAIL); process.exit(1); }
console.log("Akun:", EMAIL, uid);

// --- 2. daftar produk -------------------------------------------------------
// Penanda edisi baru ada di JUDUL ("... 101 new edition"); `digital_products`
// tak punya kolom edisi ([[pustaka-promo-kode-freeebook]]).
const { data: prods, error: ep } = await s
  .from("digital_products")
  .select("id, slug, title, type, is_active")
  .eq("type", "ebook")
  .ilike("title", "%new edition%")
  .order("title");
if (ep) { console.error("Ambil produk gagal:", ep.message); process.exit(1); }
console.log("Produk e-book new edition:", prods.length);

// --- 3. yang sudah dipunya --------------------------------------------------
const { data: punya, error: eo } = await s
  .from("digital_purchases")
  .select("id, product_id, payment_status, expires_at")
  .eq("auth_user_id", uid);
if (eo) { console.error("Ambil pembelian gagal:", eo.message); process.exit(1); }
const lunas = new Map(punya.filter((r) => r.payment_status === "Lunas").map((r) => [r.product_id, r]));

let baru = 0, diperpanjang = 0, gagal = 0;
for (const p of prods) {
  const ada = lunas.get(p.id);

  // Sudah punya → cukup cabut masa berlakunya supaya tak jatuh tempo lagi.
  if (ada) {
    if (ada.expires_at === null) { console.log("· sudah selamanya:", p.title); continue; }
    const { error } = await s
      .from("digital_purchases")
      .update({ expires_at: null, access_granted: true })
      .eq("id", ada.id);
    if (error) { console.error("✗ perpanjang gagal:", p.title, error.message); gagal++; continue; }
    diperpanjang++;
    console.log("↻ jadi selamanya:", p.title);
    continue;
  }

  const { data: ins, error: e1 } = await s
    .from("digital_purchases")
    .insert({
      product_id: p.id,
      buyer_email: EMAIL,
      buyer_name: EMAIL.split("@")[0],
      payment_status: "Belum Bayar",   // ⚠️ jangan langsung 'Lunas' (FK trigger)
      amount: 0,
      source: "promo",
      xendit_status: "PENDING",        // biar xendit-reconcile-digital tak mengejarnya
      auth_user_id: uid,
    })
    .select("id")
    .single();
  if (e1) { console.error("✗ insert gagal:", p.title, e1.message); gagal++; continue; }

  const { error: e2 } = await s
    .from("digital_purchases")
    .update({
      payment_status: "Lunas",
      access_granted: true,
      access_granted_at: new Date().toISOString(),
      expires_at: null,                // tanpa kedaluwarsa
    })
    .eq("id", ins.id);
  if (e2) { console.error("✗ update gagal:", p.title, e2.message); gagal++; continue; }

  baru++;
  console.log("✓ akses baru:", p.title);
}

console.log(`\nSelesai — baru: ${baru}, diperpanjang: ${diperpanjang}, gagal: ${gagal}, total produk: ${prods.length}`);
