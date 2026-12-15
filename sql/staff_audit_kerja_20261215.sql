-- [audit-kerja-v1] Form "Audit Pekerjaan & Delegasi AI" untuk Intan, Jia, Rini
-- (lanjutan reposisi jobdesk 2027). Satu baris per orang, dibuka lewat link
-- ber-token linguo.id/audit-kerja/<token>. Akses hanya lewat service role
-- (API /api/audit-kerja) — sengaja tanpa policy anon/authenticated.

create table if not exists public.staff_work_audits (
  id            uuid primary key default gen_random_uuid(),
  token         uuid not null unique default gen_random_uuid(),
  respondent    text not null,          -- Intan / Jia / Rini
  role_now      text,                   -- jabatan saat ini
  items         jsonb not null default '[]'::jsonb,  -- daftar pekerjaan (lihat page.tsx)
  general_notes text,                   -- catatan umum / keresahan
  status        text not null default 'pending' check (status in ('pending','draft','submitted')),
  submitted_at  timestamptz,
  updated_at    timestamptz not null default now(),
  created_at    timestamptz not null default now()
);

alter table public.staff_work_audits enable row level security;

-- Baris per orang (Intan/Jia/Rini) + token-nya diisi terpisah, TIDAK di repo
-- (token = kunci akses form).
