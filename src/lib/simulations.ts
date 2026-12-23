// Sisi siswa (LMS) — baca simulasi (TOEFL/IELTS/PTE/HSK/JLPT/TOPIK/Goethe/TOCFL/DELF/DELE) yang dipublish + simpan attempt & nilai.
// Skema dibikin di admin dashboard (test_simulations / _sections / _questions /
// simulation_attempts / simulation_answers). Penilaian Writing/Speaking via
// edge function grade-simulation (transcribe speaking + AI scoring).
import { supabase } from "@/lib/supabase-client";
import { PROMO_SOURCE_PREFIX, FREE_PROMOS } from "@/lib/simulasiPakets";
// Hanya tipe (dihapus saat kompilasi) — simScore mengimpor tipe dari file ini,
// jadi impor nilai akan jadi lingkaran.
import type { SkillRaw } from "@/lib/simScore";

export type TestType = "toefl" | "ielts" | "jlpt" | "hsk" | "topik" | "goethe" | "toeic" | "pte"
  | "tocfl" | "delf" | "dele"; // [sim-ujian-bahasa-v1]
// Varian/level: IELTS Academic/General · TOEFL ITP/iBT · JLPT N5–N1 · HSK 1–6 ·
// TOPIK I/II · Goethe (CEFR) A1–C2 · TOEIC Listening & Reading / Speaking & Writing.
export type TestVariant =
  | "academic" | "general" | "itp" | "ibt"
  | "n5" | "n4" | "n3" | "n2" | "n1"
  | "hsk1" | "hsk2" | "hsk3" | "hsk4" | "hsk5" | "hsk6" | "hsk79"
  | "topik1" | "topik2"
  | "a1" | "a2" | "b1" | "b2" | "c1" | "c2"
  | "lr" | "sw"
  // [sim-ujian-bahasa-v1] TOCFL Band A (Level 1–2) / Band B (Level 3–4).
  | "band_a" | "band_b";
export type Skill = "reading" | "listening" | "writing" | "speaking" | "structure";
export type QuestionType =
  | "multiple_choice" | "true_false_ng" | "fill_blank" | "short_answer"
  | "matching" | "essay" | "speaking_task";

export interface Simulation {
  id: string;
  test_type: TestType;
  test_variant: TestVariant | null;
  title: string;
  description: string | null;
  level: string | null;
  duration_minutes: number;
  is_published: boolean;
  access_mode: "account" | "guest";
  cover_url: string | null; // gambar cover paket (dikelola dari admin)
  created_at: string;
  section_count?: number;
  question_count?: number;
}

export interface Section {
  id: string;
  simulation_id: string;
  skill: Skill;
  title: string;
  instructions: string | null;
  passage: string | null;
  audio_url: string | null;
  duration_minutes: number;
  sort_order: number;
}

export interface Question {
  id: string;
  section_id: string;
  type: QuestionType;
  prompt: string;
  options: string[] | null;
  answer: any;
  image_url: string | null; // visual soal (mis. chart IELTS Writing Task 1)
  explanation: string | null;
  points: number;
  sort_order: number;
}

export const TEST_TYPE_LABEL: Record<TestType, string> = {
  toefl: "TOEFL", ielts: "IELTS", jlpt: "JLPT", hsk: "HSK", topik: "TOPIK", goethe: "Goethe",
  toeic: "TOEIC", // [toeic-sim-v1]
  pte: "PTE", // [pte-sim-v1]
  tocfl: "TOCFL", delf: "DELF", dele: "DELE", // [sim-ujian-bahasa-v1]
};
export const TEST_VARIANT_LABEL: Record<TestVariant, string> = {
  academic: "Academic", general: "General", itp: "ITP", ibt: "iBT",
  n5: "N5", n4: "N4", n3: "N3", n2: "N2", n1: "N1",
  hsk1: "1", hsk2: "2", hsk3: "3", hsk4: "4", hsk5: "5", hsk6: "6", hsk79: "7–9",
  topik1: "I", topik2: "II",
  a1: "A1", a2: "A2", b1: "B1", b2: "B2", c1: "C1", c2: "C2",
  lr: "Listening & Reading", sw: "Speaking & Writing",
  band_a: "Band A", band_b: "Band B",
};
// Label lengkap jenis + varian, mis. "IELTS Academic" / "TOEFL iBT".
export function testTypeLabel(testType: TestType, variant?: TestVariant | null): string {
  return variant ? `${TEST_TYPE_LABEL[testType]} ${TEST_VARIANT_LABEL[variant]}` : TEST_TYPE_LABEL[testType];
}
export const SKILL_LABEL: Record<Skill, string> = {
  reading: "Reading", listening: "Listening", writing: "Writing", speaking: "Speaking",
  structure: "Structure",
};

