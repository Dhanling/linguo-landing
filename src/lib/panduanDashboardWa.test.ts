import { describe, expect, it } from "vitest";
import { jamKirim, kontakDari, layakDikirimi, nomorWa, pesanPanduan, type Reg } from "./panduanDashboardWa";

const siswa = { name: "Rizka Febrina", email: "Rizka@Contoh.com", whatsapp: "0812-3456-7890", is_test: false, is_test_account: false, is_archived: false };
const reg = (x: Partial<Reg> = {}): Reg => ({
  id: "r", student_id: "s", product: "Kelas Private", product_type: null, language: "Korean", status: "Aktif",
  payment_status: "Lunas", is_trial: false, bahasa_pengantar: null, corporate_batch_id: null,
  additional_students: null, created_at: "2026-12-24T00:00:00Z", students: siswa, ...x,
});
// Salinan PESAN_OTOMATIS_RE (linguo-wa-bot/db.js), hanya cabang yang dipakai.
const OTOMATIS = /minling dari linguo di sini\.\s+(terima kasih sudah (ikut|mendaftar|berbelanja))|minling from linguo here\.\s+(thank you for (joining|creating))/i;

describe("panduan dashboard otomatis", () => {
  it("trial ikut, termasuk yang kelasnya baru selesai", () => {
    expect(layakDikirimi(reg({ is_trial: true }))).toBe(true);
    expect(layakDikirimi(reg({ is_trial: true, status: "Non Aktif" }))).toBe(true);
    expect(layakDikirimi(reg({ status: "Non Aktif" }))).toBe(false);
  });
  it("belum bayar, produk digital, B2B, dan akun uji tidak ikut", () => {
    expect(layakDikirimi(reg({ payment_status: "Belum Bayar" }))).toBe(false);
    expect(layakDikirimi(reg({ product: "E-Book" }))).toBe(false);
    expect(layakDikirimi(reg({ corporate_batch_id: "b" }))).toBe(false);
    expect(layakDikirimi(reg({ students: { ...siswa, is_test: true } }))).toBe(false);
  });
  it("nomor Indonesia dinormalkan, nomor luar negeri apa adanya", () => {
    expect(nomorWa("0812-3456-7890")).toBe("6281234567890");
    expect(nomorWa("81234567890")).toBe("6281234567890");
    expect(nomorWa("886912345678")).toBe("886912345678");
    expect(nomorWa("+84 912 345 678")).toBe("84912345678");
    expect(nomorWa("-")).toBeNull();
  });
  it("peserta Semi Private ikut, nomor kembar satu kali", () => {
    const k = kontakDari(reg({ additional_students: [{ name: "Leon", wa: "6285290000000" }, { name: "X", wa: "081234567890" }] }));
    expect(k.map((x) => x.phone)).toEqual(["6281234567890", "6285290000000"]);
  });
  it("isi pesan: dikenali bot sebagai otomatis, memuat langkah & email", () => {
    const teks = (r: Reg) => pesanPanduan(r, kontakDari(r)[0]);
    for (const r of [reg(), reg({ is_trial: true }), reg({ product: "Kelas Kids" }), reg({ language: "BIPA" })]) {
      expect(teks(r)).toMatch(OTOMATIS);
      expect(teks(r)).toContain("https://linguo.id/akun");
      expect(teks(r)).toContain("rizka@contoh.com");
    }
    expect(teks(reg({ is_trial: true }))).toContain("kelas Trial");
    expect(teks(reg({ product: "Kelas Kids" }))).not.toContain("Rizka 😊");
    expect(teks(reg({ students: { ...siswa, email: null } }))).toContain("alamat email");
  });
  it("jam kirim 08.00–20.59 WIB", () => {
    expect(jamKirim(Date.parse("2026-12-26T01:00:00Z"))).toBe(true);
    expect(jamKirim(Date.parse("2026-12-26T14:00:00Z"))).toBe(false);
    expect(jamKirim(Date.parse("2026-12-26T00:59:00Z"))).toBe(false);
  });
});
