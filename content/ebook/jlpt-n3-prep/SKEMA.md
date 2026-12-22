# Skema unit modul JLPT N3 Prep (content/ebook/jlpt-n3-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs jlpt-n3-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs jlpt-n3-prep` — WAJIB 0 masalah.
Bentuk berkas, jenis blok, aturan latihan dan pembahasan: ikuti `content/ebook/pte-prep/SKEMA.md`
(bagian "Bentuk berkas", "Jenis blok", "Latihan", "Pembahasan") — kecuali hal khusus PTE dan hal yang ditimpa di bawah.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- JLPT (日本語能力試験, Japanese-Language Proficiency Test) diselenggarakan Japan Foundation dan JEES. Di luar Jepang
  biasanya dua kali setahun (Juli dan Desember; tahun 2026: 5 Juli dan 6 Desember) — tidak semua kota membuka keduanya.
  Ujian kertas, lembar jawaban komputer (mark sheet), semua soal **pilihan ganda** bernomor 1–4 (sebagian soal dengar 1–3).
  Tidak ada tes bicara dan tidak ada tes menulis.
- N3 = level jembatan antara N4/N5 (dasar) dan N2/N1. Deskripsi resmi: memahami bahasa Jepang sehari-hari sampai taraf tertentu.
- **Tiga sesi ujian** (waktu menurut panduan resmi; waktu Listening bisa sedikit berbeda menurut panjang rekaman):
  1. 言語知識（文字・語彙） — **30 menit**
  2. 言語知識（文法）・読解 — **70 menit** (satu sesi, satu timer untuk tata bahasa DAN membaca)
  3. 聴解 — **kira-kira 40 menit**
  Total kira-kira 140 menit, ditambah jeda di antara sesi.
- **Jumlah soal per bagian (目安 — "patokan"; panduan resmi menyebut jumlah sebenarnya bisa sedikit berbeda tiap ujian):**
  - 文字・語彙: 問題1 漢字読み 8 · 問題2 表記 6 · 問題3 文脈規定 11 · 問題4 言い換え類義 5 · 問題5 用法 5 (≈ 35 soal)
  - 文法: 問題1 文法形式の判断 13 · 問題2 文の組み立て 5 · 問題3 文章の文法 5 (≈ 23 soal)
  - 読解: 問題4 内容理解（短文） 4 · 問題5 内容理解（中文） 6 · 問題6 内容理解（長文） 4 · 問題7 情報検索 2 (≈ 16 soal)
  - 聴解: 問題1 課題理解 6 · 問題2 ポイント理解 6 · 問題3 概要理解 3 · 問題4 発話表現 4 · 問題5 即時応答 9 (≈ 28 soal)
- Panjang teks bacaan (kira-kira, menurut panduan resmi): 短文 ± 150–200 karakter, 中文 ± 350 karakter, 長文 ± 550 karakter,
  情報検索 ± 600 karakter (iklan, brosur, pengumuman).
- Bentuk soal dengar: 課題理解 & ポイント理解 — pertanyaan diperdengarkan dulu, pilihan tercetak di buku soal (ポイント理解 memberi
  waktu membaca pilihan sebelum percakapan). 概要理解 — tak ada yang tercetak: pertanyaan dan 4 pilihan diperdengarkan sesudah
  monolog/percakapan. 発話表現 — gambar dengan panah, 3 pilihan diperdengarkan. 即時応答 — satu ucapan pendek, 3 tanggapan
  diperdengarkan, tak ada yang tercetak. Semua audio diputar **sekali**.
- **Skor**: tiga 得点区分 (bagian penilaian), masing-masing **0–60**: 言語知識（文字・語彙・文法） · 読解 · 聴解. Total **0–180**.
  Lulus = total **≥ 95** DAN tiap bagian **≥ 19** (基準点). Total 120 tapi Listening 18 = TIDAK lulus.
  Skor adalah **skor berskala** (尺度得点), bukan jumlah benar dikali bobot; konversi jumlah benar → skor di buku ini selalu **perkiraan**.