// Durasi total tes sesungguhnya (menit) — dipakai sebagai fallback bila admin
// belum mengisi durasi simulasi/bagian, supaya countdown pengerjaan tetap muncul
// dan sesuai tes asli. TOEFL ITP: Listening 35 + Structure 25 + Reading 55 = 115.
// TOEFL iBT (format baru): ~116. IELTS: Listening 30 + Reading 60 + Writing 60
// (+ Speaking ~15) ≈ 165.
export const REAL_TEST_DURATION_BY_VARIANT: Partial<Record<TestVariant, number>> = {
  itp: 115, ibt: 116, academic: 165, general: 165,
  // JLPT durasi resmi naik dengan level.
  n5: 90, n4: 105, n3: 115, n2: 140, n1: 165,
  // HSK 1–2 pendek, makin tinggi makin panjang.
  hsk1: 40, hsk2: 55, hsk3: 90, hsk4: 105, hsk5: 125, hsk6: 140,
  // HSK 7–9 (chinesetest.cn): 91 soal, 200 menit termasuk Speaking.
  hsk79: 200,
  // TOCFL Listening 60 + Reading 60 menit (Band A & B sama).
  band_a: 120, band_b: 120,
  // TOPIK I (listening+reading) vs TOPIK II (+writing).
  topik1: 100, topik2: 180,
  // Goethe (CEFR) — 4 modul, makin tinggi makin panjang.
  a1: 60, a2: 90, b1: 150, b2: 190, c1: 230, c2: 230,
  // TOEIC L&R 45 + 75 menit; S&W ±80 menit.
  lr: 120, sw: 80,
};
export const REAL_TEST_DURATION_BY_TYPE: Record<TestType, number> = {
  toefl: 115, ielts: 165, jlpt: 115, hsk: 90, topik: 140, goethe: 120, toeic: 120, pte: 120,
  // [sim-ujian-bahasa-v1] DELF/DELE beda durasi per level (lihat CEFR_DURATION_BY_TYPE).
  tocfl: 120, delf: 120, dele: 165,
};
// [sim-ujian-bahasa-v1] Varian CEFR a1..c2 dipakai Goethe, DELF & DELE dengan
// durasi resmi berbeda — jadi untuk ketiganya durasi dibaca per (jenis, level).
// DELF (France Éducation international): A1 1j20 + lisan · A2 1j40 · B1 1j45 ·
// B2 2j30 (+ lisan 5–20 menit). DELE (Instituto Cervantes): jumlah durasi
// empat prueba — A1 45+20+25+15 · A2 60+35+45+12 · B1 70+40+60+15 · B2 70+40+80+20.
const CEFR_DURATION_BY_TYPE: Partial<Record<TestType, Partial<Record<TestVariant, number>>>> = {
  delf: { a1: 90, a2: 110, b1: 120, b2: 170 },
  dele: { a1: 105, a2: 150, b1: 185, b2: 210 },
};
export function defaultDurationMinutes(testType: TestType, variant?: TestVariant | null): number {
  const perType = variant ? CEFR_DURATION_BY_TYPE[testType]?.[variant] : undefined;
  if (perType != null) return perType;
  if (variant && REAL_TEST_DURATION_BY_VARIANT[variant] != null) return REAL_TEST_DURATION_BY_VARIANT[variant]!;
  return REAL_TEST_DURATION_BY_TYPE[testType] ?? 0;
}
// Durasi efektif countdown: pakai durasi simulasi bila diset, lalu jumlah durasi
// bagian, terakhir fallback ke durasi tes asli (biar timer selalu otomatis muncul).
export function effectiveDurationMinutes(sim: Simulation, sections: Section[]): number {
  if (sim.duration_minutes > 0) return sim.duration_minutes;
  const sum = sections.reduce((n, s) => n + (s.duration_minutes || 0), 0);
  if (sum > 0) return sum;
  return defaultDurationMinutes(sim.test_type, sim.test_variant);
}
export const AUTO_GRADED: QuestionType[] = [
  "multiple_choice", "true_false_ng", "fill_blank", "short_answer", "matching",
];

// ── Petunjuk default (template) untuk layar intro simulasi ───────────────────
// Dipakai bila admin tidak menulis instruksi sendiri pada bagian/soal.
export const TEST_OVERVIEW: Record<TestType, string> = {
  ielts:
    "IELTS mengukur kemampuan bahasa Inggris melalui empat keterampilan: Listening, Reading, Writing, dan Speaking. Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
  toefl:
    "TOEFL mengukur kemampuan bahasa Inggris akademik melalui empat keterampilan: Reading, Listening, Speaking, dan Writing. Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
  jlpt:
    "JLPT (日本語能力試験) mengukur kemampuan bahasa Jepang melalui Pengetahuan Bahasa (huruf, kosakata, tata bahasa), Membaca (読解), dan Menyimak (聴解). Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
  hsk:
    "HSK (汉语水平考试, standar HSK 3.0) mengukur kemampuan bahasa Mandarin melalui Menyimak (听力), Membaca (阅读), dan Menulis (书写, mulai HSK 2). HSK 7–9 berupa satu ujian gabungan: Menyimak, Membaca, Menulis, Menerjemahkan (翻译), dan Berbicara (口语) — hasilnya menentukan Level 7, 8, atau 9. Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
  topik:
    "TOPIK (한국어능력시험) mengukur kemampuan bahasa Korea melalui Menyimak (듣기), Membaca (읽기), dan Menulis (쓰기, TOPIK II). Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
  goethe:
    "Goethe-Zertifikat mengukur kemampuan bahasa Jerman melalui empat modul: Lesen (Membaca), Hören (Menyimak), Schreiben (Menulis), dan Sprechen (Berbicara). Tiap modul dinilai 100 poin dan lulus bila minimal 60. Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
  tocfl:
    "TOCFL (華語文能力測驗) dari Taiwan mengukur kemampuan bahasa Mandarin dengan aksara TRADISIONAL (繁體字) lewat dua tes: Menyimak (聽力) dan Membaca (閱讀), masing-masing 50 soal ±60 menit dengan skor 0–80. Band A menentukan Level 1–2 (A1–A2), Band B Level 3–4 (B1–B2). Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
  delf:
    "DELF (Diplôme d'études en langue française) mengukur kemampuan bahasa Prancis lewat empat kompetensi: Compréhension de l'oral (Menyimak), Compréhension des écrits (Membaca), Production écrite (Menulis), dan Production orale (Berbicara), masing-masing 25 poin. Lulus bila total minimal 50/100 dan tiap kompetensi minimal 5/25. Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
  dele:
    "DELE (Diplomas de Español como Lengua Extranjera, Instituto Cervantes) mengukur kemampuan bahasa Spanyol lewat empat prueba: Comprensión de lectura (Membaca), Comprensión auditiva (Menyimak), Expresión e interacción escritas (Menulis), dan Expresión e interacción orales (Berbicara), masing-masing 25 poin. APTO bila Grupo 1 (Membaca + Menulis) dan Grupo 2 (Menyimak + Berbicara) masing-masing minimal 30/50. Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
  pte:
    "PTE Academic mengukur kemampuan bahasa Inggris akademik lewat tes berbasis komputer: Speaking & Writing (Read Aloud, Repeat Sentence, Describe Image, Re-tell Lecture, dll.), Reading, dan Listening. Banyak soal hanya memutar audio satu kali, jadi siapkan headset dan mikrofon. Skor tiap skill dan Overall 10–90.",
  toeic:
    "TOEIC mengukur kemampuan bahasa Inggris untuk dunia kerja: Listening (Part 1–4) dan Reading (Part 5–7), semuanya pilihan ganda dengan konteks kantor dan bisnis. Skor tiap seksi 5–495, total 10–990. Kerjakan tiap bagian secara berurutan dan perhatikan sisa waktu.",
};

