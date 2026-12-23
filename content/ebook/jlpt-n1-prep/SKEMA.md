# Skema unit modul JLPT N1 Prep (content/ebook/jlpt-n1-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs jlpt-n1-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs jlpt-n1-prep` — WAJIB 0 masalah, lalu
`node scripts/cek-latihan-ebook.mjs jlpt-n1-prep`.
Patokan gaya & bentuk berkas: modul kembarannya `content/ebook/jlpt-n2-prep/` (BACA `unit-01.json`, `unit-09.json`, `unit-12.json`
dan `SKEMA.md`-nya DULU), plus `content/ebook/pte-prep/SKEMA.md` dan unit IELTS (`ielts-prep/unit-06.json` Reading,
`unit-01.json` Listening + transkrip). Semua aturan blok & latihan PTE berlaku di sini, kecuali yang khusus PTE.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **JLPT** (日本語能力試験) diselenggarakan Japan Foundation (di luar Jepang, bersama lembaga lokal) dan JEES (di Jepang).
  Dua kali setahun: **Juli dan Desember** (2026: 5 Juli dan 6 Desember). Satu peserta hanya boleh mengambil satu level per
  penyelenggaraan. Di luar Jepang jadwal & kota ditentukan penyelenggara lokal.
- Tes kertas, **lembar jawaban komputer (マークシート), seluruhnya pilihan ganda**. Tidak ada tes bicara dan menulis.
  Pilihan biasanya 4 (1–4); di 聴解 即時応答 pilihannya 3. Tidak ada pengurangan nilai untuk jawaban salah.
- **Bagian & waktu N1** (jadwal resmi JEES JLPT Desember 2026; sesi pagi):
  - **言語知識（文字・語彙・文法）・読解 — 110 menit** (satu blok waktu, satu buklet; kamu sendiri yang membagi waktunya).
  - **聴解 — 55 menit** (sejak Desember 2022; sebelumnya 60 menit). Audio diputar SEKALI.
- **Skor N1** (skor berskala/尺度得点): 言語知識（文字・語彙・文法） 0–60, 読解 0–60, 聴解 0–60; **total 0–180**.
  **Lulus = total ≥ 100 DAN tiap bagian ≥ 19** (基準点). Total 120 tapi satu bagian 18 = tidak lulus.
  Jumlah benar tidak bisa dikonversi persis — tabel konversi di modul ini selalu ditandai **perkiraan**.
- **Referensi CEFR** (sejak JLPT Desember 2025, hanya untuk yang LULUS, ditulis sebagai info tambahan di hasil):
  N1 total **100–141 ≈ B2**, **142 ke atas ≈ C1**. Hanya mencakup kemampuan reseptif (membaca & mendengar). Isi tes tidak berubah.
- Hasil: diumumkan beberapa bulan sesudah tes (tes Desember → sekitar akhir Januari daring di Jepang, sertifikat/pos akhir
  Februari). Penilaian ulang tidak tersedia. Jangan menulis tanggal lain.
- **Ringkasan kemampuan N1 versi resmi**: memahami bahasa Jepang yang dipakai dalam berbagai situasi — membaca tulisan yang
  logikanya cukup rumit dan abstrak (editorial koran, kritik/ulasan), memahami struktur dan isinya, dan membaca tulisan bertopik
  beragam yang dalam isinya sambil menangkap alur dan nuansa ekspresinya; mendengar percakapan, berita, dan kuliah berkecepatan
  alami dan memahami alur, isi, hubungan antartokoh, struktur logis, dan inti pembicaraannya.
- **Daftar kosakata/kanji resmi TIDAK ada** (tidak diterbitkan sejak format 2010). Angka yang beredar (± 10.000 kata,
  ± 2.000 kanji untuk N1) adalah **perkiraan umum, bukan angka resmi** — kalau disebut, tulis "perkiraan umum".
