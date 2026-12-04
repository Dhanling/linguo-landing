set local role authenticated;
set local request.jwt.claims = '{"sub":"ee0032f9-faf2-40db-9dd2-1e6f485d85c3","role":"authenticated"}';
select count(*) total,
       count(*) filter (where sender = any(array['intan','kelas','riny','unimate'])) sender_in_list,
       count(*) filter (where last_seen_at is null) tanpa_pesan,
       count(*) filter (where avatar_url is not null) ada_avatar,
       sum(length(coalesce(avatar_url,''))) panjang_avatar
from public.wa_shared_class_groups();
