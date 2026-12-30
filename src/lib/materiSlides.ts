import { pteB11Cover } from './pteB11Cover';
import { a1CuteCover } from './a1CuteCover';
import { upgradeEnglishSessionCover } from '../data/englishSessionArtwork';
import { upgradeImagegenA2Cover } from "../data/imagegenA2Cover";
import { upgradeAslCover } from "../data/aslSlideArtwork";
// [materi-slide-v1] Format slide untuk materi kelas (`class_materials`).
//
// Kenapa format sendiri, bukan menumpang slide Lingcore (`session_slides` +
// PreviewMode di halaman Silabus): slide Lingcore itu perpustakaan silabus
// sekolah — 12 template kaya, puluhan slide per sesi, dan hidup di tabelnya
// sendiri. Materi kelas ini kebalikannya: milik SATU siswa/sesi, maksimal 10
// slide, dan harus bisa dibaca siswa di dalam linguo.id/akun tanpa lompat
// domain. Jadi bentuknya sengaja kecil supaya renderer-nya muat ditulis ulang
// ringkas di repo landing.
//
// ⚠️ SALINAN. Aslinya di linguo-admin-dashboard/src/lib/materiSlides.ts — di
// sanalah pengajar MENULIS deknya; di sini siswa MEMBACANYA. Keduanya menyentuh
// baris `class_materials` yang sama, jadi kalau bentuk slide berubah di repo
// dashboard, salin lagi ke sini — kalau tidak, dek baru berhenti dikenali dan
// siswa cuma melihat JSON mentah.
//
// Penyimpanan: satu baris `class_materials` dengan
//   kind    = 'ai_slides'
//   content = JSON.stringify(MateriDeck)
// Sengaja menumpang kolom `content` yang sudah ada, bukan kolom jsonb baru,
// supaya fitur ini tidak menunggu migrasi dijalankan manual.

import { spanishSlideArtwork } from "../data/spanishSlideThemes";

export const SLIDE_MATERIAL_KIND = "ai_slides";

/** Batas atas jumlah slide hasil generate AI. Materi kelas 1 sesi, bukan silabus. */
export const MAX_SLIDES = 10;
/**
 * [dek-siap-pakai-v1] Batas atas dek yang DISIMPAN/disunting. Dek siap pakai
 * per sesi silabus (src/data/dekSilabus) berisi dialog + kosakata + tata bahasa
 * + kuis seperti satu unit e-book, jadi lebih panjang dari hasil AI (~12–16
 * slide). Batas AI tetap MAX_SLIDES; batas ini cuma pagar supaya dek tidak liar.
 */
export const MAX_SLIDES_DEK = 30;
export const MIN_SLIDES = 3;
export const DEFAULT_SLIDES = 6;

export type SlideType = "title" | "points" | "vocab" | "pattern" | "dialog" | "practice" | "quiz" | "recap";

export const SLIDE_TYPES: SlideType[] = ["title", "points", "vocab", "pattern", "dialog", "practice", "quiz", "recap"];

export const SLIDE_TYPE_LABEL: Record<SlideType, string> = {
  title: "Pembuka",
  points: "Poin",
  vocab: "Kosakata",
  pattern: "Pola kalimat",
  dialog: "Dialog",
  practice: "Latihan",
  quiz: "Kuis",
  recap: "Rangkuman",
};

export interface VocabItem {
  /** Kata dalam bahasa yang dipelajari. */
  term: string;
  /** Alih aksara / cara baca — kosongkan untuk bahasa beraksara Latin. */
  translit?: string;
  meaning: string;
  example?: string;
  /** [slide-pinyin-v1] Cara baca kalimat contoh (pinyin, romaji, …). */
  example_translit?: string;
  example_meaning?: string;
}

export interface ExampleItem {
  target: string;
  /** [slide-pinyin-v1] Cara baca — hanya untuk bahasa beraksara non-Latin. */
  translit?: string;
  meaning: string;
}

/** [dek-siap-pakai-v1] Satu baris dialog. */
export interface DialogLine {
  speaker: string;
  text: string;
  /** [slide-pinyin-v1] Cara baca — hanya untuk bahasa beraksara non-Latin. */
  translit?: string;
  meaning?: string;
}

/** [dek-siap-pakai-v1] Satu soal pilihan ganda. `answer` = indeks opsi yang benar. */
export interface QuizItem {
  q: string;
  options: string[];
  answer: number;
  explain?: string;
}

/* ── [slide-visual-v1] Visual khusus di atas jenis slide biasa ───────────────
   Bidang opsional: penonton yang kenal `visual` menggambar diagram (kontur nada,
   susunan suku kata, kelompok bunyi, jebakan ejaan); penonton lama tetap
   membaca bidang teks biasanya (examples/items), jadi slide tak pernah kosong.
   `hanzi` (atau aksara asli lain) = yang dibunyikan TTS — pinyin dibaca suara
   Mandarin sebagai huruf Latin, Hanzi selalu benar nadanya. */

/** Nada Mandarin: 1–4, 0 = netral. */
export type Nada = 0 | 1 | 2 | 3 | 4;

export interface VisualNadaRow { tone: Nada; pinyin: string; hanzi?: string; meaning: string; hint?: string }
export interface VisualSukuRow { initial: string; final: string; tone: Nada; pinyin: string; hanzi?: string; meaning: string }
export interface VisualChip { text: string; sub?: string; hanzi?: string; meaning?: string; mark?: string }
export interface VisualGroup { label: string; big?: string; hint?: string; chips: VisualChip[] }
export interface VisualJebakanRow { text: string; hanzi?: string; meaning?: string; wrong: string; right: string }

/* [slide-sejarah-v1] Sejarah bahasa: peta persebaran yang bisa diputar + linimasa.
   Koordinat dalam derajat (lon, lat); `tahun` negatif = Sebelum Masehi. Elemen
   peta muncul saat linimasa melewati tahunnya. */
export interface SejarahWilayah { lon: number; lat: number; r: number; tahun: number; label?: string }
export interface SejarahTitik { lon: number; lat: number; nama: string; tahun: number; /** label di kiri titik */ kiri?: boolean }
export interface SejarahRute { tahun: number; label?: string; /** posisi label [lon, lat] */ di?: [number, number]; titik: Array<[number, number]> }
export interface SejarahPeristiwa { tahun: number; judul: string; info?: string; asli?: string; translit?: string }
export interface SejarahStat { angka: string; label: string }

/* [slide-banding-v1] Perbandingan tata bahasa dengan bahasa Indonesia. Token
   dengan `g` sama = padanan kata (diberi warna sama) supaya urutan kata terlihat. */
export interface BandingToken { t: string; tr?: string; arti?: string; g?: number }
export type BandingStatus = "sama" | "mirip" | "beda";
/** [slide-banding-bentuk-v1] Satu pasangan bentuk: frasa Indonesia ↔ bentuk bahasa target.
 *  `k` = kelompok pembanding (mis. 1 = kucing, 2 = rumah); tiap kelompok satu kolom. */
export interface BandingBentuk { id: string; t: string; tr?: string; k?: number }
export interface BandingRow {
  aspek: string; status: BandingStatus; ringkas: string;
  id: BandingToken[]; target: BandingToken[];
  /** [slide-banding-bentuk-v1] Daftar bentuk (konjugasi, tunggal/jamak, gender…) yang dibandingkan. */
  bentuk?: BandingBentuk[];
  /** Kalimat utuh yang dibunyikan TTS (kalau kosong: token digabung). */
  teks?: string; catatan?: string;
}