// Cara menjawab per keterampilan — jadi instruksi default tiap bagian.
export const SKILL_HOWTO: Record<Skill, string> = {
  reading:
    "Baca teks dengan teliti, lalu jawab pertanyaan pilihan ganda / True–False–Not Given / isian sesuai informasi pada teks.",
  listening:
    "Putar audio dan simak baik-baik (boleh diputar ulang), lalu jawab pertanyaannya. Tulis jawaban singkat sesuai yang kamu dengar.",
  writing:
    "Tulis esai sesuai instruksi dan jumlah kata minimal.",
  speaking:
    "Rekam jawabanmu menggunakan mikrofon. Bicara dengan jelas sesuai instruksi.",
  structure:
    "Soal tata bahasa (grammar). Pilih jawaban yang melengkapi kalimat dengan benar, atau temukan bagian kalimat yang salah.",
};

// Tata tertib umum. Item bertanda { timed: true } hanya tampil bila ada batas waktu.
// [sim-petunjuk-ringkas-v1] Tiap aturan punya JUDUL pendek + satu kalimat isi.
// Review kurikulum 22 Sep 2026: "instruksi pada menu sebelum memulai test sedikit
// membingungkan" — dulu semuanya satu daftar centang berisi kalimat panjang
// beranak-pinak, jadi yang penting (urutan subtes, timer, layar penuh) tenggelam.
export const GENERAL_RULES: { title: string; text: string; timed?: boolean }[] = [
  { title: "Navigasi soal", text: "Pakai panel Navigasi Soal untuk berpindah nomor dan melihat mana yang belum dijawab." },
  { title: "Sebelum mengumpulkan", text: "Nomor yang masih kosong ditandai merah di panel navigasi — periksa dulu sebelum mengirim." },
  { title: "Mikrofon", text: "Di bagian Speaking, izinkan akses mikrofon saat browser meminta." },
  { title: "Waktu habis", text: "Jawaban terkumpul otomatis begitu waktu habis. Sisa waktu selalu terlihat di pojok kanan atas.", timed: true },
];

// [sim-fetch-retry-v1] Ulangi query yang GAGAL (bukan yang kosong). Kenapa:
// saat halaman dibuka setelah lama ditinggal, access token di klien bisa sedang
// kedaluwarsa/di-tengah-rotasi → PostgREST menolak request pertama. Dulu error
// itu ditelan dan dibaca sebagai "tidak punya apa-apa", jadi siswa yang SUDAH
// BAYAR melihat kartu terkunci "Beli Paket" lagi. Kosong beneran (non-pembeli)
// tetap balik cepat tanpa retry — yang diulang hanya bila `error` terisi.
async function retryQuery<T>(
  run: () => PromiseLike<{ data: T | null; error: unknown }>,
  tries = 3,
  delayMs = 1200,
): Promise<T | null> {
  let lastError: unknown = null;
  for (let i = 0; i < tries; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, delayMs));
    const { data, error } = await run();
    if (!error) return data;
    lastError = error;
  }
  throw lastError;
}

