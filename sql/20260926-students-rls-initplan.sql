-- [students-rls-initplan-v1] 26 Sep 2026
-- Policy `students` memanggil is_staff() dan auth.jwt() PER BARIS (845 baris
-- ≈ 0,9 detik per scan). Setiap policy tabel lain yang men-subquery `students`
-- (schedules, registrations, …) ikut menanggungnya — query jadwal satu siswa
-- (Davin, 33 baris) makan ±4 detik dan bisa kena statement_timeout 8 detik.
-- Dibungkus (select …) supaya Postgres menghitungnya SEKALI per query (InitPlan).
-- Logika aksesnya TIDAK berubah. Idempoten, aman diulang.

alter policy students_staff_all on public.students
  using ((select public.is_staff()));

alter policy students_self_select on public.students
  using (lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), '')));

alter policy students_self_update on public.students
  using (lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), '')));

-- Catatan: students_staff_all adalah FOR ALL — kalau policy ini punya WITH CHECK
-- sendiri, cek dulu:  select with_check from pg_policies where tablename='students';
