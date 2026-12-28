// [kelas-video-rekaman-siswa-v1] Rekaman kelas untuk SISWA.
//
// Masalah yang diselesaikan: dashboard menulis `schedules.recording_url` sebagai
// deep link ke Riwayat Kelas — halaman khusus tim. Siswa yang mengklik "Tonton
// Recording" di /akun cuma mentok di layar login dashboard, jadi praktis tidak
// ada satu pun rekaman yang bisa mereka tonton.
//
// Rekaman disimpan di bucket PRIVAT `class-recordings` (berisi wajah siswa,
// banyak anak-anak) — tidak boleh dibuka siapa pun yang kebetulan pegang URL.
// Route ini:
//   1. memverifikasi sesi Supabase si pemanggil,
//   2. memastikan roomId itu memang jadwal MILIK siswa tersebut,
//   3. baru membuat signed URL berumur pendek.
//
// Rekaman lama masih ada di bucket publik `class-materials` — tetap dibaca
// supaya tidak hilang dari riwayat siswa.

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { previewStudentId } from "@/lib/previewSession";
// [addon-akses-rekaman-v1] rekaman = add-on berbayar. Gerbang UI saja tak ada
// artinya: roomId-nya `sched-<uuid>` dan siswa bisa memanggil route ini langsung.
import { aksesRekaman, muatWarisanRekaman, ADDON_REG_COLUMNS, type AddonRow } from "@/lib/addonAccess";
import { parseBatchRoom, registrasiAnggotaBatch } from "@/lib/batchRecordings"; // [rekaman-batch-siswa-v1]
import { cariPeserta, rekamanUntukSemua } from "@/lib/pesertaSemi"; // [peserta-semi-akun-v1]
import { amanIlike } from "@/lib/amanIlike"; // [audit9-ilike-escape-v1]

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const BUCKET = "class-recordings"; // privat — tujuan rekaman baru
const LEGACY_BUCKET = "class-materials"; // publik — rekaman lama (read-only)
const PREFIX = "video-recordings";
// Rekaman kelas rutin lebih panjang dari satu jam (sesi 60 menit + pembukaan
// jadi berkas ~67 menit), dan ditonton sambil dijeda. Tautan 1 jam MATI DI
// TENGAH tontonan: Storage menolak potongan berikutnya dan pemutar cuma bisa
// bilang "Rekaman gagal dimuat" padahal berkasnya utuh.
const SIGNED_TTL_SEC = 6 * 60 * 60;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface RecordingItem {
  key: string;
  url: string;
  recordedAt: string;
  sizeBytes: number;
}

