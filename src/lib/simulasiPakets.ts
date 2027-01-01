// [simulasi-paket-shared-v1] Sumber tunggal data paket Simulasi Tes.
// Dipakai bersama oleh halaman /simulasi/paket dan popup "Beli Paket" di
// katalog /akun/simulasi, supaya daftar paket + harga selalu sinkron.
import { BookOpen, Headphones, PenLine, Mic } from "lucide-react";

// [sim-ujian-bahasa-v1] Jenis tes yang DIJUAL (satu produk per ujian, 1x bayar =
// semua level ujian itu). Urutan = urutan kartu di /simulasi/paket. Cermin manual:
// linguo-app xendit-webhook (SIM_SELLABLE) & admin quickReplyData (SIM_PAKETS).
export const SIM_TEST_TYPES = ["toefl", "ielts", "pte", "hsk", "jlpt", "topik", "goethe", "tocfl", "delf", "dele"] as const;
export type SimTestType = (typeof SIM_TEST_TYPES)[number];
export const isSimTestType = (t: unknown): t is SimTestType =>
  typeof t === "string" && (SIM_TEST_TYPES as readonly string[]).includes(t);
export type ProductKey = `simulasi-${SimTestType}`;
// Varian = nilai `test_simulations.test_variant` di DB (kunci "segera" otomatis).
export type Variant =
  | "itp" | "ibt" | "academic" | "general"
  | "hsk1" | "hsk2" | "hsk3" | "hsk4" | "hsk5" | "hsk6" | "hsk79"
  | "n5" | "n4" | "n3" | "n2" | "n1"
  | "topik1" | "topik2"
  | "a1" | "a2" | "b1" | "b2" | "c1"
  | "band_a" | "band_b";
export type SkillKey = "reading" | "listening" | "writing" | "speaking" | "structure";

export const SKILL_META: Record<SkillKey, { icon: typeof BookOpen; label: string }> = {
  reading: { icon: BookOpen, label: "Reading" },
  listening: { icon: Headphones, label: "Listening" },
  writing: { icon: PenLine, label: "Writing" },
  speaking: { icon: Mic, label: "Speaking" },
  structure: { icon: PenLine, label: "Structure" },
};

export type Paket = {
  productKey: ProductKey;
  variant: Variant;
  testType: string;
  title: string;
  short: string;
  tag: string;
  /** Label pendek untuk tab varian di dalam kartu ("ITP", "Academic"). */
  tabLabel: string;
  accent: string;
  skills: SkillKey[];
  /** Nama bagian khas ujian ini (mis. JLPT "structure" = 言語知識). */
  skillLabel?: Partial<Record<SkillKey, string>>;
  covers: string; // catatan jujur: 1x bayar mencakup kedua varian
  /**
   * Masih under development → belum bisa dibeli/dikerjakan. Ini nilai CADANGAN:
   * begitu daftar simulasi terbit dimuat (/api/simulasi/tersedia), `soon`
   * dihitung ulang otomatis dari test_simulations.is_published — lihat applyLive().
   */
  soon?: boolean;
};

