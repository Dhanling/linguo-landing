// [link-pendek-v1] Link ber-token yang dikirim ke siswa memakai kode 22 karakter
// (base64url dari 16 byte uuid), bukan uuid 36 karakter. Tanpa tabel pemetaan dan
// tetap 128-bit; link lama ber-uuid tidak tersentuh.
// Kembaran pembuatnya: src/lib/kodePendek.ts di dashboard, kode_pendek() di SQL.

const JALUR = /^\/(kuis\/isi|kelas\/konfirmasi|pendataan|pendataan-b2b)\/([A-Za-z0-9_-]{22})\/?$/;

/** Kode 22 karakter → uuid. null = bukan kode yang sah. */
export function kodeKeUuid(kode: string): string | null {
  // 16 byte = karakter terakhir cuma A/Q/g/w; selain itu bukan buatan kita.
  if (!/^[A-Za-z0-9_-]{21}[AQgw]$/.test(kode)) return null;
  const bin = atob(kode.replace(/-/g, "+").replace(/_/g, "/") + "==");
  const hex = Array.from(bin, (c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Path link pendek → path lengkap. null = bukan link pendek. */
export function pathLengkap(pathname: string): string | null {
  const m = JALUR.exec(pathname);
  const uuid = m && kodeKeUuid(m[2]);
  return uuid ? `/${m[1]}/${uuid}` : null;
}
