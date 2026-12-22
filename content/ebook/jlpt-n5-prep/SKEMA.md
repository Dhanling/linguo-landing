# Skema unit modul JLPT N5 Prep (content/ebook/jlpt-n5-prep)

Dirakit dengan `node scripts/build-ebook-cover.mjs jlpt-n5-prep`, `node scripts/build-ebook-pdf.mjs jlpt-n5-prep`,
lalu diperiksa `node scripts/cek-unit-ebook.mjs jlpt-n5-prep` dan `node scripts/cek-latihan-ebook.mjs jlpt-n5-prep` (WAJIB 0 masalah).
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` (jenis blok, aturan latihan) dan unit `ielts-prep/unit-01.json`,
`unit-06.json`. Ruby furigana: pola `[学生|がくせい]`, lihat `ja-a1/unit-01.json` (di sana cara bacanya rōmaji; di sini KANA).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- JLPT (Japanese-Language Proficiency Test, 日本語能力試験) diselenggarakan Japan Foundation dan JEES. Lima level N1–N5;
  **N5 = level paling dasar**. Di luar Jepang umumnya dua kali setahun (Juli dan Desember, hari Minggu); di Indonesia tersedia
  di beberapa kota (tidak semua kota menggelar dua kali — cek panitia lokal).
- Tes kertas, lembar jawaban **mark sheet** (menghitamkan bulatan). Semua soal **pilihan ganda**; tak ada tes menulis bebas
  atau berbicara.
- Tiga sesi (berlaku sejak tes Desember 2020; sebelumnya 25 dan 50 menit):
  1. 言語知識（文字・語彙）— **20 menit**
  2. 言語知識（文法）・読解 — **40 menit**
  3. 聴解 — **30 menit**
  Total waktu menjawab **90 menit**.
- Jenis soal (大問) N5, urutan di buku soal. Jumlah soal adalah **目安 (perkiraan resmi), bisa bergeser sedikit** —
  selalu tulis "kira-kira":
  - 文字・語彙: 問題1 漢字読み (kira-kira 7) · 問題2 表記 (kira-kira 5) · 問題3 文脈規定 (kira-kira 6) · 問題4 言い換え類義 (kira-kira 3).
    Tipe 用法 TIDAK ada di N5.
  - 文法: 問題1 文法形式の判断 (kira-kira 9) · 問題2 文の組み立て / soal bintang ★ (kira-kira 4) · 問題3 文章の文法 (kira-kira 4).
  - 読解: 問題4 内容理解・短文 (kira-kira 2) · 問題5 内容理解・中文 (kira-kira 2) · 問題6 情報検索 (kira-kira 1).
  - 聴解: 問題1 課題理解 (kira-kira 7) · 問題2 ポイント理解 (kira-kira 6) · 問題3 発話表現 (kira-kira 5) · 問題4 即時応答 (kira-kira 6).
- Bentuk聴解: 課題理解 & ポイント理解 = pilihan 4 (gambar atau teks) TERCETAK di buku soal; 発話表現 = gambar bertanda panah,
  3 pilihan ucapan HANYA terdengar; 即時応答 = satu ucapan pendek, 3 pilihan tanggapan HANYA terdengar, buku soal kosong.
  Audio diputar **sekali**. Di soal ポイント理解 ada jeda membaca pilihan sesudah pertanyaan pertama diucapkan.
- Skor (skala, bukan jumlah soal benar): 言語知識（文字・語彙・文法）・読解 **0–120**, 聴解 **0–60**, total **0–180**.
  Lulus = total **≥ 80** DAN tiap bagian ≥ batas minimum: 言語知識・読解 **≥ 38**, 聴解 **≥ 19**. Absen di satu sesi = tidak lulus.
  Skor adalah 尺度得点 (skala setara), jadi persentase benar → skor TIDAK dapat dihitung pasti; konversi di modul ini = **perkiraan**.
- Kosakata/kanji: sejak 2010 JLPT **tidak lagi menerbitkan daftar resmi** kosakata/kanji/tata bahasa. Patokan yang lazim
  (dari 出題基準 lama dan materi resmi): kira-kira **100 kanji** dan kira-kira **800 kata**. Tulis "kira-kira", jangan "daftar resmi".
- Pernyataan level resmi N5: mampu memahami sampai taraf tertentu bahasa Jepang dasar — membaca ungkapan dan kalimat baku dalam
  hiragana, katakana dan kanji dasar sehari-hari; menangkap informasi penting dari percakapan pendek yang diucapkan pelan.
- Tes berbicara tidak ada. Sertifikat tidak kedaluwarsa (tak ada masa berlaku resmi), tapi lembaga penerima bisa meminta hasil baru.

## Daftar unit (10) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | 語彙 · 基本語彙 | Kosakata inti N5 per tema (angka, waktu, keluarga, tempat, kata kerja/sifat dasar) |
| 2 | 文字・語彙 · 漢字読み・表記 | 問題1 & 問題2: membaca dan menulis ±100 kanji N5 |
| 3 | 文字・語彙 · 文脈規定・言い換え類義 | 問題3 & 問題4 |
| 4 | 文法 · 基本文型 | Partikel & pola kalimat wajib N5, bentuk kata kerja/sifat |
| 5 | 文法 · 文法形式・組み立て・文章 | 文法 問題1–3 (soal bintang ★) |
| 6 | 読解 · 内容理解 | 読解 問題4–5: teks pendek & sedang |
| 7 | 読解 · 情報検索 | 読解 問題6: poster, jadwal, pengumuman + manajemen waktu 40 menit |
| 8 | 聴解 · 課題理解・ポイント理解 | 聴解 問題1–2 |
| 9 | 聴解 · 発話表現・即時応答 | 聴解 問題3–4 |
| 10 | 模擬試験 · ミニテスト | Tes mini lengkap + kunci + konversi skor perkiraan |

## Bahasa & gaya
- Penjelasan bahasa Indonesia santai-jelas ("kamu"), kesalahan khas penutur Indonesia. Materi tes: bahasa Jepang setara N5,
  buatan sendiri (bukan salinan soal resmi). Kalimat soal ditulis dengan spasi antarkata (分かち書き) seperti buku soal N5.
- **Furigana di atas SEMUA kanji** (bacaan, contoh, tabel, pembahasan) memakai `[漢字|かな]`, ruby hanya di atas bagian kanji
  (`[食|た]べます`). Pengecualian: kata yang DIUJI cara bacanya/tulisannya di item 漢字読み/表記 (ditebalkan, tanpa ruby),
  dan naskah `transkrip` (tanpa ruby — audio dibangkitkan dari teksnya; naskah N5 ditulis banyak kana).
- Penutur transkrip HANYA: `Man`, `Woman`, `Narrator`, `Speaker`. Baris tanpa speaker = penanda nomor (`**1ばん**`).
- Perintah latihan berbahasa Jepang WAJIB disusul ` — Artinya: ` + terjemahan.
- Pilihan ganda memakai angka seperti JLPT: `"pilihan":["1","2","3","4"]` (atau `["1","2","3"]` untuk 発話表現/即時応答),
  opsi ditulis di dalam item `(1) … (2) … (3) … (4) …`. Kunci tersebar merata.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).

## Sumber
- https://www.jlpt.jp/guideline/testsections.html (試験科目と試験時間; saat modul ditulis situs sedang pemeliharaan, angka
  dicek lewat rangkuman pihak ketiga yang mengutipnya)
- https://www.jlpt.jp/topics/202011051597200631.html (N4およびN5の試験時間・問題数の目安の変更について, Desember 2020)
- https://www.jlpt.jp/e/guideline/results.html (skor & batas lulus N5: 80/180, 38/120, 19/60)
- https://www.jlpt.jp/e/about/levelsummary.html (deskripsi level N5)
- https://www.jlpt.jp/samples/pdf/N5-mondai.pdf (contoh soal resmi N5 — bentuk soal)
- https://tcj-education.com/ja/blog/jlpt-n5-explainedlevel-overview-and-exam-content/ (konfirmasi 20/40/30 menit, ±100 kanji, ±800 kata)