// 4 varian tes. Entitlement di-grant per test_type (toefl/ielts) oleh webhook,
// jadi sekali bayar TOEFL sudah membuka ITP & iBT — begitu pula IELTS utk
// Academic & General. `variant` cuma dikirim utk pelabelan invoice.
// soon: paket yang soalnya belum terbit (test_simulations.is_published=false)
// → ditandai "Segera" dan belum bisa dibeli. Aktif: TOEFL ITP (Agu 2026) dan
// IELTS Academic (7 Sep 2026, "Simulasi IELTS Academic — Full Test (Paket 1)").
// TOEFL iBT & IELTS General masih disusun. Karena entitlement per test_type,
// pembeli IELTS otomatis ikut dapat General begitu paketnya terbit.
// [simulasi-ielts-open-v1] Cermin manual di admin dashboard:
// src/components/wainbox/quickReplyData.ts (SIM_PAKETS) — samakan flag `soon`.
export const PAKET: Paket[] = [
  { productKey: "simulasi-toefl", variant: "itp", testType: "toefl", title: "Simulasi TOEFL ITP", short: "TOEFL ITP", tag: "Format ITP", tabLabel: "ITP", accent: "#1A9E9E", skills: ["listening", "structure", "reading"], covers: "1x bayar TOEFL: akses ITP & iBT" },
  { productKey: "simulasi-toefl", variant: "ibt", testType: "toefl", title: "Simulasi TOEFL iBT", short: "TOEFL iBT", tag: "Format iBT", tabLabel: "iBT", accent: "#1A9E9E", skills: ["reading", "listening", "writing", "speaking"], covers: "1x bayar TOEFL: akses ITP & iBT", soon: true },
  { productKey: "simulasi-ielts", variant: "academic", testType: "ielts", title: "Simulasi IELTS Academic", short: "IELTS Academic", tag: "Academic", tabLabel: "Academic", accent: "#6D5AE6", skills: ["reading", "listening", "writing", "speaking"], covers: "1x bayar IELTS: akses Academic & General" },
  { productKey: "simulasi-ielts", variant: "general", testType: "ielts", title: "Simulasi IELTS General", short: "IELTS General", tag: "General Training", tabLabel: "General", accent: "#6D5AE6", skills: ["reading", "listening", "writing", "speaking"], covers: "1x bayar IELTS: akses Academic & General", soon: true },
  // [pte-sim-beli-v1] PTE Academic dijual mulai 10 Des 2026 (Paket 1 terbit).
  { productKey: "simulasi-pte", variant: "academic", testType: "pte", title: "Simulasi PTE Academic", short: "PTE Academic", tag: "Academic", tabLabel: "Academic", accent: "#0B7FA3", skills: ["speaking", "writing", "reading", "listening"], covers: "1x bayar PTE: akses PTE Academic" },
  // ── [sim-ujian-bahasa-v1] Ujian bahasa non-Inggris (Des 2026) ──────────────
  // Semua `soon: true` sebagai cadangan; begitu paket level itu di-publish di
  // CMS, applyLive() otomatis membukanya (tanpa deploy).
  ...hsk(),
  ...cefr("jlpt", "simulasi-jlpt", "JLPT", "#C2185B", [["n5", "N5"], ["n4", "N4"], ["n3", "N3"], ["n2", "N2"], ["n1", "N1"]],
    ["structure", "reading", "listening"], "1x bayar JLPT: akses N5–N1", { structure: "言語知識" }),
  ...topik(),
  ...cefr("goethe", "simulasi-goethe", "Goethe-Zertifikat", "#2E7D32", [["a1", "A1"], ["a2", "A2"], ["b1", "B1"], ["b2", "B2"], ["c1", "C1"]],
    ["reading", "listening", "writing", "speaking"], "1x bayar Goethe: akses A1–C1",
    { reading: "Lesen", listening: "Hören", writing: "Schreiben", speaking: "Sprechen" }),
  ...cefr("tocfl", "simulasi-tocfl", "TOCFL", "#00838F", [["band_a", "Band A"], ["band_b", "Band B"]],
    ["listening", "reading"], "1x bayar TOCFL: akses Band A & B (aksara tradisional)", { listening: "聽力", reading: "閱讀" }),
  ...cefr("delf", "simulasi-delf", "DELF", "#3949AB", [["a1", "A1"], ["a2", "A2"], ["b1", "B1"], ["b2", "B2"]],
    ["listening", "reading", "writing", "speaking"], "1x bayar DELF: akses A1–B2"),
  ...cefr("dele", "simulasi-dele", "DELE", "#C77700", [["a1", "A1"], ["a2", "A2"], ["b1", "B1"], ["b2", "B2"]],
    ["reading", "listening", "writing", "speaking"], "1x bayar DELE: akses A1–B2"),
];

