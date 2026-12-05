// [rekaman-tautan-segar-v1] Ambil ulang tautan pemutaran rekaman kelas.
//
// Tautan dari /api/class-recording adalah signed URL bucket privat: umurnya
// terbatas, jadi rekaman panjang (kelas 60 menit sering jadi berkas 67 menit)
// bisa kehabisan tautan DI TENGAH tontonan. Pemutar memanggil helper ini saat
// `<video>` menolak sumbernya, memasang tautan baru, lalu melanjutkan dari
// detik terakhir — tanpa memuat ulang halaman.

import { resolveSessionForGate } from "@/lib/supabase-client";

export interface RecordingItem {
  key: string;
  url: string;
  recordedAt: string;
  sizeBytes: number;
}

export async function fetchRecordings(roomId: string): Promise<RecordingItem[]> {
  const v = await resolveSessionForGate();
  const token = v.session?.access_token;
  const res = await fetch("/api/class-recording", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin", // cookie sesi pratinjau ikut
    body: JSON.stringify(token ? { roomId, accessToken: token } : { roomId }),
  });
  if (!res.ok) throw new Error(`class-recording ${res.status}`);
  const body = await res.json();
  return (body.recordings || []) as RecordingItem[];
}

/** Tautan baru untuk satu berkas rekaman. null = berkasnya tidak ada lagi. */
export async function freshRecordingUrl(roomId: string, key: string): Promise<string | null> {
  const items = await fetchRecordings(roomId);
  return items.find((r) => r.key === key)?.url ?? null;
}
