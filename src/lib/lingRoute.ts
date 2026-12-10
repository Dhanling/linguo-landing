// [ling-auto-wa-v1] Siapa lawan bicara chat Minling: calon/siswa (CS), calon
// afiliator/Lingfluencer (Linguo for Partnership, Intan), atau pelamar
// (Kurikulum). Satu sumber untuk tombol "Chat admin" di ChatWidget dan WA
// otomatis di /api/chat — dulu aturannya hanya hidup di widget.

export type LingAudience = "cs" | "partner" | "recruit";

export const PARTNER_PATHS = ["/afiliator", "/lingfluencer", "/akun/afiliator"];
export const PARTNER_RE =
  /\b(afiliat\w*|affiliat\w*|lingfluencer|influencer|kreator konten|content creator|endorse\w*|brand ambassador|komisi referral|kode referral|kode afiliator|link afiliasi)\b|\b(kerja ?sama|kolaborasi|collab\w*|partnership|partner)\b/i;
export const RECRUIT_PATHS = ["/jadi-", "/karir", "/micro-teaching"];
export const RECRUIT_RE =
  /\b(jadi|menjadi|melamar|lamaran|lowongan|loker)\s+(sebagai\s+)?(pengajar|tutor|guru|penerjemah|interpreter|translator)\b|\b(loker|lowongan|karir|rekrutmen|magang|internship|melamar\s+kerja|lamaran\s+kerja|kirim\s+cv|job\s+vacanc\w*|career)\b|\bteaching\s+(opportunit|position|job|vacanc)|\bbecome\s+an?\s+(teacher|tutor)\b/i;

/** Pelamar menang atas mitra, mitra menang atas CS (urutan lama di widget). */
export function lingAudience(pathname: string | null | undefined, texts: string[]): LingAudience {
  const p = pathname || "";
  if (RECRUIT_PATHS.some((x) => p.startsWith(x)) || texts.some((x) => RECRUIT_RE.test(x))) return "recruit";
  if (PARTNER_PATHS.some((x) => p.startsWith(x)) || texts.some((x) => PARTNER_RE.test(x))) return "partner";
  return "cs";
}