/* [slide-alfabet-v1] Abjad per huruf: satu ubin per huruf, klik = pop-up nama
   huruf, cara baca, dan contoh kata. `tanda` = label singkat untuk huruf yang
   bunyinya beda dari bahasa Indonesia (ubinnya diberi warna).
   [slide-alfabet-aksara-v1] Untuk aksara non-Latin: `ucap` = tulisan asli yang
   dibunyikan TTS (mis. alif → "ألف"; default `nama`), `bentuk` = bentuk lain
   huruf (awal/tengah/akhir Arab), `sorot` = potongan yang diwarnai di contoh kata
   (abugida: huruf mandiri + tanda vokal/matra), contoh `baca` = transliterasi. */
export interface AlfabetContoh { kata: string; arti: string; ikon?: string; baca?: string }
export interface AlfabetHuruf {
  huruf: string; nama: string; baca?: string; tanda?: string; info?: string; contoh: AlfabetContoh[];
  ucap?: string; bentuk?: string; sorot?: string[];
  /** Kapital eksplisit kalau toUpperCase() salah (Turki i → İ); `huruf` = bentuk kecilnya. */
  besar?: string;
}

/* [slide-bunyi-v1] Vokal + bunyi khas: ubin vokal di atas, kartu bunyi khas di
   bawah. `sorot` = potongan huruf yang diwarnai di contoh kata (default `tulisan`);
   `bisu` = potongan itu dicoret karena tak dibunyikan (mis. h).
   Vokal: `baca` = transliterasi kata, `sorot` = potongan yang diwarnai (default `huruf`). */
export interface BunyiVokal { huruf: string; seperti?: string; kata: string; arti: string; ikon?: string; baca?: string; sorot?: string[] }
export interface BunyiContoh { kata: string; baca?: string; arti?: string }
export interface BunyiKhas { tulisan: string; bunyi: string; info?: string; sorot?: string[]; bisu?: boolean; contoh: BunyiContoh[] }

/* [isyarat-3d-v1] Bahasa isyarat: avatar 3D (Blender) memperagakan kode klip.
   `tanda` = mode kamus (tombol per isyarat), `baris` = dialog dua tokoh A/B.
   `urut` = kode klip berurutan; "#RIO" = dieja jari. `eja` = kotak ketik-untuk-dieja.
   [isyarat-vrm-v1] `avatar: "vrm"` = tokoh VRoid (isyarat-*.vrm) alih-alih rig Blender. */
export interface IsyaratTanda { kode: string; gloss?: string; arti?: string }
export interface IsyaratBaris { siapa: "A" | "B"; urut: string[]; gloss: string; arti: string; wajah?: string }

/* [slide-tabel-v1] Tabel konjugasi/paradigma (mis. umur: я → мені, ти → тобі …).
   `kolom[i].target` = kolom berbahasa target: selnya bisa diklik untuk TTS dan
   bagian yang cocok dengan `sorot` diberi warna aksen. `arti` tampil kecil di bawah sel. */
/* [slide-menulis-v1] Latihan menulis aksara per Part (lihat lib/paketMenulis.ts).
   `c` = yang tampil, `t` = yang ditulis kalau beda (pasangan Kiril "Аа" → "а"),
   `u` = yang dibunyikan kalau beda (goresan 笔画 → nama Hanzi-nya), `r` = cara baca. */
export interface MenulisHuruf { c: string; r: string; n?: string; t?: string; u?: string }

export interface TabelKolom { label: string; target?: boolean }

/* [slide-urutan-v2-v1] Perbandingan URUTAN KATA (mis. aturan V2 Belanda/Jerman/Skandinavia):
   baris = satu bahasa, kolom = slot 1…n, `verba` = indeks slot yang diwarnai (verba).
   `kunci` = indeks slot yang dipertegas sebagai kolom aturan (V2 → 1). `target` = baris
   bahasa target (bisa diklik untuk didengar), `salah` = contoh keliru (dicoret, ✗),
   `pisah` = jarak sebelum baris ini (awal kelompok contoh baru). */
export interface UrutanBaris { bahasa: string; kata: string[]; verba?: number[]; target?: boolean; salah?: boolean; pisah?: boolean }
/* [slide-konjugasi-warna-v1] `seg` = bentuk dipotong per bagian, tiap jenis berwarna sendiri:
   akar (stem) · persona (akhiran orang/jumlah) · waktu (penanda tense) · bantu (kata kerja bantu) · lain.
   KEMBAR dengan dashboard src/lib/materiSlides.ts. */
export type JenisSeg = "akar" | "persona" | "waktu" | "bantu" | "lain";
/** [slide-banding-tense-v1] `bisu` = sel tak dibunyikan TTS (baris Indonesia/English di slide perbandingan tense). */
export interface TabelSel { t: string; tr?: string; arti?: string; seg?: [string, JenisSeg][]; bisu?: boolean }

/* [slide-peta-vokal-v1] Owner 24 Des 2026 (Meet Turki A1.1 sesi 4, "peta 8 vokal"): daftar 10 kartu
   "belakang · datar" susah dibaca → DUA tabel berdampingan (belakang | depan), tiap tabel dibagi
   bentuk bibir (datar / bulat); vokal netral (Finlandia e i, Mongol и) di strip bawah. KEMBAR 2 repo. */
export interface PetaVokalSel { huruf: string; kata?: string; baca?: string; arti?: string }
export interface PetaVokalKelompok { bentuk?: "datar" | "bulat"; label?: string; vokal: PetaVokalSel[] }
export interface PetaVokalPanel { label: string; ket?: string; kelompok: PetaVokalKelompok[] }

/** [slide-harmoni-v1] Contoh kata; `hasil` = kata + akhiran (bagian akhirannya disorot). */
export type HarmoniContoh = { kata: string; hasil?: string; baca?: string; arti?: string };
/** Harmoni 3/4 arah: satu lingkaran dibagi lajur (mis. a ı → -lı · o u → -lu). */
export type HarmoniLajur = { vokal: string[]; akhiran: string };
export type HarmoniSisi = { nama: string; ket?: string; vokal: string[]; akhiran?: string; lajur?: HarmoniLajur[]; contoh: HarmoniContoh[] };
export type HarmoniNetral = { nama: string; vokal: string[]; ket?: string; contoh?: HarmoniContoh[] };

/* [slide-sifat-gender-v1] Kata sifat × gender: kolom = maskulin/feminin/netral/jamak (sesuai bahasa),
   baris = satu kata sifat, sel = frasa sifat+benda. `[ ]` di `t` = bagian yang menyesuaikan gender
   (diwarnai warna kolom; kurung dibuang saat tampil & TTS). `g` = kunci warna kolom. */
export type SifatGender = "m" | "f" | "n" | "c" | "pl" | "mpl" | "fpl" | "def";
export interface SifatKolom { label: string; akhiran?: string; g?: SifatGender }
export interface SifatSel { t: string; tr?: string; arti?: string }
export interface SifatBaris { dasar: string; dasarTr?: string; arti?: string; sel: (SifatSel | null)[] }

/* [slide-angka-v1] Rumus pembentukan bilangan (permintaan owner 16 Des 2026, Meet German A1.1:
   "satuan + und + puluhan" perlu slide khusus untuk bahasa yang urutannya beda dari Indonesia).
   `bagian` = kata dipotong per peran; tiap peran berwarna sendiri, `nilai` tampil kecil di bawahnya.
   `awas` = contoh jebakan (bingkai merah). `tulis` = ejaan utuh untuk TTS bila beda dari gabungan potongan. */
export type AngkaPeran = "satuan" | "puluhan" | "ratusan" | "ribuan" | "jutaan" | "sambung" | "kali" | "kurang" | "lain";
export interface AngkaBagian { t: string; p: AngkaPeran; nilai?: string }
export interface AngkaContoh { n: string; bagian: AngkaBagian[]; tulis?: string; catatan?: string; awas?: boolean }