export async function POST(req: NextRequest) {
  try {
    const { roomId, accessToken } = await req.json();
    if (!roomId) {
      return NextResponse.json({ error: "roomId wajib diisi" }, { status: 400 });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // ── 1. Siapa yang meminta? ───────────────────────────────────────────────
    // Dua jalur sah: sesi Supabase siswa sendiri, ATAU sesi pratinjau "POV siswa"
    // (cookie terbitan owner/admin) yang sudah mengunci satu student_id.
    // [rekaman-pov-pratinjau-v1] Sebelum ini jalur kedua tidak ada: staf yang
    // membuka /akun?preview=<id> selalu mentok "Kamu perlu masuk dulu" — padahal
    // seluruh isi dashboard lain di layar itu memang ditarik tanpa login.
    let ownedIds = new Set<string>();
    let emailSesi = ""; // [kelas-b2b-materi-v1] peserta B2B dicocokkan lewat email, bukan student_id
    if (accessToken) {
      const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: `Bearer ${accessToken}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: { user }, error: authErr } = await userClient.auth.getUser();
      if (authErr || !user?.email) {
        return NextResponse.json({ error: "Sesi tidak valid atau sudah habis" }, { status: 401 });
      }
      // Semua baris `students` dengan email ini — satu orang kadang punya lebih
      // dari satu baris (registrasi lama dibuat manual admin, lihat /akun).
      const { data: students } = await admin
        .from("students")
        .select("id")
        .ilike("email", amanIlike(user.email));
      ownedIds = new Set((students ?? []).map((s: { id: string }) => s.id));
      emailSesi = user.email.trim().toLowerCase();
      // Peserta B2B sering tak punya baris `students` — vonis 403-nya ditunda ke
      // langkah 2, setelah ketahuan jadwalnya jadwal korporat atau bukan.
    } else {
      const previewId = await previewStudentId(req);
      if (!previewId) {
        // Dibedakan dari pesan klien lama supaya jelas mana yang perlu login dan
        // mana sesi pratinjau yang sudah kedaluwarsa (idle 30 menit).
        return NextResponse.json(
          { error: "Sesi kamu sudah habis — masuk lagi, atau buka ulang tautan pratinjau dari dashboard." },
          { status: 401 },
        );
      }
      ownedIds = new Set([previewId]);
      // [kelas-b2b-pratinjau-v1] POV peserta B2B: kepesertaan korporat dicocokkan lewat email siswa.
      const { data: stu } = await admin.from("students").select("email").eq("id", previewId).maybeSingle();
      emailSesi = String(stu?.email || "").trim().toLowerCase();
      // [akun-student-kembar-v2] kelas kembaran ber-email sama ikut tampil di POV
      // (/api/preview-student), jadi rekamannya juga harus bisa diputar.
      if (emailSesi) {
        const { data: kembar } = await admin.from("students").select("id").ilike("email", amanIlike(emailSesi));
        (kembar ?? []).forEach((s: { id: string }) => ownedIds.add(s.id));
      }
    }

    // ── 2. Rekaman ini memang milik dia? ─────────────────────────────────────
    // Ruang sesi: `sched-<schedule.id>` → satu jadwal. [rekaman-tempel-sesi-v1]
    // Ruang yang dipakai ULANG (`reg-<uuid>` ruang tetap kelas, `batch-…-<no>`
    // pertemuan batch, ruang Kelas Instan 12 heksa) sah HANYA kalau ada jadwal
    // milik siswa ini yang `recording_url`-nya menunjuk ke ruang itu (ditulis
    // dashboard: pencocokan otomatis / tombol "Tempel ke sesi"). Berkasnya lalu
    // disaring ke pertemuan jadwal itu saja (`&rec=<epoch>` atau jendela jam sesi)
    // — satu ruang instan bisa berisi rekaman siswa lain.
    const roomStr = String(roomId);
    const scheduleId = roomStr.startsWith("sched-") ? roomStr.slice(6) : null;
    const REUSED_ROOM_RE = /^(?:reg-[0-9a-f-]{36}|batch-(?:reguler|etp)-[0-9a-f-]{36}-\d{1,3}|[0-9a-f]{12})$/i;
    const SCHED_COLS = "id, scheduled_at, duration_minutes, student_id, registration_id, corporate_lead_id, recording_url";
    // [rekaman-tempel-sesi-v1] Kepemilikan + gerbang add-on per jadwal (null = lolos).
    type SchedRow = { id: string; scheduled_at: string; duration_minutes?: number | null; student_id: string | null; registration_id: string | null; corporate_lead_id: string | null; recording_url?: string | null };
    const cekSched = async (sched: SchedRow): Promise<NextResponse | null> => {
      let owns = !!sched.student_id && ownedIds.has(sched.student_id);
      // Jadwal lama kadang hanya punya registration_id — telusuri lewat registrasi.
      if (!owns && sched.registration_id) {
        const { data: reg } = await admin
          .from("registrations")
          .select("student_id, additional_students, semi_private_size, addons")
          .eq("id", sched.registration_id)
          .maybeSingle();
        owns = !!reg?.student_id && ownedIds.has(reg.student_id);
        // [peserta-semi-akun-v1] Peserta tambahan Semi Private: rekaman terbuka hanya kalau
        // Recording dibeli untuk semua orang di kelas itu (add-on dijual per siswa).
        if (!owns && reg && emailSesi && cariPeserta(reg.additional_students, emailSesi)) {
          const { data: baris, error: addonErr } = await admin
            .from("registration_addons")
            .select("addon_type, payment_status, quantity")
            .eq("registration_id", sched.registration_id);
          if (addonErr) {
            return NextResponse.json({ error: "Data paket kelas belum bisa dibaca — coba lagi sebentar." }, { status: 503 });
          }
          if (!rekamanUntukSemua(reg, baris ?? [])) {
            return NextResponse.json(
              { error: "Rekaman sesi tidak termasuk paket kelas ini. Tambahan Recording bisa dibeli lewat admin Linguo." },
              { status: 403 },
            );
          }
          owns = true;
        }
      }
      // [kelas-b2b-materi-v1] Sesi kelas korporat (registration_id NULL): milik setiap
      // peserta kontrak itu — cocokkan email sesi ke corporate_participants (kolom email
      // bisa berisi "a // b"), sama dengan RPC my_corporate_classes. Rekaman sudah
      // termasuk kontrak perusahaan, jadi gerbang add-on di 2b dilewati.
      let pesertaB2B = false;
      if (!owns && emailSesi && sched.corporate_lead_id && !sched.registration_id) {
        const { data: peserta } = await admin
          .from("corporate_participants")
          .select("email")
          .eq("lead_id", sched.corporate_lead_id)
          .ilike("email", `%${emailSesi.replace(/[%_\\]/g, "\\$&")}%`);
        pesertaB2B = (peserta ?? []).some((p: { email: string | null }) =>
          String(p.email || "").split("//").some((e) => e.trim().toLowerCase() === emailSesi),
        );
        owns = pesertaB2B;
      }
      if (!owns) {
        if (!ownedIds.size) {
          return NextResponse.json({ error: "Akun ini belum terhubung ke data siswa" }, { status: 403 });
        }
        return NextResponse.json({ error: "Rekaman ini bukan milik akun kamu" }, { status: 403 });
      }

      // ── 2b. Paketnya memang mencakup rekaman? ────────────────────────────────
      // [addon-akses-rekaman-v1] Add-on "Recording" (Rp 100.000) diinput admin per
      // registrasi dan tersimpan di TIGA tempat (tabel registration_addons,
      // registrations.addons jsonb, registrations.addon_ebook_recording buat bundel
      // e-book+rekaman dari penawaran WA) — helper aksesRekaman() membaca ketiganya.
      // [rekaman-wajib-beli-v1] (19 Sep 2026, keputusan owner) HANYA "punya" yang
      // lolos. Dulu "belum-didata" (nol catatan add-on) ikut diizinkan, sehingga
      // setiap registrasi baru tanpa add-on menonton gratis. Jadwal tanpa
      // registration_id tak bisa dibuktikan pembeliannya → ditolak juga (per 19 Sep
      // 2026 semua 197 rekaman punya registration_id). Gagal membaca data add-on =
      // 503, bukan lolos dan bukan vonis "tidak beli".
      if (!pesertaB2B) {
        if (!sched.registration_id) {
          return NextResponse.json(
            { error: "Rekaman sesi tidak termasuk paket kelas ini. Tambahan Recording bisa dibeli lewat admin Linguo." },
            { status: 403 },
          );
        }
        const [regRes, addonRes] = await Promise.all([
          admin.from("registrations").select(`id, ${ADDON_REG_COLUMNS}`).eq("id", sched.registration_id).maybeSingle(),
          admin
            .from("registration_addons")
            .select("addon_type, payment_status, quantity")
            .eq("registration_id", sched.registration_id),
        ]);
        if (regRes.error || addonRes.error) {
          return NextResponse.json(
            { error: "Data paket kelas belum bisa dibaca — coba lagi sebentar." },
            { status: 503 },
          );
        }
        const akses = aksesRekaman(regRes.data || {}, (addonRes.data || []) as AddonRow[]);
        // [rekaman-lanjutan-waris-v1] registrasi lanjutan (bayar lagi untuk kelas
        // yang sama) ikut Recording yang dibeli di registrasi sebelumnya.
        const waris = akses === "punya" ? null : await muatWarisanRekaman(admin, [sched.registration_id]);
        if (akses !== "punya" && waris === null) {
          return NextResponse.json(
            { error: "Data paket kelas belum bisa dibaca — coba lagi sebentar." },
            { status: 503 },
          );
        }
        if (akses !== "punya" && !waris?.has(sched.registration_id)) {
          return NextResponse.json(
            {
              error:
                "Rekaman sesi tidak termasuk paket kelas ini. Tambahan Recording bisa dibeli lewat admin Linguo.",
            },
            { status: 403 },
          );
        }
      }
      return null;
    };

    let rows: SchedRow[] = [];
    let anggotaBatch = false; // [rekaman-batch-siswa-v1] semua berkas ruang pertemuan batch sah
    if (scheduleId && UUID_RE.test(scheduleId)) {
      const { data } = await admin.from("schedules").select(SCHED_COLS).eq("id", scheduleId).maybeSingle();
      if (!data) {
        return NextResponse.json({ error: "Sesi kelas tidak ditemukan" }, { status: 404 });
      }
      const tolak = await cekSched(data as SchedRow);
      if (tolak) return tolak;
      rows = [data as SchedRow];
    } else if (REUSED_ROOM_RE.test(roomStr)) {
      const { data } = await admin
        .from("schedules")
        .select(SCHED_COLS)
        .ilike("recording_url", `%room=${roomStr}%`)
        .neq("status", "cancelled")
        .limit(100);
      // Batas ruang: `room=<id>` harus berakhir di sini (bukan awalan id lain).
      const cands = ((data || []) as SchedRow[]).filter((r) =>
        new RegExp(`[?&]room=${roomStr}(?:&|$)`).test(String(r.recording_url || "")));
      let tolakPertama: NextResponse | null = null;
      for (const r of cands) {
        const tolak = await cekSched(r);
        if (!tolak) rows.push(r);
        else tolakPertama ??= tolak;
      }
      // [rekaman-batch-siswa-v1] Ruang pertemuan batch milik SEMUA anggota batch —
      // tak perlu baris jadwal yang menunjuk ke ruang itu. Add-on tetap dicek per
      // registrasi lewat cekSched.
      const ruangBatch = rows.length ? null : parseBatchRoom(roomStr);
      if (ruangBatch) {
        const { data: rek } = await admin
          .from("class_recordings")
          .select("recorded_at")
          .eq("room_id", roomStr)
          .is("deleted_at", null)
          .order("recorded_at", { ascending: true })
          .limit(1);
        const waktu = String(rek?.[0]?.recorded_at || new Date().toISOString());
        for (const r of await registrasiAnggotaBatch(admin, ruangBatch, [...ownedIds])) {
          const semu: SchedRow = { id: "", scheduled_at: waktu, student_id: r.student_id, registration_id: r.id, corporate_lead_id: null };
          const tolak = await cekSched(semu);
          if (!tolak) { rows.push(semu); anggotaBatch = true; break; }
          tolakPertama ??= tolak;
        }
      }
      if (!rows.length) {
        return tolakPertama ?? NextResponse.json({ error: "Rekaman ini belum ditempel ke sesi kelasmu" }, { status: 403 });
      }
    } else {
      return NextResponse.json({ error: "Rekaman ini tidak terhubung ke jadwal kelas" }, { status: 403 });
    }
    const sched = rows[0];
    // Ruang dipakai ulang → berkas yang lolos hanya milik pertemuan jadwal di atas.
    const reused = !scheduleId;
    const lolosBerkas = (fileName: string) => {
      if (!reused || anggotaBatch) return true;
      const ms = Number(fileName.match(/^(\d{12,14})/)?.[1] ?? NaN);
      if (!Number.isFinite(ms)) return false;
      return rows.some((r) => {
        const stamp = /[?&]rec=(\d{12,14})/.exec(String(r.recording_url || ""))?.[1];
        if (stamp) return String(ms) === stamp;
        const mulai = new Date(r.scheduled_at).getTime();
        const dur = (Number(r.duration_minutes) || 60) * 60_000;
        return ms >= mulai - 2 * 3_600_000 && ms <= mulai + dur + 6 * 3_600_000;
      });
    };

    // ── 3. Ambil filenya ─────────────────────────────────────────────────────
    const items: RecordingItem[] = [];
    const folder = `${PREFIX}/${roomId}`;

    const { data: privateFiles } = await admin.storage.from(BUCKET).list(folder, {
      limit: 100,
      sortBy: { column: "name", order: "desc" },
    });
    // [rekaman-satu-per-stempel-v1] Bug cf2279c9 (Awei, iPhone): berkas yang diperbaiki
    // (`<stempel>-seek4.mp4`, `<stempel>-fs.mp4` = remux faststart) disimpan BERDAMPINGAN
    // dengan aslinya, jadi satu pertemuan tampil 2–3 kali dan yang diputar bisa versi rusak.
    // Satu stempel = satu rekaman: pakai key yang tercatat aktif di `class_recordings`,
    // kalau tidak ada pilih varian terbaru (fs > seek4 > asli).
    const videoFiles = (privateFiles ?? []).filter((f) => /\.(mp4|webm)$/i.test(f.name) && lolosBerkas(f.name));
    const { data: katalog } = videoFiles.length
      ? await admin
          .from("class_recordings")
          .select("key")
          .eq("bucket", BUCKET)
          .is("deleted_at", null)
          .in("key", videoFiles.map((f) => `${folder}/${f.name}`))
      : { data: [] };
    const keyKatalog = new Set((katalog ?? []).map((r: { key: string }) => r.key));
    const peringkat = (name: string) =>
      (keyKatalog.has(`${folder}/${name}`) ? 10 : 0) + (/-fs\./i.test(name) ? 2 : /-seek\d*\./i.test(name) ? 1 : 0);
    const perStempel = new Map<string, (typeof videoFiles)[number]>();
    for (const f of videoFiles) {
      const stempel = f.name.match(/^(\d{12,14})/)?.[1] ?? f.name;
      const lama = perStempel.get(stempel);
      if (!lama || peringkat(f.name) > peringkat(lama.name)) perStempel.set(stempel, f);
    }
    for (const f of perStempel.values()) {
      const key = `${folder}/${f.name}`;
      const { data: signed } = await admin.storage.from(BUCKET).createSignedUrl(key, SIGNED_TTL_SEC);
      if (!signed?.signedUrl) continue;
      items.push({
        key,
        url: signed.signedUrl,
        recordedAt: stampOf(f.name, sched.scheduled_at),
        sizeBytes: Number((f.metadata as { size?: number } | null)?.size ?? 0),
      });
    }

    // Rekaman lama di bucket publik — hanya kalau bucket privat kosong.
    if (!items.length) {
      const { data: legacyFiles } = await admin.storage.from(LEGACY_BUCKET).list(folder, {
        limit: 100,
        sortBy: { column: "name", order: "desc" },
      });
      for (const f of legacyFiles ?? []) {
        if (!/\.(mp4|webm)$/i.test(f.name) || !lolosBerkas(f.name)) continue;
        const key = `${folder}/${f.name}`;
        items.push({
          key,
          url: admin.storage.from(LEGACY_BUCKET).getPublicUrl(key).data.publicUrl,
          recordedAt: stampOf(f.name, sched.scheduled_at),
          sizeBytes: Number((f.metadata as { size?: number } | null)?.size ?? 0),
        });
      }
    }

    items.sort((a, b) => +new Date(b.recordedAt) - +new Date(a.recordedAt));
    return NextResponse.json({ recordings: items, scheduledAt: sched.scheduled_at });
  } catch (e) {
    console.error("[class-recording] error", e);
    return NextResponse.json({ error: "Gagal memuat rekaman" }, { status: 500 });
  }
}

/** Nama file rekaman = epoch ms (`1721800000000.mp4`, varian `…-fs.mp4`). Jadwal jadi
 *  cadangan kalau penamaannya berbeda (mis. file yang pernah dipindah manual). */
function stampOf(fileName: string, fallbackIso: string): string {
  const ms = Number(fileName.match(/^(\d{12,14})/)?.[1] ?? NaN);
  return Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString() : fallbackIso;
}
