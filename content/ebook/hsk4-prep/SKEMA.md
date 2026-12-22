# Skema unit modul HSK 4 Prep (content/ebook/hsk4-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs hsk4-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs hsk4-prep` — WAJIB 0 masalah, lalu
`node scripts/cek-latihan-ebook.mjs hsk4-prep`.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` dan unit `ielts-prep/` (testprep). Patokan ruby: `zh-a1/unit-01.json`.
Modul ini **mengikuti HSK 3.0** — format ujian HSK 1–6 baru yang dipakai di seluruh dunia sejak **13 Desember 2026**
(ujian format lama/2.0 terakhir 7 November 2026). Materi, kosakata, dan bentuk soal HSK 2.0 (100 soal, 听力 45 soal
dengan 判断对错, 书写 完成句子) TIDAK dipakai di modul ini.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- Nama resmi: 中文水平考试 HSK（四级）. Penyelenggara: 汉考国际 Chinese Testing International (CTI), di bawah
  中外语言交流合作中心. Dasarnya standar 《国际中文教育中文水平等级标准》(GF0025-2021) dan **《HSK考试大纲》**
  (terbit 2025-11, berlaku 2026-07). Tes kertas (纸笔考) maupun komputer (机网考).
- **70 soal, tiga bagian** (menurut 样卷 resmi HSK 3.0):
  - **一、听力 Listening — 32 soal, kira-kira 20 menit**, lalu **5 menit** memindahkan jawaban ke lembar jawab (tes kertas).
    Audio diputar **sekali**.
    - **第一部分 (soal 1–14)**: dialog pendek dua orang + satu pertanyaan; pilih A/B/C/D (pilihan tercetak, pertanyaan hanya didengar).
    - **第二部分 (soal 15–32)**: dialog lebih panjang dan teks monolog (pengumuman, cerita, penjelasan); sebagian rekaman diikuti satu
      pertanyaan, sebagian 2–3 pertanyaan (menurut contoh soal resmi). Pilih A/B/C/D.
  - **二、阅读 Reading — 32 soal, 30 menit**
    - **第一部分 (soal 33–42) 选词填空**: dua kelompok @5 soal — 5 kalimat lepas, lalu 5 dialog pendek A–B. Tiap kelompok punya
      **6 pilihan kata (A–F), satu di antaranya pengecoh** (其中一个选项为干扰项).
    - **第二部分 (soal 43–57)**: teks pendek dengan pertanyaan bertanda ★; teks 1 soal, lalu teks lebih panjang dengan 2–3 soal
      (mis. "这段话最可能出现在哪本杂志中？"). Pilih A/B/C/D.
    - **第三部分 (soal 58–64) 选句填空**: dua teks; di contoh resmi teks pertama 3 celah dengan 3 pilihan kalimat, teks kedua 4 celah
      dengan 4 pilihan. Tiap pilihan dipakai sekali.
  - **三、写作 Writing — 6 soal, 25 menit**
    - **第一部分 (soal 65–69) 看图，用词造句**: tiap soal satu gambar + satu kata; tulis satu kalimat yang memakai kata itu dan cocok dengan gambar.
    - **第二部分 (soal 70) 写短文**: tulis **tidak kurang dari 80 karakter** (不少于80字) tentang topik yang diberikan
      (contoh resmi: 介绍一下你最难忘的一次旅行).
- Total waktu: **kira-kira 85 menit**, termasuk 5 menit mengisi data diri (样卷); halaman resmi CTI menyebut durasi tes 80 menit.
- **Skor**: total **300**; **lulus = 180**. Laporan memuat skor 听力, 阅读, 写作 dan total. Hasil berlaku untuk keperluan studi
  2 tahun sejak tanggal tes. JANGAN menyebut batas lulus per bagian (tidak ada) atau bobot per soal (tidak diumumkan).
- **Kosakata HSK 3.0 level 4** (《HSK考试大纲》词汇大纲): **1.000 kata baru** di level 4; **kumulatif level 1–4 = 2.000 kata**
  (level 1: 300, level 2: 200, level 3: 500, level 4: 1.000). (Standar GF0025-2021 memakai hitungan lain, 3.245 kata
  kumulatif — JANGAN dipakai; modul ini mengikuti daftar ujian 2025.)
- **Hanzi**: 认读字 (dikenali) level 4 = **441 baru**, kumulatif **1.096**; 书写字 (harus bisa ditulis) level 4 = **150 baru**,
  kumulatif **400**.
- **Tata bahasa** (语法大纲 四级): 能愿动词 敢; 各/任何/此; 量词 场·顿·趟·棵·台·幅; 副词 十分/稍微/尤其/至少/仅仅/从来/赶紧/
  忽然/本来/往往/偶尔/故意/互相/却/也许/恐怕/竟然/究竟/到底/难道/千万/确实/只好/差点儿; 介词 由/随着/对于/与/作为/按照;
  连词 既然/甚至/不过/并且/不仅/另外/要是/因此/由于/而; 固定格式 在……方面、拿……来说、为了……而……、再也不/没……;
  补语 死了/厉害, 得了/不了; 反问句 难道……吗; 把字句 2; 被动 叫/让; 兼语句 使/让, 表扬/批评, 选……当/为;
  比较 A不如B, 跟……相比; 双重否定; 复句: 不是……而是、既……又、一方面……另一方面、首先……其次/然后、于是、甚至、
  不仅……还/而且、连……也/都……更、不是……就是、尽管……但是、然而、否则、要是……就、不管/无论……都、既然……就、
  （由于）……因此、……好……、即使……也、就是……也; 数: 来, 大约/左右/前后, 小数/分数/百分数/倍数.
- Lisan **HSK口语（四级）** adalah tes TERPISAH (5 soal, kira-kira 20 menit: 听后复述 2, 看图说话 1, 回答问题 2). Cukup
  disebut singkat; modul ini tidak membahasnya.
- **30 tugas komunikatif** level 4 (任务大纲) — dipakai sebagai sumber topik bacaan/naskah: orang, urusan sehari-hari, perasaan, makanan,
  transportasi, belanja, kesehatan, hobi & liburan, tempat tinggal, keluarga, belajar & kampus, pendidikan, pekerjaan, alam,
  lingkungan, teknologi, provinsi & suku di Tiongkok, ekonomi, fenomena sosial, seni, olahraga, kisah persahabatan, peribahasa,
  budaya kuliner, adat, tempat bersejarah, tokoh & peristiwa sejarah.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | LISTENING · 听力 第一部分 | Dialog pendek: menebak tempat, profesi, hubungan, kegiatan dari kata kunci |
| 2 | LISTENING · 听力 第一部分 | Jebakan dialog: ralat, sikap & nada, 反问句, angka-waktu-harga |
| 3 | LISTENING · 听力 第二部分 | Dialog panjang & teks pendek dengan satu soal |
| 4 | LISTENING · 听力 第二部分 | Teks monolog panjang dengan 2–3 soal: pengumuman, cerita, penjelasan |
| 5 | READING · 阅读 第一部分 | 选词填空 kalimat: kelas kata, kolokasi, membuang pengecoh |
| 6 | READING · 阅读 第一部分 | 选词填空 dialog: kata keterangan & kata sambung yang menentukan nada |
| 7 | READING · 阅读 第二部分 | Teks pendek ★ satu soal: parafrase & kata penanda |
| 8 | READING · 阅读 第二部分 | Teks panjang 2–3 soal: urutan, gagasan pokok, sumber teks |
| 9 | READING · 阅读 第三部分 | 选句填空: kohesi, kata sambung pasangan, subjek yang hilang |
| 10 | WRITING · 写作 第一部分 | 看图，用词造句 |
| 11 | WRITING · 写作 第二部分 | 写短文 80 字 ke atas |
| 12 | TES LATIHAN · 模拟测试 | Tes latihan mini lengkap + kunci + tabel konversi perkiraan |

## Bahasa, aksara, ruby
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"). Jelaskan kesalahan khas penutur Indonesia.
- Materi ujian (naskah dengar, bacaan, soal, pilihan, model jawaban): **Mandarin aksara sederhana**, buatan sendiri, setara HSK 4 3.0.
  Pakai kosakata level 1–4 (daftar di scratchpad `hsk1-4_vocab.tsv` bila ada); kata di atas level 4 hanya kalau dijelaskan.
- **Ruby** `[汉字|hànzì]` per KATA, pinyin bernada, ditulis seperti di `zh-a1` (pinyin kata majemuk digabung: `[认识|rènshi]`).
  HSK 4: pinyin HANYA di (a) tabel kosakata/pola, (b) pembahasan (saat mengutip kata kunci), (c) kata baru yang dijelaskan di paragraf
  strategi. **Bacaan, naskah transkrip, item latihan, pilihan jawaban: TANPA pinyin** — seperti ujian aslinya.
  Jangan me-ruby tanda baca. Ruby tidak boleh berisi `|`, `[`, `]` lain.
- Perintah latihan dalam bahasa Mandarin WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Markdown ringan `**tebal**`, `*miring*`. Titik tengah `·` langsung. Tanpa entitas HTML. Tanpa " / " di item latihan.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Mandarin Linguo secara umum (tanpa harga/tautan).
- Tiap unit 18–30 KB; 4–6 bagian (bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan/naskah → tugas terbuka/menilai diri).

## Naskah audio (`transkrip`)
- Tulis PERSIS `{"type": "transkrip", "title": "…", "lines": [...]}` (kunci `type` lalu `title` di baris yang sama).
- Penutur yang boleh: `Man`, `Woman`, `Narrator`, `Speaker` (teks monolog/kalimat lepas), `Model` (model jawaban dibacakan).
- Baris tanpa speaker = penanda yang dibacakan narator: `{"text":"**第1题**"}`. Pertanyaan soal dibacakan `Narrator`:
  `{"speaker":"Narrator","text":"问：女的是什么意思？"}`.
- Blok contoh di bagian strategi berjudul "Cuplikan: …" (tak ikut audio).
- Naskah latihan di section "Naskah audio latihan", dibuka paragraf: "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di
  bawah; naskah ini untuk memeriksa sesudahnya."
- Tanpa ruby di dalam transkrip. Unit 1–4 dan 12 WAJIB punya naskah audio latihan.

## Latihan
- Bentuk sama dengan PTE SKEMA: `prompt` (Mandarin + ` — Artinya: …`), `tipe: "isian"`, `pilihan`, `items` (tepat satu `____` per item).
- Pilihan ganda: `"第1题：（听录音）问：……？ (A) … (B) … (C) … (D) … ____"` atau, untuk listening, pilihan tercetak saja:
  `"1. (A) 地点 (B) 方式 (C) 时间 (D) 人员 ____"` dengan `"pilihan":["A","B","C","D"]`.
- 选词填空: kalimat dengan `____` di posisi celah; `"pilihan"` = huruf A–F, bank kata dicetak di `prompt` atau paragraf sebelum latihan;
  satu pengecoh tak terpakai; kunci huruf.
- 选句填空: teks dicetak sebagai `passage` di `sections` dengan celah （58）…; item = `"Celah (58): ____"`, pilihan A–D.
- Writing: latihan tertutup — pilih kalimat yang benar memakai kata yang diberikan (A–D), pilih kalimat tanpa kesalahan, susun
  kalimat lewat pilihan, menilai paragraf. Tugas menulis terbuka di `sections` + model jawaban di `pembahasan`.
- Per unit 3–5 latihan, total 15–22 item. Kunci tersebar merata. Jumlah potongan `answers[k]` = jumlah `items`.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` (kutip frasa sumber dengan *miring*, pinyin boleh di kata kunci), model jawaban untuk
tugas terbuka (dalam `kotak`), lalu `kotak` "Yang perlu dicatat" (2–3 poin).

## Sumber
- 《HSK考试大纲》中外语言交流合作中心, 2025-11 terbit, 2026-07 berlaku:
  https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf
- 样卷 resmi HSK 3.0 (HSK（四级）样卷 + 答案, HSK（四级）口语样卷), paket CTI:
  https://hsk-sample-1409982902.cos.ap-beijing.myqcloud.com/HSK3.0.zip
- Halaman HSK 4 di situs CTI (70 soal, 300/180, laporan skor): https://www.chinesetest.cn/HSK/4
- Pengumuman CTI: 3.0版HSK resmi mulai 13 Des 2026: https://x.com/HSKTestOfficial/status/2097633616931041329
- Ringkasan sekunder (dipakai hanya untuk cek silang): https://www.cnhsk.org/hsk , https://studycli.org/hsk/the-new-hsk/
