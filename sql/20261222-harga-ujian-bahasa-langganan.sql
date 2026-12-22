-- [harga-ujian-bahasa-langganan-v1] Kembaran scripts/harga-ujian-bahasa-langganan.mjs:
-- tier 6 bln Rp79rb · 12 bln Rp149rb · Selamanya Rp249rb untuk 18 modul persiapan ujian
-- bahasa (HSK 1–4, TOCFL A/B, JLPT N5–N2, TOPIK I/II, Goethe A1–B1, DELF A2–B2).
-- Aman diulang: produk yang sudah punya tier 180 hari aktif dilewati.
insert into digital_product_pricing (product_id, price, duration_days, display_label, sort_order, is_active)
select p.id, t.price, t.duration_days, t.display_label, t.sort_order, true
from digital_products p
cross join (values (79000, 180, '6 Bulan', 1), (149000, 365, '12 Bulan', 2), (249000, null::int, 'Selamanya', 3))
  as t(price, duration_days, display_label, sort_order)
where p.slug in (
  'modul-hsk-1-prep-id','modul-hsk-2-prep-id','modul-hsk-3-prep-id','modul-hsk-4-prep-id',
  'modul-tocfl-band-a-prep-id','modul-tocfl-band-b-prep-id',
  'modul-jlpt-n5-prep-id','modul-jlpt-n4-prep-id','modul-jlpt-n3-prep-id','modul-jlpt-n2-prep-id',
  'modul-topik-1-prep-id','modul-topik-2-prep-id',
  'modul-goethe-a1-prep-id','modul-goethe-a2-prep-id','modul-goethe-b1-prep-id',
  'modul-delf-a2-prep-id','modul-delf-b1-prep-id','modul-delf-b2-prep-id')
and not exists (select 1 from digital_product_pricing x where x.product_id = p.id and x.duration_days = 180 and x.is_active is not false);
