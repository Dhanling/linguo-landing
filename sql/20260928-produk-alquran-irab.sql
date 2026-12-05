-- [quran-irab-gate-v1] Produk digital "Al-Qur'an I'rab" — membuka analisa i'rab AI
-- di /alquran untuk semua 6.236 ayat. Dijual lewat /toko/alquran-irab (alur
-- checkout digital yang sama dengan e-book/e-learning), gate-nya di
-- src/lib/quran/aksesIrab.ts (slug HARUS sama: SLUG_IRAB).
--
-- Pilihan kolom:
-- - type 'elearning': tak butuh cabang kode baru (e-book punya reader & email
--   akses khusus). Email pengiriman non-ebook menautkan video_playlist_url.
-- - video_playlist_url = /alquran: materialReady() butuh link http supaya tak
--   ditahan "Segera hadir", dan tombol "Buka" di Perpustakaan langsung ke pembaca.
-- - language NULL: cermin ke registrations (trigger sync) jadi 'All Languages',
--   jadi pembeli tak terhitung "siswa kelas Arab".
insert into digital_products
  (type, title, slug, description, video_playlist_url, is_active, is_featured)
values (
  'elearning',
  'Al-Qur''an I''rab — Analisa Nahwu Tiap Ayat',
  'alquran-irab',
  'Buka analisa i''rab (kedudukan tiap kata: fa''il, maf''ul bih, mubtada'', khabar, jar majrur, dst.) untuk seluruh 6.236 ayat di Al-Qur''an Digital Linguo, lengkap dengan struktur kalimat dan catatan nahwu-sharaf dalam bahasa Indonesia. Baca di linguo.id/alquran — ketuk kata mana saja, lalu tekan "Analisa i''rab ayat ini".',
  'https://linguo.id/alquran',
  true,
  false
)
on conflict (slug) do nothing;

-- Tier baku produk digital (lihat ebook-harga-3-tier-baku): 6 bln / 1 thn / selamanya.
insert into digital_product_pricing (product_id, price, duration_days, display_label, sort_order, is_active)
select p.id, t.price, t.duration_days, t.display_label, t.sort_order, true
from digital_products p
cross join (values
  (79000, 180, '6 Bulan', 1),
  (149000, 365, '12 Bulan', 2),
  (249000, null::int, 'Selamanya', 3)
) as t(price, duration_days, display_label, sort_order)
where p.slug = 'alquran-irab'
  and not exists (
    select 1 from digital_product_pricing x
    where x.product_id = p.id and coalesce(x.is_active, true)
  );

-- Cek: satu produk, tiga tier.
select p.slug, p.type, p.is_active, dp.display_label, dp.price, dp.duration_days
from digital_products p join digital_product_pricing dp on dp.product_id = p.id
where p.slug = 'alquran-irab' order by dp.sort_order;