/* [slide-artikel-gender-v1] Permintaan owner 17 Des 2026 (Meet Davin German A1.1 sesi 13):
   materi gender dibuat slide khusus. "artikel" = tabel jenis artikel (tentu · tak tentu · negatif)
   × gender (+ jamak); `t` sel memakai `[ ]` untuk bagian artikel/akhiran yang diwarnai (seperti sifat),
   mis. "[der] Mann", "bil[en]". "gender" = satu slide per gender: ciri (akhiran/kelompok kata) +
   contoh kata + pengecualian. */
export type ArtikelJenis = "tentu" | "taktentu" | "negatif" | "lain";
export interface ArtikelBaris { jenis: ArtikelJenis; label?: string; arti?: string; sel: (SifatSel | null)[] }
export interface GenderContoh { t: string; tr?: string; arti?: string }
export interface GenderCiri { ciri: string; ket?: string; contoh: GenderContoh[] }

/* [slide-plural-v1] Owner 18 Des 2026 (Meet Davin German A1.1, "Lima cara membentuk Plural"):
   materi jamak kata benda dibuat visual — tiap pola (akhiran) satu kartu, contoh = ikon emoji
   1 benda → banyak benda, bagian yang berubah di `jamak` ditandai `[ ]` (pil berwarna).
   TTS hanya membunyikan kata (label "akhiran -e" tidak dibacakan). */
export interface PluralContoh { ikon: string; tunggal: string; jamak: string; tr?: string; trT?: string; arti?: string }
export interface PluralPola { label: string; ket?: string; contoh: PluralContoh[] }

/* [slide-kasus-v1] Permintaan owner 26 Des 2026 (Meet Duhita Polish, slide "Jem kanapkę"):
   materi kasus (nominatif, akusatif, datif, …) dibuat slide khusus. "kasus" = SATU kasus:
   nama + nama asli + pertanyaan + fungsi, lalu baris perubahan (dasar → jadi + contoh kalimat)
   per gender/pola, dan pemicunya (kata depan / kata kerja). "petakasus" = tabel ringkas
   beberapa kasus × gender. `[ ]` di `t` = akhiran/artikel yang berubah. */
export type KasusJenis = "nom" | "akk" | "dat" | "gen" | "ins" | "lok" | "vok" | "abl" | "part" | "lain";
export interface KasusKata { t: string; tr?: string; arti?: string }
export interface KasusBaris { label?: string; g?: SifatGender; aturan?: string; dasar: KasusKata; jadi: KasusKata; tetap?: boolean; contoh?: KasusKata }
export interface PetaKasusBaris { kasus: KasusJenis; label: string; asli?: string; tanya?: string; sel: (SifatSel | null)[] }

export type SlideVisual =
  | { kind: "kasus"; kasus: KasusJenis; label: string; asli?: string; tanya?: string; fungsi?: string; baris: KasusBaris[]; pemicu?: KasusKata[]; ket?: string }
  | { kind: "petakasus"; aturan?: string; kolom: SifatKolom[]; baris: PetaKasusBaris[]; ket?: string }
  | { kind: "artikel"; badge?: string; aturan?: string; kolom: SifatKolom[]; baris: ArtikelBaris[]; ket?: string }
  | { kind: "gender"; g: SifatGender; label: string; artikel?: string; ciri: GenderCiri[]; awas?: GenderContoh[]; ket?: string }
  | { kind: "isyarat"; bahasa: string; tanda?: IsyaratTanda[]; baris?: IsyaratBaris[]; nama?: [string, string]; eja?: boolean; tokoh?: "A" | "B"; avatar?: "vrm" }
  | { kind: "nada"; rows: VisualNadaRow[] }
  | { kind: "suku-kata"; rows: VisualSukuRow[] }
  | { kind: "kelompok"; groups: VisualGroup[] }
  | { kind: "jebakan"; rows: VisualJebakanRow[] }
  | {
      kind: "sejarah";
      /** [lonMin, latMin, lonMax, latMax] bingkai peta. */
      fokus: [number, number, number, number];
      peristiwa: SejarahPeristiwa[];
      wilayah?: SejarahWilayah[];
      titik?: SejarahTitik[];
      rute?: SejarahRute[];
      /** Negara (id ISO 3166 angka, mis. "156") yang diwarnai mulai `tahun`. */
      negara?: Array<{ id: string; tahun: number }>;
      stat?: SejarahStat[];
    }
  | { kind: "banding"; bahasa: string; rows: BandingRow[] }
  /** `ui: "en"` = label bawaan visual dalam bahasa Inggris (dek BIPA). */
  /** `ket` = ganti teks legenda blok merah (default "bunyinya beda dari bahasa Indonesia"), mis. Khmer "konsonan seri-o". */
  | { kind: "alfabet"; huruf: AlfabetHuruf[]; ui?: "en"; ket?: string }
  /** `vokalJudul`/`vokalKet` = ganti label kotak vokal (default "Vokal murni"). */
  | { kind: "bunyi"; vokal: BunyiVokal[]; khas: BunyiKhas[]; vokalJudul?: string; vokalKet?: string; ui?: "en" }
  /** [slide-harmoni-v1] Diagram Venn harmoni vokal: lingkaran belakang & depan, irisan = vokal netral. */
  | { kind: "harmoni"; aturan?: string; belakang: HarmoniSisi; depan: HarmoniSisi; netral?: HarmoniNetral }
  /** [slide-peta-vokal-v1] Dua tabel: vokal belakang | depan, dibagi bibir datar/bulat. */
  | { kind: "petavokal"; aturan?: string; belakang: PetaVokalPanel; depan: PetaVokalPanel; netral?: { label: string; ket?: string; vokal: PetaVokalSel[] } }
  /** `sorot` = potongan teks yang diwarnai di sel target; `ket` = catatan kecil di bawah tabel. */
  | { kind: "tabel"; kolom: TabelKolom[]; baris: TabelSel[][]; sorot?: string[]; ket?: string }
  | { kind: "urutan"; slot: string[]; kunci?: number; baris: UrutanBaris[]; ket?: string }
  /** [slide-sifat-gender-v1] Tabel kata sifat per gender. */
  | { kind: "sifat"; aturan?: string; kolom: SifatKolom[]; baris: SifatBaris[]; ket?: string }
  /** [slide-menulis-v1] `aksara` = ScriptLang.key, `set` = ScriptSet.id asal hurufnya. */
  | { kind: "menulis"; aksara: string; set: string; label: string; part: number; huruf: MenulisHuruf[]; ui?: "en" }
  /** [slide-angka-v1] `rumus` = pola umum (potongan berwarna), `indo` = pembanding bahasa Indonesia. KEMBAR dashboard. */
  | { kind: "angka"; aturan?: string; rumus: AngkaBagian[]; indo?: string; contoh: AngkaContoh[]; ket?: string }
  /** [slide-plural-v1] Pola jamak kata benda: kartu per pola, ikon emoji tunggal → jamak. */
  | { kind: "plural"; aturan?: string; pola: PluralPola[]; ket?: string };

export interface MateriSlide {
  type: SlideType;
  heading: string;
  /** Identitas cover ikut tersimpan saat materi dibagikan ke siswa. */
  sublevel?: string;
  /** [tts-anak-v1] Dek anak (Kids): tokoh anak di dialog bersuara anak. */
  kids?: boolean;
  flagCode?: string;
  subheading?: string;
  /** points & recap */
  points?: string[];
  /** vocab */
  items?: VocabItem[];
  /** pattern */
  pattern?: string;
  examples?: ExampleItem[];
  note?: string;
  /** dialog */
  lines?: DialogLine[];
  /** quiz — pilihan ganda */
  quiz?: QuizItem[];
  /** practice — jawaban sejajar indeks dengan soal, boleh lebih pendek */
  questions?: string[];
  answers?: string[];
  /** recap */
  homework?: string;
  /** [slide-sampul-v1] Gambar latar 16:9 di /public/slide-cover kedua repo —
   *  sampul untuk slide pembuka, latar untuk jenis lain [slide-latar-v1]. */
  cover?: string;
  /** [slide-latar-v1] "kiri" = isi slide hanya di sisi kiri, karena sisi kanan
   *  gambar latarnya berisi ilustrasi yang tak boleh tertutup. */
  ruang?: "kiri";
  /** [slide-visual-v1] Diagram pengganti isi teks — lihat SlideVisual. */
  visual?: SlideVisual;
  /** [slide-terjemah-en-v2] "en" = dek sudah diterjemahkan → label bawaan slide English. */
  ui?: "en";
}