- **Susunan soal N1** (問題 = nomor bagian di buklet; jumlah soal **kira-kira** — selalu tulis "kira-kira"/"±";
  penyelenggara menyatakan jumlah soal di tes sebenarnya bisa berbeda). N1 TIDAK punya 表記 dan 語形成 (beda dengan N2).
  - 文字・語彙: 問題1 **漢字読み** (± 6) · 問題2 **文脈規定** (± 7) · 問題3 **言い換え類義** (± 6) · 問題4 **用法** (± 6).
  - 文法: 問題5 **文法形式の判断** (± 10) · 問題6 **文の組み立て** (± 5, posisi ★) · 問題7 **文章の文法** (± 4–5 celah dalam satu teks).
  - 読解: 問題8 **内容理解（短文）** (± 4 teks ± 200 huruf, 1 soal tiap teks) · 問題9 **内容理解（中文）** (± 3 teks ± 500 huruf,
    3 soal tiap teks, total ± 9) · 問題10 **内容理解（長文）** (1 teks ± 1.000 huruf, ± 4 soal) · 問題11 **統合理解**
    (dua-tiga teks A & B ± 600 huruf, ± 2–3 soal) · 問題12 **主張理解（長文）** (esai ± 1.000 huruf, ± 4 soal tentang pendapat
    penulis) · 問題13 **情報検索** (brosur/aturan/pengumuman ± 700 huruf, ± 2 soal).
  - 聴解 (jumlah sesudah revisi Desember 2022): 問題1 **課題理解** (± 5) · 問題2 **ポイント理解** (± 6; ada waktu membaca
    pilihan sebelum audio) · 問題3 **概要理解** (± 5; pilihan TIDAK tercetak, hanya dibacakan) · 問題4 **即時応答** (± 11;
    satu ucapan → pilih tanggapan dari 3, tak ada yang tercetak) · 問題5 **統合理解** (± 3; percakapan/penjelasan panjang
    dengan beberapa informasi; soal terakhir punya dua pertanyaan dengan pilihan tercetak).
- Pola audio 聴解 (menurut contoh soal resmi): 問題1–2 — narator menyebut situasi + pertanyaan → percakapan → pertanyaan
  diulang. 問題3 — situasi → monolog/percakapan → pertanyaan → pilihan 1–4 dibacakan. 問題4 — ucapan → tanggapan 1–3 dibacakan.
- Target pembaca: sudah lulus N2 atau menguasai pola N2, mengincar **N1 lulus (100+), idealnya 120+** — dipakai untuk kerja
  profesional, studi lanjut, dan poin tambahan di jalur visa berbasis poin Jepang. Jangan menulis klaim syarat visa yang spesifik.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | 文字・語彙 · 漢字読み | 問題1: kanji N1 (bacaan kun berokurigana sulit, 熟字訓, on-yomi jarang, 長音/促音/連濁), strategi 20 detik |
| 2 | 文字・語彙 · 文脈規定 | 問題2: kolokasi tingkat lanjut, kata kerja majemuk, 副詞/擬態語, katakana bisnis, ungkapan idiomatis |
| 3 | 文字・語彙 · 言い換え・用法 | 問題3–4: sinonim abstrak (あらかじめ, ことごとく, 不意に…), menguji 用法 dengan kolokasi & nuansa |
| 4 | 文法 · 文法形式の判断 | 問題5: pola N1 inti (〜をもって, 〜ならでは, 〜にたえない, 〜をよそに, 〜んがため, 〜ずにはおかない, 〜とあって…) + keigo lanjut |
| 5 | 文法 · 文の組み立て・文章の文法 | 問題6–7: menyusun ★ dengan pola N1, penghubung & sudut pandang dalam teks, kosoado, akhiran kalimat (〜のではないだろうか) |
| 6 | 読解 · 内容理解（短文・中文） | 問題8–9: inti tulisan, rujukan, alasan & contoh, membaca kalimat pembalik (しかし, とはいえ) |
| 7 | 読解 · 内容理解（長文）・統合理解 | 問題10–11: struktur teks panjang, membandingkan A & B (sama/beda pendapat) |
| 8 | 読解 · 主張理解・情報検索 | 問題12–13: pendapat penulis di esai abstrak; membaca aturan/brosur dari syarat soal |
| 9 | 聴解 · 課題理解・ポイント理解 | 問題1–2: tugas yang tersisa & alasan sebenarnya di percakapan kantor/kampus, keigo |
| 10 | 聴解 · 概要理解 | 問題3: pilihan tidak tercetak, menangkap pendapat & tema kuliah/wawancara |
| 11 | 聴解 · 即時応答・統合理解 | 問題4–5: tanggapan alami (keigo, sindiran, ungkapan tak langsung), membandingkan beberapa opsi |
| 12 | 模擬試験 · ミニテスト | Tes latihan mini semua bagian + kunci + tabel konversi skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek. Jelaskan cara berpikir menjawab
  dan jebakan khas pembelajar Indonesia di level N1 (nuansa sinonim abstrak, pola formal tertulis, keigo, kalimat panjang berlapis).
