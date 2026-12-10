// [ling-auto-wa-v1] Pengunjung yang bertanya di chat Minling otomatis disapa
// lewat WhatsApp, supaya obrolan tak berhenti saat tab website ditutup. Dulu
// admin menekan "Lanjut di WA" satu per satu, sering baru esok harinya, dan
// calon afiliator sempat disapa CS seolah calon siswa.
//
// Nomor pengirim ikut lawan bicara (lingAudience): calon/siswa → CS,
// afiliator/Lingfluencer → Linguo for Partnership (sesi `intan`), pelamar /
// pengajar terdaftar → Kurikulum (sesi `riny`).
//
// Sekali per nomor per 7 hari, dan tidak dikirim kalau orangnya sudah chat
// dengan nomor itu 24 jam terakhir. Pesan dijadwalkan beberapa menit kemudian
// (wa_outbound.scheduled_at) supaya jawaban Ling di website sampai lebih dulu.
// Best-effort: gagal antre tak boleh mengganggu chat.
import type { SupabaseClient } from "@supabase/supabase-js";
import { lingAudience, type LingAudience } from "@/lib/lingRoute";
import { isKnownApplicant } from "./recruit";

const JEDA_KIRIM_MS = 3 * 60_000;
const BATAS_HARIAN = 40; // pengaman: nomor WA di form pra-chat diketik pengunjung
const PENANDA = "(Tiket LING-"; // juga ada di sapaan manual "Lanjut di WA"

const SENDER: Record<LingAudience, string | null> = { cs: null, partner: "intan", recruit: "riny" };

const EN_RE = /\b(the|i|my|you|is|are|do|does|can|could|would|want|need|how|what|when|where|please|class|price|learn|teacher|hello|hi)\b/gi;
const ID_RE = /\b(saya|aku|kak|mau|ingin|bisa|apa|apakah|berapa|gimana|bagaimana|kelas|harga|biaya|belajar|daftar|jadwal|yang|untuk|dan|ada|tidak|nggak|ga|halo)\b/gi;

/** Pengunjung menulis dalam bahasa Inggris (bukan sekadar satu-dua kata serapan). */
function tulisInggris(texts: string[]): boolean {
  const t = texts.join(" ");
  const en = (t.match(EN_RE) || []).length;
  const id = (t.match(ID_RE) || []).length;
  return en >= 3 && id === 0;
}