// Pembangun baris PAKET untuk ujian berjenjang (semua `soon` — lihat applyLive).
function cefr(
  testType: SimTestType, productKey: ProductKey, name: string, accent: string,
  levels: [Variant, string][], skills: SkillKey[], covers: string,
  skillLabel?: Partial<Record<SkillKey, string>>,
): Paket[] {
  return levels.map(([variant, lv]) => ({
    productKey, variant, testType, title: `Simulasi ${name} ${lv}`, short: `${name} ${lv}`,
    tag: lv, tabLabel: lv, accent, skills, skillLabel, covers, soon: true,
  }));
}
function hsk(): Paket[] {
  const lv: [Variant, string][] = [["hsk1", "1"], ["hsk2", "2"], ["hsk3", "3"], ["hsk4", "4"], ["hsk5", "5"], ["hsk6", "6"], ["hsk79", "7–9"]];
  return lv.map(([variant, n]) => ({
    productKey: "simulasi-hsk" as const, variant, testType: "hsk", title: `Simulasi HSK ${n}`, short: `HSK ${n}`,
    tag: `HSK 3.0 · Level ${n}`, tabLabel: n, accent: "#D94F30",
    // HSK 3.0: hanya HSK 1 tanpa 书写; HSK 7–9 tambah 口语 (翻译 masuk 写作/口语).
    skills: variant === "hsk1" ? ["listening", "reading"]
      : variant === "hsk79" ? ["listening", "reading", "writing", "speaking"]
      : ["listening", "reading", "writing"],
    skillLabel: { listening: "听力", reading: "阅读", writing: "书写", speaking: "口语" },
    covers: "1x bayar HSK: akses HSK 1–6 & 7–9", soon: true,
  }));
}
function topik(): Paket[] {
  return ([["topik1", "I"], ["topik2", "II"]] as [Variant, string][]).map(([variant, r]) => ({
    productKey: "simulasi-topik" as const, variant, testType: "topik", title: `Simulasi TOPIK ${r}`, short: `TOPIK ${r}`,
    tag: variant === "topik1" ? "TOPIK I · Level 1–2" : "TOPIK II · Level 3–6", tabLabel: r, accent: "#1E5AA8",
    skills: variant === "topik1" ? ["listening", "reading"] : ["listening", "writing", "reading"],
    skillLabel: { listening: "듣기", reading: "읽기", writing: "쓰기" },
    covers: "1x bayar TOPIK: akses TOPIK I & II", soon: true,
  }));
}

// ── [sim-ujian-bahasa-v1] "Segera" otomatis ─────────────────────────────────
// Kunci "<test_type>:<test_variant>" dari test_simulations yang is_published.
export const simKey = (testType: string, variant: string) => `${testType}:${variant}`;
/**
 * Paket dengan `soon` dihitung dari daftar simulasi terbit. `live` null (belum
 * termuat / gagal) → pakai flag statis `soon` di PAKET sebagai cadangan.
 */
export const applyLive = (list: Paket[], live: ReadonlySet<string> | null): Paket[] =>
  live ? list.map((p) => ({ ...p, soon: !live.has(simKey(p.testType, p.variant)) })) : list;
/** Jenis tes ini punya minimal satu level terbit (versi live). */
export const testTypeLive = (testType: string, live: ReadonlySet<string> | null): boolean =>
  applyLive(paketsFor(testType), live).some((p) => !p.soon);

// ── simulasi-2-kartu-tab-v1 ─────────────────────────────────────────────────
// Halaman paket menampilkan 1 kartu per JENIS TES (TOEFL, IELTS); variannya
// dipilih lewat tab di dalam kartu. Sebelumnya 4 kartu sejajar — dua di
// antaranya "Segera", jadi halaman terlihat penuh barang yang tak bisa dibeli.
export const TEST_GROUPS: { testType: string; label: string; accent: string }[] = [
  { testType: "toefl", label: "TOEFL", accent: "#1A9E9E" },
  { testType: "ielts", label: "IELTS", accent: "#6D5AE6" },
  { testType: "pte", label: "PTE", accent: "#0B7FA3" },
  // [sim-ujian-bahasa-v1] Kartu jenis tes yang SEMUA levelnya belum terbit
  // disembunyikan di /simulasi/paket & katalog akun (bukan dipajang "Segera").
  { testType: "hsk", label: "HSK", accent: "#D94F30" },
  { testType: "jlpt", label: "JLPT", accent: "#C2185B" },
  { testType: "topik", label: "TOPIK", accent: "#1E5AA8" },
  { testType: "goethe", label: "Goethe", accent: "#2E7D32" },
  { testType: "tocfl", label: "TOCFL", accent: "#00838F" },
  { testType: "delf", label: "DELF", accent: "#3949AB" },
  { testType: "dele", label: "DELE", accent: "#C77700" },
];

