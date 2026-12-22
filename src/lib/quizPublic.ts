/* [kuis-domain-linguo-v1] Klien halaman pengerjaan kuis pengajar (/kuis/isi/<token>).
 *
 * Halaman ini pindah dari dashboard admin (teach.linguo.id) ke sini. Alasannya
 * bukan sekadar alamat yang enak dibaca: link kuis dikirim ke grup WhatsApp
 * kelas, dan siswa yang membukanya mendarat di aplikasi staf — satu bundel besar
 * berisi seluruh dashboard, lengkap dengan klien auth yang menunggu sesi login
 * yang memang tidak akan pernah ada. Di sini halamannya berdiri sendiri.
 *
 * Semua data lewat edge function `quiz-public` (deployed --no-verify-jwt), sama
 * seperti sebelumnya — kunci jawaban tidak pernah ikut turun ke browser.
 * Dipanggil LANGSUNG dari browser, bukan lewat route Next: unggahan foto tulisan
 * tangan bisa sampai 8 MB, sedangkan badan permintaan serverless Vercel dipotong
 * di ~4,5 MB.
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export type QuizQType = "multiple_choice" | "translation" | "fill_blank" | "hots" | "essay"
  /* [kuis-4-skill-v1] reading & listening = pilihan ganda (listening diputar TTS),
     speaking = rekaman suara. Writing memakai `translation`. */
  | "reading" | "listening" | "speaking"
  /* [kuis-speaking-bebas-v1] Speaking bebas: pertanyaan/topik (umum/IELTS),
     dijawab lisan minimal `speak_min_sec` detik. */
  | "speaking_open";

/** Soal yang dijawab dengan memilih opsi. */
export function isChoiceQuestion(q: { type: string; options?: any[] | null }): boolean {
  const n = Array.isArray(q.options) ? q.options.length : 0;
  // [kuis-ielts-real-v1] Listening/Reading tanpa opsi = isian yang diketik (IELTS).
  if (q.type === "reading" || q.type === "listening") return n >= 2;
  if (q.type === "multiple_choice") return true;
  return q.type === "hots" && n >= 2;
}

/** Label keterampilan untuk chip soal & kartu pembuka. Null = tipe lama tanpa label skill. */
export function skillLabel(type: string): string | null {
  switch (type) {
    case "reading": return "Reading";
    case "listening": return "Listening";
    case "speaking": return "Speaking";
    case "speaking_open": return "Speaking";
    case "translation": return "Writing";
    default: return null;
  }
}

export interface PublicQuizQuestion {
  type: QuizQType;
  part: 1 | 2;
  prompt: string;
  prompt_translit?: string | null;
  options: string[];
  options_translit?: string[];
  points: number;
  /** [kuis-4-skill-v1] Naskah listening — dibunyikan, TIDAK ditampilkan sebelum dikirim. */
  audio_text?: string | null;
  /** [kuis-speaking-bebas-v1] Durasi rekaman minimal (detik) untuk speaking bebas. */
  speak_min_sec?: number | null;
}

export interface PublicQuiz {
  title: string;
  difficulty: string | null;
  source_lang: string | null;
  target_lang: string | null;
  questions: PublicQuizQuestion[];
  translit?: boolean;
  part2_allow_upload?: boolean;
  /** [kuis-durasi-pengerjaan-v1] Batas waktu (menit). null/0 = tanpa hitung mundur. */
  time_limit_min?: number | null;
  roster?: { id: string; name: string }[];
  session_label?: string | null;
  /** [kuis-remidi-3-percobaan-v1] Batas pengerjaan per siswa (default server: 3). */
  max_attempts?: number;
  /** Percobaan yang SUDAH terpakai, per id siswa di roster. Absen = belum pernah. */
  attempts?: Record<string, number>;
}

/** Jawaban bagian 2: diketik langsung, atau foto tulisan tangan yang diunggah.
 *  `tidak_tahu` = siswa menyatakan tidak tahu (kuis-tidak-tahu-v1). Penanda ini
 *  hanya hidup di browser — sebelum dikirim ia diubah jadi teks "TIDAK TAHU"
 *  supaya pengoreksi (kunci jawaban untuk bagian 1, AI untuk bagian 2) tidak
 *  perlu tahu bentuk internal apa pun. */
