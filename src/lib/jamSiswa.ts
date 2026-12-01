/**
 * [jam-zona-siswa-v1] Jam sesi di dashboard siswa, lengkap dengan zonanya.
 *
 * Laporan fc573fdb (1 Des 2026): kelas 19.00 WIB tampil "20.00" karena HP siswa
 * memakai WITA, dan beberapa kartu bahkan menulis "20.00 WIB". Jamnya tetap ikut
 * zona perangkat (sama dengan kalender); kalau bukan WIB, jam WIB ikut ditulis:
 * "20.00 WITA (19.00 WIB)".
 */
const JAKARTA = 'Asia/Jakarta';
const NAMA_ZONA: Record<string, string> = {
  'Asia/Makassar': 'WITA',
  'Asia/Ujung_Pandang': 'WITA',
  'Asia/Jayapura': 'WIT',
};

const jam = (d: Date, timeZone?: string) =>
  d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone });

function labelZona(menit: number): string {
  let zona = '';
  try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* peramban lama */ }
  if (NAMA_ZONA[zona]) return NAMA_ZONA[zona];
  const abs = Math.abs(menit);
  const sisa = abs % 60;
  return `GMT${menit < 0 ? '-' : '+'}${Math.floor(abs / 60)}${sisa ? `:${String(sisa).padStart(2, '0')}` : ''}`;
}

export function jamBerzona(d: Date, dateLocale = 'id-ID'): string {
  const menit = -d.getTimezoneOffset();
  if (menit === 420) return `${jam(d)} WIB`;
  // Beda hari (siswa di Eropa/Amerika): harinya ikut disebut.
  const hariSama = d.toLocaleDateString('en-CA') === d.toLocaleDateString('en-CA', { timeZone: JAKARTA });
  const hari = hariSama ? '' : `${d.toLocaleDateString(dateLocale, { weekday: 'short', timeZone: JAKARTA })} `;
  return `${jam(d)} ${labelZona(menit)} (${hari}${jam(d, JAKARTA)} WIB)`;
}
