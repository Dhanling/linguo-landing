# Skema unit modul HSK 3 Prep (content/ebook/hsk3-prep) — Mengikuti HSK 3.0

Dirakit dengan `node scripts/build-ebook-cover.mjs hsk3-prep` lalu `node scripts/build-ebook-pdf.mjs hsk3-prep`
(dari root repo linguo-landing). Periksa dengan `node scripts/cek-unit-ebook.mjs hsk3-prep` dan
`node scripts/cek-latihan-ebook.mjs hsk3-prep` — WAJIB 0 masalah.
Bentuk berkas, jenis blok, dan aturan latihan sama dengan `content/ebook/pte-prep/SKEMA.md` (baca dulu); di bawah ini
hanya yang khusus HSK 3.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **HSK 3.0.** Mulai sesi reguler **13 Desember 2026**, HSK 1–6 memakai format baru yang mengikuti standar
  GF0025-2021 《国际中文教育中文水平等级标准》 dan 《中文水平考试 HSK 考试大纲》 (terbit 2025-11, berlaku 2026-07).
  Sesi reguler HSK 2.0 terakhir: 7 November 2026. Buku ini TIDAK memakai format/daftar kata HSK 2.0.
- **Struktur HSK 3 (menurut 《新版HSK（1-6级）考试结构与样题示例》, 汉考国际, 2025-12):** total **70 soal, ± 83 menit**
  (sudah termasuk waktu mengisi data diri dan lembar jawaban).
  - **听力 Listening — 30 soal, ± 23 menit**
    - 第一部分 (soal 1–10): dialog pendek → pilih **gambar** yang cocok (A–F).
    - 第二部分 (soal 11–20): 11–15 dialog **dua kalimat** + pertanyaan; 16–20 dialog **empat kalimat** + pertanyaan; 3 pilihan (A/B/C) tercetak.
    - 第三部分 (soal 21–30): satu penutur bicara (paragraf pendek) + pertanyaan; 3 pilihan.
  - **阅读 Reading — 30 soal, 30 menit**
    - 第一部分 (soal 31–40): **mencocokkan kalimat** — tiap kalimat dicari pasangannya (pertanyaan ↔ jawaban, sebab ↔ akibat) dari A–F.
    - 第二部分 (soal 41–50): **mengisi celah** dengan kata dari bank A–F; 41–45 kalimat tunggal, 46–50 dialog A/B.
    - 第三部分 (soal 51–60): **memahami teks** — 51–56 teks pendek dengan satu pertanyaan (★), 57–60 teks lebih panjang dengan dua pertanyaan; 3 pilihan.
  - **书写 Writing — 10 soal, 20 menit**
    - 第一部分 (soal 61–65): **menulis hanzi** yang pinyinnya dicetak di atas kurung dalam kalimat.
    - 第二部分 (soal 66–70): **melihat gambar + satu kata**, lalu menulis satu kalimat memakai kata itu (contoh resmi: gambar pemain bulu tangkis + 羽毛球 → 她每周末都去打羽毛球。).
- Jumlah putar audio: di HSK 2.0 tiap rekaman HSK 3 diputar **dua kali**. Contoh soal resmi 3.0 tidak menyebutkannya —
  modul menyuruh siswa berlatih dengan **sekali dengar** dan mendengarkan petunjuk di awal tes. Jangan menulis angka pasti.
- **Skor:** di HSK 2.0, tiap bagian bernilai 100 (total 300) dan batas lulus HSK 3 adalah **180**. Untuk format 3.0 kami belum
  menemukan pengumuman resmi yang mengubahnya. Tulis "patokan selama ini 180 dari 300; periksa laporan skor/situs resmi" — jangan
  menyatakannya sebagai aturan 3.0 yang pasti.
- Tes bicara (HSKK) terpisah dari HSK dan tidak dibahas di buku ini.
- **Daftar resmi (dari 《HSK 考试大纲》 2025):**
  - Kosakata HSK 3: **500 kata baru** (nomor 501–1000) → kumulatif **1.000 kata** (HSK 1: 300, HSK 2: 200).
  - Aksara 认读字 (dikenali): HSK 3 menambah **284** aksara (HSK 1: 246, HSK 2: 125).
  - Aksara 书写字 (harus bisa ditulis): daftar HSK 3 memuat **150** aksara — ini yang diuji di 书写 第一部分.
  - Tata bahasa HSK 3 (antara lain): 把字句, 被动句, 比较句 (更/还, 跟……一样, 不比), 结果补语 到/住/走/上, 趋向补语 引申 (出/起/下, 起来, 下去), 可能补语 (得/不),
    程度补语 (得很, 极了/坏了), 重动句, 存现句, 是……的 (sikap), 复句 不但……而且／只有……才／只要……就／如果……就／虽然……可是／为了／先……再,
    副词 才/就/又/总/刚/一直/终于/其实/几乎/大概/好像, 能愿动词 需要/该/应该/愿意/得 (děi), 量词 把/双/张/种/层/封/页/辆/节/段/句/遍/回/口/声.