/** `ime: true` = aksaranya lahir dari bantuan konversi Latin → aksara di kotak
 *  jawaban, bukan diketik langsung. Ikut tersimpan ke `quiz_answers.response`
 *  (jsonb, jadi tak perlu kolom baru) dan ditampilkan sebagai penanda di hasil;
 *  `grade-quiz` hanya membaca `text`/`image_url`, jadi nilainya tak terpengaruh. */
/** [kuis-lembar-sekaligus-v1] `sheet: true` = jawaban soal ini ada di SATU lembar
 *  foto yang dipakai bersama seluruh soal bagian 2 (`image_urls` = halamannya,
 *  `sheet_no` = nomor soal yang harus dicari di lembar itu). `image_url` tetap
 *  diisi halaman pertama supaya penyimpan & halaman hasil yang lama tak berubah. */
export interface EssayResponse {
  text?: string;
  image_url?: string;
  image_urls?: string[];
  sheet?: boolean;
  sheet_no?: number;
  tidak_tahu?: boolean;
  ime?: boolean;
  /** [kuis-4-skill-v1] Rekaman jawaban speaking (URL publik di bucket quiz-uploads). */
  audio_url?: string;
  /** [kuis-speaking-bebas-v1] Lama rekaman (detik). */
  duration_sec?: number;
}

/** [kuis-rapor-grafik-v1] Label materi + penjelasan "kenapa", satu per soal. */
export interface QuizPerQuestion {
  n: number;
  topic: string;
  why: string;
}

/** [kuis-ielts-real-v1] Perkiraan band Simulasi IELTS (dihitung edge fn grade-quiz). */
export interface IeltsSkillBand { correct?: number; total?: number; band: number | null }
export interface IeltsBands {
  listening?: IeltsSkillBand; reading?: IeltsSkillBand; writing?: IeltsSkillBand; speaking?: IeltsSkillBand;
  overall: number | null;
  partial: boolean;
}

export interface QuizAnalysis {
  /** Hanya ada di kuis Simulasi IELTS. */
  ielts?: IeltsBands;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  topics: string[];
  /** Absen di rapor lama & saat panggilan AI-nya gagal — halaman hasil wajib tahan. */
  per_question?: QuizPerQuestion[];
}

/** [kuis-rincian-salah-v1] Jenis kesalahan satu jawaban ketikan, dari edge fn
 *  `grade-quiz` (repo admin). `kind` daftar tertutup — lihat ERR_KINDS di sana. */
export type QuizErrKind =
  | "urutan_kata" | "kata_kerja" | "ejaan" | "kosakata" | "tata_bahasa" | "makna" | "kurang_lengkap";
export interface QuizErrTag { kind: QuizErrKind; wrong: string; right: string; note: string; }

export interface GradeResult {
  index: number;
  is_correct: boolean;
  score: number;
  feedback: string;
  /** Hasil baca foto tulisan tangan — kosong untuk jawaban yang diketik. */
  transcript?: string;
  /* [kuis-rapor-grafik-v1] Turun dari server HANYA di balasan submit — soal yang
     belum dikumpulkan tidak pernah membawa kuncinya. Semuanya opsional: rapor
     lama & submission yang rapornya gagal tetap harus bisa ditampilkan. */
  correct_answer_text?: string;
  correct_answer_translit?: string | null;
  /** Nama materi yang diuji soal ini, dari rapor AI. */
  topic?: string;
  /** Kenapa jawaban benarnya benar (diisi juga untuk soal yang dijawab benar). */
  why?: string;
  /** Absen untuk pilihan ganda, jawaban benar, dan penilai versi lama. */
  errors?: QuizErrTag[];
  /** [kuis-speaking-bebas-v1] Rincian penilaian speaking bebas. */
  speaking?: SpeakingDetail;
}

