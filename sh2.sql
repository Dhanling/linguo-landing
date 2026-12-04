select count(*) total_groups,
       count(*) filter (where last_seen_at is null) tanpa_pesan,
       sum(length(coalesce(avatar_url,''))) panjang_avatar,
       sum(length(jid)+length(coalesce(subject,''))) panjang_lain
from public.wa_groups where sender = any(array['intan','kelas','riny','unimate']);