function namaDepan(name: string | null): string {
  const w = (name || "").trim().split(/\s+/)[0] || "";
  if (!/^\p{L}[\p{L}'’.-]*$/u.test(w)) return "";
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}

/**
 * Kalimat pembuka versi CS sengaja "Minling dari Linguo di sini. Terima kasih
 * sudah ikut …": itu pola yang dikenali bot WA sebagai PESAN OTOMATIS
 * (PESAN_OTOMATIS_RE di linguo-wa-bot/db.js + wa_is_auto_message() di SQL),
 * sehingga bot CS tetap menjawab balasan pengunjung dan sapaan ini tidak
 * dihitung "admin sedang memegang chat". Jangan diubah tanpa mengubah keduanya.
 */
function pesan(aud: LingAudience, nama: string, tiket: string, inggris: boolean): string {
  const tk = `(Tiket ${tiket})`; // harus memuat PENANDA: dipakai cek "sudah pernah disapa"
  if (inggris) {
    const hi = nama ? `Hi ${nama}` : "Hi there";
    if (aud === "partner")
      return `${hi} 😊 This is the Linguo for Partnership team. Thank you for asking about our affiliate / Lingfluencer program on our website chat ${tk}.\n\nIf you still have questions, feel free to continue here on WhatsApp 🙏`;
    if (aud === "recruit")
      return `${hi}, this is the Linguo Curriculum team. Thank you for asking about joining Linguo on our website chat ${tk}.\n\nIf you still have questions about the application or selection process, feel free to continue here on WhatsApp 🙏`;
    return `${hi} 😊 This is Minling from Linguo. Thank you for chatting with us on our website ${tk}.\n\nTo make things easier, we can continue here on WhatsApp. Is there anything else you would like to ask? 🙏`;
  }
  const halo = nama ? `Halo Kak ${nama}` : "Halo Kak";
  if (aud === "partner")
    return `${halo} 😊 Ini tim Linguo for Partnership. Terima kasih sudah bertanya soal program afiliator / Lingfluencer lewat chat di website kami ${tk}.\n\nKalau masih ada yang ingin ditanyakan, bisa lanjut lewat WhatsApp ini ya kak 🙏`;
  if (aud === "recruit")
    return `${halo}, ini tim Kurikulum Linguo. Terima kasih sudah bertanya soal bergabung dengan Linguo lewat chat di website kami ${tk}.\n\nKalau masih ada yang ingin ditanyakan seputar pendaftaran atau proses seleksinya, bisa lanjut lewat WhatsApp ini ya Kak 🙏`;
  return `${halo} 😊\nMinling dari Linguo di sini. Terima kasih sudah ikut ngobrol dengan Ling di website kami ${tk}.\n\nSupaya lebih enak, obrolannya bisa dilanjut lewat WhatsApp ini ya kak. Ada yang masih ingin kakak tanyakan? 🙏`;
}

export async function antreSapaanWa(
  db: SupabaseClient,
  o: {
    ticketNo: string | null;
    visitorWa: string | null;
    visitorName: string | null;
    page: string | null;
    userTexts: string[];
  },
): Promise<void> {
  try {
    const { ticketNo, visitorWa } = o;
    if (!ticketNo || !ticketNo.startsWith("LING-") || !visitorWa) return;
    // "6" = tombol "Chat admin": dia sendiri yang akan membuka WhatsApp.
    const texts = o.userTexts.map((t) => t.trim()).filter((t) => t && t !== "6");
    if (texts.length === 0) return;

    let aud = lingAudience(o.page, texts);
    if (aud === "cs" && (await isKnownApplicant(db, visitorWa, null))) aud = "recruit";
    const sender = SENDER[aud];

    const now = Date.now();
    const iso = (ms: number) => new Date(now - ms).toISOString();

    // Sudah pernah disapa (otomatis atau "Lanjut di WA") 7 hari terakhir.
    const { data: dulu } = await db
      .from("wa_outbound")
      .select("id")
      .eq("phone", visitorWa)
      .ilike("body", `%${PENANDA}%`)
      .gte("created_at", iso(7 * 86400_000))
      .limit(1);
    if (dulu?.length) return;

    // Sudah chat dengan nomor ini 24 jam terakhir → tak perlu disapa lagi.
    let q = db.from("wa_messages").select("id").eq("phone", visitorWa).gte("created_at", iso(86400_000));
    q = sender ? q.eq("sender", sender) : q.is("sender", null);
    const { data: hangat } = await q.limit(1);
    if (hangat?.length) return;

    const { count } = await db
      .from("wa_outbound")
      .select("id", { count: "exact", head: true })
      .is("created_by", null)
      .ilike("body", `%website%${PENANDA}%`)
      .gte("created_at", iso(86400_000));
    if ((count ?? 0) >= BATAS_HARIAN) {
      console.error("[ling-auto-wa] batas harian tercapai, sapaan dilewati:", ticketNo);
      return;
    }

    const { error } = await db.from("wa_outbound").insert({
      phone: visitorWa,
      body: pesan(aud, namaDepan(o.visitorName), ticketNo, tulisInggris(texts)),
      sender,
      scheduled_at: new Date(now + JEDA_KIRIM_MS).toISOString(),
    });
    if (error) console.error("[ling-auto-wa] antre gagal:", error.message);
  } catch (e) {
    console.error("[ling-auto-wa]", e);
  }
}
