import { describe, expect, it } from "vitest";
import { rapikanSoal } from "./stimulus";

describe("rapikanSoal", () => {
  it.each([
    ["Terjemahkan ke bahasa Belanda: «Saya bekerja di Belanda.»", "Terjemahkan ke bahasa Belanda:\nSaya bekerja di Belanda."],
    ["Terjemahkan ke bahasa Italia: «Di mana Anda tinggal?» (kepada teman)", "Terjemahkan ke bahasa Italia:\nDi mana Anda tinggal? (kepada teman)"],
    ['Ucapkan dalam bahasa Jerman: "Saya belajar."', "Ucapkan dalam bahasa Jerman:\nSaya belajar."],
    ["Apa arti kata «omdat» di kalimat ini?", "Apa arti kata “omdat” di kalimat ini?"],
    ["Pilih yang benar: «a» atau «b»", "Pilih yang benar: “a” atau “b”"],
    ["Ik ___ in Nederland.", "Ik ___ in Nederland."],
  ])("%s", (masuk, hasil) => expect(rapikanSoal(masuk)).toBe(hasil));
});
