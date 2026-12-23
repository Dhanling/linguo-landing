#!/usr/bin/env node
// [harga-ujian-bahasa-langganan-v1] Tier harga 18 modul persiapan ujian bahasa (22 Des 2026):
// HSK 1–4 (HSK 3.0), TOCFL Band A/B, JLPT N5–N2, TOPIK I/II, Goethe A1–B1, DELF A2–B2.
// Pola langganan yang sama dengan seluruh modul new edition & IELTS/PTE/TOEFL Prep:
// 6 bulan Rp79rb · 12 bulan Rp149rb · Selamanya Rp249rb. Semua produk BARU (tanpa tier
// warisan). Dicari lewat slug; dijalankan SESUDAH `ebook-publish.mjs terbit <folder>`.
// Aman diulang: produk yang sudah punya tier 180 hari aktif dilewati.
// Pakai: node scripts/harga-ujian-bahasa-langganan.mjs
// Kembarannya dalam SQL: sql/20261222-harga-ujian-bahasa-langganan.sql
import { readFileSync, existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, "");
  }
}
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

export const SLUG_UJIAN = [
  "modul-hsk-1-prep-id", "modul-hsk-2-prep-id", "modul-hsk-3-prep-id", "modul-hsk-4-prep-id",
  "modul-tocfl-band-a-prep-id", "modul-tocfl-band-b-prep-id",
  "modul-jlpt-n5-prep-id", "modul-jlpt-n4-prep-id", "modul-jlpt-n3-prep-id", "modul-jlpt-n2-prep-id",
  "modul-topik-1-prep-id", "modul-topik-2-prep-id",
  "modul-goethe-a1-prep-id", "modul-goethe-a2-prep-id", "modul-goethe-b1-prep-id",
  "modul-delf-a2-prep-id", "modul-delf-b1-prep-id", "modul-delf-b2-prep-id",
  // [harga-ujian-bahasa-langganan-v2] 23 Des 2026: 11 modul lanjutan.
  "modul-hsk-5-prep-id", "modul-hsk-6-prep-id", "modul-hsk-7-9-prep-id", "modul-jlpt-n1-prep-id",
  "modul-goethe-b2-prep-id", "modul-goethe-c1-prep-id", "modul-delf-a1-prep-id",
  "modul-dele-a1-prep-id", "modul-dele-a2-prep-id", "modul-dele-b1-prep-id", "modul-dele-b2-prep-id",
];
const TIER = [
  { price: 79000, duration_days: 180, display_label: "6 Bulan", sort_order: 1 },
  { price: 149000, duration_days: 365, display_label: "12 Bulan", sort_order: 2 },
  { price: 249000, duration_days: null, display_label: "Selamanya", sort_order: 3 },
];

let gagal = 0;
for (const slug of SLUG_UJIAN) {
  const { data: prod, error: e1 } = await sb.from("digital_products").select("id,title").eq("slug", slug).maybeSingle();
  if (e1 || !prod) { console.error(`✗ ${slug}: ${e1?.message ?? "belum terbit"}`); gagal++; continue; }
  const { data: ada } = await sb.from("digital_product_pricing").select("id,duration_days,is_active").eq("product_id", prod.id);
  if ((ada ?? []).some((t) => t.is_active !== false && t.duration_days === 180)) { console.log(`· ${prod.title}: sudah ada tier`); continue; }
  const { error: e2 } = await sb.from("digital_product_pricing").insert(TIER.map((t) => ({ ...t, product_id: prod.id, is_active: true })));
  if (e2) { console.error(`✗ ${prod.title}: ${e2.message}`); gagal++; continue; }
  console.log(`✓ ${prod.title}: 79rb / 149rb / 249rb`);
}
process.exit(gagal ? 1 : 0);
