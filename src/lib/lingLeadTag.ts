// [ling-lead-tag-v1] Lead dari chat website (source "ling-chat") dulu masuk
// tabel leads cuma nama+WA+email — kolom Bahasa/Program "-" padahal pengunjung
// jelas bilang "bahasa Bosnia, private" (kasus Atik 4 Des 2026). Helper ini
// dipakai dua tempat: form kontak pra-chat (tebak bahasa dari halaman yang
// sedang dibuka) dan tiap balasan Minling (klasifikasi AI language/product).
import { canonLangName, isRegulerLang } from "@/lib/programLanguages";

const PRODUCT_LABEL: Record<string, string> = {
  private: "Kelas Private",
  semi_private: "Kelas Semi-Private",
  reguler: "Kelas Reguler",
  kids: "Kelas Anak",
  test_prep: "Test Prep",
  trial: "Trial Class",
  simulasi: "Simulasi Tes",
  corporate: "Corporate",
  elearning: "E-Learning",
  ebook: "E-Book",
};

const titleCase = (s: string) => s.replace(/\b\p{L}/gu, (c) => c.toUpperCase());

/** "/daftar/bosnian" | "/jadwal/korean" → "Bosnian" | "Korean"; selain itu null. */
export function langFromPage(page?: string | null): string | null {
  const m = String(page || "").match(/^\/(?:daftar|jadwal|kursus)\/([a-z][a-z-]{1,40})(?:[/?#]|$)/i);
  if (!m) return null;
  const raw = m[1].replace(/-/g, " ").trim();
  const c = canonLangName(raw);
  return c ? titleCase(c) : null;
}

/**
 * Label program untuk kolom leads.program. Produk yang mustahil untuk bahasa
 * itu (Reguler di bahasa tanpa batch, Test Prep/Simulasi selain Inggris)
 * diganti Private — satu-satunya kelas yang tersedia untuk semua bahasa.
 * Produk belum jelas + bahasa tanpa Reguler → Private juga.
 */
export function programForLead(product?: string | null, language?: string | null): string | null {
  const lang = (language || "").trim();
  const key = (product || "").trim();
  const english = /^english\b|ielts|toefl|test prep/i.test(lang);
  if (key === "reguler" && lang && !isRegulerLang(lang)) return "Kelas Private";
  if ((key === "test_prep" || key === "simulasi") && lang && !english) return "Kelas Private";
  if (key && PRODUCT_LABEL[key]) return PRODUCT_LABEL[key];
  if (lang && !isRegulerLang(lang) && !english) return "Kelas Private";
  return null;
}
