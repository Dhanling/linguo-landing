import { describe, expect, it, vi } from "vitest";
import { jamKirim, kirimPanduanDashboard, kontakDari, layakDikirimi, nomorWa, pesanPanduan, type Reg } from "./panduanDashboardWa";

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
  it("isi pesan: dikenali bot sebagai otomatis, memuat langkah tanpa membuka alamat email", () => {
    const teks = (r: Reg) => pesanPanduan(r, kontakDari(r)[0]);
    for (const r of [reg(), reg({ is_trial: true }), reg({ product: "Kelas Kids" }), reg({ language: "BIPA" })]) {
      expect(teks(r)).toMatch(OTOMATIS);
      expect(teks(r)).toContain("https://linguo.id/akun");
      expect(teks(r)).not.toContain("rizka@contoh.com");
      expect(teks(r)).toContain("Kirim link login");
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

describe("tujuan panduan: nomor internasional penuh", () => {
  const now = Date.parse("2026-12-26T03:00:00Z");
  // Nomor sintetis, hanya digunakan dalam DB dan fetch palsu.
  const id = "6281200000000";
  const jp = "8181200000000";
  const r = (phone: string, email = "dummy@example.invalid") => reg({
    student_id: null,
    students: { ...siswa, name: "Dummy", whatsapp: phone, email },
  });
  type Row = { phone: string; body?: string; status: string; media_name: string; media_type?: string };
  const rec = (phone: string, status = "sent"): Row => ({ phone, status, media_name: "Tutorial Dashboard Siswa Linguo.pdf" });
  function fakeDb(registrations: Reg[], rows: Row[] = []) {
    const enqueued: Row[] = [];
    const calls: string[] = [];
    let uploads = 0;
    const from = (table: string) => {
      calls.push(table);
      if (table === "whatsapp_inbox_logs") throw new Error("Inbox tidak boleh dijadikan tujuan");
      let found: Row[] = [];
      const query = {
        select: () => query,
        gte: () => query, lte: () => query, is: () => query, order: () => query,
        in: (field: string, values: string[]) => {
          if (table !== "wa_outbound" || field !== "phone") throw new Error("unexpected query");
          found = rows.filter(x => values.includes(x.phone));
          return query;
        },
        ilike: () => { found = found.filter(x => x.media_name.startsWith("Tutorial Dashboard Siswa")); return query; },
        limit: async (n: number) => ({ data: table === "registrations" ? registrations.slice(0,n) : found.slice(0,n), error: null }),
        insert: async (payload: Row[]) => {
          enqueued.push(...payload);
          rows.push(...payload.map(x => ({ ...x, status: "pending" })));
          return { error: null };
        },
      };
      return query;
    };
    const db = { from, storage: { from: () => ({ upload: async () => { uploads++; return { error: null }; } }) } };
    return { db: db as unknown as Parameters<typeof kirimPanduanDashboard>[0], enqueued, calls, uploads: () => uploads };
  }
  async function run(f: ReturnType<typeof fakeDb>, uji = false) {
    const fetchStub = vi.fn(async () => new Response(new Uint8Array([1, 2, 3])));
    vi.stubGlobal("fetch", fetchStub);
    try { return await kirimPanduanDashboard(f.db, { now, uji }); }
    finally { vi.unstubAllGlobals(); }
  }
  it("dua negara dengan sembilan digit akhir sama tidak saling meniadakan", () => {
    expect(id.slice(-9)).toBe(jp.slice(-9));
    expect(kontakDari(reg({ students: { ...siswa, whatsapp: id }, additional_students: [
      { name: "Dummy", wa: "+" + jp }, { name: "Same", wa: "081200000000" },
    ] })).map(x => x.phone)).toEqual([id, jp]);
  });
  it("nomor lain dengan suffix sama tidak boleh menutup kiriman yang sah", async () => {
    const f = fakeDb([r(id)], [rec(jp)]);
    expect(await run(f)).toMatchObject({ diantre: 1, gagal: 0 });
    expect(f.enqueued.map(x => x.phone)).toEqual([id]);
    expect(f.enqueued[0].body).not.toContain("dummy@example.invalid");
    expect(f.enqueued[0].media_type).toBe("document");
    expect(f.calls).not.toContain("whatsapp_inbox_logs");
    expect(f.uploads()).toBe(1);
  });
  it("dua nomor berbeda diantre, duplikat format atau run berikutnya tidak", async () => {
    const f = fakeDb([r("0812 0000 0000"), r("+" + id), r("+" + jp)]);
    expect(await run(f)).toMatchObject({ diantre: 2, gagal: 0 });
    expect(f.enqueued.map(x => x.phone)).toEqual([id, jp]);
    expect(await run(f)).toMatchObject({ diantre: 0, sudah_dikirimi: 2 });
    expect(f.enqueued).toHaveLength(2);
    expect(f.uploads()).toBe(1);
  });
  it("nomor lengkap dengan + yang sudah menerima panduan tidak diduplikasi", async () => {
    const f = fakeDb([r(id)], [rec("+" + id)]);
    expect(await run(f)).toMatchObject({ diantre: 0, sudah_dikirimi: 1 });
  });
  it("tiga kegagalan nomor sendiri menghentikan retry, bukan kegagalan nomor lain", async () => {
    const f = fakeDb([r(id), r("+" + jp)], [rec(id, "failed"), rec(id, "failed"), rec(id, "failed")]);
    expect(await run(f)).toMatchObject({ diantre: 1, sudah_dikirimi: 1 });
    expect(f.enqueued.map(x => x.phone)).toEqual([jp]);
  });
  it("uji hanya menghitung, tanpa upload atau insert", async () => {
    const f = fakeDb([r(id), r("+" + jp)]);
    expect(await run(f, true)).toMatchObject({ uji: true, akan_dikirim: 2, gagal: 0 });
    expect(f.enqueued).toHaveLength(0);
    expect(f.uploads()).toBe(0);
  });
});
