import { describe, expect, it } from "vitest";
import { cariPeserta, kelasPesertaAktif, rekamanUntukSemua, waPeserta } from "./pesertaSemi";

const rifa = { name: "Rifa fazila", email: "rifa@contoh.com", wa: "08119270000" };

describe("pesertaSemi", () => {
  it("mencocokkan email tanpa peduli huruf besar, dan hanya email yang persis sama", () => {
    expect(cariPeserta([rifa], " RIFA@contoh.com ")?.name).toBe("Rifa fazila");
    expect(cariPeserta([rifa], "arifa@contoh.com")).toBeNull();
    expect(cariPeserta([{ name: "Tanpa email" }, "Nama polos", null], "")).toBeNull();
    expect(cariPeserta(null, "rifa@contoh.com")).toBeNull();
  });

  it("hanya kelas berbayar yang tidak batal, diarsip, atau dipindah", () => {
    expect(kelasPesertaAktif({ payment_status: "Lunas", status: "Aktif" })).toBe(true);
    expect(kelasPesertaAktif({ payment_status: "Cicilan", status: "Non Aktif" })).toBe(true);
    expect(kelasPesertaAktif({ payment_status: "Belum Bayar" })).toBe(false);
    expect(kelasPesertaAktif({ payment_status: "Lunas", pipeline_status: "Batal" })).toBe(false);
    expect(kelasPesertaAktif({ payment_status: "Lunas", status: "Transferred" })).toBe(false);
    expect(kelasPesertaAktif({ payment_status: "Lunas", archived_at: "2026-12-01" })).toBe(false);
  });

  it("rekaman terbuka untuk peserta hanya kalau kursinya cukup untuk semua orang", () => {
    const reg = { additional_students: [rifa], semi_private_size: 2 };
    expect(rekamanUntukSemua({ ...reg, addons: ["Recording sesi × 2 siswa"] }, [])).toBe(true);
    expect(rekamanUntukSemua({ ...reg, addons: ["Recording sesi + E-book"] }, [])).toBe(false);
    expect(rekamanUntukSemua({ ...reg, addons: ["E-book × 2 siswa"] }, [])).toBe(false);
    expect(rekamanUntukSemua(reg, [{ addon_type: "recording", payment_status: "Lunas", quantity: 2 }])).toBe(true);
    expect(rekamanUntukSemua(reg, [{ addon_type: "recording", payment_status: "Lunas", quantity: 1 }])).toBe(false);
    expect(rekamanUntukSemua(reg, [{ addon_type: "recording", payment_status: "Belum", quantity: 2 }])).toBe(false);
  });

  it("merapikan nomor WA", () => {
    expect(waPeserta(rifa)).toBe("628119270000");
    expect(waPeserta({ wa: "+62 811-9270-000" })).toBe("628119270000");
    expect(waPeserta({ wa: "12" })).toBeNull();
  });
});
