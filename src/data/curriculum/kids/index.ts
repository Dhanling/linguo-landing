// [silabus-kids-v1] Registry silabus Kelas Anak. Bahasa = yang tampil di /kelas-anak.
import type { KidsCurriculum } from "./types";
import english from "./english";
import mandarin from "./mandarin";
import korean from "./korean";
import japanese from "./japanese";
import german from "./german";
import french from "./french";
import spanish from "./spanish";
import arabic from "./arabic";

export type { KidsCurriculum, KidsLevel, KidsSublevel, KidsLevelCode } from "./types";

/** Urutan tampil di /silabus/kids. */
export const KIDS_LANGS: KidsCurriculum[] = [english, mandarin, korean, japanese, german, french, spanish, arabic];

const bySlug: Record<string, KidsCurriculum> = Object.fromEntries(KIDS_LANGS.map((k) => [k.slug, k]));

export function getKidsCurriculum(slug: string): KidsCurriculum | null {
  return bySlug[slug] ?? null;
}

export const kidsTotalSessions = (k: KidsCurriculum) =>
  k.levels.reduce((n, l) => n + l.sublevels.reduce((m, s) => m + s.sessions.length, 0), 0);
