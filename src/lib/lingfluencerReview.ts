// [lingfluencer-review5-v1] Sesudah Lingfluencer mengisi form konten
// (public/lingfluencer-content.html → tabel lingfluencer_content), Linguo
// for Partnership (sesi WA `intan`, nomor kerja 6281221822973) otomatis
// mengirim pengingat ulasan bintang 5 Google — dulu dikirim manual oleh Intan.
//
// Aturan:
//   - SEKALI per influencer (per nomor), selamanya: dilewati kalau pesan ber-
//     link ulasan pernah diantre (selain yang gagal) atau pernah terkirim
//     (wa_messages, termasuk kiriman manual Intan dari HP saat sesi tersambung).
//   - Hanya untuk pengisian form BARU (created_at >= MULAI_AKTIF), tak pernah
//     menyapu data lama (nomor "dingin" massal = risiko banned).
//   - Sesi `intan` terputus → tidak diantre (bot menggugurkan antrean > 1 jam);
//     cron harian mengulang begitu sesi tersambung lagi (maks 3 hari).
//   - Jam sepi 21.00–08.00 WIB → dijadwalkan pukul 08.xx WIB.
//   - Pengaman: maks BATAS_HARIAN pesan per 24 jam (form-nya publik).
import type { SupabaseClient } from "@supabase/supabase-js";

export const LINK_ULASAN = "https://g.co/kgs/BmcCwnH";
export const SENDER_ULASAN = "intan";
/** Fitur aktif sejak ini; pengisian form sebelumnya tidak pernah dikirimi. */
export const MULAI_AKTIF = "2026-12-22T03:30:00Z";
export const BATAS_UMUR_HARI = 3;
const BATAS_HARIAN = 30;
const JEDA_KIRIM_MS = 2 * 60_000;

export function normalisasiWa(raw: string | null | undefined): string {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return d;
}

function namaDepan(name: string | null | undefined): string {
  const w = String(name || "").trim().split(/\s+/)[0] || "";
  if (!/^\p{L}[\p{L}'’.-]*$/u.test(w)) return "";
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}

/** Teks dari Intan (apa adanya); nama depan disisipkan di sapaan kalau ada. */
export function pesanUlasan(nama: string | null | undefined): string {
  const n = namaDepan(nama);
  const sapa = n ? `Halo, Kak ${n}! 👋` : "Halo, Kak! 👋";
  return [
    sapa,
    "Terima kasih sebelumnya sudah menjadi bagian dari kolaborasi bersama Linguo!",
    "Kami ingin mengingatkan kembali terkait salah satu poin dalam form pendaftaran kerja sama, yaitu kesediaan untuk memberikan ulasan terhadap Linguo melalui Google Review.",
    "Untuk itu, kami mengajak Kakak meluangkan sedikit waktu untuk memberikan review dengan langkah berikut:",
    `Buka link Google Review Linguo: ${LINK_ULASAN}`,
    "Klik Tulis Ulasan.",
    "Berikan rating bintang 5 ⭐⭐⭐⭐⭐ dan tuliskan ulasan berdasarkan pengalaman Kakak selama bekerja sama dengan Linguo.",
    "Kami tunggu review dari Kakak hari ini, ya!",
    "Catatan: Pemberian rating bintang 5 merupakan bagian dari kesepakatan awal kerja sama. Namun, apabila Kakak merasa belum dapat memberikan rating tersebut, silakan hubungi Admin Linguo melalui chat pribadi dan sampaikan alasannya. Masukan dari Kakak tentu akan kami jadikan bahan evaluasi untuk meningkatkan kualitas Linguo.",
    "Terima kasih atas waktu dan kerja samanya, Kak! 💚",
  ].join("\n\n");
}

/** Jadwal kirim: 2 menit lagi, atau 08.xx WIB kalau sedang jam sepi. */
function jadwalKirim(now: number): string {
  const t = now + JEDA_KIRIM_MS;
  const wib = new Date(t + 7 * 3600_000);
  const jam = wib.getUTCHours();
  if (jam >= 8 && jam < 21) return new Date(t).toISOString();
  const pagi = new Date(wib);
  if (jam >= 21) pagi.setUTCDate(pagi.getUTCDate() + 1);
  pagi.setUTCHours(8, 5 + Math.floor(Math.random() * 20), 0, 0);
  return new Date(pagi.getTime() - 7 * 3600_000).toISOString();
}

export type HasilUlasan =
  | "antre"
  | "sudah_pernah"
  | "nomor_tidak_valid"
  | "data_lama"
  | "sesi_terputus"
  | "batas_harian"
  | "gagal";

export async function antreMintaUlasan(
  db: SupabaseClient,
  row: { whatsapp: string | null; name: string | null; created_at: string },
): Promise<HasilUlasan> {
  try {
    const phone = normalisasiWa(row.whatsapp);
    if (!/^\d{10,15}$/.test(phone)) return "nomor_tidak_valid";

    const dibuat = Date.parse(row.created_at);
    if (!(dibuat >= Date.parse(MULAI_AKTIF))) return "data_lama";
    if (Date.now() - dibuat > BATAS_UMUR_HARI * 86400_000) return "data_lama";

    // Sekali per influencer: pernah diantre (selain gagal) / pernah terkirim.
    const { data: antre, error: e1 } = await db
      .from("wa_outbound")
      .select("id")
      .eq("phone", phone)
      .ilike("body", `%${LINK_ULASAN}%`)
      .neq("status", "failed")
      .limit(1);
    if (e1) throw e1;
    if (antre?.length) return "sudah_pernah";
    const { data: terkirim, error: e2 } = await db
      .from("wa_messages")
      .select("id")
      .eq("phone", phone)
      .eq("direction", "out")
      .ilike("body", `%${LINK_ULASAN}%`)
      .limit(1);
    if (e2) throw e2;
    if (terkirim?.length) return "sudah_pernah";

    // Sesi nomor Intan harus tersambung, kalau tidak antrean digugurkan bot.
    const { data: sesi } = await db.from("wa_senders").select("status").eq("id", SENDER_ULASAN).maybeSingle();
    if (sesi?.status !== "connected") return "sesi_terputus";

    const { count } = await db
      .from("wa_outbound")
      .select("id", { count: "exact", head: true })
      .eq("sender", SENDER_ULASAN)
      .ilike("body", `%${LINK_ULASAN}%`)
      .gte("created_at", new Date(Date.now() - 86400_000).toISOString());
    if ((count ?? 0) >= BATAS_HARIAN) return "batas_harian";

    const { error } = await db.from("wa_outbound").insert({
      phone,
      body: pesanUlasan(row.name),
      sender: SENDER_ULASAN,
      scheduled_at: jadwalKirim(Date.now()),
    });
    if (error) throw error;
    return "antre";
  } catch (e) {
    console.error("[lingfluencer-review5]", e);
    return "gagal";
  }
}
