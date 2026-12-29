/* [kuis-ielts-section-v1] Soal IELTS menyimpan stimulus panjang (bacaan Reading,
   tabel data Writing Task 1) di dalam `prompt`, dipisah dari pertanyaannya oleh
   satu baris "———". Penanda ini dibuat edge fn generate-quiz (dashboard). Soal
   tanpa penanda tidak berubah sama sekali. */
const PISAH = "\n———\n";

export function pisahStimulus(prompt: string | null | undefined): { stimulus: string | null; soal: string } {
  const p = String(prompt ?? "");
  const i = p.lastIndexOf(PISAH);
  if (i < 0) return { stimulus: null, soal: p };
  const stimulus = p.slice(0, i).trim();
  const soal = p.slice(i + PISAH.length).trim();
  return stimulus && soal ? { stimulus, soal } : { stimulus: null, soal: p };
}

/** Baris pertama stimulus ("READING PASSAGE 1") — label ringkas di halaman hasil. */
export function judulStimulus(stimulus: string | null): string {
  return (stimulus ?? "").split("\n")[0]?.trim().slice(0, 60) ?? "";
}

/* [kuis-soal-dua-baris-v1] Hanya untuk TAMPILAN: «Terjemahkan ke bahasa X: «kalimat»»
   jadi instruksi di baris pertama dan kalimatnya di baris kedua tanpa tanda kutip.
   «kata» di tengah kalimat tetap dibedakan, tapi memakai kutip biasa “kata”.
   Data soal & teks untuk TTS sengaja tidak diubah (TTS membaca isi kutipnya). */
export function rapikanSoal(soal: string | null | undefined): string {
  const s = String(soal ?? "");
  const m = s.match(/^([^«»"“”\n]*:)\s*(?:«\s*([^«»]+?)\s*»|“\s*([^“”]+?)\s*”|"\s*([^"]+?)\s*")\s*(\([^()]*\))?\s*\.?\s*$/);
  if (m) return `${m[1].trim()}\n${m[2] ?? m[3] ?? m[4]}${m[5] ? ` ${m[5]}` : ""}`;
  return s.replace(/«\s*([^«»]*?)\s*»/g, "“$1”");
}