// ── Fetch katalog simulasi published (+ jumlah section & soal) ────────────────
// Melempar error bila query tetap gagal setelah retry — pemanggil (katalog) yang
// memutuskan mempertahankan cache lama, JANGAN menimpa dengan daftar kosong.
export async function fetchPublishedSimulations(): Promise<Simulation[]> {
  // [perf:simulasi-1-gelombang-v1] Dulu daftar simulasi ditunggu SENDIRIAN dulu,
  // baru bagian & soal berangkat — dua gelombang round-trip padahal kedua query
  // hitungan itu tak memakai hasil query pertama (keduanya ambil seluruh tabel
  // lalu dijodohkan di sini). Sekarang ketiganya berangkat bareng, jadi waktu
  // buka menu Simulasi tinggal satu round-trip terlama, bukan penjumlahan dua.
  const [data, { data: secs }, { data: qs }] = await Promise.all([
    retryQuery<Simulation[]>(() =>
      supabase
        .from("test_simulations")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false }),
    ),
    supabase.from("test_simulation_sections").select("id, simulation_id"),
    supabase.from("test_simulation_questions").select("id, section_id"),
  ]);
  if (!data) return [];

  const secToSim: Record<string, string> = {};
  const secCount: Record<string, number> = {};
  (secs || []).forEach((s: any) => {
    secToSim[s.id] = s.simulation_id;
    secCount[s.simulation_id] = (secCount[s.simulation_id] || 0) + 1;
  });
  const qCount: Record<string, number> = {};
  (qs || []).forEach((q: any) => {
    const sim = secToSim[q.section_id];
    if (sim) qCount[sim] = (qCount[sim] || 0) + 1;
  });
  return (data as Simulation[]).map((s) => ({
    ...s,
    section_count: secCount[s.id] ?? 0,
    question_count: qCount[s.id] ?? 0,
  }));
}

// ── Cover foto per JENIS tes (utk kartu teaser "Segera") ──────────────────────
// Kartu terkunci bersifat per-jenis; simulasi-nya bisa saja masih Draft sehingga
// cover-nya tak terbaca lewat query biasa. RPC get_simulation_covers (SECURITY
// DEFINER) hanya mengembalikan {test_type, cover_url}, aman dipanggil siapa pun.
export async function fetchSimulationCovers(): Promise<Partial<Record<TestType, string>>> {
  const { data, error } = await supabase.rpc("get_simulation_covers");
  if (error || !data) return {};
  const out: Partial<Record<TestType, string>> = {};
  (data as { test_type: TestType; cover_url: string | null }[]).forEach((r) => {
    if (r.cover_url) out[r.test_type] = r.cover_url;
  });
  return out;
}

export async function fetchSimulation(id: string, preview = false): Promise<{
  simulation: Simulation | null; sections: Section[]; questions: Question[];
}> {
  // Mode preview (POV siswa untuk admin/curriculum): admin sering belum login di
  // domain landing → request anon. RLS test_simulation* hanya `to authenticated`,
  // jadi select biasa selalu kosong. Pakai RPC SECURITY DEFINER get_simulation_exam
  // (grant ke anon) yang ambil 1 simulasi by-id, termasuk yang belum dipublikasikan.
  if (preview) {
    const { data, error } = await supabase.rpc("get_simulation_exam", { p_sim_id: id });
    if (error || !data || !data.simulation) return { simulation: null, sections: [], questions: [] };
    const secs = orderSectionsGrouped((data.sections as Section[]) || []);
    return {
      simulation: data.simulation as Simulation,
      sections: secs,
      questions: stripPromptNumbers(orderQuestions(secs, (data.questions as Question[]) || [])),
    };
  }

  // [sim-fetch-retry-v1] Gagal query ≠ tidak punya akses — tanpa retry, siswa
  // berbayar yang kena error sesaat langsung dilempar ke layar "Beli Paket".
  let sim: Simulation | null = null;
  try {
    sim = await retryQuery<Simulation>(() =>
      supabase.from("test_simulations").select("*").eq("id", id).eq("is_published", true).maybeSingle(),
    );
  } catch {
    sim = null;
  }
  if (!sim) return { simulation: null, sections: [], questions: [] };

  const { data: secs } = await supabase
    .from("test_simulation_sections").select("*").eq("simulation_id", id)
    .order("sort_order", { ascending: true });
  const secIds = (secs || []).map((s: any) => s.id);
  let qs: Question[] = [];
  if (secIds.length) {
    const { data: qData } = await supabase
      .from("test_simulation_questions").select("*").in("section_id", secIds)
      .order("sort_order", { ascending: true });
    qs = (qData as Question[]) || [];
  }
  const orderedSecs = orderSectionsGrouped((secs as Section[]) || []);
  return { simulation: sim as Simulation, sections: orderedSecs, questions: stripPromptNumbers(orderQuestions(orderedSecs, qs)) };
}

// Urutkan soal mengikuti urutan SECTION dulu, baru sort_order dalam tiap section.
// Tanpa ini, query `.order("sort_order")` mengurutkan lintas-section (semua soal
// sort_order 0 dulu, lalu semua sort_order 1, dst) sehingga array `questions`
// teracak antar-section — bikin daftar hasil & navigasi soal jadi tidak urut.
function orderQuestions(sections: Section[], questions: Question[]): Question[] {
  const rank: Record<string, number> = {};
  sections.forEach((s, i) => { rank[s.id] = i; });
  return [...questions].sort(
    (a, b) =>
      (rank[a.section_id] ?? 0) - (rank[b.section_id] ?? 0) ||
      a.sort_order - b.sort_order,
  );
}

