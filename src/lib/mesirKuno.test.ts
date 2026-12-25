import { describe, expect, it } from "vitest";
import { languageSlug } from "./languageSlug";
import { loadSilabusLevel, loadSilabusRangkaian } from "./silabusSesi";
import { kunciDekSiswa } from "./dekSilabusSiswa";

// [silabus-mesir-kuno-v1]
describe("silabus Mesir Kuno di /akun", () => {
  it("mengenali nama bahasa di registrasi", () => {
    for (const n of ["Ancient Egyptian", "Mesir Kuno", "Bahasa Mesir Kuno"]) expect(languageSlug(n)).toBe("ancient-egyptian");
    expect(languageSlug("Egyptian Arabic Dialect")).not.toBe("ancient-egyptian");
  });
  it("level Basic/kosong = A1.1, level lain apa adanya", async () => {
    for (const [l, k] of [["Basic", "A1.1"], ["", "A1.1"], [null, "A1.1"], ["A1", "A1.1"], ["A1.2", "A1.2"], ["A2", "A2.1"], ["A2.4", "A2.4"]] as const) {
      const s = await loadSilabusLevel("Ancient Egyptian", l);
      expect(s?.code).toBe(k);
      expect(s?.sessions.length).toBe(16);
    }
    expect(await loadSilabusLevel("Kazakh", "Basic")).toBeNull();
    expect(kunciDekSiswa("ancient-egyptian", "A1.1")).toBe("ancient-egyptian-a1-1");
  });
  it("menyambung A1.3 ke A2.1", async () => {
    expect((await loadSilabusRangkaian("Mesir Kuno", "A1.1")).map((s) => s.code)).toEqual(["A1.1", "A1.2", "A1.3", "A2.1", "A2.2", "A2.3", "A2.4"]);
  });
});
