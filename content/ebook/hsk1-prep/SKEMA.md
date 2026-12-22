# Skema unit modul HSK 1 Prep (content/ebook/hsk1-prep) — mengikuti HSK 3.0

Dirakit dengan `node scripts/build-ebook-cover.mjs hsk1-prep` → `node scripts/build-ebook-pdf.mjs hsk1-prep` →
`node scripts/cek-latihan-ebook.mjs hsk1-prep`. Pemeriksa: `node scripts/cek-unit-ebook.mjs hsk1-prep` (WAJIB 0 masalah).
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` (blok, latihan, pembahasan) — semua aturannya berlaku kecuali yang khusus PTE.

**Cara berkas unit dibuat:** unit ditulis sebagai hanzi polos di sumber `.mjs`, lalu skrip pembubuh ruby memberi pinyin per kata
(`[汉字|hànzì]`) dari daftar kata resmi HSK 1 + kamus tambahan (sandhi 一/不 dan 里 netral ditangani otomatis; `⟦…⟧` = jangan diberi ruby).
Sumber & skrip ada di scratchpad sesi pembuatan (`hsk1b/`); kalau mengedit langsung JSON-nya, tulis ruby secara manual dengan pola yang sama.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit)
- HSK 1–6 memakai **HSK 3.0** untuk ujian resmi mulai **13 Desember 2026** (uji coba global 31 Januari 2026; ujian 2.0 terakhir
  menurut kalender CTI 7 November 2026). Dasar: standar GF0025-2021 + **HSK 考试大纲** (terbit 2025-11, berlaku 2026-07) +
  **新版 HSK（1-6级）考试结构与样题示例** (terbit 2025-12). Penyelenggara: Chinese Testing International (汉考国际/CTI).
  Bentuk kertas atau internet-based, tergantung pusat tes.
- Struktur HSK 1 (dokumen 考试结构 + 样卷 resmi): **40 soal, ± 40 menit** termasuk 5 menit isi data diri; tanpa menulis, tanpa lisan.
  | Bagian | Nomor | Bentuk | Waktu |
  |---|---|---|---|
  | 听力 第一部分 | 1–5 | 听短语，选择正确图片 — frasa → 1 dari 3 gambar A/B/C | Listening 20 soal, ± 12 menit |
  | 听力 第二部分 | 6–10 | 听问题，选择正确回答 — pertanyaan → 1 dari 3 jawaban tercetak (hanzi+pinyin) | |
  | 听力 第三部分 | 11–15 | 听对话，选择最匹配的图片 — dialog 2 baris → gambar A–F (1 contoh, tiap gambar dipakai sekali) | |
  | 听力 第四部分 | 16–20 | 听句子和问题，选择正确答案 — kalimat + 问：… → A/B/C | |
  | 阅读 第一部分 | 21–25 | kalimat → gambar A–F (1 contoh) | Reading 20 soal, 20 menit |
  | 阅读 第二部分 | 26–30 | pertanyaan → jawaban A–F (1 contoh) | |
  | 阅读 第三部分 | 31–35 | isi ( ) dari bank kata A–F (1 contoh; sebagian berbentuk dialog A/B) | |
  | 阅读 第四部分 | 36–40 | 1–2 kalimat → ★ pertanyaan/pernyataan → A/B/C | |
  - Sesudah Listening (ujian kertas) ada **3 menit** mengisi lembar jawaban.
  - Audio sampel resmi: **每题听两次** — tiap soal diputar dua kali (di 第二部分 putaran kedua oleh penutur lain;
    di 第四部分 pertanyaan dibacakan narator).
  - Soal Reading & pilihan Listening dicetak **dengan pinyin**.
- Bahasa: **300 kata** (词汇大纲 HSK 1), **246 aksara baca** (认读字), tata bahasa 语法大纲 HSK 1. Format lama: 150 kata.
- Skor: format lama 200 (Listening 100 + Reading 100), lulus 120. Rincian skor HSK 1 versi 3.0 **belum kami temukan di dokumen resmi** —
  tulis "di format lama … ; patokan aman minimal 60% benar per bagian". Laporan skor berlaku 2 tahun.
- Perubahan dari format lama yang boleh disebut: kosakata 150 → 300; soal benar-salah bergambar (√ ×) hilang; Listening 第二部分
  kini tanya→jawab; Reading 第四部分 baru; waktu Listening ± 15 → ± 12 menit, Reading 17 → 20 menit.

## Daftar unit (10) — urutan = urutan ujian
| No | `skill` | Isi |
|---|---|---|
| 1 | BAHASA INTI · 词汇 KOSAKATA | 300 kata per tema, angka/harga/jam, kata bantu bilangan, pasangan tertukar (+ audio angka) |
| 2 | BAHASA INTI · 语法 POLA KALIMAT | 是/有/在, 4 cara bertanya, urutan kata, 了, 在…呢, 会/能/想/要 |
| 3 | LISTENING · 听力 第一部分 | frasa → gambar |
| 4 | LISTENING · 听力 第二部分 | pertanyaan → jawaban |
| 5 | LISTENING · 听力 第三部分 | dialog → gambar A–F |
| 6 | LISTENING · 听力 第四部分 | kalimat + pertanyaan |
| 7 | READING · 阅读 第一、二部分 | kalimat → gambar, tanya → jawab |
| 8 | READING · 阅读 第三部分 | 选词填空 |
| 9 | READING · 阅读 第四部分 | baca + ★ |
| 10 | TES LATIHAN · 模拟测试 MINI | 22 soal semua bagian + konversi skor perkiraan |

## Aturan bahasa
- Pengantar/strategi/pembahasan bahasa Indonesia ("kamu"). Materi ujian bahasa Mandarin aksara sederhana, buatan sendiri, kosakata
  dibatasi ke daftar HSK 1 (nama orang/tempat boleh). Tidak menyalin soal 样卷 resmi.
- Pinyin di atas SEMUA hanzi (ruby per kata, bernada, sandhi 一/不 ditandai seperti 样卷 resmi). Tabel kosakata: kolom hanzi tanpa ruby +
  kolom pinyin. Naskah `transkrip` tanpa ruby; penutur hanya `Man`, `Woman`, `Narrator`, `Speaker`; penanda `{"text":"**第一题**"}`.
- Gambar ujian diganti deskripsi berbahasa Indonesia ("Gambar B: …").
- Semua latihan pilihan berhuruf (kunci huruf), perintah berbahasa Mandarin disusul ` — Artinya: `.
- Tidak menyebut "Simulasi" Linguo; kelas Private Linguo boleh disebut umum.

## Sumber
- 考试大纲 HSK 3.0 (kosakata, aksara, tata bahasa, topik): https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf
- 样卷 resmi HSK 3.0 (PDF + audio; struktur, instruksi, "每题听两次"): https://hsk-sample-1409982902.cos.ap-beijing.myqcloud.com/HSK3.0.zip
- 新版 HSK（1-6级）考试结构与样题示例 & halaman resmi HSK 3.0: https://www.chinesetest.cn/news/51336883
- Uji coba 31 Jan 2026, kertas & internet-based, skor berlaku 2 tahun: https://english.beijing.gov.cn/studyinginbeijing/news/202512/t20251222_4355931.html
- Tanggal resmi 13 Des 2026 (pengumuman CTI): https://x.com/HSKTestOfficial/status/2097633616931041329
- Skor format lama (200/120): https://download.chinesetest.cn/newhsk-site/Syllabus/H2_DG.pdf (pola sama untuk HSK 1 lama)
