"use client";

// [mt-materi-linguo-v1] Pelamar micro-teaching memilih materi dari slide Linguo.
// Keputusan owner 21 Des 2026: topik & slide DARI LINGUO (supaya semua pelamar
// sebanding dan mirip kerja aslinya), cara mengajarnya disiapkan pelamar sendiri.
// Pelamar bebas memilih bahasa, level (sublevel), dan satu sesi.
//
// Slide cuma bisa DITONTON di browser (/micro-teaching/slide), tidak diunduh —
// sama dengan aturan slide siswa ([slide-bagikan-siswa-v1]). Saat merekam,
// pelamar menampilkannya lewat share screen.

import { useEffect, useMemo, useState } from "react";
import { languages as KATALOG, resolveLanguageSlug } from "@/data/curriculum/languages";
import { loadDekSiswa, kunciDekSiswa, type DekSublevelSiswa } from "@/lib/dekSilabusSiswa";

const TEAL = "#1A9E9E";

/** Sublevel yang dicoba; yang dek-nya belum ada cukup dibilang "belum tersedia". */
export const SUBLEVEL = [
  "A1.1", "A1.2", "A1.3",
  "A2.1", "A2.2", "A2.3", "A2.4",
  "B1.1", "B1.2", "B1.3", "B1.4", "B1.5",
  "B2.1", "B2.2", "B2.3", "B2.4", "B2.5", "B2.6", "B2.7",
];

export function urlSlideMt(token: string, slug: string, code: string, sesi: number) {
  const q = new URLSearchParams({ token, dek: kunciDekSiswa(slug, code), sesi: String(sesi) });
  return `/micro-teaching/slide?${q.toString()}`;
}

export function MateriLinguoPicker({ token, bahasa }: { token: string; bahasa?: string[] }) {
  // Bahasa yang dilamar duluan di daftar, sisanya katalog.
  const dilamar = useMemo(
    () =>
      Array.from(
        new Set((bahasa || []).map((b) => resolveLanguageSlug(b) || b).filter((s) => KATALOG.some((l) => l.slug === s)))
      ),
    [bahasa]
  );
  const opsiBahasa = useMemo(() => {
    const lain = KATALOG.filter((l) => l.available && !dilamar.includes(l.slug));
    return [...dilamar.map((s) => KATALOG.find((l) => l.slug === s)!), ...lain];
  }, [dilamar]);

  const [slug, setSlug] = useState<string>(dilamar[0] || "english");
  const [code, setCode] = useState<string>("A2.1");
  const [dek, setDek] = useState<DekSublevelSiswa | null | undefined>(undefined); // undefined = memuat

  useEffect(() => {
    if (dilamar[0]) setSlug(dilamar[0]);
  }, [dilamar]);

  useEffect(() => {
    let alive = true;
    setDek(undefined);
    loadDekSiswa(slug, code).then((d) => {
      if (alive) setDek(d);
    });
    return () => {
      alive = false;
    };
  }, [slug, code]);

  const sesi = dek ? Object.keys(dek).map(Number).sort((a, b) => a - b) : [];

  return (
    <div className="mt-5 rounded-lg border border-teal-200 bg-teal-50/40 p-4">
      <p className="text-sm font-semibold text-gray-800">Pilih materi dari Linguo</p>
      <p className="mt-1 text-xs leading-relaxed text-gray-600">
        Pilih bahasa, level, lalu <b>satu sesi</b>. Ajarkan bagian intinya selama 5–10 menit dengan
        cara mengajarmu sendiri: pembuka, aktivitas, latihan, dan koreksi. Slide hanya bisa dibuka
        di browser (tidak bisa diunduh), jadi tampilkan lewat <b>share screen</b> saat merekam. Boleh
        menambah media sendiri.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="text-xs font-medium text-gray-600">
          Bahasa
          <select
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2 py-2 text-sm text-gray-800"
          >
            {opsiBahasa.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.flag} {l.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-gray-600">
          Level
          <select
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-2 py-2 text-sm text-gray-800"
          >
            {SUBLEVEL.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3">
        {dek === undefined ? (
          <p className="text-xs text-gray-400">Memuat daftar sesi…</p>
        ) : !sesi.length ? (
          <p className="text-xs text-gray-500">Slide level ini belum tersedia. Coba level lain.</p>
        ) : (
          <ul className="max-h-64 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200 bg-white">
            {sesi.map((n) => (
              <li key={n} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="min-w-0 text-sm text-gray-700">
                  <span className="text-gray-400">Sesi {n}</span>
                  <span className="ml-2">{(dek![n]?.[0]?.heading || "").replace(/^Sesi\s*\d+\s*[·:.-]\s*/i, "")}</span>
                </span>
                <a
                  href={urlSlideMt(token, slug, code, n)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs font-semibold underline underline-offset-2"
                  style={{ color: TEAL }}
                >
                  Buka slide ↗
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
