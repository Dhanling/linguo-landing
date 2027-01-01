// [pendataan-link-batch-v1] Sesudah siswa Reguler mengirim form pendataan, link
// grup WA + link kelas langsung dikirim ke chat WhatsApp-nya (nomor CS, lewat
// antrean wa_outbound). Permintaan owner 1 Jan 2027: link baru dibagikan setelah
// datanya terisi, dan hanya kalau kelasnya sudah pasti dibuka.
//
// Aturan kuota, nama grup & link = cermin kesiapanBatch di linguo-app
// supabase/functions/xendit-webhook/waSambutanBayar.ts — ubah satu, ubah dua.

type Sb = (path: string, init?: RequestInit) => Promise<Response>;
type Batch = {
  id: string; batch_code: string | null; language: string | null; level: string | null; status: string | null;
  min_capacity: number | null; run_confirmed_at: string | null;
};
type Hasil = { terkirim: boolean; grup: boolean };

export function linkKelasBatch(batchId: string): string | null {
  const hex = batchId.replace(/-/g, "").toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(hex)) return null;
  return `https://meet.linguo.id/j/g${Buffer.from(hex, "hex").toString("base64url")}`;
}

export function awalNamaGrupBatch(b: Pick<Batch, "language" | "level" | "batch_code">): string | null {
  const w = /(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(\d{2})$/.exec(String(b.batch_code ?? "").toUpperCase());
  const base = String(b.language ?? "").split(" - ")[0].trim();
  if (!w || !base) return null;
  const bulan = ({ MAY: "MEI", OCT: "OKT", DEC: "DES" } as Record<string, string>)[w[1]] ?? w[1];
  const bahasa = /^mandarin$/i.test(base) ? "CHINESE" : /^sign language$/i.test(base) ? "BISINDO" : base.toUpperCase();
  const lvl = String(b.level ?? "").trim();
  return `${bahasa} ${!lvl || /^a1\.?1$/i.test(lvl) ? "1.0" : lvl.toUpperCase()} - LINGUO ${bulan}${w[2]}`;
}

export function pesanLinkBatch(nama: string, kode: string | null, linkGrup: string | null, linkKelas: string): string {
  return [
    `Terima kasih${nama ? ` kak ${nama}` : " kak"}, data dirinya sudah kami terima ya 😊`,
    `Ini akses kelasnya${kode ? ` (${kode})` : ""}:`,
    linkGrup ? `👥 Gabung grup WhatsApp kelas:\n${linkGrup}` : null,
    `🔗 Link kelas (sama untuk semua pertemuan):\n${linkKelas}`,
    linkGrup ? "Sampai ketemu di kelas! 🙏" : "Link grup WhatsApp kelasnya kami kirim ke chat ini begitu grupnya siap ya 🙏",
  ].filter(Boolean).join("\n\n");
}

/** Tidak pernah melempar: form sudah tersimpan, pesan ini pelengkap. */
export async function kirimLinkBatch(sb: Sb, token: string): Promise<Hasil> {
  const nihil: Hasil = { terkirim: false, grup: false };
  const baca = async <T,>(path: string): Promise<T[]> => {
    const r = await sb(path);
    if (!r.ok) throw new Error(await r.text());
    return (await r.json()) as T[];
  };
  try {
    const [form] = await baca<{
      nickname: string | null; whatsapp: string | null; contact_whatsapp: string | null;
      registrations: { batch_id: string | null; payment_status: string | null; status: string | null; archived_at: string | null } | null;
    }>(`student_intake_forms?token=eq.${token}&select=nickname,whatsapp,contact_whatsapp,registrations(batch_id,payment_status,status,archived_at)`);
    const reg = form?.registrations;
    const mati = /batal|transferred|non aktif|refund/i;
    if (!reg?.batch_id || reg.archived_at || mati.test(reg.status ?? "")) return nihil;
    if (!["Lunas", "Cicilan"].includes(reg.payment_status ?? "")) return nihil;

    const [b] = await baca<Batch>(
      `regular_batches?id=eq.${reg.batch_id}&select=id,batch_code,language,level,status,min_capacity,run_confirmed_at`,
    );
    if (!b || /cancel|batal/i.test(b.status ?? "")) return nihil;
    const regs = await baca<{ student_id: string; status: string | null; students: { is_test?: boolean; is_test_account?: boolean } | null }>(
      `registrations?batch_id=eq.${b.id}&archived_at=is.null&payment_status=in.(Lunas,Cicilan)&select=student_id,status,students(is_test,is_test_account)`,
    );
    const lunas = new Set(
      regs.filter((r) => !mati.test(r.status ?? "") && !r.students?.is_test && !r.students?.is_test_account).map((r) => r.student_id),
    ).size;
    const min = Number(b.min_capacity) > 0 ? Number(b.min_capacity) : 4;
    if (!b.run_confirmed_at && b.status !== "Running" && lunas < min) return nihil;

    const linkKelas = linkKelasBatch(b.id);
    // contact_whatsapp = nomor chat yang menerima sambutan → mendarat di utas yang sama.
    let hp = String(form.contact_whatsapp || form.whatsapp || "").replace(/\D/g, "");
    if (hp.startsWith("0")) hp = `62${hp.slice(1)}`;
    if (!linkKelas || hp.length < 9) return nihil;

    const awal = awalNamaGrupBatch(b);
    const grup = awal
      ? await baca<{ invite_link: string }>(
          `wa_group_requests?registration_id=is.null&status=eq.done&invite_link=not.is.null` +
            `&subject=ilike.${encodeURIComponent(`${awal}*`)}&select=invite_link&order=created_at.desc&limit=1`,
        )
      : [];
    const linkGrup = grup[0]?.invite_link ?? null;

    const body = pesanLinkBatch((form.nickname || "").trim().split(/\s+/)[0] || "", b.batch_code, linkGrup, linkKelas);
    const kirim = await sb("wa_outbound", { method: "POST", body: JSON.stringify({ phone: hp, body }) });
    if (!kirim.ok) throw new Error(await kirim.text());
    return { terkirim: true, grup: !!linkGrup };
  } catch (e) {
    console.error("Pendataan link batch error:", e);
    return nihil;
  }
}