/** Semua varian satu jenis tes, urut sesuai PAKET. */
export const paketsFor = (testType: string): Paket[] => PAKET.filter((p) => p.testType === testType);

/** Varian yang ditampilkan duluan: yang sudah terbit, bukan yang masih "Segera". */
export const defaultVariantFor = (testType: string, live: ReadonlySet<string> | null = null): Variant => {
  const list = applyLive(paketsFor(testType), live);
  return (list.find((p) => !p.soon) ?? list[0]).variant;
};

// Jenis tes punya minimal 1 paket yang sudah aktif (bukan "soon")?
export const testTypeHasAvailable = (testType: string) =>
  PAKET.some((p) => p.testType === testType && !p.soon);

export const PRICE = 79000;

// ── promo-merdeka-v1 ────────────────────────────────────────────────────────
// Harga promo Kemerdekaan. Jendela waktu & daftar produknya di lib/promoMerdeka
// (file tanpa dependensi supaya aman diimpor server). Selama promo buka, PRICE
// jadi harga CORET dan promoPriceFor() yang dipakai.
export { PROMO, isPromoActive, promoAmountFor } from "./promoMerdeka";
import { promoAmountFor } from "./promoMerdeka";

/** Harga yang benar-benar dibayar untuk satu paket, sudah memperhitungkan promo. */
export const promoPriceFor = (productKey: string, now: number = Date.now()): number =>
  promoAmountFor(productKey, now) ?? PRICE;

export const FEATURES = [
  "Sesuai format tes asli ujiannya",
  "Skor & pembahasan langsung keluar",
  "Bisa dikerjakan 3 kali (sekali bayar)",
];

export const formatRp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

// ── promo-code-v1 ────────────────────────────────────────────────────────────
// Kode promo GRATIS: alih-alih bayar, user dapat akses coba beberapa kali.
// `source_external_id` entitlement diprefix "PROMO-" supaya bisa dibedakan dari
// pembelian berbayar. Batasnya ditegakkan DB (attempt_limit, sql/20270101_simulasi_batas_3x.sql
// di repo admin) yang mengenali prefix ini — jangan diubah.
export const PROMO_SOURCE_PREFIX = "PROMO-";
// `testType` (opsional) = kode cuma berlaku untuk satu jenis tes. Tanpa itu kode
// bisa dipakai di semua jenis tes yang sudah aktif. Ditegakkan di SERVER
// (api/simulasi/redeem-promo) — UI cuma menyembunyikan tombol klaim.
export type FreePromo = { code: string; attemptLimit: number; label: string; testType?: SimTestType };
export const FREE_PROMOS: Record<string, FreePromo> = {
  LINGUOHEMAT: { code: "LINGUOHEMAT", attemptLimit: 3, label: "Gratis coba 3x" },
  // [simulasi-ielts-open-v1] Kode gratis khusus IELTS (Academic; General ikut
  // begitu terbit) — 3x pengerjaan yang benar-benar dikumpulkan per akun.
  GRATISIELTS: { code: "GRATISIELTS", attemptLimit: 3, label: "Gratis coba 3x Simulasi IELTS", testType: "ielts" },
  // [ebook-toefl-itp-v1] Kembaran GRATISIELTS untuk pembeli e-book "TOEFL ITP Prep -
  // Skor 550+": lampiran modulnya mengarahkan ke Simulasi TOEFL ITP dengan kode ini.
  GRATISTOEFL: { code: "GRATISTOEFL", attemptLimit: 3, label: "Gratis coba 3x Simulasi TOEFL", testType: "toefl" },
};
export const normalizePromo = (raw: string) => raw.trim().toUpperCase();
/** Kode gratis yang cocok. `testType` diisi → kode yang dikunci ke jenis tes lain
 *  dianggap tidak berlaku (mis. GRATISIELTS di paket TOEFL). */
export const getFreePromo = (raw: string, testType?: string): FreePromo | null => {
  const promo = FREE_PROMOS[normalizePromo(raw)] ?? null;
  if (!promo) return null;
  if (promo.testType && testType && promo.testType !== testType) return null;
  return promo;
};
