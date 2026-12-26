// [panduan-dashboard-otomatis-v1] Siswa kelas BARU — termasuk Trial — otomatis
// menerima WA berisi cara masuk Dashboard Siswa + PDF bergambar langkah demi
// langkah (public/panduan/tutorial-dashboard-siswa.pdf).
//
// Latar (26 Des 2026): PDF-nya sudah ada sejak 19 Okt, tapi cuma pernah dikirim
// sekali (32 siswa) dan tautannya baru muncul di pesan sertifikat, saat kelas
// SELESAI. Siswa trial (Rizka, Korea) sampai selesai kelas tak pernah diberi tahu.
//
// Aturan:
//   - Hanya registrasi sejak MULAI_AKTIF dan ≤ BATAS_UMUR_HARI — tak pernah
//     menyapu siswa lama (chat massal ke nomor dingin = nomor CS dibatasi, 6 Des).
//   - SEKALI per nomor, dikenali dari nama lampiran di wa_outbound.
//   - Siswa lama yang sudah pernah login tidak dikirimi lagi.
//   - Pembuka pesan sengaja memakai kalimat yang dikenali PESAN_OTOMATIS_RE di
//     linguo-wa-bot/db.js (kembarannya wa_is_auto_message()), supaya bot tidak
//     menganggap admin sedang memegang chat. Ubah kalimatnya = cek regex itu.
import type { SupabaseClient } from "@supabase/supabase-js";

export const MULAI_AKTIF = "2026-12-21T17:00:00Z"; // 22 Des 2026 00.00 WIB
export const BATAS_UMUR_HARI = 7;
/** Beri jarak dari WA "pembayaran diterima" + form pendataan. */
export const JEDA_MENIT = 30;
export const MAKS_PER_JALAN = 8;
const MAKS_COBA = 3;

export const PDF_URL = "https://linguo.id/panduan/tutorial-dashboard-siswa.pdf";
export const PDF_NAMA = "Tutorial Dashboard Siswa Linguo.pdf";
const PDF_PATH = "panduan/tutorial-dashboard-siswa.pdf";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Siswa = {
  name: string | null;
  email: string | null;
  whatsapp: string | null;
  is_test: boolean | null;
  is_test_account: boolean | null;
  is_archived: boolean | null;
};
export type Reg = {
  id: string;
  student_id: string | null;
  product: string | null;
  product_type: string | null;
  language: string | null;
  status: string | null;
  payment_status: string | null;
  is_trial: boolean | null;
  bahasa_pengantar: string | null;
  corporate_batch_id: string | null;
  additional_students: unknown;
  created_at: string;
  students: Siswa | Siswa[] | null;
};
export type Kontak = { nama: string; email: string | null; phone: string; utama: boolean };

/** Digit internasional; null kalau bukan nomor yang masuk akal. */
export function nomorWa(raw: unknown): string | null {
  const asli = String(raw ?? "").trim();
  let d = asli.replace(/\D/g, "");
  if (asli.startsWith("+")) return d.length >= 10 && d.length <= 15 ? d : null;
  if (d.startsWith("0")) d = "62" + d.slice(1);
  // "8…" pendek = nomor Indonesia tanpa 0; ≥ 12 digit = kode negara 81/82/886…
  // (kasus nomor Taiwan, 14 Okt 2026).
  else if (/^8\d{8,10}$/.test(d)) d = "62" + d;
  return d.length >= 10 && d.length <= 15 ? d : null;
}