// Kelompokkan section per skill — urutan grup mengikuti kemunculan pertama skill
// pada sort_order. CMS admin MENAMPILKAN section digrup per skill (semua Reading
// barengan), tapi sort_order mentah di DB bisa terselip antar-skill (mis. section
// Listening dibuat belakangan dapat sort_order di tengah deretan Reading). Tanpa
// penyamaan ini, urutan bagian yang dilihat siswa beda dari susunan di CMS
// (bug: "Bacaan 5" muncul setelah Listening Section 1).
function orderSectionsGrouped(sections: Section[]): Section[] {
  const rank = new Map<Skill, number>();
  sections.forEach((s) => { if (!rank.has(s.skill)) rank.set(s.skill, rank.size); });
  return sections
    .map((s, i) => ({ s, i }))
    .sort((a, b) => (rank.get(a.s.skill)! - rank.get(b.s.skill)!) || a.i - b.i)
    .map((x) => x.s);
}

// Buang nomor bawaan di awal prompt ("3. What does ...") — soal hasil impor lama
// masih menyimpan nomor di teksnya, padahal UI sudah menomori sendiri → tampil dobel.
const LEADING_NUMBER_RE = /^\s*\d{1,3}[.)]\s+/;
function stripPromptNumbers(questions: Question[]): Question[] {
  return questions.map((q) =>
    q.prompt && LEADING_NUMBER_RE.test(q.prompt)
      ? { ...q, prompt: q.prompt.replace(LEADING_NUMBER_RE, "") }
      : q,
  );
}

// ── Attempt lifecycle ────────────────────────────────────────────────────────
export interface StudentInfo {
  user_id: string | null;
  name: string | null;
  email: string | null;
  whatsapp: string | null;
}

// Intip mode akses simulasi TANPA perlu login — lewat RPC SECURITY DEFINER yang
// granted ke anon. Dipakai untuk memutuskan: pengunjung belum login diarahkan ke
// form identitas tamu (mode 'guest') atau layar wajib-login (mode 'account').
export async function peekSimulationAccess(id: string): Promise<{ is_published: boolean; access_mode: "account" | "guest"; title: string } | null> {
  const { data } = await supabase.rpc("get_simulation_exam", { p_sim_id: id });
  const s = (data as any)?.simulation;
  if (!s) return null;
  return { is_published: !!s.is_published, access_mode: s.access_mode === "guest" ? "guest" : "account", title: s.title };
}

// Mulai sesi tamu (B2B): Supabase Anonymous Sign-In → jadi role authenticated
// sehingga attempt/jawaban tersimpan lewat RLS yang sudah ada. Nama/email/WA dari
// form disimpan ke attempt (bukan ke profil). Butuh Anonymous Sign-Ins aktif di
// dashboard Supabase (Auth settings).
export async function startGuestSession(name: string, email: string | null, whatsapp: string | null): Promise<StudentInfo | null> {
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) return null;
  return {
    user_id: data.user.id,
    name: name.trim() || null,
    email: email?.trim() || null,
    whatsapp: whatsapp?.trim() || null,
  };
}

export async function getStudentInfo(): Promise<StudentInfo | null> {
  // [perf:auth-getsession-v1] getSession() baca sesi lokal; getUser() SELALU
  // menembak /auth/v1/user ke jaringan. Dipanggil di jalur buka tab Simulasi,
  // jadi satu round-trip itu langsung terasa sebagai "loading lama". Identitas
  // di sini cuma untuk tampilan/pra-isi — otoritasnya tetap RLS di server.
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) return null;
  let name = (user.user_metadata?.full_name as string) || (user.email?.split("@")[0] ?? null);
  let whatsapp: string | null = null;
  try {
    const { data: prof } = await supabase.from("profiles").select("full_name, nickname, whatsapp, email").eq("id", user.id).maybeSingle();
    if (prof) { name = prof.full_name || prof.nickname || name; whatsapp = prof.whatsapp ?? null; }
  } catch {}
  return { user_id: user.id, name, email: user.email ?? null, whatsapp };
}

// ── Entitlement (simulasi-paywall-v1) ────────────────────────────────────────
// Jenis tes yang sudah dibeli user saat ini. RLS "Self read entitlement" sudah
// memfilter ke baris milik user (by uid/email), jadi tak perlu filter manual.
// [sim-fetch-retry-v1] Query gagal → retry lalu LEMPAR, jangan pura-pura kosong:
// kosong palsu = siswa yang sudah bayar disuruh beli lagi.
export async function fetchMyEntitlements(): Promise<TestType[]> {
  // [perf:auth-getsession-v1] cukup sesi lokal — barisnya tetap disaring RLS.
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return [];
  const data = await retryQuery<{ test_type: string }[]>(() =>
    supabase
      .from("simulation_entitlements")
      .select("test_type")
      .eq("status", "active"),
  );
  return Array.from(new Set((data || []).map((r) => r.test_type))) as TestType[];
}

// ── promo-code-v1: cap attempt utk entitlement gratis (mis. LINGUOHEMAT) ──────
export interface PromoAttemptStatus {
  used: number;      // berapa kali user sudah mengerjakan tes jenis ini
  limit: number;     // jatah dari promo
  remaining: number; // sisa kesempatan
  blocked: boolean;  // true bila jatah habis
}