export interface MateriDeck {
  v: 1;
  /**
   * [slide-tts-v1] Kode bahasa target ("es", "ja") — dipakai penonton slide untuk
   * membunyikan kata yang diklik. Disimpan DI DALAM dek karena sisi siswa
   * (ClassMateriTab/SesiTimeline) tidak selalu memegang bahasa kelasnya. Dek
   * lama tanpa bidang ini tetap terbaca; katanya saja yang tidak bisa diklik.
   */
  lang?: string;
  slides: MateriSlide[];
}

const str = (v: any): string => (typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim());
const strList = (v: any): string[] =>
  Array.isArray(v) ? v.map(str).filter(Boolean) : [];

/** Ada aksara di luar Latin/angka/tanda baca? Penanda bahasa beraksara asing. */
const adaAksaraAsing = (s: string) => /[^\u0000-\u024F\u2000-\u206F\s]/.test(s);

/**
 * Cara baca yang terlanjur ditempel di dalam `term` — mis. "일 (il)" — dipisah
 * ke `translit`. Model kadang mengabaikan bidang terpisahnya, dan kalau
 * dibiarkan, kolom cara baca di slide berakhir kosong sementara aksara aslinya
 * jadi berdempet dengan romanisasi.
 *
 * Hanya jalan kalau kepala kata memang beraksara non-Latin — supaya
 * "a house (noun)" di bahasa beraksara Latin tidak ikut terpotong.
 */
function pisahCaraBaca(term: string, translit: string): [string, string] {
  if (translit) return [term, translit];
  const m = term.match(/^(.+?)\s*[（(]\s*([^()（）]+?)\s*[)）]$/);
  if (!m) return [term, translit];
  const [, kepala, kurung] = m;
  if (!adaAksaraAsing(kepala) || adaAksaraAsing(kurung)) return [term, translit];
  return [kepala.trim(), kurung.trim()];
}

function normVocab(v: any): VocabItem | null {
  const meaning = str(v?.meaning);
  const [term, translit] = pisahCaraBaca(str(v?.term), str(v?.translit));
  if (!term && !meaning) return null;
  return {
    term,
    translit: translit || undefined,
    meaning,
    example: str(v?.example) || undefined,
    example_translit: str(v?.example_translit) || undefined,
    example_meaning: str(v?.example_meaning) || undefined,
  };
}

function normExample(v: any): ExampleItem | null {
  const target = str(v?.target);
  const meaning = str(v?.meaning);
  if (!target && !meaning) return null;
  const translit = str(v?.translit);
  return translit ? { target, translit, meaning } : { target, meaning };
}

function normLine(v: any): DialogLine | null {
  const text = str(v?.text);
  if (!text) return null;
  return { speaker: str(v?.speaker), text, translit: str(v?.translit) || undefined, meaning: str(v?.meaning) || undefined };
}

function normQuiz(v: any): QuizItem | null {
  const q = str(v?.q);
  const options = strList(v?.options);
  if (!q || options.length < 2) return null;
  const a = Number(v?.answer);
  return {
    q,
    options,
    answer: Number.isInteger(a) && a >= 0 && a < options.length ? a : 0,
    explain: str(v?.explain) || undefined,
  };
}

const nada = (v: any): Nada => {
  const n = Number(v);
  return (n === 1 || n === 2 || n === 3 || n === 4 ? n : 0) as Nada;
};
const opt = (v: any) => str(v) || undefined;