export function namaDepan(raw: unknown): string {
  const w = String(raw ?? "").trim().split(/\s+/)[0] || "";
  return /^\p{L}[\p{L}'’.-]+$/u.test(w) && w.toLowerCase() !== "siswa" ? w : "";
}

const emailSah = (raw: unknown): string | null => {
  const e = String(raw ?? "").trim().toLowerCase();
  return EMAIL_RE.test(e) ? e : null;
};
const siswaDari = (r: Reg): Siswa | null => (Array.isArray(r.students) ? r.students[0] : r.students) ?? null;
const digital = (r: Pick<Reg, "product" | "product_type">) =>
  r.product_type === "digital" || /e-?book|e-?learning|simulasi/i.test(r.product || "");

/** Registrasi kelas yang sudah dibayar. Trial yang kelasnya baru selesai
 *  ('Non Aktif') tetap ikut: materinya justru dibuka dari dashboard. */
export function layakDikirimi(r: Reg): boolean {
  const s = siswaDari(r);
  if (!s || s.is_test || s.is_test_account || s.is_archived) return false;
  if (digital(r) || r.corporate_batch_id) return false;
  if (!["Lunas", "Cicilan"].includes(r.payment_status || "")) return false;
  return r.status === "Aktif" || (r.is_trial === true && r.status === "Non Aktif");
}

/** Siswa utama + peserta Semi Private yang punya nomor sendiri. */
export function kontakDari(r: Reg): Kontak[] {
  const s = siswaDari(r);
  const lain = Array.isArray(r.additional_students) ? (r.additional_students as Record<string, unknown>[]) : [];
  const mentah = [
    { nama: s?.name, email: s?.email, wa: s?.whatsapp, utama: true },
    ...lain.map((p) => ({ nama: p?.name, email: p?.email, wa: p?.wa ?? p?.whatsapp, utama: false })),
  ];
  const hasil: Kontak[] = [];
  for (const m of mentah) {
    const phone = nomorWa(m.wa);
    if (!phone || hasil.some((k) => k.phone.slice(-9) === phone.slice(-9))) continue;
    hasil.push({ nama: namaDepan(m.nama), email: emailSah(m.email), phone, utama: m.utama });
  }
  return hasil;
}

// Rekaman sengaja tak disebut: itu add-on berbayar, tidak semua siswa punya.
export function pesanPanduan(r: Reg, k: Kontak): string {
  const kids = /kids/i.test(r.product || "");
  const bp = (r.bahasa_pengantar || "").toLowerCase();
  const en = bp === "en" || (bp !== "id" && /\b(bipa|indonesian)\b/i.test(r.language || ""));
  if (en) {
    return [
      `Hello${!kids && k.nama ? ` ${k.nama}` : ""} 😊\nMinling from Linguo here. Thank you for joining our class! You can see your class schedule and materials in your *Student Dashboard*.`,
      `*How to log in*\n1. Open https://linguo.id/akun\n` +
        (k.email
          ? `2. Enter your registered email: ${k.email}\n3. Tap *Kirim link login* (send login link), then open the link we email you`
          : `2. Reply to this chat with your email address so we can connect it to your class`),
      `The attached PDF shows each step with screenshots (in Indonesian). If you get stuck, just reply here 🙏`,
    ].join("\n\n");
  }
  // Kids: nama di registrasi biasanya nama anak, yang memegang HP orang tuanya.
  const sapa = !kids && k.nama ? `Halo Kak ${k.nama} 😊` : "Halo Kak 😊";
  const kelas = r.is_trial ? "kelas Trial" : "kelas";
  return [
    `${sapa}\nMinling dari Linguo di sini. Terima kasih sudah mendaftar ${kelas} di Linguo! Jadwal dan materi kelas${kids ? " ananda" : " kakak"} bisa dilihat di *Dashboard Siswa*.`,
    `*Cara masuk*\n1. Buka https://linguo.id/akun\n` +
      (k.email
        ? `2. Isi email yang terdaftar: ${k.email}\n3. Tekan *Kirim link login*, lalu buka link yang masuk ke email itu`
        : `2. Balas chat ini dengan alamat email kakak, supaya kami hubungkan dulu ke kelasnya`),
    `Panduan lengkap dengan gambar tiap langkahnya ada di PDF terlampir ya kak. Kalau ada kendala, balas chat ini saja 🙏`,
  ].join("\n\n");
}

/** Jam kirim 08.00–20.59 WIB. */
export const jamKirim = (now: number) => {
  const jam = new Date(now + 7 * 3600_000).getUTCHours();
  return jam >= 8 && jam < 21;
};

const KOLOM =
  "id, student_id, product, product_type, language, status, payment_status, is_trial, bahasa_pengantar, corporate_batch_id, additional_students, created_at, students!inner(name, email, whatsapp, is_test, is_test_account, is_archived)";

/** Siswa LAMA yang sudah pernah login tak perlu diajari lagi. */
async function siswaLamaSudahLogin(db: SupabaseClient, r: Reg, email: string | null): Promise<boolean> {
  if (!email || !r.student_id) return false;
  const { data, error } = await db
    .from("registrations")
    .select("product, product_type, payment_status")
    .eq("student_id", r.student_id)
    .lt("created_at", r.created_at)
    .limit(50);
  if (error) throw error;
  if (!(data || []).some((x) => !digital(x) && x.payment_status !== "Belum Bayar")) return false;
  const kunci = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users?per_page=20&filter=${encodeURIComponent(email)}`,
    { headers: { apikey: kunci, Authorization: `Bearer ${kunci}` }, cache: "no-store" },
  );
  if (!res.ok) throw new Error(`auth admin ${res.status}`);
  const { users } = (await res.json()) as { users?: { email?: string; last_sign_in_at?: string | null }[] };
  return (users || []).some((u) => u.email?.toLowerCase() === email && !!u.last_sign_in_at);
}

/** Salin PDF yang sedang tayang ke bucket yang dibaca bot, jadi selalu versi terbaru. */
async function siapkanPdf(db: SupabaseClient) {
  const res = await fetch(PDF_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`PDF tidak terambil (${res.status})`);
  const { error } = await db.storage
    .from("wa-media")
    .upload(PDF_PATH, await res.arrayBuffer(), { contentType: "application/pdf", upsert: true });
  if (error) throw error;
}

export async function kirimPanduanDashboard(db: SupabaseClient, opsi: { uji?: boolean; now?: number } = {}) {
  const now = opsi.now ?? Date.now();
  if (!opsi.uji && !jamKirim(now)) return { lewati: "di luar jam kirim" };

  const sejak = new Date(Math.max(Date.parse(MULAI_AKTIF), now - BATAS_UMUR_HARI * 86400_000)).toISOString();
  const { data, error } = await db
    .from("registrations")
    .select(KOLOM)
    .gte("created_at", sejak)
    .lte("created_at", new Date(now - JEDA_MENIT * 60_000).toISOString())
    .is("archived_at", null)
    .order("created_at", { ascending: true })
    .limit(500);
  if (error) throw error;

  const antre: { phone: string; body: string }[] = [];
  const dilihat = new Set<string>();
  const hitung = { sudah_dikirimi: 0, sudah_login: 0, gagal: 0 };
  for (const r of ((data || []) as unknown as Reg[]).filter(layakDikirimi)) {
    for (const k of kontakDari(r)) {
      if (antre.length >= MAKS_PER_JALAN) break;
      const ekor = k.phone.slice(-9);
      if (dilihat.has(ekor)) continue;
      dilihat.add(ekor);
      try {
        const { data: lama, error: e1 } = await db
          .from("wa_outbound")
          .select("status")
          .like("phone", `%${ekor}`)
          .ilike("media_name", "Tutorial Dashboard Siswa%")
          .limit(MAKS_COBA);
        if (e1) throw e1;
        if ((lama || []).some((x) => x.status !== "failed") || (lama || []).length >= MAKS_COBA) {
          hitung.sudah_dikirimi++;
          continue;
        }
        if (k.utama && (await siswaLamaSudahLogin(db, r, k.email))) {
          hitung.sudah_login++;
          continue;
        }
        // Pakai penulisan nomor yang sudah dipakai utasnya di WA Inbox, supaya
        // tidak membuka utas kembar (dan nomor luar negeri dipakai apa adanya).
        const { data: log, error: e2 } = await db
          .from("whatsapp_inbox_logs")
          .select("phone")
          .like("phone", `%${ekor}`)
          .order("updated_at", { ascending: false })
          .limit(1);
        if (e2) throw e2;
        const utas = String(log?.[0]?.phone ?? "").replace(/\D/g, "");
        antre.push({ phone: /^[1-9]\d{9,14}$/.test(utas) ? utas : k.phone, body: pesanPanduan(r, k) });
      } catch (e) {
        hitung.gagal++;
        console.error("[panduan-dashboard-otomatis]", r.id, e);
      }
    }
  }

  if (opsi.uji) return { uji: true, akan_dikirim: antre.length, ...hitung };
  if (antre.length) {
    await siapkanPdf(db);
    const { error: e3 } = await db.from("wa_outbound").insert(
      antre.map((a) => ({
        ...a,
        media_path: PDF_PATH,
        media_type: "document",
        media_mime: "application/pdf",
        media_name: PDF_NAMA,
      })),
    );
    if (e3) throw e3;
  }
  return { diantre: antre.length, ...hitung };
}
