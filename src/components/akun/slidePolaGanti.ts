/* [slide-ganti-warna-v1] Permintaan owner 17 Des 2026 (dek German A1.1, slide
   "Kata benda → er / sie / es"): contoh berbentuk "A → B" ("Der Lehrer ist nett.
   → Er ist nett.") tampil SATU BARIS per contoh, dan bagian yang berganti diberi
   warna yang SAMA di kiri & kanan (Der Lehrer ↔ Er). Kata ganti yang sama memakai
   warna yang sama di semua contoh (er = biru, sie = merah, es = hijau), dan pil
   rumus "der … → er · die … → sie" ikut diwarnai. Berlaku untuk SEMUA bahasa
   berspasi tanpa menyunting data dek — bagian yang berganti dicari dari awalan &
   akhiran kata yang sama di kedua sisi panah.
   Berkas ini KEMBAR: dashboard src/components/materi/ & landing src/components/akun/. */

type Contoh = { target: string; meaning?: string };

export const WARNA_GANTI = ["#1D4ED8", "#BE123C", "#047857", "#7E22CE", "#B45309", "#0F766E"];

const TANPA_SPASI = /[぀-ヿ㐀-鿿฀-๿]/;
const TEPI = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu; // sama dengan TEPI di SlideDeckViewer (Ucap)
const kataDari = (t: string) => t.split(/\s+/).map((w) => w.replace(TEPI, "")).filter((w) => /\p{L}/u.test(w));
const PANAH = /\s*(?:→|->|⇒)\s*/;
const kunci = (ws: string[]) => ws.join(" ").toLocaleLowerCase();

export interface HasilGanti {
  /** Warna per kata berhuruf (urut, sama dengan hitungan `peran` di Ucap) tiap contoh. */
  warna: Array<Array<string | null>>;
  /** Kata ganti/bagian kanan (huruf kecil) → warna, untuk pil rumus. */
  peta: Map<string, string>;
}

/** null = slide ini bukan slide "A → B" (tampilan lama). */
export function warnaGanti(examples: Contoh[] = []): HasilGanti | null {
  if (examples.length < 2) return null;
  const pecah = examples.map((e) => e.target.split(PANAH));
  if (pecah.some((p) => p.length !== 2 || !p[0].trim() || !p[1].trim() || TANPA_SPASI.test(p.join(" ")))) return null;
  const peta = new Map<string, string>();
  let ada = false;
  const warna = pecah.map(([kiri, kanan]) => {
    const L = kataDari(kiri), R = kataDari(kanan);
    const l = L.map((w) => w.toLocaleLowerCase()), r = R.map((w) => w.toLocaleLowerCase());
    let a = 0;
    while (a < l.length && a < r.length && l[a] === r[a]) a++;
    let z = 0;
    while (z < l.length - a && z < r.length - a && l[l.length - 1 - z] === r[r.length - 1 - z]) z++;
    const bedaL = L.slice(a, L.length - z), bedaR = R.slice(a, R.length - z);
    const out: Array<string | null> = [...L, ...R].map(() => null);
    // Kalimatnya berubah total (bukan sekadar ganti satu frasa) → tak diwarnai.
    if ((!bedaL.length && !bedaR.length) || bedaL.length > 4 || bedaR.length > 4) return out;
    const k = bedaR.length ? kunci(bedaR) : kunci(bedaL);
    if (!peta.has(k)) peta.set(k, WARNA_GANTI[peta.size % WARNA_GANTI.length]);
    const w = peta.get(k)!;
    for (let i = a; i < L.length - z; i++) out[i] = w;
    for (let i = a; i < R.length - z; i++) out[L.length + i] = w;
    ada = true;
    return out;
  });
  return ada ? { warna, peta } : null;
}

/** Pil rumus "der … → er · die … → sie" dipotong per segmen, tiap segmen diberi
 *  warna kata ganti di kanannya. null = tak ada segmen yang dikenali. */
export function segmenRumusGanti(pattern: string | undefined, peta: Map<string, string>): Array<{ teks: string; warna: string | null }> | null {
  if (!pattern) return null;
  const seg = pattern.split(/\s+·\s+/).map((x) => x.trim()).filter(Boolean);
  let kena = 0;
  const out = seg.map((teks) => {
    const kanan = teks.split(PANAH)[1];
    const w = kanan ? peta.get(kunci(kataDari(kanan))) ?? null : null;
    if (w) kena++;
    return { teks, warna: w };
  });
  return kena ? out : null;
}
