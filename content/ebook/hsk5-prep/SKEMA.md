# Skema unit modul HSK 5 Prep (content/ebook/hsk5-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs hsk5-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs hsk5-prep` — WAJIB 0 masalah, lalu
`node scripts/cek-latihan-ebook.mjs hsk5-prep`.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` (blok, latihan, transkrip) dan modul kakaknya
`content/ebook/hsk4-prep/` (gaya, ruby, cara menulis naskah 听力). BACA `hsk4-prep/unit-01.json` dulu.
Modul ini **mengikuti HSK 3.0** — format ujian HSK 1–6 baru yang dipakai di seluruh dunia sejak **13 Desember 2026**
(ujian format lama/2.0 terakhir 7 November 2026). Bentuk soal HSK 5 format lama (100 soal, 听力 45 soal, 书写 完成句子
dan 写短文 80 字 dengan lima kata) TIDAK dipakai di modul ini.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- Nama resmi: 中文水平考试 HSK（五级）. Penyelenggara: 汉考国际 Chinese Testing International (CTI), di bawah
  中外语言交流合作中心. Dasarnya standar 《国际中文教育中文水平等级标准》(GF0025-2021) dan **《HSK考试大纲》**
  (terbit 2025-11, berlaku 2026-07). Tes kertas (纸笔考) maupun komputer (机网考).
- **72 soal, tiga bagian** (menurut 样卷 resmi HSK 3.0 dan halaman HSK 5 di situs CTI):
  - **一、听力 Listening — 35 soal, kira-kira 25 menit**, lalu **5 menit** memindahkan jawaban ke lembar jawab (tes kertas).
    Audio diputar **sekali**. Semua soal pilihan ganda A/B/C/D; di lembar soal hanya tercetak pilihan, pertanyaannya didengar.
    - **第一部分 (soal 1–19)**: rekaman pendek (dialog atau tuturan pendek) dengan satu pertanyaan; menurut contoh soal resmi,
      beberapa rekaman diikuti **dua** pertanyaan berurutan (mis. soal 13–14, 18–19 di 样卷). Pilihan berupa frasa 4–8 karakter
      (mis. *A 现场排队购票 B 自觉接受安检 C 进行电话预订 D 提前线上预约*).
    - **第二部分 (soal 20–35)**: rekaman lebih panjang — dialog panjang, cerita, berita, wawancara, ceramah/科普 — tiap rekaman
      diikuti **2–3 pertanyaan** (menurut contoh soal resmi). Pertanyaan menanyakan detail, alasan, sikap (mis. *A 无奈 B 称赞 C 怀疑
      D 不在乎*), profesi/identitas penutur, dan gagasan pokok.
  - **二、阅读 Reading — 35 soal, 35 menit**
    - **第一部分 (soal 36–45) 选词/选句填空 dalam teks**: tiga teks pendek (di 样卷: 3 + 3 + 4 celah). Tiap celah punya 4 pilihan
      A–D: sebagian besar celah berupa **kata** (了不起、递、反映、地位、面积、广泛、满足…), dan **satu celah per teks berupa
      kalimat/frasa** (mis. *C 但内容相当丰富*).
    - **第二部分 (soal 46–55) 段落排序**: dua kelompok @5 soal. Tiap kelompok = lima paragraf acak A–E; susun jadi teks utuh
      (posisi 1–5 = soal 46–50, lalu 51–55). Di 样卷: satu teks pengumuman/pemberitahuan kampus dan satu cerita tokoh.
    - **第三部分 (soal 56–70) 阅读理解**: empat teks panjang (± 350–500 karakter) dengan 3–4 soal per teks (di 样卷: 3+4+4+4).
      Jenis pertanyaan: detail, alasan, makna kata/kalimat bergaris bawah (画线部分), isi paragraf tertentu (第三段主要讲的是),
      sifat tokoh, *下列哪项正确*, dan judul yang paling cocok (*最适合做上文题目*).
  - **三、写作 Writing — 2 soal, 40 menit**
    - **第一部分 (soal 71) 看图写作**: empat gambar berurutan (cerita bergambar); tulis cerita **tidak kurang dari 100 karakter**
      (不少于100字) tentang tokoh di gambar (contoh resmi: kisah "李明和伙伴们").
    - **第二部分 (soal 72) 话题作文**: karangan **tidak kurang dari 200 karakter** (不少于200字) tentang topik berupa kutipan/
      pernyataan + perintah (contoh resmi: pengalaman mencoba sesuatu dan perasaanmu sesudahnya).
- Total waktu: **kira-kira 110 menit**, termasuk 5 menit mengisi data diri (样卷); halaman CTI menyebut durasi tes 105 menit.
- **Skor**: total **300**; laporan memuat skor 听力, 阅读, 写作 (maks. 100 per bagian) dan total. Hasil berlaku untuk keperluan
  studi 2 tahun sejak tanggal tes. **Batas lulus**: halaman CTI untuk HSK 5 tidak mencantumkan angka lulus; **180** dipakai luas
  sebagai patokan (dan banyak kampus/beasiswa mensyaratkan HSK 5 dengan total ≥ 180). Di modul ini tulis "target 180" /
  "patokan umum 180", JANGAN "lulus resmi = 180". JANGAN menyebut batas per bagian atau bobot per soal (tidak diumumkan).
- **Kosakata HSK 3.0 level 5** (《HSK考试大纲》词汇大纲): **1.600 kata baru** di level 5 (nomor 2001–3600);
  **kumulatif level 1–5 = 3.600 kata** (L1 300, L2 200, L3 500, L4 1.000, L5 1.600). (Standar GF0025-2021 memakai hitungan lain —
  JANGAN dipakai.)
- **Hanzi**: 认读字 (dikenali) level 5 = **431 baru**, kumulatif **1.527**; 书写字 (harus bisa ditulis) level 5 = **150 baru**,
  kumulatif **550**.
- **Tata bahasa** (语法大纲 五级): sufiks —头; 代词 彼此/如此/本; 量词 册·朵·届·颗·匹·行·架·群·支·根·批·束·副·集·周, 动量 眼;
  副词 过于/相当/格外/极其, 时刻/曾经/立刻/连忙/始终/早已/即将/急忙/渐渐/尽快/早晚, 老是/通常/时常, 尽量/亲自, 便/一旦,
  似乎/仿佛, 毕竟/居然/反正/根本/果然/简直/绝对/的确/反而/白/刚好; 介词 自从, 朝, 沿（着）, 替, 凭, 据, 依据;
  连词 以及, 从而/可见/假如/总之; 助词 似的; 四字格 A来A去, A着A着, 没A没B, 说A就A; 不得了, 用不着;
  固定格式 从……来看, A的A，B的B, （自）……以来, 由……组成, X也不是，Y也不是, 不管怎样说, X什么X, 不X白不X;
  多项状语; 动词+得/不得; 形容词+得+不得了; 趋向补语引申 下来/下去/起来/过来/过去; 状态补语 2; 有字句 3; 把字句 3;
  比较句 A+形容词+B+数量补语; 被动句 被/叫/让……给; 复句: ……，便……; 或是……或是; 一旦……就; 假如……（就）; 万一……（就）;
  ……，要不然/不然; ……，因而; ……，可见; 哪怕……也; 不但不/没有……，反而; ……，为的是; 没有……就没有; 不……不……; 再……也.
- Lisan **HSK口语（五级）** adalah tes TERPISAH (5 soal, kira-kira 23 menit termasuk 10 menit persiapan: 听后复述 2, 看图说话 1,
  回答问题 2). Cukup disebut singkat; modul ini tidak membahasnya.
- **Topik** (任务大纲/话题大纲 五级) — sumber topik bacaan & naskah: urusan layanan (asuransi, paket/kurir, tagihan, bantuan hukum/
  polisi), pengalaman makan, transportasi & perjalanan, belanja & konsumsi, kesehatan fisik-mental, waktu luang & renungan hidup,
  lingkungan tempat tinggal & komunitas, keluarga & pendidikan anak, kampus & kuliah, pekerjaan, manajemen & kerja tim, alam &
  lingkungan, sains populer & teknologi, ekonomi & perdagangan, masyarakat kini, budaya & sejarah Tiongkok, tokoh.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | LISTENING · 听力 第一部分 | Rekaman pendek 1 soal: membaca pilihan panjang, menebak pertanyaan (detail, alasan, saran, rencana) |
| 2 | LISTENING · 听力 第一部分 | Jebakan: parafrase (同义替换), pendapat & sikap, 反问句, ralat; rekaman dengan dua soal |
| 3 | LISTENING · 听力 第二部分 | Cerita & berita panjang 2–3 soal: urutan peristiwa, sebab-akibat, identitas penutur |
| 4 | LISTENING · 听力 第二部分 | Wawancara, ceramah & 科普: gagasan pokok, sikap pembicara, kesimpulan |
| 5 | READING · 阅读 第一部分 | Celah kata: sinonim dekat (反映/表达/创造), kolokasi, kelas kata |
| 6 | READING · 阅读 第一部分 | Celah kalimat dalam teks: kohesi, logika 但/而且/比起, menebak isi celah |
| 7 | READING · 阅读 第二部分 | 段落排序: kalimat pembuka, penanda waktu, kata ganti, pemberitahuan & cerita |
| 8 | READING · 阅读 第三部分 | Teks panjang 1: detail, alasan, makna kata bergaris bawah, peribahasa/ungkapan |
| 9 | READING · 阅读 第三部分 | Teks panjang 2: isi paragraf, sifat tokoh, 下列哪项正确, judul terbaik |
| 10 | WRITING · 写作 第一部分 | 看图写作 100 字 ke atas: cerita empat gambar |
| 11 | WRITING · 写作 第二部分 | 话题作文 200 字 ke atas: kerangka, pengalaman + perasaan + makna |
| 12 | TES LATIHAN · 模拟测试 | Tes latihan mini lengkap + kunci + tabel konversi skor perkiraan |

### Rincian isi per unit (supaya agen yang menulis paralel tidak tumpang tindih)
- **U1** (第一部分 A): bentuk 听力 HSK 5 3.0 (35 soal, 25 menit, audio sekali, beda dengan format lama 45 soal); membaca empat
  pilihan panjang dalam jeda; tabel "pilihan berupa… → pertanyaan yang hampir pasti" (alasan 为什么, saran 建议, rencana 打算,
  isi 关于……可以知道什么, tujuan 目的); kata kunci topik level 5 (保险、快递、物业、押金、预约、安检…). Latihan: 12 soal audio
  第一部分 (1 pertanyaan per rekaman) + 1 latihan tanpa audio (tebak jenis pertanyaan dari pilihan). Naskah audio WAJIB.
- **U2** (第一部分 B): parafrase (rekaman *把小狗当成孩子* → pilihan *把小狗当家人*), sikap & pendapat (赞成/反对/怀疑/无奈),
  反问句 (难道/何必/哪儿……啊), ralat & kalimat terakhir, kata penanda pendapat (我看、说实话、其实、不见得); rekaman dua soal.
  Latihan: 12–14 soal audio (termasuk 2 rekaman × 2 soal) + 1 latihan parafrase tanpa audio. Naskah audio WAJIB.
- **U3** (第二部分 A): cerita (故事/寓言/kisah tokoh) dan berita (新闻: kecelakaan, kebijakan, kegiatan komunitas) 150–300
  karakter, 2–3 soal; mencatat siapa-kapan-apa-kenapa; urutan pertanyaan = urutan isi. Latihan: 4–5 rekaman, 12–14 soal. Naskah WAJIB.
- **U4** (第二部分 B): wawancara (采访: *你为什么……*), ceramah/科普 (penelitian, kesehatan, alam), opini; soal gagasan pokok
  (*这段话主要谈的是*), sikap pembicara, saran terakhir. Latihan: 4–5 rekaman, 12–14 soal. Naskah WAJIB.
- **U5** (阅读 第一部分 A): celah kata. Tabel pasangan sinonim dekat level 5 (反映·反应·表达·表现, 地位·位置·岗位, 满足·满意,
  广泛·普遍, 实施·实行·执行, 成就·成绩·成果…) dengan pinyin; kolokasi (发挥作用、承担责任、占有地位、引起注意…); kelas kata.
  Latihan: 3 teks pendek bergaya 样卷 (dicetak sebagai `passage` dengan celah （1）…), tiap celah satu item A–D + 1 latihan kolokasi.
- **U6** (阅读 第一部分 B): celah kalimat. Cara membaca kalimat sebelum dan sesudah celah; penanda kontras/tambahan/perbandingan
  (却/但/而且/比起/甚至/于是); pilihan yang benar secara tata bahasa tapi salah logika. Latihan: 6–8 teks mini masing-masing satu
  celah kalimat (A–D) + satu teks campuran kata/kalimat seperti 样卷.
- **U7** (阅读 第二部分): 段落排序. Ciri paragraf pembuka (memperkenalkan tokoh/waktu/topik, tak ada kata ganti yang menunjuk ke
  belakang), rantai penunjuk (此、这、该、他、于是、后来、转眼、在……之后), urutan logis teks pemberitahuan (waktu → syarat → cara →
  setelahnya → kontak). Latihan: 3–4 kelompok × 5 paragraf (pemberitahuan, cerita tokoh, 科普/proses, cerita sehari-hari);
  item `"第1段：____"` … `"第5段：____"`, `"pilihan":["A","B","C","D","E"]`, paragraf acak dicetak sebagai `passage` berlabel A–E.
- **U8** (阅读 第三部分 A): urutan soal = urutan teks; mencari kata kunci soal di teks; parafrase; makna kata/ungkapan bergaris
  bawah (dicetak **tebal** atau dengan tanda 「」 karena PDF tak punya garis bawah — jelaskan di unit); ungkapan seperti 学而知不足.
  Latihan: 3 teks panjang × 4–5 soal.
- **U9** (阅读 第三部分 B): soal global — isi paragraf tertentu, sifat tokoh, *下列哪项正确*, judul terbaik (judul yang terlalu
  sempit/luas/melenceng), sikap penulis. Latihan: 3–4 teks panjang × 4–5 soal (setiap teks ditutup soal judul atau soal global).
- **U10** (写作 第一部分): 看图写作 ≥100 字. Karena PDF tak memuat gambar, empat gambar dideskripsikan dalam `tabel`
  ["Gambar","Yang terlihat"] (deskripsi bahasa Indonesia). Kerangka 起因→经过→转折→结果/感受, kata waktu (一天、刚……就、
  没想到、最后), memberi nama & perasaan tokoh, format kotak naskah (稿纸: paragraf mulai dua kotak kosong, tanda baca satu kotak).
  Latihan tertutup: memilih kalimat pembuka terbaik, menyusun urutan, memilih penghubung, menemukan kalimat salah, memilih kalimat
  yang cocok dengan gambar. Tugas terbuka (2 set empat gambar) di `sections`, model jawaban ± 150–180 karakter di `pembahasan`.
- **U11** (写作 第二部分): 话题作文 ≥200 字. Membaca topik (kutipan + perintah: *分享……以及……感受*), kerangka 3–4 paragraf
  (开头 tanggapi topik → 经历 → 感受/变化 → 结尾 makna), kosakata & pola level 5 yang menaikkan nilai (一旦……就、哪怕……也、
  不但没有……反而、从……来看、可见、总之), kesalahan khas penutur Indonesia. Latihan tertutup seperti U10. Dua topik terbuka +
  model ± 260–300 karakter.
- **U12** (模拟测试): tes mini ±20 item: 听力 8 soal (第一部分 4 rekaman × 1 soal; 第二部分 2 rekaman × 2 soal), 阅读 12 soal
  (第一部分 1 teks × 3 celah [2 kata + 1 kalimat]; 第二部分 1 kelompok 段落排序 × 5; 第三部分 1 teks × 4), 写作 2 tugas terbuka
  (empat gambar dideskripsikan + satu topik). Kunci, model jawaban, tabel konversi skor **perkiraan** (tandai jelas "perkiraan,
  bukan konversi resmi CTI"; target 180). Naskah audio WAJIB.

## Bahasa, aksara, ruby
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"). Jelaskan kesalahan khas penutur Indonesia.
- Materi ujian (naskah dengar, bacaan, soal, pilihan, model jawaban): **Mandarin aksara sederhana**, buatan sendiri, setara HSK 5 3.0.
  Pakai kosakata level 1–5; kata di atas level 5 hanya kalau dijelaskan. Cek pinyin & level kata dengan
  `python3 /private/tmp/claude-501/s/586364628711/scratchpad/hsk5/py.py 词1 词2 …` (data 《HSK考试大纲》 L1–6).
  JANGAN menyalin teks 样卷 resmi atau buku berhak cipta; topik boleh mirip, isi harus buatan sendiri.
- **Ruby** `[汉字|hànzì]` per KATA, pinyin bernada (pinyin kata majemuk digabung: `[反映|fǎnyìng]`).
  HSK 5: pinyin HANYA di (a) tabel kosakata/pola, (b) pembahasan (saat mengutip kata kunci), (c) kata baru yang dijelaskan di paragraf
  strategi. **Bacaan (`passage`), naskah transkrip, item latihan, pilihan jawaban: TANPA pinyin** — seperti ujian aslinya.
  Jangan me-ruby tanda baca. Ruby tidak boleh berisi `|`, `[`, `]` lain. `meta.ruby: true`, `meta.ruby_gap: "0.3em"`.
- Perintah latihan dalam bahasa Mandarin WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Markdown ringan `**tebal**`, `*miring*`. Titik tengah `·` langsung. Tanpa entitas HTML. Tanpa " / " di item latihan.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Mandarin Linguo secara umum (tanpa harga/tautan).
- Tiap unit **18–30 KB**; 4–6 bagian (bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan/naskah → tugas
  terbuka/menilai diri). Tiap unit: 3–5 latihan, total **15–22 item**.

## Naskah audio (`transkrip`)
- Tulis PERSIS `{"type": "transkrip", "title": "…", "lines": [...]}` (kunci `type` lalu `title` di baris yang sama). JANGAN
  menambah kunci `audio` (dibuat terpusat sesudahnya dengan Google Gemini TTS).
- Penutur yang boleh: `Man`, `Woman`, `Narrator`, `Speaker` (monolog/berita/ceramah), `Model` (model jawaban dibacakan).
- Baris tanpa speaker = penanda yang dibacakan narator: `{"text":"**第1题**"}` atau `{"text":"**第20到22题**"}`.
  Pertanyaan soal dibacakan `Narrator`: `{"speaker":"Narrator","text":"问：女的是什么意思？"}`; untuk rekaman dua/tiga soal,
  tulis setiap pertanyaan sebagai baris `Narrator` sendiri sesudah rekamannya (`"20. 问：……？"`).
- Blok contoh di bagian strategi berjudul "Cuplikan: …" (tak ikut audio).
- Naskah latihan di section "Naskah audio latihan", dibuka paragraf: "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di
  bawah; naskah ini untuk memeriksa sesudahnya."
- Tanpa ruby di dalam transkrip. Unit 1–4 dan 12 WAJIB punya naskah audio latihan (500–1.300 karakter per unit cukup; U3–U4 boleh
  sampai ± 1.800).

## Latihan
- Bentuk sama dengan PTE SKEMA: `prompt` (Mandarin + ` — Artinya: …`), `tipe: "isian"`, `pilihan`, `items` (tepat satu `____` per item).
- Listening: pilihan tercetak saja: `"1. (A) 旅游保险 (B) 医疗保险 (C) 汽车保险 (D) 养老保险 ____"`, `"pilihan":["A","B","C","D"]`.
- Reading pilihan ganda: `"56. 孙先生为什么……？ (A) … (B) … (C) … (D) … ____"`.
- Celah dalam teks (U5–U6): teks dicetak sebagai `passage` di `sections` dengan celah ditulis （1）（2）…; item =
  `"（1） (A) 反映 (B) 创造 (C) 建设 (D) 表达 ____"`.
- 段落排序 (U7, U12): `passage` berlabel A–E, urutan cetak acak; item `"第1段：____"` … `"第5段：____"`, pilihan A–E.
- Writing: latihan tertutup (A–D). Tugas menulis terbuka di `sections`, model jawaban di `pembahasan`.
- Kunci tersebar merata (jangan > 40% satu huruf). Jumlah potongan `answers[k]` = jumlah `items`. Tiap kunci ∈ `pilihan`.
- Pengecoh bermutu: satu memakai kata dari teks tapi maknanya lain, satu masuk akal tapi tak disebut, satu bertentangan.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` (kutip frasa sumber dengan *miring*, pinyin boleh di kata kunci), model jawaban untuk
tugas terbuka (dalam `kotak`), lalu `kotak` "Yang perlu dicatat" (2–3 poin).

## Sumber
- 《HSK考试大纲》中外语言交流合作中心, 2025-11 terbit, 2026-07 berlaku (词汇大纲 L5 no. 2001–3600, 汉字大纲, 语法大纲 五级, 任务/话题大纲):
  https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf
- 样卷 resmi HSK 3.0 (HSK（五级）样卷 + 答案: 72 soal, 听力 35 ± 25 menit, 阅读 35 / 35 menit, 写作 2 / 40 menit, ± 110 menit;
  HSK（五级）口语样卷), paket CTI: https://hsk-sample-1409982902.cos.ap-beijing.myqcloud.com/HSK3.0.zip
- Halaman HSK 5 di situs CTI (72 soal, 105 menit, skor 300, laporan 听力·阅读·写作·总分, berlaku 2 tahun): https://www.chinesetest.cn/HSK/5
- Pengumuman CTI: 3.0版HSK resmi mulai 13 Des 2026: https://x.com/HSKTestOfficial/status/2097633616931041329
- Batas lulus HSK 5/6 tak diumumkan resmi sejak 2013 (cek silang, sekunder): https://en.wikipedia.org/wiki/Hanyu_Shuiping_Kaoshi ,
  https://hsklord.com/blog/hsk-passing-scores