- Pinyin: modul memakai pinyin persis seperti 词汇大纲 2025 (mis. 照顾 zhàogù, 聪明 cōngmíng, 学生 xuéshēng) dan menandai perubahan nada 一/不.

## Daftar unit (12) — `skill` jangan diubah; urutan = urutan tes, lalu bahasa, lalu tes mini
| No | `skill` | Isi |
|---|---|---|
| 1 | LISTENING · 听力 第一部分 | dialog → gambar (1–10) |
| 2 | LISTENING · 听力 第二部分 | dialog 2 kalimat & 4 kalimat + pertanyaan (11–20) |
| 3 | LISTENING · 听力 第三部分 | paragraf satu penutur (21–30) |
| 4 | READING · 阅读 第一部分 | mencocokkan kalimat (31–40) |
| 5 | READING · 阅读 第二部分 | isi celah dari bank kata (41–50) |
| 6 | READING · 阅读 第三部分 | memahami teks ★ (51–60) |
| 7 | WRITING · 书写 第一部分 | menulis hanzi dari pinyin (61–65) |
| 8 | WRITING · 书写 第二部分 | gambar + kata → kalimat (66–70) |
| 9 | VOCABULARY · 词汇 量词与副词 | kata penggolong, adverbia, kata mirip HSK 3 |
| 10 | GRAMMAR · 语法 把字句与被字句 | 把, 被, 结果/趋向补语 di dalamnya |
| 11 | GRAMMAR · 语法 比较句与复句 | 比较句, 复句, 补语 lain |
| 12 | MINI TEST · 模拟小测 | tes mini semua bagian + konversi skor perkiraan |

## Bahasa, ruby, audio
- Pengantar/strategi/pembahasan: bahasa Indonesia santai ("kamu"). Materi tes: Mandarin sederhana HSK 1–3 (kata di luar daftar HSK 1–3 hanya
  nama diri/tempat; kalau terpaksa, beri arti).
- `meta.ruby: true`. Pinyin per kata di atas SEMUA hanzi di bacaan, dialog, tabel, contoh, item latihan — dibangkitkan skrip dari hanzi polos,
  lalu diperiksa mata (polifon 得/过/还/长/地/着/为/行/只). Ruby TIDAK dipakai di: naskah `transkrip`, item 书写 第一部分 (menguji hanzi),
  judul (title).
- `transkrip`: penutur hanya `Man`, `Woman`, `Narrator` (pertanyaan "问：…" dan paragraf 第三部分), `Speaker`, `Model`. Penanda nomor
  `{"text":"**第十一题**"}`. Contoh di bagian strategi berjudul "Cuplikan: …". Naskah latihan di section "Naskah audio latihan".
- Gambar 听力 第一部分 & 书写 第二部分 dideskripsikan dalam tabel (Gambar A–F + deskripsi Indonesia), bukan foto.
- Latihan: pilihan ganda kunci huruf; 书写 第一部分 isian satu hanzi/kata. 15–22 item per unit, 3–5 latihan, kunci tersebar merata.

## Sumber
- 汉考国际《新版HSK（1-6级）考试结构与样题示例》2025-12 (salinan Konfuzius-Institut Heidelberg):
  https://s3.eu-central-1.amazonaws.com/konfuzius-institut-heidelberg.de/wp-content/uploads/2026/02/19110129/%E6%96%B0%E7%89%88HSK%EF%BC%881-6%E7%BA%A7%EF%BC%89%E8%80%83%E8%AF%95%E7%BB%93%E6%9E%84%E4%B8%8E%E6%A0%B7%E9%A2%98%E7%A4%BA%E4%BE%8B.pdf
- 中外语言交流合作中心《中文水平考试 HSK 考试大纲》2025-11: https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf
- Pendaftaran HSK 3.0 dibuka (Beijing, 22 Des 2025): https://english.beijing.gov.cn/studyinginbeijing/news/202512/t20251222_4355931.html
- Uji coba 3.0 sejak 31 Jan 2026 & tes contoh resmi: https://edu.sh.gov.cn/study_en_hsk/20260107/5292266eca744a959c1db43237fbc185.html
- Jadwal peralihan (2.0 terakhir 7 Nov 2026, 3.0 mulai 13 Des 2026) — sumber sekunder, cocok dengan brief Linguo: https://studycli.org/hsk/the-new-hsk
- Skor HSK 2.0 (300/180) — aturan lama, belum ada pengganti resmi yang kami temukan: https://kpfu.ru/docs/F949543134/HSK____.pdf