// Cek status jatah gratis utk sebuah jenis tes. Return null bila:
// - user belum login, ATAU
// - entitlement bukan promo (mis. sudah bayar → unlimited, tak dibatasi).
// Kalau entitlement-nya promo, kembalikan pemakaian vs jatah.
export async function getPromoAttemptStatus(testType: TestType): Promise<PromoAttemptStatus | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // RLS "Self read entitlement" sudah memfilter ke baris milik user.
  const { data: ents } = await supabase
    .from("simulation_entitlements")
    .select("source_external_id")
    .eq("status", "active")
    .eq("test_type", testType);
  if (!ents || ents.length === 0) return null;

  const isPromoSrc = (s: unknown) => typeof s === "string" && s.startsWith(PROMO_SOURCE_PREFIX);
  // Ada pembelian berbayar (non-promo)? → akses penuh, tak dibatasi.
  if (ents.some((e) => !isPromoSrc(e.source_external_id))) return null;

  const promoRow = ents.find((e) => isPromoSrc(e.source_external_id))!;
  const code = String(promoRow.source_external_id).slice(PROMO_SOURCE_PREFIX.length);
  const limit = FREE_PROMOS[code]?.attemptLimit ?? 3;

  // Hitung attempt yang BENAR-BENAR sudah dikumpulkan (submitted_at terisi) untuk
  // jenis tes ini. Attempt yang masih "in_progress" (mulai lalu keluar tanpa submit)
  // TIDAK dihitung — jatah baru terpakai saat siswa menekan "Selesai & Kirim".
  const { count } = await supabase
    .from("simulation_attempts")
    .select("id, test_simulations!inner(test_type)", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("test_simulations.test_type", testType)
    .not("submitted_at", "is", null);
  const used = count ?? 0;
  return { used, limit, remaining: Math.max(0, limit - used), blocked: used >= limit };
}

export async function createAttempt(simulationId: string, info: StudentInfo): Promise<string | null> {
  const { data, error } = await supabase
    .from("simulation_attempts")
    .insert({
      simulation_id: simulationId,
      user_id: info.user_id,
      student_name: info.name,
      student_email: info.email,
      student_whatsapp: info.whatsapp,
      status: "in_progress",
    })
    .select("id")
    .single();
  if (error) return null;
  return data.id as string;
}

// ── Upload rekaman speaking ──────────────────────────────────────────────────
export async function uploadRecording(attemptId: string, questionId: string, blob: Blob): Promise<string | null> {
  // [sim-rekam-mime-v1] Safari/iPad merekam audio/mp4 — ekstensi WAJIB ikut tipe
  // aslinya; ".webm" berisi mp4 bikin pemutar & Whisper salah baca.
  const type = (blob.type || "audio/webm").toLowerCase();
  const ext = /mp4|aac|m4a/.test(type) ? "m4a" : /ogg/.test(type) ? "ogg" : /mpeg|mp3/.test(type) ? "mp3" : /wav/.test(type) ? "wav" : "webm";
  const path = `${attemptId}/${questionId}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("simulation-recordings").upload(path, blob, {
    contentType: type, upsert: true,
  });
  if (error) return null;
  const { data } = supabase.storage.from("simulation-recordings").getPublicUrl(path);
  return data.publicUrl;
}

// ── Penilaian objektif (client-side) ─────────────────────────────────────────
// [sim-skor-server-v1] Hanya untuk tampilan instan. Skor yang TERSIMPAN dihitung
// ulang trigger DB dari kunci jawaban — ubah aturan di sini, ubah juga
// sim_answer_server_grade() di admin sql/20261109_keamanan_batch3.sql.
export function gradeObjective(q: Question, selectedIndex: number | null, text: string): { correct: boolean; points: number } {
  if (q.type === "multiple_choice" || q.type === "true_false_ng" || q.type === "matching") {
    const correct = typeof q.answer === "number" && selectedIndex === q.answer;
    return { correct, points: correct ? q.points : 0 };
  }
  if (q.type === "fill_blank" || q.type === "short_answer") {
    // Kunci boleh memuat beberapa bentuk yang sama-sama benar, dipisah "|" —
    // konvensi kunci IELTS ("8|eight", "£22|22 pounds"). Impor soal dari video
    // mengisi ini otomatis. Tanpa "|" perilakunya persis seperti dulu (satu kunci).
    const raw = (typeof q.answer === "string" ? q.answer : (q.answer?.text ?? "")).trim().toLowerCase();
    const keys = raw.split("|").map((k: string) => k.trim()).filter(Boolean);
    const given = text.trim().toLowerCase();
    const correct = keys.length > 0 && keys.includes(given);
    return { correct, points: correct ? q.points : 0 };
  }
  return { correct: false, points: 0 };
}

// ── Panggil AI grading (writing/speaking) ────────────────────────────────────
export async function gradeWithAI(input: {
  test_type: TestType; skill: "writing" | "speaking";
  prompt: string; rubric?: string; response_text?: string; audio_url?: string;
  image_url?: string; // visual Writing Task 1 — dinilai via model vision
  // [sim-skor-server-v1] Wajib untuk attempt siswa: server mengambil soal dari DB,
  // memverifikasi attempt milik pemanggil, lalu MENYIMPAN nilainya sendiri
  // (simulation_ai_grades). Nilai yang ditulis klien ke simulation_answers diabaikan
  // trigger DB — lihat admin sql/20261109_keamanan_batch3.sql.
  attempt_id?: string;
  question_id?: string;
}): Promise<{ score: number; feedback: string; transcript?: string } | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const resp = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/grade-simulation`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(input),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (data.error) return null;
    return { score: data.score, feedback: data.feedback, transcript: data.transcript };
  } catch {
    return null;
  }
}

