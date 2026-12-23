"use client";

// [sim-ujian-bahasa-v1] Hook klien: daftar level Simulasi Tes yang sudah terbit.
// null = belum termuat / gagal → komponen memakai flag statis `soon` (cadangan).
// Dipakai bersama applyLive() dari lib/simulasiPakets.
import { useEffect, useState } from "react";

let cache: Set<string> | null = null;
let inflight: Promise<Set<string> | null> | null = null;

export function loadSimTersedia(): Promise<Set<string> | null> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetch("/api/simulasi/tersedia")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j && Array.isArray(j.keys)) cache = new Set<string>(j.keys as string[]);
        return cache;
      })
      .catch(() => null)
      .finally(() => { inflight = null; });
  }
  return inflight;
}

export function useSimTersedia(): Set<string> | null {
  const [live, setLive] = useState<Set<string> | null>(cache);
  useEffect(() => {
    let alive = true;
    loadSimTersedia().then((s) => { if (alive && s) setLive(s); });
    return () => { alive = false; };
  }, []);
  return live;
}
