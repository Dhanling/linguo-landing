# Skema unit modul HSK 7–9 Prep (content/ebook/hsk79-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs hsk79-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs hsk79-prep` — WAJIB 0 masalah, lalu
`node scripts/cek-latihan-ebook.mjs hsk79-prep`.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md`, unit `ielts-prep/` (testprep), dan modul kembaran `hsk4-prep/`.
Modul ini **mengikuti HSK 3.0**: 《HSK考试大纲》(terbit 2025-11, berlaku 2026-07) dan **样卷 resmi HSK（七—九级）** dari paket
HSK 3.0 CTI. Buku latihan HSK 7–9 versi uji awal (sejak 2022, 98 soal dengan susunan berbeda) TIDAK dijadikan patokan.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- Nama resmi: 中文水平考试 HSK（七—九级）. Penyelenggara: 汉考国际 Chinese Testing International (CTI), di bawah
  中外语言交流合作中心. **Satu ujian untuk tiga tingkat**: hasilnya menentukan apakah peserta mencapai 七级, 八级, 九级,
  atau belum mencapai 七级. Lima keterampilan diuji sekaligus: dengar, baca, tulis, terjemah, bicara.
- **91 soal, lima bagian, kira-kira 200 menit** (menurut 样卷 resmi, halaman 注意):
  - **一、听力 — 40 soal, kira-kira 33 menit.** Audio diputar sekali.
    - **第一部分 (1–10)**: dengar berita/laporan (di 样卷: dua rekaman @5 soal); tiap pernyataan dinilai
      **√ 符合原文 · × 不符合原文 · 〇 原文没提到**.
    - **第二部分 (11–22)**: dialog panjang/wawancara (di 样卷: dua rekaman @6 soal). Campuran pilihan ganda A–D dan
      **填空** (melengkapi kalimat dengan kata/frasa dari rekaman, mis. 激光, 缺陷, 三辆卡车).
    - **第三部分 (23–40)**: monolog — ceramah, kuliah, pidato (di 样卷: tiga rekaman @6 soal). Pilihan ganda + 填空.
  - **二、阅读 — 40 soal, 50 menit.**
    - **第一部分 (41–61)**: tiga teks panjang @7 soal pilihan ganda A–D: kata yang cocok di celah (根据上下文……最适合填入的词语),
      makna 画线词语/句子, detail, fungsi contoh, gagasan paragraf, sikap penulis, dan soal kombinasi ①②③④.
    - **第二部分 (62–66)**: **排序** — 7 paragraf acak A–G; **satu paragraf pengecoh harus dibuang** dan **satu paragraf bergaris
      sudah tetap posisinya**; isi 5 posisi.
    - **第三部分 (67–80)**: dua teks @7 soal **jawaban singkat maksimal 10 karakter** (答案要控制在十个字以内), termasuk soal
      membaca gambar/diagram dan mengisi kata di celah teks.
  - **三、写作 — 2 soal, 55 menit.**
    - **第一部分 (81)**: deskripsi dan analisis grafik, **tidak kurang dari 200 karakter, 15 menit**.
    - **第二部分 (82)**: karangan argumentasi bertopik (话题作文), **tidak kurang dari 600 karakter, 40 menit**
      (样卷: kutipan 《论语》 "己所不欲，勿施于人", setuju atau tidak).
  - **四、翻译 — 4 soal, kira-kira 42 menit.**
    - **第一部分 (83–84) 笔译**: dua teks bahasa asing diterjemahkan tertulis ke bahasa Mandarin, **35 menit** untuk keduanya
      (di 样卷 teks sumbernya bahasa Inggris, ± 120 dan ± 250 kata).
    - **第二部分 (85–86) 口译**: teks tercetak bahasa asing diterjemahkan secara lisan ke Mandarin, **2 menit** per soal.
  - **五、口语 — 5 soal, kira-kira 20 menit.**
    - **第一部分 (87) 应用读说**: membaca bahan praktis (jadwal, aturan) lalu berbicara sesuai peran, **3 menit**.
    - **第二部分 (88–90) 听材料回答问题**: dengar materi, jawab: 88 dan 89 **30 detik**, 90 **2 menit**.
    - **第三部分 (91) 观点表达**: menyatakan dan mempertahankan pendapat, **3 menit**.
  - Waktu persiapan untuk soal bicara/口译 TIDAK tercetak di 样卷 — jangan menulis angkanya; tulis "ikuti petunjuk di layar".
- **Skor**: laporan memuat skor tiap bagian dan total; kelulusan berupa **tingkat** (七级/八级/九级). CTI **tidak** mencantumkan
  skala skor dan batas tingkat di 样卷 maupun 大纲 — JANGAN menulis angka skor total atau batas tingkat (mis. "500", "300 = 九级").
  Tabel konversi di unit 14 dan lampiran berupa **persentase perkiraan** dan ditandai "perkiraan".
- **Bahan bahasa (《HSK考试大纲》 2025)**:
  - **Kosakata**: level 7–9 = **5.600 kata baru** (no. 5401–11000 di 词汇大纲); **kumulatif level 1–9 = 11.000 kata**
    (level 5: 1.600 baru, kumulatif 3.600; level 6: 1.800 baru, kumulatif 5.400).
  - **Hanzi**: 认读字 level 7–9 = **1.148 karakter baru**; 书写字 level 7–9 = **500 karakter baru**.
  - **Tata bahasa** (语法大纲 七—九级): prefiks/sufiks semu 后—/亲—, —观/—界/—然/—坛/—制; kata kerja 并非/予以/有所/可谓/
    免不了/恨不得/巴不得; kata ganti 彼/兹/何/若干; kata ukur 幢/则/宗/枚/缕/截; kata keterangan 颇/愈加/越发/尤为/皆/均/唯独/
    无非/届时/随即/历来/向来/屡屡/相继/擅自/毅然/竭力/逐一/势必/务必/未免/终究/索性/何尝/何苦/乃; kata depan 本着/基于/鉴于/
    依/经; kata sambung 况且/免得/倘若/以防/加之/乃至/且; partikel 罢了/也罢/矣; empat-karakter 不A而B/无A不B/连A带B/自A自B;
    penanda wacana 话说回来/归根到底/综上所述/简而言之/退一步说; bingkai 视……而定/因……而……/莫过于/不亚于/仅次于/
    无非……罢了/值此……之际/（在）……之余/谈何……; 比较 A+形容词+于/过+B; 复句 所谓……就是、与其……宁可、别看……、
    虽说……但、无论……与否、凡……均、假若/倘若……、幸亏……不然、纵然……也、以至于、……尚且……何况、别说……都、
    为……起见、以……、非得……才、任……也; 多重复句; 语段 (urutan waktu/ruang/logika, 承前省略/蒙后省略).
- **Topik** (话题大纲 + 任务大纲 七—九级): tiga ranah — **kehidupan & sosial, kerja & profesi, pendidikan & akademik**:
  hubungan antarpribadi, kuliner & budaya makan, arsitektur & komunitas, pariwisata, kesehatan & etika medis, olahraga,
  kondisi & budaya Tiongkok, hukum & hak konsumen, sastra & seni, media & hak cipta, ekonomi & perdagangan, sains & teknologi
  (AI, antariksa, bioteknologi), isu global (warisan dunia, lingkungan, kesehatan publik), demografi & penuaan, pendidikan.
  Tugas tiap topik dideskripsikan dalam tiga dimensi: **理解、表达、翻译**.

## Daftar unit (14) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | LISTENING · 听力 第一部分 | Berita: √ × 〇 — membedakan "salah" dari "tidak disebut" |
| 2 | LISTENING · 听力 第二部分 | Dialog panjang & wawancara: negosiasi, sikap, pilihan ganda + 填空 |
| 3 | LISTENING · 听力 第三部分 | Ceramah & kuliah: struktur, gagasan pokok, 填空 kata kunci |
| 4 | READING · 阅读 第一部分 | Teks panjang I: kata di celah, 画线词语 (成语/文言), makna dari konteks |
| 5 | READING · 阅读 第一部分 | Teks panjang II: detail, fungsi contoh, sikap penulis, soal ①②③④ |
| 6 | READING · 阅读 第二部分 | 排序: penanda kohesi, paragraf tetap, membuang pengecoh |
| 7 | READING · 阅读 第三部分 | Jawaban singkat ≤ 10 karakter: memadatkan, diagram, celah kata |
| 8 | WRITING · 写作 第一部分 | Deskripsi & analisis grafik ≥ 200 karakter dalam 15 menit |
| 9 | WRITING · 写作 第二部分 | Karangan argumentasi ≥ 600 karakter dalam 40 menit |
| 10 | TRANSLATION · 翻译 第一部分 | 笔译 Inggris → Mandarin: memecah kalimat panjang, kolokasi, register |
| 11 | TRANSLATION · 翻译 第二部分 | 口译 (terjemahan lisan dari teks) 2 menit |
| 12 | SPEAKING · 口语 第一部分 | 应用读说: berbicara berperan dari bahan praktis |
| 13 | SPEAKING · 口语 第二·三部分 | 听材料回答问题 + 观点表达 |
| 14 | TES LATIHAN · 模拟测试 | Tes latihan mini lima bagian + kunci + tabel perkiraan |

## Bahasa, aksara, ruby
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"). Pembaca: C1-an, sudah lulus/setara HSK 6.
  Jelaskan kesalahan khas penutur Indonesia (kolokasi, register 书面语 vs 口语, terjemahan kata per kata dari Inggris/Indonesia).
- Materi ujian (naskah dengar, bacaan, soal, pilihan, model jawaban): **Mandarin aksara sederhana**, register setara HSK 7–9
  (berita, opini, ilmiah populer, 成语, sedikit 文言 yang lazim). Semua buatan sendiri; nama lembaga/kota/orang fiktif atau umum,
  fakta ilmiah harus benar. Teks sumber terjemahan: **bahasa Inggris** (seperti 样卷).
- **Ruby** `[汉字|hànzì]` per KATA, pinyin bernada, `meta.ruby: true`, `meta.ruby_gap: "0.3em"`. Pinyin HANYA di tabel
  kosakata/pola dan pembahasan (kata kunci). **Bacaan, naskah transkrip, item latihan, pilihan jawaban, model jawaban: TANPA pinyin.**
- Perintah latihan dalam bahasa Mandarin/Inggris WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Markdown ringan `**tebal**`, `*miring*`. Titik tengah `·` langsung. Tanpa entitas HTML. Tanpa " / " di item latihan.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Mandarin Linguo secara umum (tanpa harga/tautan).
- Tiap unit 18–30 KB; 4–6 bagian (bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan/naskah → tugas terbuka/menilai diri).

## Naskah audio (`transkrip`)
- Tulis PERSIS `{"type": "transkrip", "title": "…", "lines": [...]}` (kunci `type` lalu `title` di baris yang sama).
- Penutur yang boleh: `Man`, `Woman`, `Narrator`, `Speaker` (monolog/berita/ceramah), `Model` (model jawaban dibacakan).
- Baris tanpa speaker = penanda yang dibacakan narator: `{"text":"**第1～5题**"}`. Pertanyaan soal dibacakan `Narrator`.
- Blok contoh di bagian strategi berjudul "Cuplikan: …" (tak ikut audio).
- Naskah latihan di section "Naskah audio latihan", dibuka paragraf: "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di
  bawah; naskah ini untuk memeriksa sesudahnya."
- Tanpa ruby di dalam transkrip. Unit 1–3, 13 dan 14 WAJIB punya naskah audio latihan; unit 11–12 boleh punya blok `Model`.

## Latihan
- Bentuk sama dengan PTE SKEMA: `prompt` (Mandarin + ` — Artinya: …`), `tipe: "isian"`, `pilihan`, `items` (tepat satu `____` per item).
- √ × 〇: `"pilihan":["√","×","〇"]`, item = pernyataan + ` ____`.
- Pilihan ganda: opsi di dalam item `(A) … (B) … (C) … (D) … ____`, `"pilihan":["A","B","C","D"]`.
- 填空 dengar/jawaban singkat: kunci = kata/frasa PERSIS dari naskah/teks (≤ 10 karakter), satu bentuk saja.
- 排序: paragraf dicetak sebagai `passage` berlabel A–G di `sections`; item = `"Posisi 1: ____"` dst., pilihan A–G.
- Writing/Translation/Speaking: latihan tertutup (pilih kalimat/terjemahan terbaik, pilih penghubung, pilih kesalahan) — tugas terbuka
  di `sections`, model jawaban di `pembahasan`.
- Per unit 3–5 latihan, total 15–22 item. Kunci tersebar merata. Jumlah potongan `answers[k]` = jumlah `items`.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` (kutip frasa sumber dengan *miring*, pinyin boleh di kata kunci), model jawaban untuk
tugas terbuka (dalam `kotak`), lalu `kotak` "Yang perlu dicatat" (2–3 poin).

## Sumber
- 《HSK考试大纲》中外语言交流合作中心, terbit 2025-11, berlaku 2026-07 (任务、话题、词汇、汉字、语法 七—九级):
  https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf
- 样卷 resmi HSK 3.0 — HSK（七—九级）样卷 + 样卷答案 (91 soal, lima bagian, ± 200 menit):
  https://hsk-sample-1409982902.cos.ap-beijing.myqcloud.com/HSK3.0.zip
- Situs CTI: https://www.chinesetest.cn
- Cek silang sekunder (hasil dilaporkan sebagai di bawah 7 / 7 / 8 / 9; sampel tak memuat skala skor):
  https://studycli.org/hsk/hsk-levels/ , https://studycli.org/hsk/the-new-hsk
