// [peserta-semi-akun-v1] Peserta ke-2 dst. kelas Semi Private di dashboard siswa.
//
// Satu kelas Semi Private = SATU baris `registrations` atas nama pendaftar; peserta lain
// hanya tercatat di `registrations.additional_students` ([{name, wa, email, …}]). /akun
// membaca kelas lewat `student_id`, jadi peserta lain yang sudah dibayarkan dianggap orang
// baru dan dilempar ke onboarding (Rifa, Dutch A1.1, 28 Des 2026).
//
// Modul ini murni (tanpa I/O) — dipakai route server; pencocokannya SELALU lewat email
// sesi login yang sudah diverifikasi, bukan nomor WA (nomor bisa diketik siapa saja).

export type PesertaLain = { name?: unknown; email?: unknown; wa?: unknown; whatsapp?: unknown };

const rapikan = (v: unknown) => String(v ?? "").trim().toLowerCase();

function daftarPeserta(mentah: unknown): PesertaLain[] {
  // Elemen lama bisa berupa string polos (nama saja) — tanpa email, tak bisa dicocokkan.
  return Array.isArray(mentah) ? mentah.filter((p) => p && typeof p === "object") : [];
}

/** Data peserta ber-email ini di `additional_students`, atau null. */
export function cariPeserta(additionalStudents: unknown, email: string): PesertaLain | null {
  const e = rapikan(email);
  if (!e.includes("@")) return null;
  return daftarPeserta(additionalStudents).find((p) => rapikan(p.email) === e) ?? null;
}

type RegStatus = { payment_status?: string | null; pipeline_status?: string | null; status?: string | null; archived_at?: string | null };

/** Kelas yang boleh tampil ke peserta: sudah dibayar, tidak batal/diarsip/dipindah. */
export function kelasPesertaAktif(r: RegStatus): boolean {
  return (r.payment_status === "Lunas" || r.payment_status === "Cicilan")
    && r.pipeline_status !== "Batal" && r.status !== "Transferred" && !r.archived_at;
}

type RegKursi = { additional_students?: unknown; semi_private_size?: number | null; addons?: unknown };
type BarisAddon = { addon_type?: string | null; payment_status?: string | null; quantity?: number | null };

/**
 * Add-on Recording dibeli untuk SEMUA orang di kelas ini? Add-on dijual per siswa; kalau
 * kursinya kurang dari jumlah orang, tak tercatat siapa pembelinya → jangan ditebak
 * (aturan yang sama dengan akses e-book peserta, `grant_ebook_for_registration_peers`).
 */
export function rekamanUntukSemua(r: RegKursi, baris: BarisAddon[]): boolean {
  const orang = Math.max(
    Number(r.semi_private_size) || 0,
    1 + (Array.isArray(r.additional_students) ? r.additional_students.length : 0),
  );
  const rekaman = baris.filter((b) => rapikan(b.addon_type) === "recording" && ["lunas", "paid"].includes(rapikan(b.payment_status)));
  if (rekaman.length) return rekaman.reduce((n, b) => n + Math.max(1, Number(b.quantity) || 1), 0) >= orang;
  const label = (Array.isArray(r.addons) ? r.addons : []).map(String).filter((s) => /record|rekaman/i.test(s));
  return label.some((s) => Number(/[×x]\s*(\d+)\s*siswa/i.exec(s)?.[1] || 1) >= orang);
}

/** 08… / 8… / +62… → 62…; null kalau terlalu pendek. */
export function waPeserta(p: PesertaLain): string | null {
  const d = String(p.wa ?? p.whatsapp ?? "").replace(/\D/g, "");
  if (d.length < 9) return null;
  return d.startsWith("0") ? "62" + d.slice(1) : /^8\d{8,10}$/.test(d) ? "62" + d : d;
}