export interface AnswerPayload {
  question_id: string;
  section_skill: Skill;
  response_text: string | null;
  audio_url: string | null;
  selected_index: number | null;
  is_correct: boolean | null;
  points_earned: number | null;
  ai_score: number | null;
  ai_feedback: string | null;
}

export async function saveAnswers(attemptId: string, answers: AnswerPayload[]): Promise<boolean> {
  if (!answers.length) return true;
  const { error } = await supabase
    .from("simulation_answers")
    .insert(answers.map((a) => ({ attempt_id: attemptId, ...a })));
  return !error;
}

// ── [sim-riwayat-v1] Riwayat pengerjaan & hasil lama ─────────────────────────
// Siswa sering menutup halaman hasil lalu tak bisa menemukan skornya lagi.
// Riwayat dibaca dari simulation_attempts (RLS "Own attempts" → baris sendiri),
// rincian per subtes dari simulation_answers (RLS "Own answers").

export interface AttemptSummary {
  id: string;
  simulation_id: string;
  title: string;
  test_type: TestType;
  test_variant: TestVariant | null;
  status: string;
  score: number | null;
  max_score: number | null;
  started_at: string;
  submitted_at: string | null;
  // [sim-certificate-v1] nama yang dipakai saat mengerjakan — dicetak di sertifikat
  // (peserta tamu B2B tak punya profil, namanya cuma ada di baris attempt ini).
  student_name?: string | null;
  skills: SkillRaw[]; // rincian per subtes → konversi skala resmi (lib/simScore)
}

export interface AttemptAnswerRow {
  question_id: string;
  section_skill: Skill | null;
  response_text: string | null;
  audio_url: string | null;
  selected_index: number | null;
  is_correct: boolean | null;
  points_earned: number | null;
  ai_score: number | null;
  ai_feedback: string | null;
}

const SKILL_ORDER: Skill[] = ["listening", "structure", "reading", "writing", "speaking"];

// Satu baris jawaban dianggap DIISI bila ada pilihan/teks/rekaman. Soal yang
// dilewati tetap ditulis sebagai baris (is_correct=false), jadi pengecekan ini
// yang membedakan "salah semua" dari "tidak dikerjakan sama sekali".
export function isAnsweredRow(
  r: Partial<Pick<AttemptAnswerRow, "selected_index" | "response_text" | "audio_url">>,
): boolean {
  return (
    r.selected_index != null ||
    (typeof r.response_text === "string" && r.response_text.trim() !== "") ||
    !!r.audio_url
  );
}

// Kumpulkan jawaban jadi rincian per subtes (benar/objektif/nilai AI/poin).
export function aggregateSkills(
  rows: Array<
    Pick<AttemptAnswerRow, "section_skill" | "is_correct" | "points_earned" | "ai_score"> &
      Partial<Pick<AttemptAnswerRow, "selected_index" | "response_text" | "audio_url">>
  >,
  maxPointsOf?: (row: any) => number,
): SkillRaw[] {
  const map = new Map<Skill, SkillRaw>();
  rows.forEach((r) => {
    const skill = (r.section_skill ?? "reading") as Skill;
    if (!map.has(skill)) map.set(skill, { skill, correct: 0, objective: 0, aiScores: [], earned: 0, max: 0, answered: 0 });
    const s = map.get(skill)!;
    if (r.is_correct != null) { s.objective += 1; if (r.is_correct) s.correct += 1; }
    if (r.ai_score != null) s.aiScores.push(Number(r.ai_score));
    if (isAnsweredRow(r)) s.answered = (s.answered ?? 0) + 1;
    s.earned += Number(r.points_earned ?? 0);
    if (maxPointsOf) s.max += maxPointsOf(r);
  });
  return Array.from(map.values()).sort(
    (a, b) => SKILL_ORDER.indexOf(a.skill) - SKILL_ORDER.indexOf(b.skill),
  );
}

// Riwayat attempt yang sudah dikumpulkan, terbaru dulu.
export async function fetchMyAttempts(limit = 30): Promise<AttemptSummary[]> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return [];

  // Sengaja TANPA join ke test_simulations: kalau entitlement/publikasi simulasi
  // berubah, inner join akan menelan seluruh baris riwayat. Judul diambil terpisah
  // dan tetap tampil apa adanya bila simulasinya sudah tak terbaca.
  const { data: rows } = await supabase
    .from("simulation_attempts")
    .select("id, simulation_id, status, score, max_score, started_at, submitted_at")
    .eq("user_id", session.user.id)
    .not("submitted_at", "is", null)
    .order("submitted_at", { ascending: false })
    .limit(limit);
  if (!rows || rows.length === 0) return [];

  const simIds = Array.from(new Set(rows.map((r: any) => r.simulation_id)));
  const attemptIds = rows.map((r: any) => r.id);
  const [{ data: sims }, { data: answers }] = await Promise.all([
    supabase.from("test_simulations").select("id, title, test_type, test_variant").in("id", simIds),
    supabase
      .from("simulation_answers")
      // selected_index/response_text/audio_url ikut dibaca supaya attempt yang
      // dikumpulkan kosong bisa dikenali (lihat isAnsweredRow).
      .select("attempt_id, section_skill, is_correct, points_earned, ai_score, selected_index, response_text, audio_url")
      .in("attempt_id", attemptIds),
  ]);

  const simOf = new Map<string, any>();
  (sims || []).forEach((s: any) => simOf.set(s.id, s));
  const ansOf = new Map<string, any[]>();
  (answers || []).forEach((a: any) => {
    const list = ansOf.get(a.attempt_id) ?? [];
    list.push(a);
    ansOf.set(a.attempt_id, list);
  });

  return rows.map((r: any) => {
    const sim = simOf.get(r.simulation_id);
    return {
      id: r.id,
      simulation_id: r.simulation_id,
      title: sim?.title ?? "Simulasi",
      test_type: (sim?.test_type ?? "toefl") as TestType,
      test_variant: (sim?.test_variant ?? null) as TestVariant | null,
      status: r.status,
      score: r.score == null ? null : Number(r.score),
      max_score: r.max_score == null ? null : Number(r.max_score),
      started_at: r.started_at,
      submitted_at: r.submitted_at,
      skills: aggregateSkills(ansOf.get(r.id) ?? []),
    };
  });
}