/** [slide-visual-v1] Visual rusak/kosong = dibuang; slide jatuh ke tampilan teks. */
function normVisual(v: any): SlideVisual | undefined {
  if (!v || typeof v !== "object") return undefined;
  const arr = (x: any): any[] => (Array.isArray(x) ? x : []);
  if (v.kind === "isyarat") {
    const kode = (x: any) => { const k = str(x).toUpperCase(); return /^#?[A-Z0-9_]{1,24}$/.test(k) ? k : ""; };
    const tanda = arr(v.tanda).map((t) => ({ kode: kode(t?.kode), gloss: opt(t?.gloss), arti: opt(t?.arti) })).filter((t) => t.kode && !t.kode.startsWith("#"));
    const baris = arr(v.baris).map((b) => ({
      siapa: (b?.siapa === "B" ? "B" : "A") as "A" | "B", urut: arr(b?.urut).map(kode).filter(Boolean),
      gloss: str(b?.gloss), arti: str(b?.arti), wajah: /^[a-z_]{2,12}$/.test(str(b?.wajah)) ? str(b?.wajah) : undefined,
    })).filter((b) => b.urut.length && b.gloss);
    const eja = v.eja === true;
    if (!tanda.length && !baris.length && !eja) return undefined;
    const nama = arr(v.nama).map(str).filter(Boolean);
    const bahasa = /^[a-z]{2,10}$/.test(str(v.bahasa)) ? str(v.bahasa) : "asl";
    return {
      kind: "isyarat", bahasa,
      ...(tanda.length ? { tanda } : {}), ...(baris.length ? { baris } : {}),
      ...(nama.length === 2 ? { nama: nama as [string, string] } : {}),
      ...(eja ? { eja } : {}), ...(v.tokoh === "B" ? { tokoh: "B" as const } : {}),
      ...(v.avatar === "vrm" ? { avatar: "vrm" as const } : {}),
    };
  }
  if (v.kind === "nada") {
    const rows = arr(v.rows).map((r) => ({ tone: nada(r?.tone), pinyin: str(r?.pinyin), hanzi: opt(r?.hanzi), meaning: str(r?.meaning), hint: opt(r?.hint) }))
      .filter((r) => r.pinyin);
    return rows.length ? { kind: "nada", rows } : undefined;
  }
  if (v.kind === "suku-kata") {
    const rows = arr(v.rows).map((r) => ({ initial: str(r?.initial), final: str(r?.final), tone: nada(r?.tone), pinyin: str(r?.pinyin), hanzi: opt(r?.hanzi), meaning: str(r?.meaning) }))
      .filter((r) => r.pinyin && r.final);
    return rows.length ? { kind: "suku-kata", rows } : undefined;
  }
  if (v.kind === "kelompok") {
    const groups = arr(v.groups).map((g) => ({
      label: str(g?.label), big: opt(g?.big), hint: opt(g?.hint),
      chips: arr(g?.chips).map((c) => ({ text: str(c?.text), sub: opt(c?.sub), hanzi: opt(c?.hanzi), meaning: opt(c?.meaning), mark: opt(c?.mark) })).filter((c) => c.text),
    })).filter((g) => g.label || g.big);
    return groups.length ? { kind: "kelompok", groups } : undefined;
  }
  if (v.kind === "jebakan") {
    const rows = arr(v.rows).map((r) => ({ text: str(r?.text), hanzi: opt(r?.hanzi), meaning: opt(r?.meaning), wrong: str(r?.wrong), right: str(r?.right) }))
      .filter((r) => r.text && r.right);
    return rows.length ? { kind: "jebakan", rows } : undefined;
  }
  if (v.kind === "sejarah") {
    const num = (x: any) => (Number.isFinite(Number(x)) ? Number(x) : NaN);
    const ok = (o: any) => Object.values(o).every((x) => typeof x !== "number" || Number.isFinite(x));
    const peristiwa = arr(v.peristiwa).map((p) => ({ tahun: num(p?.tahun), judul: str(p?.judul), info: opt(p?.info), asli: opt(p?.asli), translit: opt(p?.translit) }))
      .filter((p) => p.judul && ok(p)).sort((a, b) => a.tahun - b.tahun);
    const f = arr(v.fokus).map(num);
    if (!peristiwa.length || f.length !== 4 || !f.every(Number.isFinite) || f[0] >= f[2] || f[1] >= f[3]) return undefined;
    const wilayah = arr(v.wilayah).map((w) => ({ lon: num(w?.lon), lat: num(w?.lat), r: num(w?.r), tahun: num(w?.tahun), label: opt(w?.label) })).filter((w) => ok(w) && w.r > 0);
    const titik = arr(v.titik).map((t) => ({ lon: num(t?.lon), lat: num(t?.lat), nama: str(t?.nama), tahun: num(t?.tahun), ...(t?.kiri === true ? { kiri: true } : null) })).filter((t) => t.nama && ok(t));
    const titikDi = (x: any) => { const d = arr(x).map(num); return d.length === 2 && d.every(Number.isFinite) ? (d as [number, number]) : undefined; };
    const rute = arr(v.rute).map((r) => ({ tahun: num(r?.tahun), label: opt(r?.label), di: titikDi(r?.di), titik: arr(r?.titik).map((p) => [num(p?.[0]), num(p?.[1])] as [number, number]).filter((p) => p.every(Number.isFinite)) }))
      .filter((r) => Number.isFinite(r.tahun) && r.titik.length >= 2);
    const negara = arr(v.negara).map((n) => ({ id: str(n?.id), tahun: num(n?.tahun) })).filter((n) => /^\d{3}$/.test(n.id) && Number.isFinite(n.tahun));
    const stat = arr(v.stat).map((x) => ({ angka: str(x?.angka), label: str(x?.label) })).filter((x) => x.angka);
    return { kind: "sejarah", fokus: f as [number, number, number, number], peristiwa, wilayah, titik, rute, negara, stat };
  }
  if (v.kind === "banding") {
    const tok = (t: any): BandingToken | null => {
      const x = str(t?.t); if (!x) return null;
      const g = Number(t?.g);
      return { t: x, tr: opt(t?.tr), arti: opt(t?.arti), g: Number.isInteger(g) && g > 0 ? g : undefined };
    };
    const rows = arr(v.rows).map((r) => ({
      aspek: str(r?.aspek), status: (["sama", "mirip", "beda"].includes(r?.status) ? r.status : "mirip") as BandingStatus,
      ringkas: str(r?.ringkas), id: arr(r?.id).map(tok).filter(Boolean) as BandingToken[],
      target: arr(r?.target).map(tok).filter(Boolean) as BandingToken[], teks: opt(r?.teks), catatan: opt(r?.catatan),
      ...(() => {
        const bentuk = arr(r?.bentuk).map((x: any) => {
          const k = Number(x?.k);
          return { id: str(x?.id), t: str(x?.t), tr: opt(x?.tr), k: Number.isInteger(k) && k > 0 ? k : undefined };
        }).filter((x) => x.id && x.t);
        return bentuk.length ? { bentuk } : null;
      })(),
    })).filter((r) => r.aspek && r.target.length);
    return rows.length ? { kind: "banding", bahasa: str(v.bahasa) || "Bahasa target", rows } : undefined;
  }
  if (v.kind === "alfabet") {
    const huruf = arr(v.huruf).map((h) => ({
      huruf: str(h?.huruf), nama: str(h?.nama), baca: opt(h?.baca), tanda: opt(h?.tanda), info: opt(h?.info),
      ucap: opt(h?.ucap), bentuk: opt(h?.bentuk), besar: opt(h?.besar), sorot: strList(h?.sorot).length ? strList(h?.sorot) : undefined,
      contoh: arr(h?.contoh).map((c) => ({ kata: str(c?.kata), arti: str(c?.arti), ikon: opt(c?.ikon), baca: opt(c?.baca) })).filter((c) => c.kata),
    })).filter((h) => h.huruf && h.nama);
    return huruf.length ? { kind: "alfabet", huruf, ui: v.ui === "en" ? "en" : undefined, ket: opt(v.ket) } : undefined;
  }
  if (v.kind === "menulis") {
    const kode = str(v.aksara).toLowerCase();
    const huruf = arr(v.huruf).map((h) => ({
      c: str(h?.c), r: str(h?.r), ...(opt(h?.n) ? { n: opt(h?.n) } : null),
      ...(opt(h?.t) ? { t: opt(h?.t) } : null), ...(opt(h?.u) ? { u: opt(h?.u) } : null),
    })).filter((h) => h.c).slice(0, 8);
    if (!/^[a-z]{2,3}$/.test(kode) || !huruf.length) return undefined;
    return {
      kind: "menulis", aksara: kode, set: str(v.set), label: str(v.label), part: Math.max(1, Math.round(Number(v.part)) || 1), huruf,
      ...(v.ui === "en" ? { ui: "en" as const } : null),
    };
  }
  if (v.kind === "tabel") {
    const kolom = arr(v.kolom).map((k) => ({ label: str(k?.label), ...(k?.target === true ? { target: true } : null) })).slice(0, 6);
    if (kolom.length < 2) return undefined;
    const JENIS = ["akar", "persona", "waktu", "bantu", "lain"];
    const seg = (x: any): [string, JenisSeg][] | undefined => {
      const r = arr(x).filter((p: any) => Array.isArray(p) && typeof p[0] === "string" && JENIS.includes(p[1])).map((p: any) => [String(p[0]), p[1]] as [string, JenisSeg]);
      return r.length ? r : undefined;
    };
    const sel = (x: any): TabelSel => {
      if (typeof x === "string") return { t: str(x) };
      const sg = seg(x?.seg);
      return { t: str(x?.t) || (sg ? sg.map((p) => p[0]).join("") : ""), tr: opt(x?.tr), arti: opt(x?.arti), ...(sg ? { seg: sg } : null), ...(x?.bisu === true ? { bisu: true } : null) };
    };
    const baris = arr(v.baris).map((b) => kolom.map((_, i) => sel(arr(b)[i]))).filter((b) => b.some((x) => x.t)).slice(0, 14);
    const sorot = strList(v.sorot);
    return baris.length ? { kind: "tabel", kolom, baris, ...(sorot.length ? { sorot } : null), ...(opt(v.ket) ? { ket: opt(v.ket) } : null) } : undefined;
  }
  if (v.kind === "urutan") {
    const slot = strList(v.slot).slice(0, 7);
    if (slot.length < 2) return undefined;
    const idx = (x: any) => arr(x).map((n) => Math.round(Number(n))).filter((n) => Number.isFinite(n) && n >= 0 && n < slot.length);
    const baris: UrutanBaris[] = arr(v.baris).map((b) => ({
      bahasa: str(b?.bahasa),
      kata: slot.map((_, i) => str(arr(b?.kata)[i])),
      ...(idx(b?.verba).length ? { verba: idx(b?.verba) } : null),
      ...(b?.target === true ? { target: true } : null),
      ...(b?.salah === true ? { salah: true } : null),
      ...(b?.pisah === true ? { pisah: true } : null),
    })).filter((b) => b.kata.some(Boolean)).slice(0, 14);
    const kunci = Math.round(Number(v.kunci));
    return baris.length ? {
      kind: "urutan", slot, baris,
      ...(Number.isFinite(kunci) && kunci >= 0 && kunci < slot.length ? { kunci } : null),
      ...(opt(v.ket) ? { ket: opt(v.ket) } : null),
    } : undefined;
  }
  if (v.kind === "angka") {
    const PERAN = ["satuan", "puluhan", "ratusan", "ribuan", "jutaan", "sambung", "kali", "kurang", "lain"];
    const bagian = (x: any): AngkaBagian[] => arr(x).map((b) => ({
      t: typeof b?.t === "string" ? b.t : "", p: (PERAN.includes(b?.p) ? b.p : "lain") as AngkaPeran,
      ...(opt(b?.nilai) ? { nilai: opt(b?.nilai) } : null),
    })).filter((b) => b.t.trim()).slice(0, 7);
    const rumus = bagian(v.rumus);
    const contoh: AngkaContoh[] = arr(v.contoh).map((c) => ({
      n: str(c?.n), bagian: bagian(c?.bagian),
      ...(opt(c?.tulis) ? { tulis: opt(c?.tulis) } : null),
      ...(opt(c?.catatan) ? { catatan: opt(c?.catatan) } : null),
      ...(c?.awas === true ? { awas: true } : null),
    })).filter((c) => c.n && c.bagian.length).slice(0, 8);
    return contoh.length ? {
      kind: "angka", rumus, contoh,
      ...(opt(v.aturan) ? { aturan: opt(v.aturan) } : null),
      ...(opt(v.indo) ? { indo: opt(v.indo) } : null),
      ...(opt(v.ket) ? { ket: opt(v.ket) } : null),
    } : undefined;
  }
  if (v.kind === "sifat") {
    const G = ["m", "f", "n", "c", "pl", "mpl", "fpl", "def"];
    const kolom: SifatKolom[] = arr(v.kolom).map((k) => ({
      label: str(k?.label), ...(opt(k?.akhiran) ? { akhiran: opt(k?.akhiran) } : null),
      ...(G.includes(k?.g) ? { g: k.g as SifatGender } : null),
    })).filter((k) => k.label).slice(0, 5);
    if (kolom.length < 2) return undefined;
    const baris: SifatBaris[] = arr(v.baris).map((b) => ({
      dasar: str(b?.dasar), ...(opt(b?.dasarTr) ? { dasarTr: opt(b?.dasarTr) } : null), ...(opt(b?.arti) ? { arti: opt(b?.arti) } : null),
      sel: kolom.map((_, i) => {
        const x = arr(b?.sel)[i];
        const t = typeof x === "string" ? str(x) : str(x?.t);
        return t ? { t, ...(opt(x?.tr) ? { tr: opt(x?.tr) } : null), ...(opt(x?.arti) ? { arti: opt(x?.arti) } : null) } : null;
      }),
    })).filter((b) => b.sel.some(Boolean)).slice(0, 6);
    return baris.length ? { kind: "sifat", ...(opt(v.aturan) ? { aturan: opt(v.aturan) } : null), kolom, baris, ...(opt(v.ket) ? { ket: opt(v.ket) } : null) } : undefined;
  }
  if (v.kind === "kasus" || v.kind === "petakasus") {
    const G = ["m", "f", "n", "c", "pl", "mpl", "fpl", "def"];
    const K = ["nom", "akk", "dat", "gen", "ins", "lok", "vok", "abl", "part", "lain"];
    const jenis = (x: any) => (K.includes(x) ? x : "lain") as KasusJenis;
    const kata = (x: any): KasusKata | null => {
      const t = typeof x === "string" ? str(x) : str(x?.t);
      return t ? { t, ...(opt(x?.tr) ? { tr: opt(x?.tr) } : null), ...(opt(x?.arti) ? { arti: opt(x?.arti) } : null) } : null;
    };
    if (v.kind === "kasus") {
      const baris = arr(v.baris).map((b): KasusBaris | null => {
        const dasar = kata(b?.dasar), jadi = kata(b?.jadi), contoh = kata(b?.contoh);
        return dasar && jadi ? {
          ...(opt(b?.label) ? { label: opt(b?.label) } : null), ...(G.includes(b?.g) ? { g: b.g as SifatGender } : null),
          ...(opt(b?.aturan) ? { aturan: opt(b?.aturan) } : null), dasar, jadi,
          ...(b?.tetap === true ? { tetap: true } : null), ...(contoh ? { contoh } : null),
        } : null;
      }).filter((b): b is KasusBaris => !!b).slice(0, 6);
      const pemicu = arr(v.pemicu).map(kata).filter((x): x is KasusKata => !!x).slice(0, 8);
      return baris.length && str(v.label) ? {
        kind: "kasus", kasus: jenis(v.kasus), label: str(v.label),
        ...(opt(v.asli) ? { asli: opt(v.asli) } : null), ...(opt(v.tanya) ? { tanya: opt(v.tanya) } : null),
        ...(opt(v.fungsi) ? { fungsi: opt(v.fungsi) } : null), baris,
        ...(pemicu.length ? { pemicu } : null), ...(opt(v.ket) ? { ket: opt(v.ket) } : null),
      } : undefined;
    }
    const kolom: SifatKolom[] = arr(v.kolom).map((k) => ({
      label: str(k?.label), ...(opt(k?.akhiran) ? { akhiran: opt(k?.akhiran) } : null),
      ...(G.includes(k?.g) ? { g: k.g as SifatGender } : null),
    })).filter((k) => k.label).slice(0, 5);
    const baris: PetaKasusBaris[] = arr(v.baris).map((b) => ({
      kasus: jenis(b?.kasus), label: str(b?.label),
      ...(opt(b?.asli) ? { asli: opt(b?.asli) } : null), ...(opt(b?.tanya) ? { tanya: opt(b?.tanya) } : null),
      sel: kolom.map((_, i) => kata(arr(b?.sel)[i])),
    })).filter((b) => b.label && b.sel.some(Boolean)).slice(0, 8);
    return kolom.length && baris.length ? { kind: "petakasus", ...(opt(v.aturan) ? { aturan: opt(v.aturan) } : null), kolom, baris, ...(opt(v.ket) ? { ket: opt(v.ket) } : null) } : undefined;
  }
  if (v.kind === "artikel") {
    const G = ["m", "f", "n", "c", "pl", "mpl", "fpl", "def"];
    const J = ["tentu", "taktentu", "negatif", "lain"];
    const kolom: SifatKolom[] = arr(v.kolom).map((k) => ({
      label: str(k?.label), ...(opt(k?.akhiran) ? { akhiran: opt(k?.akhiran) } : null),
      ...(G.includes(k?.g) ? { g: k.g as SifatGender } : null),
    })).filter((k) => k.label).slice(0, 5);
    if (kolom.length < 2) return undefined;
    const baris: ArtikelBaris[] = arr(v.baris).map((b) => ({
      jenis: (J.includes(b?.jenis) ? b.jenis : "lain") as ArtikelJenis,
      ...(opt(b?.label) ? { label: opt(b?.label) } : null), ...(opt(b?.arti) ? { arti: opt(b?.arti) } : null),
      sel: kolom.map((_, i) => {
        const x = arr(b?.sel)[i];
        const t = typeof x === "string" ? str(x) : str(x?.t);
        return t ? { t, ...(opt(x?.tr) ? { tr: opt(x?.tr) } : null), ...(opt(x?.arti) ? { arti: opt(x?.arti) } : null) } : null;
      }),
    })).filter((b) => b.sel.some(Boolean)).slice(0, 5);
    return baris.length ? { kind: "artikel", ...(opt(v.badge) ? { badge: opt(v.badge) } : null), ...(opt(v.aturan) ? { aturan: opt(v.aturan) } : null), kolom, baris, ...(opt(v.ket) ? { ket: opt(v.ket) } : null) } : undefined;
  }
  if (v.kind === "plural") {
    const pola: PluralPola[] = arr(v.pola).map((g) => ({
      label: str(g?.label), ...(opt(g?.ket) ? { ket: opt(g?.ket) } : null),
      contoh: arr(g?.contoh).map((c) => ({
        ikon: str(c?.ikon), tunggal: str(c?.tunggal), jamak: str(c?.jamak),
        ...(opt(c?.tr) ? { tr: opt(c?.tr) } : null), ...(opt(c?.trT) ? { trT: opt(c?.trT) } : null),
        ...(opt(c?.arti) ? { arti: opt(c?.arti) } : null),
      })).filter((c) => c.tunggal && c.jamak).slice(0, 3),
    })).filter((g) => g.label && g.contoh.length).slice(0, 6);
    return pola.length ? { kind: "plural", ...(opt(v.aturan) ? { aturan: opt(v.aturan) } : null), pola, ...(opt(v.ket) ? { ket: opt(v.ket) } : null) } : undefined;
  }
  if (v.kind === "gender") {
    const G = ["m", "f", "n", "c", "pl", "mpl", "fpl", "def"];
    const kata = (x: any): GenderContoh[] => arr(x).map((c) => typeof c === "string" ? { t: str(c) } : {
      t: str(c?.t), ...(opt(c?.tr) ? { tr: opt(c?.tr) } : null), ...(opt(c?.arti) ? { arti: opt(c?.arti) } : null),
    }).filter((c) => c.t);
    const ciri: GenderCiri[] = arr(v.ciri).map((c) => ({
      ciri: str(c?.ciri), ...(opt(c?.ket) ? { ket: opt(c?.ket) } : null), contoh: kata(c?.contoh).slice(0, 4),
    })).filter((c) => c.ciri).slice(0, 6);
    const awas = kata(v.awas).slice(0, 4);
    return ciri.length && str(v.label) ? {
      kind: "gender", g: (G.includes(v.g) ? v.g : "m") as SifatGender, label: str(v.label),
      ...(opt(v.artikel) ? { artikel: opt(v.artikel) } : null), ciri,
      ...(awas.length ? { awas } : null), ...(opt(v.ket) ? { ket: opt(v.ket) } : null),
    } : undefined;
  }
  if (v.kind === "petavokal") {
    const sel = (x: any): PetaVokalSel[] => arr(x).map((c) => ({
      huruf: str(c?.huruf), ...(opt(c?.kata) ? { kata: opt(c?.kata) } : null),
      ...(opt(c?.baca) ? { baca: opt(c?.baca) } : null), ...(opt(c?.arti) ? { arti: opt(c?.arti) } : null),
    })).filter((c) => c.huruf).slice(0, 8);
    const panel = (x: any): PetaVokalPanel | null => {
      const kelompok: PetaVokalKelompok[] = arr(x?.kelompok).map((k) => ({
        ...(k?.bentuk === "datar" || k?.bentuk === "bulat" ? { bentuk: k.bentuk as "datar" | "bulat" } : null),
        ...(opt(k?.label) ? { label: opt(k?.label) } : null), vokal: sel(k?.vokal),
      })).filter((k) => k.vokal.length).slice(0, 3);
      return kelompok.length ? { label: str(x?.label), ...(opt(x?.ket) ? { ket: opt(x?.ket) } : null), kelompok } : null;
    };
    const belakang = panel(v.belakang), depan = panel(v.depan), nv = sel(v.netral?.vokal);
    return belakang && depan ? {
      kind: "petavokal", ...(opt(v.aturan) ? { aturan: opt(v.aturan) } : null), belakang, depan,
      ...(nv.length ? { netral: { label: str(v.netral?.label) || "Netral", ...(opt(v.netral?.ket) ? { ket: opt(v.netral?.ket) } : null), vokal: nv } } : null),
    } : undefined;
  }
  if (v.kind === "harmoni") {
    const contoh = (x: any): HarmoniContoh[] => arr(x).map((c) => ({ kata: str(c?.kata), hasil: opt(c?.hasil), baca: opt(c?.baca), arti: opt(c?.arti) }))
      .filter((c) => c.kata).slice(0, 4);
    const sisi = (x: any): HarmoniSisi | null => {
      const vokal = strList(x?.vokal);
      if (!vokal.length) return null;
      const lajur = arr(x?.lajur).map((l) => ({ vokal: strList(l?.vokal), akhiran: str(l?.akhiran) })).filter((l) => l.vokal.length && l.akhiran).slice(0, 3);
      return { nama: str(x?.nama), ket: opt(x?.ket), vokal, akhiran: opt(x?.akhiran), ...(lajur.length ? { lajur } : null), contoh: contoh(x?.contoh) };
    };
    const belakang = sisi(v.belakang), depan = sisi(v.depan);
    const nv = strList(v.netral?.vokal);
    const netral = nv.length ? { nama: str(v.netral?.nama) || "Netral", vokal: nv, ket: opt(v.netral?.ket), contoh: contoh(v.netral?.contoh).slice(0, 2) } : undefined;
    return belakang && depan ? { kind: "harmoni", aturan: opt(v.aturan), belakang, depan, ...(netral ? { netral } : null) } : undefined;
  }
  if (v.kind === "bunyi") {
    const vokal = arr(v.vokal).map((x) => ({
      huruf: str(x?.huruf), seperti: opt(x?.seperti), kata: str(x?.kata), arti: str(x?.arti), ikon: opt(x?.ikon), baca: opt(x?.baca),
      sorot: strList(x?.sorot).length ? strList(x?.sorot) : undefined,
    })).filter((x) => x.huruf && x.kata);
    const khas = arr(v.khas).map((x) => ({
      tulisan: str(x?.tulisan), bunyi: str(x?.bunyi), info: opt(x?.info), bisu: x?.bisu === true ? true : undefined,
      sorot: strList(x?.sorot).length ? strList(x?.sorot) : undefined,
      contoh: arr(x?.contoh).map((c) => ({ kata: str(c?.kata), baca: opt(c?.baca), arti: opt(c?.arti) })).filter((c) => c.kata),
    })).filter((x) => x.tulisan && x.contoh.length);
    return vokal.length || khas.length
      ? { kind: "bunyi", vokal, khas, vokalJudul: opt(v.vokalJudul), vokalKet: opt(v.vokalKet), ui: v.ui === "en" ? "en" : undefined }
      : undefined;
  }
  return undefined;
}

/**
 * Bentuk ulang satu slide mentah (dari AI atau dari baris lama) jadi bentuk yang
 * pasti bisa dirender. Mengembalikan null kalau slide itu kosong melompong —
 * lebih baik hilang daripada jadi slide putih di tengah presentasi.
 */
export function normalizeSlide(raw: any): MateriSlide | null {
  if (!raw || typeof raw !== "object") return null;
  const type: SlideType = SLIDE_TYPES.includes(raw.type) ? raw.type : "points";
  const s: MateriSlide = { type, heading: str(raw.heading) };
  const sublevel = str(raw.sublevel).toUpperCase();
  if (/^[ABC][12](?:\.\d+)?$/.test(sublevel)) s.sublevel = sublevel;
  if (raw.kids === true) s.kids = true; // [tts-anak-v1]
  const flagCode = str(raw.flagCode).toLowerCase();
  if (/^(?:[a-z]{2}|lang:[a-z]{2})$/.test(flagCode)) s.flagCode = flagCode;
  const sub = str(raw.subheading);
  if (sub) s.subheading = sub;

  if (type === "vocab") {
    s.items = (Array.isArray(raw.items) ? raw.items : []).map(normVocab).filter(Boolean) as VocabItem[];
  } else if (type === "pattern") {
    s.pattern = str(raw.pattern) || undefined;
    s.examples = (Array.isArray(raw.examples) ? raw.examples : []).map(normExample).filter(Boolean) as ExampleItem[];
    s.note = str(raw.note) || undefined;
  } else if (type === "dialog") {
    s.lines = (Array.isArray(raw.lines) ? raw.lines : []).map(normLine).filter(Boolean) as DialogLine[];
    s.note = str(raw.note) || undefined;
  } else if (type === "quiz") {
    s.quiz = (Array.isArray(raw.quiz) ? raw.quiz : []).map(normQuiz).filter(Boolean) as QuizItem[];
  } else if (type === "practice") {
    s.questions = strList(raw.questions);
    s.answers = strList(raw.answers);
  } else if (type === "recap") {
    s.points = strList(raw.points);
    s.homework = str(raw.homework) || undefined;
  } else if (type === "points") {
    s.points = strList(raw.points);
  } else if (type === "title") {
    s.note = str(raw.note) || undefined;
  }
  const visual = normVisual(raw.visual);
  if (visual) s.visual = visual;
  // [slide-sampul-v1] Hanya berkas di /slide-cover — dek buatan AI atau baris
  // lama tak bisa menyelipkan gambar dari alamat lain.
  const noSesi = Number(/^Sesi\s+(\d+)/i.exec(str(raw.heading))?.[1]) || undefined;
  const noSesiAsl = noSesi || 1;
  const cover = upgradeAslCover(upgradeEnglishSessionCover(upgradeImagegenA2Cover(str(raw.cover), noSesi), noSesi, str(raw.sublevel)), noSesiAsl, str(raw.sublevel) || 'A1.1');
  if (/^\/slide-cover\/(?:(?:pte-b1-1-minimal-v1|mongolian-a1-german-v1|mongolian-a2-german-v1|a1-cute-2026-11|next-priority-textured-v2|priority-goals-v1|a1-minimal-spanish-v2|french-themes|spanish-themes|spanish-v2|portuguese-br|mandarin-themes|dutch-(?:a[12]-[1-4]|b1-[1-4]|b2-[1-7]))\/)?[\w.-]+$/.test(cover)) {
    // Decks saved before the illustrated artwork was ready contain the old
    // deterministic SVG path. Resolve that specific built-in asset to the
    // current session artwork, preserving uploaded/custom cover choices.
    const spanishVector = cover.match(/^\/slide-cover\/spanish-themes\/(spanish-(?:a1|a2|b1|b2)-\d)-sesi-(\d+)(-tujuan)?-vector\.svg$/);
    const currentSpanishArt = spanishVector
      ? spanishSlideArtwork(spanishVector[1], Number(spanishVector[2]))
      : null;
    s.cover = currentSpanishArt
      ? spanishVector![3] ? currentSpanishArt.objectives : currentSpanishArt.cover
      : cover;
    if (raw.ruang === "kiri" && type !== "title") s.ruang = "kiri";
  }

  s.cover = a1CuteCover(s.cover, type === "title");
  if (s.cover) s.cover = pteB11Cover(s.cover, type === "title");

  const kosong =
    !s.heading && !s.subheading && !s.note && !s.pattern && !s.homework &&
    !s.points?.length && !s.items?.length && !s.examples?.length &&
    !s.questions?.length && !s.lines?.length && !s.quiz?.length && !s.visual;
  return kosong ? null : s;
}

/** Slide kosong siap diisi manual di editor. */
export function emptySlide(type: SlideType): MateriSlide {
  switch (type) {
    case "title": return { type, heading: "", subheading: "" };
    case "vocab": return { type, heading: "", items: [{ term: "", meaning: "" }] };
    case "pattern": return { type, heading: "", pattern: "", examples: [{ target: "", meaning: "" }] };
    case "dialog": return { type, heading: "", lines: [{ speaker: "A", text: "", meaning: "" }] };
    case "practice": return { type, heading: "", questions: [""], answers: [""] };
    case "quiz": return { type, heading: "", quiz: [{ q: "", options: ["", "", ""], answer: 0 }] };
    case "recap": return { type, heading: "", points: [""], homework: "" };
    default: return { type: "points", heading: "", points: [""] };
  }
}

/**
 * Baca kolom `content` jadi dek. Mengembalikan null kalau isinya bukan dek —
 * itu jalur normal untuk materi teks lama, BUKAN error.
 */
export function parseDeck(content: string | null | undefined): MateriDeck | null {
  const t = (content || "").trim();
  if (!t.startsWith("{")) return null;
  let raw: any;
  try { raw = JSON.parse(t); } catch { return null; }
  if (!raw || !Array.isArray(raw.slides)) return null;
  // Nomor sesi dari judul juga dipakai untuk memperbarui gambar tujuan lama.
  const noSesi = Number(/^Sesi\s+(\d+)/i.exec(str(raw.slides[0]?.heading))?.[1]) || undefined;
  const noSesiAsl = noSesi || 1;
  const slides = raw.slides.map((s: any) => normalizeSlide(s && typeof s === 'object'
    ? { ...s, cover: upgradeAslCover(upgradeEnglishSessionCover(upgradeImagegenA2Cover(str(s.cover), noSesi), noSesi, str(raw.slides[0]?.sublevel)), noSesiAsl, str(raw.slides[0]?.sublevel) || 'A1.1') } : s)).filter(Boolean) as MateriSlide[];
  if (!slides.length) return null;
  const lang = /^[a-z]{2,3}(-[a-z]{2,4})?$/i.test(str(raw.lang)) ? str(raw.lang).toLowerCase() : undefined;
  return { v: 1, ...(lang ? { lang } : {}), slides: slides.slice(0, MAX_SLIDES_DEK) };
}

export function serializeDeck(slides: MateriSlide[], lang?: string | null): string {
  return JSON.stringify({ v: 1, ...(lang ? { lang } : {}), slides } satisfies MateriDeck);
}

/** Baris materi ini dek slide atau bukan. */
export function isSlideMaterial(m: any): boolean {
  return m?.kind === SLIDE_MATERIAL_KIND || (!!m?.content && !!parseDeck(m.content));
}

/**
 * Dek → teks polos. Dipakai untuk pratinjau ringkas, pencarian, dan sebagai
 * jaring pengaman kalau ada pembaca yang belum kenal format slide.
 */
export function deckToText(deck: MateriDeck): string {
  const out: string[] = [];
  deck.slides.forEach((s, i) => {
    out.push(`## ${i + 1}. ${s.heading || SLIDE_TYPE_LABEL[s.type]}`);
    if (s.subheading) out.push(s.subheading);
    if (s.pattern) out.push(`Pola: ${s.pattern}`);
    s.points?.forEach((p) => out.push(`- ${p}`));
    s.items?.forEach((it) => {
      const cara = it.translit ? ` (${it.translit})` : "";
      const contoh = it.example ? ` — ${it.example}${it.example_meaning ? ` (${it.example_meaning})` : ""}` : "";
      out.push(`- ${it.term}${cara}: ${it.meaning}${contoh}`);
    });
    s.examples?.forEach((e) => out.push(`- ${e.target}${e.meaning ? ` (${e.meaning})` : ""}`));
    s.lines?.forEach((l) => out.push(`${l.speaker ? `${l.speaker}: ` : ""}${l.text}${l.meaning ? ` (${l.meaning})` : ""}`));
    s.quiz?.forEach((q, qi) => {
      out.push(`${qi + 1}. ${q.q} — ${q.options.map((o, oi) => `${String.fromCharCode(65 + oi)}) ${o}`).join("  ")} → ${q.options[q.answer] ?? ""}`);
    });
    s.questions?.forEach((q, qi) => {
      const jawab = s.answers?.[qi];
      out.push(`${qi + 1}. ${q}${jawab ? ` → ${jawab}` : ""}`);
    });
    if (s.note) out.push(s.note);
    if (s.homework) out.push(`PR: ${s.homework}`);
    out.push("");
  });
  return out.join("\n").trim();
}