- Sejak ujian **Desember 2025**, rapor peserta yang lulus memuat level CEFR acuan: N3 total 95–103 = **A2**, total **≥ 104 = B1**.
- Daftar kosakata/kanji resmi TIDAK diterbitkan sejak format baru 2010. Angka "± 650 kanji, ± 3.700 kata" yang beredar adalah
  perkiraan buku persiapan, bukan angka resmi — boleh disebut hanya sebagai "perkiraan umum".

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | 文字・語彙 · 漢字読み | 問題1: membaca kanji — on/kun, bunyi panjang, tsu kecil, dakuten |
| 2 | 文字・語彙 · 表記 | 問題2: menulis kata dengan kanji yang benar — kanji kembar bentuk & homofon |
| 3 | 文字・語彙 · 文脈規定 | 問題3: memilih kata sesuai konteks — kolokasi, katakana, onomatope, kata kerja majemuk |
| 4 | 文字・語彙 · 言い換え類義・用法 | 問題4–5: sinonim & pemakaian kata yang benar |
| 5 | 文法 · 文法形式の判断 | 文法 問題1: pola tata bahasa N3 dalam kalimat |
| 6 | 文法 · 文の組み立て・文章の文法 | 文法 問題2–3: menyusun ★ dan tata bahasa wacana |
| 7 | 読解 · 内容理解（短文） | 読解 問題4: teks pendek, memo, email |
| 8 | 読解 · 内容理解（中文・長文） | 読解 問題5–6: esai & teks panjang, alasan, maksud penulis |
| 9 | 読解 · 情報検索 | 読解 問題7: iklan/brosur/pengumuman, syarat bertumpuk |
| 10 | 聴解 · 課題理解・ポイント理解 | 聴解 問題1–2: apa yang dilakukan sesudah ini, alasan/hal pokok |
| 11 | 聴解 · 概要理解・発話表現・即時応答 | 聴解 問題3–5 |
| 12 | 模擬試験 · ミニ模試 | Tes latihan mini lengkap + kunci + tabel konversi skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: bahasa Indonesia santai-jelas, "kamu". Jelaskan jebakan khas penutur Indonesia
  (bunyi panjang おう/おお, っ kecil, ら行, partikel は/が, ragam lisan yang dipendekkan).
- Materi ujian (kalimat, bacaan, naskah dengar): bahasa Jepang, buatan sendiri, setara N3. Jangan menyalin soal resmi atau buku lain.
- Perintah latihan berbahasa Jepang WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Pilihan jawaban ditulis seperti ujian aslinya: `(1) … (2) … (3) … (4) …` di dalam item, `"pilihan":["1","2","3","4"]`
  (即時応答 dan 発話表現: `["1","2","3"]`). Kata yang "digarisbawahi" di soal ditandai **tebal**.
- **Furigana** (`[漢字|かんじ]`, meta.ruby true): HANYA di kanji di atas level N3 (kira-kira kanji N2/N1) di bacaan dan contoh,
  dan di kolom kata dalam tabel kosakata. Kanji level N3 ke bawah di bacaan dibiarkan polos seperti ujian aslinya.
  Di item latihan 漢字読み/表記 JANGAN ada furigana pada kata yang diuji. Tanpa furigana di naskah `transkrip`.
- Naskah audio: penutur hanya `Man`, `Woman`, `Narrator`, `Speaker`. Baris tanpa speaker = penanda (`{"text":"**1番**"}`).
  Contoh di bagian strategi berjudul "Cuplikan: …". Naskah latihan di section "Naskah audio latihan".

## Sumber
- JLPT resmi — Test Sections & Number of Questions (N3): https://www.jlpt.jp/guideline/testsections.html ,
  https://www.jlpt.jp/guideline/pdf/n3.pdf (situs sedang pemeliharaan Des 2026; angka dicocokkan dengan potongan
  yang terindeks dan dengan "New JLPT Official Guide" https://www.jlpt.jp/reference/pdf/guidebook1e.pdf).
- JLPT resmi — pengumuman skor & batas lulus format baru (N3: 95; tiap bagian 19): https://jlpt.jp/e/topics/201008291283128850.html
- JLPT resmi — ringkasan hasil (skor per bagian 0–60, total 0–180): https://www.jlpt.jp/statistics/pdf/2025_2_9.pdf
- Japan Foundation — CEFR di rapor mulai Des 2025 (N3: 95–103 = A2, ≥104 = B1):
  https://www.jpf.go.jp/j/project/japanese/teach/tsushin/news/202601.html
- Tanggal ujian 2026 (5 Juli, 6 Desember): https://jlpt.jp/e/faq/