// Satu attempt lama beserta soal & jawabannya → untuk halaman "lihat hasil lagi".
export async function fetchAttemptReview(attemptId: string): Promise<{
  attempt: AttemptSummary;
  simulation: Simulation | null;
  sections: Section[];
  questions: Question[];
  answers: AttemptAnswerRow[];
} | null> {
  const { data: att } = await supabase
    .from("simulation_attempts")
    .select("id, simulation_id, status, score, max_score, started_at, submitted_at, student_name")
    .eq("id", attemptId)
    .maybeSingle();
  if (!att) return null;

  // Simulasi diambil TANPA filter is_published — attempt-nya sudah selesai, jadi
  // hasilnya harus tetap bisa dibuka walau simulasinya dikembalikan ke draft.
  const [{ data: sim }, { data: secs }, { data: ansRows }] = await Promise.all([
    supabase.from("test_simulations").select("*").eq("id", att.simulation_id).maybeSingle(),
    supabase
      .from("test_simulation_sections").select("*").eq("simulation_id", att.simulation_id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("simulation_answers")
      .select("question_id, section_skill, response_text, audio_url, selected_index, is_correct, points_earned, ai_score, ai_feedback")
      .eq("attempt_id", attemptId),
  ]);

  const sections = orderSectionsGrouped((secs as Section[]) || []);
  let questions: Question[] = [];
  if (sections.length) {
    const { data: qData } = await supabase
      .from("test_simulation_questions").select("*")
      .in("section_id", sections.map((s) => s.id))
      .order("sort_order", { ascending: true });
    questions = stripPromptNumbers(orderQuestions(sections, (qData as Question[]) || []));
  }

  const answers = (ansRows as AttemptAnswerRow[]) || [];
  const pointsOf = new Map<string, number>();
  questions.forEach((q) => pointsOf.set(q.id, q.points));

  return {
    attempt: {
      id: att.id,
      simulation_id: att.simulation_id,
      title: (sim as any)?.title ?? "Simulasi",
      test_type: ((sim as any)?.test_type ?? "toefl") as TestType,
      test_variant: ((sim as any)?.test_variant ?? null) as TestVariant | null,
      status: att.status,
      score: att.score == null ? null : Number(att.score),
      max_score: att.max_score == null ? null : Number(att.max_score),
      started_at: att.started_at,
      submitted_at: att.submitted_at,
      student_name: (att as any).student_name ?? null,
      skills: aggregateSkills(answers, (r: AttemptAnswerRow) => pointsOf.get(r.question_id) ?? 0),
    },
    simulation: (sim as Simulation) ?? null,
    sections,
    questions,
    answers,
  };
}

// [sim-draft-tak-mengunci-v1] Keadaan attempt di server — dipakai runner untuk
// memastikan draf localStorage masih sah sebelum dilanjutkan. null = gagal dibaca
// (jaringan/sesi belum siap) → pemanggil memperlakukannya "tidak tahu", bukan "hilang".
export async function fetchAttemptState(attemptId: string): Promise<{ status: string; submitted: boolean } | null> {
  const { data, error } = await supabase
    .from("simulation_attempts")
    .select("status, submitted_at")
    .eq("id", attemptId)
    .maybeSingle();
  if (error) return null;
  if (!data) return { status: "missing", submitted: false };
  return { status: (data as any).status as string, submitted: !!(data as any).submitted_at };
}

// Draf yang ditinggalkan peserta (mulai ulang dari awal) → tandai kedaluwarsa supaya
// tab Peserta admin tak menampilkannya "Sedang dikerjakan" sampai cron lewat.
// submitted_at dibiarkan NULL: jatah promo & Riwayat Skor tak tersentuh.
export async function abandonAttempt(attemptId: string): Promise<void> {
  await supabase
    .from("simulation_attempts")
    .update({ status: "expired" })
    .eq("id", attemptId)
    .is("submitted_at", null);
}

export async function finalizeAttempt(attemptId: string, totals: {
  score: number; max_score: number; auto_score: number; ai_score: number;
}): Promise<boolean> {
  const { error } = await supabase
    .from("simulation_attempts")
    .update({
      status: "graded",
      score: totals.score,
      max_score: totals.max_score,
      auto_score: totals.auto_score,
      ai_score: totals.ai_score,
      submitted_at: new Date().toISOString(),
    })
    .eq("id", attemptId);
  return !error;
}
