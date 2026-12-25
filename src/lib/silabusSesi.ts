// [kelas-materi-silabus-sesi-v1] Silabus PER SESI untuk linimasa kelas siswa.
//
// Sumber datanya sama dengan halaman /silabus dan komponen SilabusOutline:
// src/data/curriculum/data/<slug>.ts → levels[].sublevels[].sessions[]
// (tiap sublevel = 16 sesi, persis satu paket kelas). Yang baru di sini cuma
// jalan pintasnya: dari satu baris `registrations` (bahasa + level) langsung ke
// daftar sesi level itu, supaya tiap milestone di tab Materi bisa memberi tahu
// "sesi ini belajar apa" walau pengajar belum menulis laporan apa pun.
//
// Bahasa dipetakan lewat languageSlug() — JANGAN bikin slug ad-hoc di sini,
// registrations.language isinya campur aduk (lihat catatan di lib/languageSlug).

import { languageSlug } from "./languageSlug";

export interface SilabusSesi {
  number: number;
  title: string;
  topics?: string[];
}

export interface SilabusLevel {
  /** kode sublevel yang ketemu, mis. "A1.1" */
  code: string;
  /** nama sublevel, mis. "First Steps" */
  name: string;
  sessions: SilabusSesi[];
}

/** [#f67267e2] tahap PTE di atas B1.1 Foundation (lihat data/curriculum/data/pte.ts). */
const PTE_TAHAP_LANJUT = new Set(["B1.2", "B2.1", "B2.2", "C1.1"]);

// Modul kurikulum di-cache per slug: satu kelas bisa membuka drawer belasan kali.
const cache = new Map<string, any>();

async function loadCurriculum(slug: string): Promise<any | null> {
  if (cache.has(slug)) return cache.get(slug);
  try {
    const mod: any = await import(`../data/curriculum/data/${slug}`);
    const cur = mod?.default || mod?.curriculum || mod;
    const ok = cur && Array.isArray(cur.levels) && cur.levels.length > 0 ? cur : null;
    cache.set(slug, ok);
    return ok;
  } catch {
    cache.set(slug, null);
    return null;
  }
}

/**
 * Daftar sesi silabus untuk kelas ini, atau null kalau bahasanya/levelnya tidak
 * terjawab data kurikulum. null itu SENGAJA: lebih baik tidak menampilkan apa-apa
 * daripada memajang materi level (atau bahasa) yang bukan diambil siswa.
 */
export async function loadSilabusLevel(
  language?: string | null,
  level?: string | null,
): Promise<SilabusLevel | null> {
  const slug = languageSlug(language);
  if (!slug) return null;
  const cur = await loadCurriculum(slug);
  if (!cur) return null;

  const subs: any[] = cur.levels.flatMap((l: any) => l.sublevels || []);
  let want = (level || "").trim().toUpperCase();
  // [#f67267e2] Level registrasi PTE = level Inggris umum siswa (A2.2, B1.1, kosong), bukan
  // tahap program. Hanya tahap lanjutan yang PERSIS tercatat dipakai; sisanya B1.1 Foundation.
  if (slug === "pte") want = PTE_TAHAP_LANJUT.has(want) ? want : "B1.1";
  // [silabus-mesir-kuno-v1] Kelas Mesir Kuno dijual sebagai "Basic" → mulai dari A1.1.
  if (slug === "ancient-egyptian" && /^(BASIC|DASAR|PEMULA)?$/.test(want)) want = "A1.1";
  // Cocok persis dulu ("A1.2"), baru jatuh ke sublevel pertama level induknya
  // ("A1" → A1.1). Level kosong/aneh ("TBD") tidak ditebak-tebak.
  const hit =
    subs.find((s) => String(s.code).toUpperCase() === want) ||
    (/^[ABC][12]$/.test(want) ? subs.find((s) => String(s.code).toUpperCase().startsWith(`${want}.`)) : null);
  if (!hit || !Array.isArray(hit.sessions) || hit.sessions.length === 0) return null;

  return { code: hit.code, name: hit.name, sessions: hit.sessions };
}

/**
 * [silabus-lanjut-paket-v1] Sublevel `code` dan semua sublevel SESUDAHNYA (urut
 * kurikulum, lintas level: A1.3 → A2.1). Dipakai kalau paket baru melanjutkan
 * paket lama di sublevel yang sama — sesi bisa menyeberang ke sublevel berikutnya.
 */
export async function loadSilabusRangkaian(
  language?: string | null,
  code?: string | null,
): Promise<SilabusLevel[]> {
  const slug = languageSlug(language);
  if (!slug || !code) return [];
  const cur = await loadCurriculum(slug);
  if (!cur) return [];
  const subs: any[] = cur.levels.flatMap((l: any) => l.sublevels || []);
  const i = subs.findIndex((s) => String(s.code).toUpperCase() === String(code).toUpperCase());
  if (i < 0) return [];
  return subs
    .slice(i)
    .filter((s) => Array.isArray(s.sessions) && s.sessions.length > 0)
    .map((s) => ({ code: s.code, name: s.name, sessions: s.sessions }));
}
