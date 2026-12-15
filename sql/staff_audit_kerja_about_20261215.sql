-- [audit-kerja-v2] Bagian "Tentang kamu & Linguo": rencana 1 tahun ke depan,
-- kenyamanan kerja, beban kerja, peran 2027 yang diminati, dll.
alter table public.staff_work_audits add column if not exists about jsonb not null default '{}'::jsonb;