/** [kuis-speaking-bebas-v1] Sama dengan SpeakingDetail di edge fn grade-quiz. */
export interface SpeakingDetail {
  band: number | null;
  cefr: string;
  criteria: { fluency: number | null; lexical: number | null; grammar: number | null; relevance: number | null };
  word_count: number;
  duration_sec: number | null;
  min_sec: number | null;
  too_short: boolean;
  corrections: { wrong: string; correct: string; kind: string; note: string }[];
  improved: string;
  strengths: string[];
  tips: string[];
  discussion: string[];
  /** [kuis-ucapan-kata-v1] Kata yang pengucapannya perlu dilatih (petunjuk, bukan nilai).
   *  `heard` = yang didengar mesin. Tak ada di kuis lama. */
  pronunciation?: { word: string; heard: string; ipa: string; tip: string }[] | null;
}

async function callQuizPublic<T = any>(
  body: unknown,
  timeoutMs: number,
): Promise<{ data: T | null; error: string | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(`${SUPABASE_URL}/functions/v1/quiz-public`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify(body ?? {}),
      signal: controller.signal,
    });
    const text = await resp.text();
    let parsed: any = null;
    try { parsed = text ? JSON.parse(text) : null; } catch { /* non-JSON */ }
    // Badan balasan ikut dikembalikan walau statusnya bukan 2xx: penolakan yang
    // "wajar" (mis. jatah percobaan habis) membawa penanda yang perlu dibaca
    // pemanggil, bukan cuma kalimat galat.
    if (!resp.ok) return { data: (parsed as T) ?? null, error: parsed?.error || text?.slice(0, 300) || `Error ${resp.status}` };
    return { data: parsed as T, error: null };
  } catch (err: any) {
    // Koreksi AI bisa 60 detik lebih; pesan "timeout" yang jujur lebih berguna
    // daripada "gagal" yang membuat siswa mengirim ulang jawabannya berkali-kali.
    return {
      data: null,
      error: err?.name === "AbortError"
        ? `timeout >${Math.round(timeoutMs / 1000)} detik — coba lagi ya`
        : (err?.message || "gagal menghubungi server"),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function loadPublicQuiz(
  token: string,
): Promise<{ quiz?: PublicQuiz; error?: string; code?: string }> {
  /* [kuis-muat-coba-ulang-v1] (laporan Dea 22 Des, 53f32708) Siswa membuka link dari grup
     WA pas kelas mulai — sinyal HP sedang sibuk dipakai Meet. Satu kali gagal jaringan dulu
     langsung jadi layar "Kuis tidak ditemukan" tanpa jalan keluar, padahal kuisnya ada.
     Sekarang dicoba sampai 3x sendiri; yang tidak dicoba ulang cuma jawaban pasti dari
     server (kuis memang tidak ada / sedang ditutup). */
  let last: { error?: string; code?: string } = {};
  for (let percobaan = 0; percobaan < 3; percobaan++) {
    if (percobaan > 0) await new Promise((r) => setTimeout(r, 1500 * percobaan));
    const { data, error } = await callQuizPublic({ action: "load", token }, 20000);
    if (data?.ok) return { quiz: data.quiz as PublicQuiz };
    const code = (data as any)?.code as string | undefined;
    if (code === "not_found" || code === "closed") return { error: data?.error || error || "Kuis tidak ditemukan", code };
    last = { error: error || data?.error || "Gagal memuat kuis", code: code || "network" };
  }
  return last;
}

export async function submitPublicQuiz(
  token: string,
  studentName: string,
  responses: Record<number, any>,
  studentId?: string | null,
  /** [kuis-durasi-pengerjaan-v1] Lama pengerjaan (detik) sejak tombol "Mulai" ditekan. */
  durationSec?: number | null,
): Promise<
  | { total: number; max: number; results: GradeResult[]; analysis: QuizAnalysis | null; duration_sec: number | null }
  | { error: string; limitReached?: boolean }
> {
  const { data, error } = await callQuizPublic(
    {
      action: "submit", token, student_name: studentName, student_id: studentId ?? null, responses,
      duration_sec: durationSec ?? null,
    },
    180000,
  );
  const limitReached = (data as any)?.limit_reached === true;
  if (error) return { error, limitReached };
  if (!data?.ok) return { error: data?.error || "Gagal mengirim jawaban", limitReached };
  return {
    total: Number(data.total) || 0,
    max: Number(data.max) || 0,
    results: data.results ?? [],
    analysis: data.analysis && typeof data.analysis === "object" ? (data.analysis as QuizAnalysis) : null,
    duration_sec: Number(data.duration_sec) > 0 ? Number(data.duration_sec) : null,
  };
}

/** Unggah foto tulisan tangan (bagian 2). @returns URL publik, atau pesan galat. */
export async function uploadHandwriting(
  token: string,
  file: File,
): Promise<{ url?: string; error?: string }> {
  if (file.size > 8 * 1024 * 1024) return { error: "Ukuran foto maksimal 8 MB." };
  const dataBase64 = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
  if (!dataBase64) return { error: "Foto gagal dibaca." };
  const { data, error } = await callQuizPublic(
    { action: "upload", token, filename: file.name, content_type: file.type, data_base64: dataBase64 },
    120000,
  );
  if (error) return { error };
  if (!data?.ok) return { error: data?.error || "Gagal mengunggah foto" };
  return { url: String(data.url) };
}

/** [kuis-4-skill-v1] Unggah rekaman jawaban speaking. @returns URL publik, atau pesan galat. */
export async function uploadRecording(
  token: string,
  blob: Blob,
): Promise<{ url?: string; error?: string }> {
  if (blob.size > 8 * 1024 * 1024) return { error: "Rekaman terlalu panjang." };
  const type = (blob.type || "audio/webm").split(";")[0];
  const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : type.includes("mpeg") ? "mp3" : "webm";
  const dataBase64 = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => resolve("");
    reader.readAsDataURL(blob);
  });
  if (!dataBase64) return { error: "Rekaman gagal dibaca." };
  const { data, error } = await callQuizPublic(
    { action: "upload", token, filename: `rekaman.${ext}`, content_type: type, data_base64: dataBase64 },
    120000,
  );
  if (error) return { error };
  if (!data?.ok) return { error: data?.error || "Gagal mengunggah rekaman" };
  return { url: String(data.url) };
}

