// [silabus-kids-v1] Silabus Kelas Anak — terpisah dari silabus dewasa (CEFR A1–B2).
// Jalur anak: Pre-A1 (Little Learner, 5–8 th) → A1 → A2 (Young Explorer, 9–12 th).
// Sengaja berhenti di A2: ujian anak resmi (Cambridge YLE Flyers, DELF Prim,
// Fit in Deutsch 2, YCT) memuncak di A2; lewat 13 th lanjut ke silabus dewasa.
// Pola sublevel tetap 3-4-5-7 untuk A1/A2 (A1 = 3, A2 = 4), Pre-A1 = 3, @16 sesi.
import type { SessionPreview } from "../types";

export type KidsLevelCode = "Pre-A1" | "A1" | "A2";

export interface KidsSublevel {
  code: string; // "Pre-A1.1", "A1.2", "A2.4", …
  name: string; // judul tema chapter, mis. "Halo, Dunia!"
  sessions: SessionPreview[]; // 16 sesi; topics = 3–4 chip
}

export interface KidsLevel {
  code: KidsLevelCode;
  tier: "Little Learner" | "Young Explorer";
  age: string; // "5–8 tahun"
  duration: string; // "30 menit/sesi"
  name: string;
  description: string;
  sublevels: KidsSublevel[];
}

export interface KidsCurriculum {
  slug: string; // sama dengan slug silabus dewasa: english, mandarin, …
  overview: string; // 1–2 kalimat untuk orang tua
  /** Ujian anak yang relevan, mis. "Cambridge YLE Starters → Movers → Flyers". */
  exams?: string;
  /** Catatan aksara/pelafalan untuk orang tua, mis. "Hangul mulai A1.1". */
  scriptNote?: string;
  levels: KidsLevel[];
}
