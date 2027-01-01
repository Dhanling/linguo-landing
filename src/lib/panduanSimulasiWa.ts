// [panduan-simulasi-aktivasi-v1] WA cara pakai Simulasi Tes + PDF bergambar, dikirim
// begitu siswa mengaktifkan aksesnya sendiri lewat /simulasi/aktivasi.
//
// Latar (1 Jan 2027, pembeli Simulasi IELTS): tagihan WA Inbox TANPA email hanya
// mengirim link aktivasi; panduannya dikirim xendit-webhook (panduanSimulasi.ts) khusus
// pembelian yang emailnya sudah diketahui. Jadi siswa jalur aktivasi tak pernah
// menerima PDF dan bertanya "kalau aku klik sudah terhitung tes?".
//
// Isi pesan = cermin linguo-app xendit-webhook/panduanSimulasi.ts. Ubah satu, ubah dua.
import type { SupabaseClient } from "@supabase/supabase-js";
import { namaDepan, nomorWa } from "./panduanDashboardWa";

const PDF_URL = "https://linguo.id/panduan/panduan-simulasi-tes.pdf";
const PDF_PATH = "panduan/panduan-simulasi-tes.pdf";
const PDF_NAMA = "Panduan Simulasi Tes Linguo.pdf";

export function pesanPanduanSimulasi(p: { nama: string | null; email: string; testType: string }): string {
  const tes = p.testType.toUpperCase();
  const nama = namaDepan(p.nama);
  return [
    `Halo ${nama ? `kak ${nama}` : "kak"} 😊 Akses Simulasi ${tes}-nya sudah aktif dan bisa dikerjakan kapan saja, sampai *3 kali*.`,
    `*Cara mulai*\n` +
      `1. Buka https://linguo.id/akun lalu login pakai email *${p.email}*\n` +
      `2. Pilih menu Belajar → Simulasi Tes\n` +
      `3. Tekan Mulai pada kartu ${tes}, baca petunjuknya, lalu Saya Mengerti, Mulai Simulasi\n` +
      `4. Kerjakan tiap subtes sampai selesai. Skor dan pembahasannya langsung keluar`,
    `Membuka halaman dan membaca petunjuk belum dihitung. Waktu baru berjalan saat kakak menekan Mulai di sebuah subtes, dan satu kesempatan terpakai setelah jawabannya dikumpulkan.`,
    `Panduan lengkap dengan gambar tiap langkahnya ada di PDF ini ya kak. Sebaiknya dikerjakan di laptop pakai headset 🙏`,
  ].join("\n\n");
}

/** Non-fatal: akses sudah terbit, jadi kegagalan di sini hanya dicatat. */
export async function kirimPanduanSimulasiWa(
  db: SupabaseClient,
  p: { nama: string | null; wa: string | null; email: string; testType: string },
): Promise<void> {
  try {
    const phone = nomorWa(p.wa);
    if (!phone) return;
    const { data: sudah, error: e1 } = await db
      .from("wa_outbound")
      .select("id")
      .eq("phone", phone)
      .eq("media_path", PDF_PATH)
      .gte("created_at", new Date(Date.now() - 7 * 86400_000).toISOString())
      .neq("status", "failed")
      .limit(1);
    if (e1) throw e1;
    if (sudah?.length) return;

    const body = pesanPanduanSimulasi(p);
    // Salin PDF yang sedang tayang ke bucket yang dibaca bot, jadi selalu versi terbaru.
    let pdfSiap = false;
    try {
      const res = await fetch(PDF_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`PDF ${res.status}`);
      const { error } = await db.storage
        .from("wa-media")
        .upload(PDF_PATH, await res.arrayBuffer(), { contentType: "application/pdf", upsert: true });
      if (error) throw error;
      pdfSiap = true;
    } catch (e) {
      console.error("[panduan-simulasi-aktivasi] PDF:", e);
    }
    const { error } = await db.from("wa_outbound").insert(
      pdfSiap
        ? { phone, body, media_path: PDF_PATH, media_type: "document", media_mime: "application/pdf", media_name: PDF_NAMA }
        : { phone, body: `${body}\n\nPDF: ${PDF_URL}` },
    );
    if (error) throw error;
  } catch (e) {
    console.error("[panduan-simulasi-aktivasi]", e);
  }
}