- Materi ujian (bacaan, naskah dengar, soal, model jawaban): **bahasa Jepang** tingkat N1 alami — editorial, kritik budaya,
  sains populer, ekonomi, kuliah, rapat kantor, wawancara. SEMUA soal & bacaan buatan sendiri — JANGAN menyalin soal resmi/buku
  berhak cipta. Nama orang/perusahaan fiktif. Esai pakai だ・である; pengumuman/surat です・ます; percakapan alami.
- Perintah latihan berbahasa Jepang WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- **Furigana (ruby)** — `meta.ruby: true`, sintaks `[漢字|かんじ]` (hiragana). Untuk N1 furigana HANYA di
  (a) tabel kosakata/pola (atau kolom 読み terpisah — lebih disukai), (b) kanji sulit di pembahasan bila membantu.
  Bacaan & soal TANPA furigana, seperti ujian aslinya. **Di item 漢字読み JANGAN memberi ruby.** Ruby per kata: `[逸脱|いつだつ]`.
- Kata bergaris bawah di soal ditulis `**kata**` (tebal) — sebut di prompt "kata yang dicetak tebal (＿＿)".
- Markdown ringan: `**tebal**`, `*miring*`. JANGAN pakai `*` untuk hal lain. Titik tengah tulis langsung `·`. Tanpa entitas HTML.
  Jangan pakai " / " (spasi-garis miring-spasi) di dalam item latihan.
- Tiap unit: berkas **18–30 KB**; 3–5 latihan; total **15–22 item**.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga, tanpa tautan) dan
  "contoh soal resmi di situs JLPT".

## Bentuk berkas `unit-NN.json`
```json
{
 "jenis": "testprep",
 "skill": "文字・語彙 · 漢字読み",
 "title": "Judul unit (Indonesia + istilah tes)",
 "title_target": "Subjudul bahasa Jepang",
 "goal": "Satu-dua kalimat.",
 "bekal": ["tiga kemampuan konkret", "…", "…"],
 "sections": [ { "title": "…", "blocks": [ …blok… ] } ],
 "exercises": [ …latihan… ],
 "answers": [ "kunci — kunci — kunci", … ],
 "pembahasan": [ { "title": "Pembahasan", "blocks": [ …blok… ] } ]
}
```
`sections` 4–6 bagian: **bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan (bacaan/naskah/tabel pola) →
tugas mandiri + menilai diri**. JSON indentasi 1 spasi, satu baris per baris naskah/item (lihat jlpt-n2-prep/unit-01.json).

## Jenis blok
`p`, `sub`, `list`, `kotak` (title + items), `tabel` (head + rows, jumlah sel = jumlah head),
`passage` (title, words = perkiraan jumlah HURUF Jepang, paragraphs [{label, text}] atau string), `transkrip`, `grafik`, `gambar`.

### Naskah audio (`transkrip`) — unit 9, 10, 11, 12 WAJIB punya
- Tulis PERSIS `{"type": "transkrip", "title": "…", "lines": [...]}` — urutan kunci `"type"` lalu `"title"` di baris yang sama.
- Penutur HANYA: `Man`, `Woman`, `Narrator` (situasi & pertanyaan, pilihan yang dibacakan), `Speaker` (monolog/kuliah/pengumuman), `Model`.
- Baris tanpa `speaker` = penanda yang dibacakan narator, mis. `{"text":"**1番**"}`.
- Tanpa ruby di dalam naskah transkrip.
- Blok contoh di bagian strategi berjudul berawalan **"Cuplikan: …"** (tidak ikut audio).
- Naskah audio latihan ditaruh di section tersendiri "Naskah audio latihan" yang dibuka paragraf
  "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya."
- 概要理解 & 即時応答: pilihan jawaban DIBACAKAN di naskah (baris `Narrator` untuk 1–4 概要理解; untuk 即時応答 tanggapan 1–3
  dibacakan oleh `Man`/`Woman` dengan penanda `{"text":"1"}` dst. atau ditulis "1. …" di teks), item latihan hanya `"1番：____"`.
- Total naskah beraudio per unit: ± 1.500–3.000 huruf Jepang.

