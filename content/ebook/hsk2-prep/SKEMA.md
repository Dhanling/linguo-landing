# Skema unit modul HSK 2 Prep (content/ebook/hsk2-prep) — mengikuti HSK 3.0

Modul ini dirakit `node scripts/build-ebook-pdf.mjs hsk2-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs hsk2-prep` — WAJIB 0 masalah.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` + unit `ielts-prep/unit-01.json` (Listening + transkrip),
`ielts-prep/unit-06.json` (Reading). Patokan ruby Mandarin: `zh-a1/unit-01.json`.
Bahan resmi yang sudah diunduh (teks polos, boleh dibaca):
`/private/tmp/claude-501/s/586364628711/scratchpad/hsk2dl/` — `kosakata-hsk1.txt` (300 kata level 1),
`kosakata-hsk2-baru.txt` (200 kata baru level 2), `grammar-hsk1.txt`, `grammar-hsk2.txt`, `shuxiezi-1-2.txt`
(99 aksara wajib-tulis HSK 1–2), `q9.png`…`q13.png` (gambar halaman contoh soal resmi HSK 2).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- HSK (汉语水平考试) level 1–6 memakai format **HSK 3.0** ("新版 HSK") untuk ujian resmi mulai **13 Desember 2026**
  (uji coba global sepanjang 2026). Dasarnya: standar *Chinese Proficiency Grading Standards for International Chinese
  Language Education* (GF0025-2021) dan **HSK 考试大纲** baru (terbit 2025-11, berlaku 2026-07) serta dokumen
  **新版 HSK（1-6级）考试结构与样题示例** (terbit 2025-12). Penerbit ujian: Chinese Testing International (汉考国际, CTI).
- Daftar bahasa yang berlaku untuk HSK 2 (HSK 3.0):
  - **Kosakata 500 kata**: 300 kata level 1 + **200 kata baru** level 2 (daftar resmi 词汇大纲, nomor 301–500).
    JANGAN menulis "772 kata" atau "1.272 kata" — itu angka standar GF0025 tingkat 2, bukan daftar ujian baru.
  - **Aksara baca (认读字)**: 246 aksara level 1 + 119 aksara baru level 2.
  - **Aksara tulis (书写字) HSK 1–2: 99 aksara** — jawaban Writing Part 2 dan aksara di Writing Part 1 HANYA dari daftar ini
    (`shuxiezi-1-2.txt`).
  - Tata bahasa: daftar 语法大纲 HSK 2 (`grammar-hsk2.txt`) di atas HSK 1 (`grammar-hsk1.txt`).
- Struktur ujian HSK 2 (dari 考试结构 resmi): **60 soal, kira-kira 60 menit** (termasuk mengisi data diri dan lembar
  jawaban; jadwal uji coba 2026 mencantumkan 55 menit — tulis "sekitar 55–60 menit" kalau perlu menyebut). Tanpa tes lisan.
  | Bagian | Part | Nomor | Bentuk soal |
  |---|---|---|---|
  | 听力 Listening (25 soal, ± 17 menit) | 第一部分 | 1–5 | dengar satu kalimat → pilih satu dari 3 gambar A/B/C |
  | | 第二部分 | 6–15 | dengar dialog pendek → cocokkan dengan gambar A–F (dua set × 5 soal) |
  | | 第三部分 | 16–25 | dengar dialog + pertanyaan "问：…" → pilih jawaban A/B/C (tercetak hanzi + pinyin) |
  | 阅读 Reading (25 soal, 25 menit) | 第一部分 | 26–30 | baca kalimat → cocokkan dengan gambar A–F |
  | | 第二部分 | 31–35 | isi kurung ( ) dengan kata dari bank A–F |
  | | 第三部分 | 36–45 | pasangkan kalimat dengan tanggapan/jawabannya dari A–F (dua set × 5 soal) |
  | | 第四部分 | 46–50 | baca 1–2 kalimat → lengkapi pernyataan ★ (kesimpulan) dengan A/B/C |
  | 书写 Writing (10 soal, 10 menit) | 第一部分 | 51–55 | aksara yang belum lengkap (diberi pinyin) → pilih komponen yang hilang dari A–F (contoh resmi: 亻 + 十 → 什么) |
  | | 第二部分 | 56–60 | kalimat ber-pinyin dengan satu kurung kosong → TULIS aksaranya (contoh resmi: 你想喝（chá）还是喝咖啡？ → 茶) |
- Di contoh soal resmi, teks Reading dan pilihan jawaban Listening Part 3 / Reading Part 4 **dicetak dengan pinyin** di
  atas hanzi. Audio Listening HSK 2 diputar **dua kali** — TULIS "menurut kebiasaan HSK level dasar, tiap rekaman diputar
  dua kali" (format lama begitu; belum kami temukan di dokumen 3.0 — jangan menulisnya sebagai aturan pasti tanpa
  "biasanya").
- Skor & batas lulus format 3.0: **belum diumumkan rinci di dokumen yang kami pegang.** Format lama (HSK 2.0) memakai
  skor 200 (Listening 100 + Reading 100) dengan lulus 120. Kalau perlu menyebut, tulis: "di format lama lulus = 120 dari
  200 (60%); untuk format 3.0 pakai patokan aman **minimal 60% benar di tiap bagian** dan cek rincian skor di laporan
  hasil resmi". Laporan skor berlaku 2 tahun.
- Ujian ada versi kertas (PBT) dan komputer (iBT). Di iBT, Writing Part 2 diketik dengan pinyin lalu memilih aksara —
  sebut saja "di versi komputer kamu mengetik pinyin lalu memilih aksara yang benar; di versi kertas kamu menulis tangan".

## Daftar unit (10) — JANGAN mengubah `skill`
| No | `skill` | Isi |
|---|---|---|
| 1 | KOSAKATA · 词汇 HSK 2 | 200 kata baru per tema (tabel 汉字+pinyin ruby · pinyin · arti) + kata HSK 1 yang paling sering muncul; kata bantu bilangan |
| 2 | TATA BAHASA · 语法 HSK 2 | pola wajib: 比/没有…那么, 过, 着, 得 (状态补语), 是…的, 虽然…但是, 因为…所以, 还是 (pilihan & 还是…吧), 别, 快要/要…了, 一…就, 让/请/叫, 补语 hasil & arah, 地, 已经/正/有时 |
| 3 | LISTENING · 听力 第一、二部分 | kalimat → 3 gambar; dialog → 6 gambar |
| 4 | LISTENING · 听力 第三部分 | dialog + pertanyaan → A/B/C |
| 5 | READING · 阅读 第一、二部分 | kalimat → gambar; bank kata |
| 6 | READING · 阅读 第三部分 | pasangan kalimat–tanggapan |
| 7 | READING · 阅读 第四部分 | ★ kesimpulan |
| 8 | WRITING · 书写 第一部分 | komponen aksara (部首) |
| 9 | WRITING · 书写 第二部分 | menulis aksara dari pinyin |
| 10 | TES LATIHAN MINI · 模拟测试 | semua bagian skala kecil + kunci + konversi perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, langsung ke inti.
  Jelaskan apa yang dinilai, jebakan khas, kesalahan khas penutur Indonesia (nada, 不/没, 的/得/地, urutan keterangan waktu).
- Materi ujian: **Mandarin sederhana** HANYA dari kosakata HSK 1–2 (500 kata) + nama orang (王明, 李月, 小张, 大卫…).
  Sesekali satu kata di luar daftar boleh kalau ada gambarnya/terjemahannya, tapi hindari. Semua soal buatan sendiri.
- **Ruby**: pinyin bernada di atas SEMUA hanzi di bacaan, dialog contoh, tabel kosakata, contoh kalimat, dan item latihan,
  sintaks `[汉字|hànzì]` per kata (bukan per aksara), tanda baca di luar kurung: `[我|Wǒ][喜欢|xǐhuan][喝|hē][茶|chá]。`
  Huruf kapital di awal kalimat & nama diri. Perubahan nada 一 dan 不 DITULIS sesuai ucapan (bú shì, yíxià, yìqǐ, bú tài) —
  persis gaya contoh resmi; perubahan nada ketiga tidak ditulis. Nada netral tanpa tanda (xièxie, péngyou, zhe, le, de).
  Pinyin mengikuti daftar resmi: 一会儿 yíhuìr, 不客气 bú kèqi, 有意思 yǒu yìsi, 没意思 méi yìsi, 为什么 wèi shénme,
  意思 yìsi, 知道 zhīdào, 东西 dōngxi, 地方 dìfang, 时候 shíhou, 告诉 gàosu, 舒服 shūfu, 事情 shìqing, 眼睛 yǎnjing.
- **Naskah audio (`transkrip`)**: hanzi TANPA ruby. Penutur HANYA `Man`, `Woman`, `Narrator`, `Speaker` (kalimat lepas),
  `Model`. Pertanyaan "问：…" diucapkan `Narrator`. Baris tanpa speaker = penanda: `{"text":"**第一题**"}`.
  Blok contoh di bagian strategi berjudul "Cuplikan: …". Tulis `{"type": "transkrip", "title": "…", "lines": [` dengan
  `"type"` lalu `"title"` di baris yang sama. Naskah audio latihan di section "Naskah audio latihan" yang dibuka paragraf
  "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya."
  Kalau perlu cara baca naskah, cetak di tabel pembahasan.
- **Gambar**: buku tak memakai foto. Pilihan bergambar ditulis sebagai deskripsi berbahasa Indonesia, mis.
  `(A) gambar: laki-laki naik bus (B) gambar: perempuan naik taksi (C) gambar: anak berjalan kaki`.
  Untuk set A–F (Listening Part 2, Reading Part 1) cetak dulu `tabel` head `["Gambar","Isi gambar"]` di `sections`
  (section latihan), lalu item hanya merujuk. Deskripsi gambar harus cukup jelas agar hanya satu jawaban benar, dan
  jangan menulis kata Mandarin kunci di deskripsi (jangan bocorkan jawaban).
- Perintah latihan ditulis Mandarin + Indonesia: `"第一部分：听句子，选择对应的图片。 — Artinya: dengarkan kalimat, pilih gambar yang sesuai."`
  (bila perintah berbahasa Indonesia saja, tak perlu "Artinya").
- Markdown ringan `**tebal**`, `*miring*`; `·` ditulis langsung; tanpa entitas HTML; tanpa " / " di item latihan.
- Ukuran tiap unit **18–30 KB**; 4–6 section; 3–5 latihan; total **15–22 item** per unit.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Mandarin Linguo secara umum, tanpa harga/tautan.

## Bentuk berkas `unit-NN.json`
Sama persis dengan SKEMA PTE: `jenis:"testprep"`, `skill`, `title`, `title_target` (Mandarin, boleh ruby),
`goal`, `bekal` (3), `sections`, `exercises`, `answers` (satu string per latihan, kunci dipisah " — "), `pembahasan`.
Jenis blok: p, sub, list, kotak, tabel, passage, transkrip (lihat PTE). Indentasi 1 spasi.

## Latihan
- Tiap item tepat SATU `____`. Pilihan ganda: opsi di dalam item, `"pilihan":["A","B","C"]` (atau A–F), kunci huruf.
- Bank kata (Reading Part 2): `"pilihan"` = huruf A–F; bank dicetak sebagai `tabel` di section latihan (bukan di item),
  item berisi kalimat dengan `____` di posisi kurung; kunci huruf.
- Writing Part 2: item `"[你|Nǐ][想|xiǎng][喝|hē] ____（chá）[还是|háishi][喝|hē][咖啡|kāfēi]？"`, tanpa `pilihan`,
  kunci = SATU aksara dari daftar 99 书写字. Pastikan hanya satu aksara yang sah.
- Writing Part 1: item `"(shénme) 亻＋？ → [什]么 ____"`-semacamnya; tulis jelas aksara target + pinyin + bagian yang ada;
  `"pilihan":["A","B","C","D","E","F"]`, bank komponen dicetak di section. Kunci huruf.
- Sebar kunci merata; pengecoh bermutu (kata yang terdengar di audio tapi bukan jawaban, gambar yang mirip, dsb.).
- Jumlah potongan `answers[k]` = jumlah `items` di `exercises[k]`.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` (kutip frasa sumber dengan *miring*, boleh beruby), lalu `kotak`
"Yang perlu dicatat" (2–3 poin).

## Sumber
- 新版 HSK（1-6级）考试结构与样题示例 (汉考国际, 2025-12) — tautan dari https://www.chinesetest.cn/news/51336883
- HSK 考试大纲 (中外语言交流合作中心, 2025-11, berlaku 2026-07):
  https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf
- Jadwal uji coba 2026 (durasi HSK 2: 55 menit, tanpa lisan): https://www.chinesetest.cn/notice
- Tanggal berlaku global 13 Des 2026 (mengutip CTI): https://confucius.aueb.gr/en/exams/sk-exam ·
  https://mandarintemple.com/guide/hsk-guides/guide-to-taking-the-hsk-2
- Skor format lama (200/120): https://download.chinesetest.cn/newhsk-site/Syllabus/H2_DG.pdf
