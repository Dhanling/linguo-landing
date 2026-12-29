import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase-client", () => ({ supabase: {} }));
vi.mock("./lingwordsTick", () => ({ tickLingwords: () => {} }));

import { toCard, type LwWord } from "./lingwords";
import { getSavedWords, gradeSavedWord, remainingSaveQuota } from "./immersionLearn";
import { cardStage } from "./srs";

const kata = (x: Partial<LwWord> = {}): LwWord => ({
  lang: "ro", word: "pâine", meaning: "roti", source: "kelas", stage: "dikenal",
  firstSeen: 1_700_000_000_000, masteredAt: null, lastActive: null, ...x,
});

describe("[lingwords-latih-semua-v1] melatih kata Lingwords", () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    const localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
    vi.stubGlobal("window", { localStorage, dispatchEvent: () => true });
    vi.stubGlobal("localStorage", localStorage);
  });

  it("status kata ikut terbawa ke kartu", () => {
    expect(cardStage(toCard(kata()).srs)).toBe("new");
    expect(cardStage(toCard(kata({ stage: "dilatih" })).srs)).toBe("learning");
    expect(cardStage(toCard(kata({ stage: "dikuasai" })).srs)).toBe("mastered");
  });

  it("kata kelas tersimpan saat dinilai, sekali saja, tanpa memakan kuota gratis", () => {
    const kartu = toCard(kata());
    gradeSavedWord("pâine", "ro", "good", kartu);
    gradeSavedWord("pâine", "ro", "good", kartu);
    const list = getSavedWords();
    expect(list).toHaveLength(1);
    expect(list[0].srs?.reviewCount).toBe(2);
    expect(remainingSaveQuota()).toBe(20);
  });
});