## Latihan (dikoreksi otomatis di reader)
```json
{"prompt":"問題…（instruksi Jepang） — Artinya: …",
 "tipe":"isian",
 "pilihan":["1","2","3","4"],
 "items":["社長の発言は、明らかに会社の方針を**逸脱**していた。 (1) いつだつ (2) いっだつ (3) いつたつ (4) えつだつ ____"]}
```
- JANGAN diawali "Latihan 1." (nomor ditambah perakit).
- Tiap item tepat SATU `____` — di ujung untuk pilihan ganda, atau di posisi celah untuk 文法形式/文脈規定.
- Opsi ditulis `(1) … (2) … (3) … (4) …`, `"pilihan":["1","2","3","4"]`, kunci = angka. Sebar kunci merata.
- 用法: item = kata yang diuji lalu empat kalimat `(1) … (2) … (3) … (4) … ____`.
- 文の組み立て: kalimat dengan `［　］［　］［★］［　］` (bukan garis bawah), opsi 4 potongan, `____` di ujung; kunci = nomor potongan di ★.
- Item tidak boleh memuat " / ". Satu item = satu soal.
- `answers[k]` = satu string, potongan per item dipisah " — "; jumlah potongan = jumlah item; tiap kunci ∈ pilihan.
- Pengecoh bermutu: bunyi mirip (長音, 促音, 濁音), bacaan kanji dari kata lain, kata sekelas yang salah kolokasi, pola tata
  bahasa yang maknanya dekat tapi syarat sambungan/nuansanya beda.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` tiap soal (kutip frasa sumber dengan *miring*, jelaskan tiap pengecoh singkat),
lalu satu `kotak` "Yang perlu dicatat" (2–3 poin). Tugas mandiri diberi model jawaban dalam `kotak`.

## Validasi sebelum selesai
1. `node -e "JSON.parse(require('fs').readFileSync('content/ebook/jlpt-n1-prep/unit-NN.json','utf8'))"`
2. `node scripts/cek-unit-ebook.mjs jlpt-n1-prep` → unitmu tidak muncul di daftar masalah.
3. Jumlah item = jumlah kunci; tiap item tepat satu `____`; tiap kunci ∈ pilihan; tak ada " / "; kunci tersebar merata.
4. Periksa ulang bahasa Jepangnya: okurigana, cara baca, partikel, sambungan pola, keigo. Jawaban benar HARUS satu-satunya yang benar.
5. Angka tentang tes cocok dengan "Tentang tesnya" di atas.

## Sumber (dicek 23 Des 2026)
- JEES, jadwal & waktu tiap bagian JLPT Desember 2026 (N1: 言語知識・読解 110 menit, 聴解 55 menit):
  https://info.jees-jlpt.jp/info/2026-2jisshiannnai.html
- JEES, tanggal tes 2026 & aturan satu level per sesi: https://info.jees-jlpt.jp/
- Japan Foundation, referensi CEFR di hasil JLPT mulai Desember 2025 (N1: 100–141 B2, 142+ C1; hanya yang lulus):
  https://www.jpf.go.jp/e/project/japanese/teach/tsushin/news/202601.html · https://jlpt.jp/e/about/cefr_reference.html
- Japan Foundation, revisi waktu & jumlah soal N1 mulai Desember 2022 (聴解 60 → 55 menit; 課題理解 6→5, ポイント理解 7→6,
  概要理解 6→5, 即時応答 13→11, 統合理解 3): https://jlpt.jp/sp/e/topics/202208051659677223.html (diringkas dari hasil
  pencarian karena situsnya sedang pemeliharaan).
- Situs resmi JLPT (bagian tes, skor & 基準点, ringkasan level, contoh soal):
  https://www.jlpt.jp/e/guideline/testsections.html · https://www.jlpt.jp/e/guideline/results.html ·
  https://www.jlpt.jp/e/about/levelsummary.html · https://www.jlpt.jp/e/samples/forlearners.html
  Catatan: saat riset (23 Des 2026) jlpt.jp sedang pemeliharaan sehingga tabel susunan soal tidak bisa dibuka langsung;
  jumlah soal per 問題 bagian 言語知識・読解 ditulis "kira-kira". Skala 0–60 × 3, lulus N1 100/180 dan 基準点 19 adalah
  aturan baku JLPT sejak 2010.
