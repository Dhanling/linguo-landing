# Skema unit modul HSK 6 Prep (content/ebook/hsk6-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs hsk6-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs hsk6-prep` — WAJIB 0 masalah, lalu
`node scripts/cek-latihan-ebook.mjs hsk6-prep`.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md`, unit `ielts-prep/` (testprep), dan modul kembaran `hsk4-prep/`.
Modul ini **mengikuti HSK 3.0** — format ujian HSK 1–6 baru yang dipakai di seluruh dunia sejak **13 Desember 2026**
(ujian format lama/2.0 terakhir 7 November 2026). Bentuk soal HSK 6 format 2.0 (101 soal; 听力 50 soal;
阅读 病句 "pilih kalimat yang salah"; 书写 缩写 — membaca kisah 1.000 karakter lalu meringkasnya jadi ± 400 karakter)
TIDAK dipakai di modul ini.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- Nama resmi: 中文水平考试 HSK（六级）. Penyelenggara: 汉考国际 Chinese Testing International (CTI), di bawah
  中外语言交流合作中心. Dasarnya standar 《国际中文教育中文水平等级标准》(GF0025-2021) dan **《HSK考试大纲》**
  (terbit 2025-11, berlaku 2026-07). Tes kertas (纸笔考) maupun komputer (机网考).
- **82 soal, tiga bagian** (menurut 样卷 resmi HSK 3.0 dan halaman HSK 6 di chinesetest.cn):
  - **一、听力 Listening — 40 soal, kira-kira 30 menit**, lalu **5 menit** mengisi lembar jawab (tes kertas). Audio diputar **sekali**.
    - **第一部分 (soal 1–8)**: tiap soal satu rekaman pendek (berita, info sains/kesehatan, budaya, kisah 成语);
      perintahnya 请选出与所听内容一致的一项 — pilih pernyataan A–D yang SESUAI isi rekaman.
    - **第二部分 (soal 9–28)**: rekaman lebih panjang (menurut contoh soal resmi: penjelasan budaya kuliner, berita, sejarah,
      pendidikan, sains), tiap rekaman diikuti **3–4 soal**. Pertanyaan hanya didengar; pilihan A–D tercetak.
    - **第三部分 (soal 29–40)**: wawancara (访谈) panjang — di contoh resmi tiga wawancara, masing-masing 4 soal
      (atlet, sutradara, peneliti budaya). Pilih A–D.
  - **二、阅读 Reading — 40 soal, 40 menit**
    - **第一部分 (soal 41–50) 选词填空**: dua teks, masing-masing 5 celah; **tiap celah punya 4 pilihan kata sendiri (A–D)**.
      Yang diuji: 近义词 (kata bermakna mirip), kolokasi, register tulis.
    - **第二部分 (soal 51–60) 选句填空**: dua teks, masing-masing 5 celah; **6 pilihan kalimat (A–F), satu di antaranya pengecoh**
      (其中一句为干扰项，需排除).
    - **第三部分 (soal 61–80)**: lima teks panjang (± 500–700 karakter), masing-masing **4 soal** A–D — rincian, sebab, makna
      bagian bergaris bawah (画线部分), gagasan pokok paragraf, "下列哪项正确".
  - **三、写作 Writing — 2 soal, 45 menit**
    - **第 81 题 应用文写作**: tulisan fungsional (contoh resmi: 招租信息 mencari teman sekamar), **tidak kurang dari 150 karakter**.
    - **第 82 题 话题作文**: karangan berpendapat tentang satu topik (contoh resmi: apakah perkembangan sains mendorong atau
      menghambat perkembangan manusia seutuhnya), **tidak kurang dari 300 karakter**.
- Total waktu: **kira-kira 125 menit**, termasuk 5 menit mengisi data diri (样卷); halaman CTI menyebut 120 menit waktu tes.
- **Skor**: total **300**; laporan memuat skor 听力, 阅读, 写作 dan total. Batas lulus **180** — angka yang dipakai CTI untuk
  HSK 3–6 (halaman HSK 4 menulisnya eksplisit; halaman HSK 6 tidak mengulangnya, jadi di unit tulis "180, periksa pengumuman
  pusat tesmu"). Hasil berlaku untuk keperluan studi 2 tahun sejak tanggal tes. JANGAN menyebut bobot per soal atau batas per bagian.
- **Kosakata HSK 3.0 level 6** (《HSK考试大纲》词汇大纲): **1.800 kata baru** di level 6 (nomor 3601–5400);
  **kumulatif level 1–6 = 5.400 kata** (L1 300 · L2 200 · L3 500 · L4 1.000 · L5 1.600 · L6 1.800).
  (Standar GF0025-2021 memakai hitungan lain — JANGAN dipakai.)
- **Hanzi**: 认读字 level 6 = **413 baru**, kumulatif **1.940**; 书写字 level 6 = **150 baru**, kumulatif **700**.
- **Tata bahasa** (语法大纲 六级): 类前缀 超—、多—、反—、无—、亚—、准—; 类后缀 —化、—式、—型、—性; 人家; 量词 串、滴、枝、扇、卷, 番;
  副词 特、异常、较为 · 净、一同、大都 · 一时、不时、仍旧、依旧、一向 · 一再、再三 · 不禁、赶忙、特地、特意、偷偷 · 未必 ·
  恰好、倒是、干脆、明明、总算; 介词 于、至于、因、除; 连词 不料; 助词 所、啦、嘛、也好; 四字格; A这A那、左A右B;
  好（不）容易、那倒（也）是、算了、得了; 固定格式 A一+量词，B一+量词 · 东一A，西一A · 到……为止 · X到Y头上来了 ·
  不X不……，一X…… · 早（也）不X，晚（也）不X · 放着X不Y · X归X，Y归Y · 看/瞧+把+宾语+X得 · 看你X的;
  补语 动词/形容词+透+了; 把字句 4 (subjek benda mati; objek pelaku); 复句 一时……一时…… · 要么……要么…… · 虽……但/可/却/也…… ·
  凡是……都…… · 除非……才…… · 除非……否则/不然…… · 就算……也…… · ……，以便…….
- Lisan **HSK口语（六级）** adalah tes TERPISAH (5 soal, kira-kira 23 menit termasuk 10 menit persiapan: 听后复述 2,
  看图说话 1, 回答问题 2). Cukup disebut singkat.
- **Tugas komunikatif level 6** (任务大纲) — sumber topik: urusan & bantuan (layanan publik, pelanggaran lalu lintas, klaim),
  makanan & keamanan pangan, perjalanan & kiat bepergian, kesehatan & medis, kehidupan kompleks/permukiman, belajar & kampus,
  pekerjaan & karier, sains & teknologi, lingkungan, sejarah & budaya, seni, ekonomi, fenomena sosial.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | LISTENING · 听力 第一部分 | Rekaman pendek: memilih pernyataan yang sesuai (parafrase, kata mutlak, 成语) |
| 2 | LISTENING · 听力 第二部分 | Rekaman panjang budaya, sosial, sejarah: 3–4 soal berurutan |
| 3 | LISTENING · 听力 第二部分 | Rekaman sains & kesehatan: istilah, sebab-akibat, sumber rekaman |
| 4 | LISTENING · 听力 第三部分 | Wawancara (访谈): pertanyaan pewawancara sebagai peta |
| 5 | READING · 阅读 第一部分 | 选词填空: 近义词, kolokasi, register tulis |
| 6 | READING · 阅读 第二部分 | 选句填空: kohesi, subjek, pengecoh kalimat |
| 7 | READING · 阅读 第三部分 | Teks naratif & profil tokoh: rincian, sikap, sifat tokoh |
| 8 | READING · 阅读 第三部分 | Teks argumentatif & ilmiah: 画线部分, gagasan paragraf, 下列哪项正确 |
| 9 | WRITING · 写作 第81题 | 应用文 ≥ 150 karakter: pengumuman, surel, 启事, permohonan |
| 10 | WRITING · 写作 第82题 | 话题作文 ≥ 300 karakter: posisi, kerangka empat paragraf |
| 11 | WRITING · 写作 第82题 | Bahasa karangan: 书面语, 四字格, kalimat majemuk level 6, kesalahan khas |
| 12 | TES LATIHAN · 模拟测试 | Tes latihan mini lengkap + kunci + tabel konversi perkiraan |

## Bahasa, aksara, ruby
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"). Jelaskan kesalahan khas penutur Indonesia.
- Materi ujian (naskah dengar, bacaan, soal, pilihan, model jawaban): **Mandarin aksara sederhana**, buatan sendiri, setara HSK 6 3.0.
  Fakta di teks harus benar atau fiktif-tapi-wajar (nama orang/lembaga fiktif); jangan menyalin teks 样卷.
- **Ruby** `[汉字|hànzì]` per KATA, pinyin bernada. `meta.ruby: true`, `meta.ruby_gap: "0.3em"`.
  HSK 6: pinyin HANYA di (a) tabel kosakata/pola, (b) pembahasan (saat mengutip kata kunci), (c) kata yang dijelaskan di paragraf
  strategi. **Bacaan, naskah transkrip, item latihan, pilihan jawaban: TANPA pinyin** — seperti ujian aslinya.
- Perintah latihan dalam bahasa Mandarin WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Markdown ringan `**tebal**`, `*miring*`. Titik tengah `·` langsung. Tanpa entitas HTML. Tanpa " / " di item latihan.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Mandarin Linguo secara umum (tanpa harga/tautan).
- Tiap unit 18–30 KB; 4–6 bagian.

## Naskah audio (`transkrip`)
- Tulis PERSIS `{"type": "transkrip", "title": "…", "lines": [...]}`.
- Penutur: `Man`, `Woman`, `Narrator`, `Speaker` (monolog), `Model`. Baris tanpa speaker = penanda: `{"text":"**第1题**"}`.
  Pertanyaan dibacakan `Narrator`. Di wawancara, pewawancara = `Woman`/`Man`, narasumber = lawannya.
- Blok contoh di strategi berjudul "Cuplikan: …". Naskah latihan di section "Naskah audio latihan" dengan paragraf pembuka baku.
- Tanpa ruby di transkrip. Unit 1–4 dan 12 WAJIB punya naskah audio latihan.

## Latihan
- `prompt` (Mandarin + ` — Artinya: …`), `tipe: "isian"`, `pilihan`, `items` (tepat satu `____` per item).
- Listening: `"1. (A) … (B) … (C) … (D) … ____"`, pilihan A–D.
- 选词填空: teks dicetak sebagai `passage` dengan celah (1)…(5); item = `"Celah (1): (A) … (B) … (C) … (D) … ____"`.
- 选句填空: teks `passage` dengan celah; item = `"Celah (1): ____"`, `pilihan` A–F (satu pengecoh).
- Writing: latihan tertutup (pilih kalimat terbaik, pilih penghubung, temukan kalimat salah, nilai paragraf).
- Per unit 3–5 latihan, total 15–22 item. Kunci tersebar merata.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]`, model jawaban tugas terbuka dalam `kotak`, lalu `kotak` "Yang perlu dicatat".

## Sumber
- 《HSK考试大纲》中外语言交流合作中心, terbit 2025-11, berlaku 2026-07 (kosakata, hanzi, tata bahasa, tugas level 6):
  https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf
- 样卷 resmi HSK 3.0: HSK（六级）样卷 + 答案, HSK（六级）口语样卷 (paket CTI):
  https://hsk-sample-1409982902.cos.ap-beijing.myqcloud.com/HSK3.0.zip
- Halaman HSK 6 di CTI (82 soal; 听力 8/20/12, 阅读 10/10/20, 写作 2; 120 menit; skor 300; berlaku 2 tahun):
  https://www.chinesetest.cn/HSK/6
- Halaman HSK 4 di CTI (pernyataan "180 points is the passing mark" untuk skala 300): https://www.chinesetest.cn/HSK/4
- Pengumuman CTI 3.0 mulai 13 Des 2026: https://x.com/HSKTestOfficial/status/2097633616931041329