/* [kuis-hasil-email-v1] Kirim salinan hasil ke email.
 *
 * Halaman hasil tidak bisa dibuka ulang setelah ditutup, dan PDF di folder
 * Unduhan HP adalah arsip yang paling gampang hilang. Email masuk ke kotak yang
 * bisa dicari lagi bertahun-tahun kemudian.
 *
 * Lewat edge function `send-quiz-result` (bukan route Next): PDF-nya bisa
 * beberapa MB dalam base64, sedangkan badan permintaan serverless Vercel
 * dipotong di ~4,5 MB — alasan yang sama dengan unggahan foto di atas.
 * Lampirannya OPSIONAL: kalau PDF gagal dibuat di browser, ringkasan skor &
 * rapornya tetap dikirim. */
export async function emailQuizResult(input: {
  token: string;
  to: string;
  name: string;
  quizTitle: string;
  sessionLabel?: string | null;
  total: number;
  max: number;
  durationSec?: number | null;
  pdfBase64?: string | null;
  filename?: string;
  summary?: string;
  strengths?: string[];
  improvements?: string[];
}): Promise<{ ok?: true; attached?: boolean; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const resp = await fetch(`${SUPABASE_URL}/functions/v1/send-quiz-result`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        token: input.token,
        to: input.to,
        name: input.name,
        quiz_title: input.quizTitle,
        session_label: input.sessionLabel ?? null,
        total: input.total,
        max: input.max,
        duration_sec: input.durationSec ?? null,
        pdf_base64: input.pdfBase64 ?? "",
        filename: input.filename ?? "",
        summary: input.summary ?? "",
        strengths: input.strengths ?? [],
        improvements: input.improvements ?? [],
      }),
    });
    const text = await resp.text();
    let parsed: any = null;
    try { parsed = text ? JSON.parse(text) : null; } catch { /* non-JSON */ }
    if (!resp.ok || !parsed?.ok) {
      return { error: parsed?.error || text?.slice(0, 200) || `Error ${resp.status}` };
    }
    return { ok: true, attached: !!parsed.attached };
  } catch (err: any) {
    return {
      error: err?.name === "AbortError"
        ? "Pengiriman email kelamaan — coba lagi ya."
        : (err?.message || "Gagal menghubungi server."),
    };
  } finally {
    clearTimeout(timer);
  }
}
