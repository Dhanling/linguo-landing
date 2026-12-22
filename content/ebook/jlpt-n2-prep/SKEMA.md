# Skema unit modul JLPT N2 Prep (content/ebook/jlpt-n2-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs jlpt-n2-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs jlpt-n2-prep` — WAJIB 0 masalah, lalu
`node scripts/cek-latihan-ebook.mjs jlpt-n2-prep`.
Patokan gaya & bentuk berkas: `content/ebook/pte-prep/SKEMA.md` dan unit IELTS
(`ielts-prep/unit-06.json` Reading, `unit-01.json` Listening + transkrip, `unit-15.json` Speaking).
Semua aturan blok & latihan PTE berlaku di sini, kecuali yang khusus PTE (penutur, tipe soal).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **JLPT** (日本語能力試験 *Nihongo Nōryoku Shiken*) diselenggarakan Japan Foundation (di luar Jepang, bersama lembaga
  lokal) dan JEES (di Jepang). Dua kali setahun: **Juli dan Desember** (2026: 5 Juli dan 6 Desember). Satu peserta hanya
  boleh mengambil satu level per penyelenggaraan. Di luar Jepang jadwal & kota ditentukan penyelenggara lokal — cek sendiri.
- Tes kertas, **lembar jawaban komputer (マークシート), seluruhnya pilihan ganda**. Tidak ada tes bicara dan menulis.
  Pilihan biasanya 4 (1–4); di 聴解 即時応答 pilihannya 3. Tidak ada pengurangan nilai untuk jawaban salah → jangan
  pernah mengosongkan jawaban.
- **Bagian & waktu N2** (jadwal resmi JEES untuk JLPT Desember 2026):
  - **言語知識（文字・語彙・文法）・読解 — 105 menit** (satu blok waktu; kosakata, tata bahasa, dan bacaan dikerjakan
    dalam satu buklet, kamu sendiri yang membagi waktunya).
  - **聴解 — 50 menit** (kira-kira; audio diputar SEKALI, tidak ada jeda mundur).
- **Skor N2** (skala berskala/尺度得点, bukan jumlah benar mentah): tiga bagian nilai —
  言語知識（文字・語彙・文法） 0–60, 読解 0–60, 聴解 0–60; **total 0–180**.
  **Lulus = total ≥ 90 DAN tiap bagian ≥ 19** (基準点). Total tinggi tapi satu bagian 18 = tidak lulus.
  Karena skornya berskala, jumlah benar tidak bisa dikonversi persis — tabel konversi di modul ini selalu ditandai **perkiraan**.
- Hasil: di Jepang dikirim pos akhir September (tes Juli) dan akhir Februari (tes Desember); hasil daring diumumkan lebih
  dulu di situs penyelenggara. Penilaian ulang tidak tersedia. Jangan menulis tanggal lain.
- **Ringkasan kemampuan N2 versi resmi**: memahami bahasa Jepang dalam situasi sehari-hari, plus sampai batas tertentu bahasa
  Jepang di situasi yang lebih luas — membaca artikel koran/majalah, ulasan dan tulisan bertopik umum yang jelas alurnya;
  mendengar percakapan dan berita berkecepatan hampir alami dan menangkap alur, isi, serta hubungan antartokoh.
- **Daftar kosakata/kanji resmi TIDAK ada** (tidak diterbitkan sejak format 2010). Angka yang beredar (± 6.000 kata,
  ± 1.000 kanji untuk N2) adalah **perkiraan umum, bukan angka resmi** — kalau disebut, tulis "perkiraan umum".
- **Susunan soal N2** (問題 = nomor bagian di buklet; jumlah soal **kira-kira**, jangan ditulis sebagai angka pasti —
  pakai "kira-kira"/"sekitar"; penyelenggara menyatakan jumlah soal di tes sebenarnya bisa berbeda):
  - 文字・語彙: 問題1 **漢字読み** (cara baca kanji, ± 5) · 問題2 **表記** (kanji yang tepat untuk kata berhiragana, ± 5) ·
    問題3 **語形成** (imbuhan/kata majemuk: 〜化, 不〜, 〜感, 〜性…, ± 3–5) · 問題4 **文脈規定** (kata yang cocok di konteks, ± 7) ·
    問題5 **言い換え類義** (sinonim terdekat, ± 5) · 問題6 **用法** (kalimat yang memakai kata dengan benar, ± 5).
  - 文法: 問題7 **文法形式の判断** (pola tata bahasa di celah, ± 12) · 問題8 **文の組み立て** (menyusun 4 potongan, menjawab
    posisi ★, ± 5) · 問題9 **文章の文法** (celah tata bahasa dalam satu teks, ± 4–5).
  - 読解: 問題10 **内容理解（短文）** (± 5 teks ± 200 huruf, 1 soal tiap teks) · 問題11 **内容理解（中文）** (± 3 teks ± 500 huruf,
    3 soal tiap teks) · 問題12 **統合理解** (membandingkan dua teks A & B, ± 2 soal) · 問題13 **主張理解（長文）**
    (satu esai ± 900 huruf, ± 3 soal tentang pendapat penulis) · 問題14 **情報検索** (brosur/pengumuman ± 700 huruf, ± 2 soal).
  - 聴解: 問題1 **課題理解** (apa yang harus dilakukan SESUDAH ini; pilihan tercetak, ± 5) · 問題2 **ポイント理解**
    (alasan/hal tertentu; ada waktu membaca pilihan sebelum audio, ± 5–6) · 問題3 **概要理解** (maksud/pendapat pembicara;
    pilihan TIDAK tercetak, hanya dibacakan, ± 5) · 問題4 **即時応答** (satu ucapan → pilih tanggapan yang tepat dari 3,
    tak ada apa pun tercetak, ± 11–12) · 問題5 **統合理解** (percakapan/penjelasan panjang dengan beberapa informasi, ± 3–4;
    bagian terakhir ada dua pertanyaan dengan pilihan tercetak).
- Pola audio 聴解 (menurut contoh soal resmi): 問題1–2 — narator menyebut situasi + pertanyaan → percakapan → pertanyaan
  diulang. 問題3 — situasi → monolog/percakapan → pertanyaan → pilihan 1–4 dibacakan. 問題4 — ucapan → tanggapan 1–3 dibacakan.
- Target pembaca: sudah lulus N3 atau menguasai tata bahasa N3, mengincar **N2 lulus aman (± 110+)** — syarat umum kerja
  di perusahaan Jepang, beasiswa, dan visa kerja berbasis poin. Jangan menulis klaim syarat visa yang spesifik.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | 文字・語彙 · 漢字読み・表記 | 問題1–2: on/kun-yomi, rendaku, onbiki, kanji mirip; strategi bunyi panjang/pendek, つ kecil |
| 2 | 文字・語彙 · 語形成・文脈規定 | 問題3–4: imbuhan 〜化・〜性・〜的・不〜・無〜・再〜・〜感・〜済み; kolokasi, katakana |
| 3 | 文字・語彙 · 言い換え・用法 | 問題5–6: sinonim (kata kerja, fukushi, onomatope), cara menguji 用法 |
| 4 | 文法 · 文法形式の判断 | 問題7: pola N2 inti (〜にもかかわらず, 〜からこそ, 〜わけにはいかない, 〜ざるを得ない, 〜に際して, 〜をめぐって …) + keigo |
| 5 | 文法 · 文の組み立て・文章の文法 | 問題8–9: menyusun ★, penghubung (それにしても, ところが, つまり), kosoado, sudut pandang |
| 6 | 読解 · 内容理解（短文・中文） | 問題10–11: menemukan inti, 筆者の言いたいこと, rujukan これ/それ, alasan 〜から |
| 7 | 読解 · 統合理解・主張理解 | 問題12–13: membandingkan A dan B, pendapat penulis di esai panjang |
| 8 | 読解 · 情報検索 | 問題14: membaca brosur/pengumuman dari syarat soal |
| 9 | 聴解 · 課題理解・ポイント理解 | 問題1–2: "apa yang dilakukan dulu", ralat, alasan sebenarnya |
| 10 | 聴解 · 概要理解 | 問題3: pilihan tidak tercetak, menangkap pendapat & tema |
| 11 | 聴解 · 即時応答・統合理解 | 問題4–5: tanggapan alami (keigo, ungkapan khas), membandingkan beberapa pilihan |
| 12 | 模擬試験 · ミニテスト | Tes latihan mini semua bagian + kunci + tabel konversi skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek. Jelaskan cara berpikir
  menjawab soal dan jebakan khas pembelajar Indonesia (bunyi panjang おう/おお, つ kecil, rendaku, partikel, keigo).
- Materi ujian (bacaan, naskah dengar, soal, model jawaban): **bahasa Jepang** tingkat N2 alami, otentik setara JLPT.
  SEMUA soal & bacaan buatan sendiri — JANGAN menyalin soal resmi/buku berhak cipta. Nama orang/perusahaan fiktif.
  Gaya tulisan: bacaan esai pakai だ・である; pengumuman/surat pakai です・ます; percakapan alami (kantor, kampus, toko, rumah).
- Perintah latihan berbahasa Jepang WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
  Contoh: `"問題1　＿＿の言葉の読み方として最もよいものを、1・2・3・4から一つ選びなさい。 — Artinya: pilih cara baca yang paling tepat untuk kata bergaris bawah."`
- **Furigana (ruby)** — `meta.ruby: true`, sintaks `[漢字|かんじ]` (hiragana): untuk N2 furigana HANYA di
  (a) kanji di atas N2 (kanji level N1/jarang) di bacaan, (b) tabel kosakata/pola (atau kolom 読み terpisah), (c) pembahasan bila
  membantu. Bacaan ujian biasa TANPA furigana, seperti ujian aslinya. **Di item 漢字読み/表記 JANGAN memberi ruby** (membocorkan jawaban).
  Ruby per kata, bukan per huruf: `[深刻|しんこく]`.
- Kata bergaris bawah di soal ditulis sebagai `**kata**` (tebal) — sebutkan di prompt "kata yang dicetak tebal (＿＿)".
- Markdown ringan: `**tebal**`, `*miring*`. JANGAN pakai `*` untuk hal lain. Titik tengah tulis langsung `·`. Tanpa entitas HTML.
  Jangan pakai " / " (spasi-garis miring-spasi) di dalam item latihan.
- Tiap unit: berkas **18–30 KB**; 3–5 latihan; total **15–22 item**.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga, tanpa tautan) dan
  "contoh soal resmi di situs JLPT".

## Bentuk berkas `unit-NN.json`
```json
{
 "jenis": "testprep",
 "skill": "文字・語彙 · 漢字読み・表記",
 "title": "Judul unit (Indonesia + istilah tes)",
 "title_target": "Subjudul bahasa Jepang, mis. 漢字の読み方と表記",
 "goal": "Satu-dua kalimat: yang bisa dilakukan siswa setelah unit ini.",
 "bekal": ["tiga kemampuan konkret", "…", "…"],
 "sections": [ { "title": "…", "blocks": [ …blok… ] } ],
 "exercises": [ …latihan… ],
 "answers": [ "kunci — kunci — kunci", … ],
 "pembahasan": [ { "title": "Pembahasan", "blocks": [ …blok… ] } ]
}
```
`sections` 4–6 bagian: **bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan (bacaan/naskah/tabel pola) →
tugas mandiri + menilai diri**. JSON indentasi 1 spasi, satu baris per baris naskah/item.

## Jenis blok
Sama dengan PTE: `p`, `sub`, `list`, `kotak` (title + items), `tabel` (head + rows, jumlah sel = jumlah head),
`passage` (title, words = perkiraan jumlah HURUF Jepang, paragraphs [{label, text}] atau string),
`transkrip` (lihat di bawah), `grafik`, `gambar`.

### Naskah audio (`transkrip`) — unit 9, 10, 11, 12 WAJIB punya
- Tulis PERSIS `{"type": "transkrip", "title": "…", "lines": [...]}` — urutan kunci `"type"` lalu `"title"` di baris yang sama.
- Penutur HANYA: `Man`, `Woman`, `Narrator` (situasi & pertanyaan), `Speaker` (ucapan lepas/monolog/pengumuman), `Model`.
- Baris tanpa `speaker` = penanda yang dibacakan narator, mis. `{"text":"**1番**"}`.
- Tanpa ruby di dalam naskah transkrip. Bahasa Jepang biasa.
- Blok contoh di bagian strategi berjudul berawalan **"Cuplikan: …"** (tidak ikut audio).
- Naskah audio latihan ditaruh di section tersendiri "Naskah audio latihan" yang dibuka paragraf
  "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya."
- Untuk 概要理解 dan 即時応答: pilihan jawaban (1–4 atau 1–3) DIBACAKAN di naskah (baris `Narrator` atau `Man`/`Woman`
  sesuai tes), dan item latihan hanya `"1番：____"` dengan `"pilihan":["1","2","3"]` atau `["1","2","3","4"]`.
- Total naskah beraudio per unit: ± 1.500–3.000 huruf Jepang.

## Latihan (dikoreksi otomatis di reader)
```json
{"prompt":"問題…（instruksi Jepang） — Artinya: …",
 "tipe":"isian",
 "pilihan":["1","2","3","4"],
 "items":["彼の**態度**には誠意が感じられない。 (1) たいど (2) たいどう (3) だいど (4) だいどう ____"]}
```
- JANGAN diawali "Latihan 1." (nomor ditambah perakit).
- Tiap item tepat SATU `____` — di ujung untuk pilihan ganda, atau di posisi celah untuk 文法形式/文脈規定:
  `"会議の資料は、明日までに ____ ことになっている。 (1) 提出する (2) 提出した (3) 提出して (4) 提出しよう"`.
- Opsi ditulis `(1) … (2) … (3) … (4) …`, `"pilihan":["1","2","3","4"]`, kunci = angka. Sebar kunci merata (1–4 kira-kira sama banyak).
- 文の組み立て: item = kalimat dengan ＿＿ ＿＿ ★ ＿＿ ditulis sebagai `［　］［　］［★］［　］` (bukan garis bawah), opsi 4 potongan,
  lalu `____` di ujung; kunci = nomor potongan yang masuk ★.
- Item tidak boleh memuat " / ". Satu item = satu soal.
- Kunci `answers[k]` = satu string, potongan per item dipisah " — "; jumlah potongan = jumlah item; tiap kunci ∈ pilihan.
- Pengecoh bermutu: bunyi mirip (しょう vs しょ, 濁音), kanji mirip, kata sekelas yang salah kolokasi, pola tata bahasa
  yang maknanya dekat tapi syarat sambungannya beda.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` tiap soal (kutip frasa sumber dengan *miring*, jelaskan tiap pengecoh singkat),
lalu satu `kotak` "Yang perlu dicatat" (2–3 poin). Tugas mandiri (mis. membuat kalimat dengan pola) diberi model jawaban dalam `kotak`.

## Validasi sebelum selesai
1. `node -e "JSON.parse(require('fs').readFileSync('content/ebook/jlpt-n2-prep/unit-NN.json','utf8'))"`
2. `node scripts/cek-unit-ebook.mjs jlpt-n2-prep` → unitmu tidak muncul di daftar masalah.
3. Jumlah item = jumlah kunci; tiap item tepat satu `____`; tiap kunci ∈ pilihan; tak ada " / "; kunci tersebar merata.
4. Periksa ulang bahasa Jepangnya: okurigana, cara baca (on/kun, rendaku, bunyi panjang), partikel, sambungan pola
   (V辞書形/Vた形/Nの…), keigo. Pastikan jawaban benar MEMANG satu-satunya yang benar.
5. Angka tentang tes cocok dengan "Tentang tesnya" di atas.

## Sumber (dicek 22 Des 2026)
- JEES, jadwal & waktu tiap bagian JLPT Desember 2026 (N2: 言語知識・読解 105 menit, 聴解 50 menit):
  https://info.jees-jlpt.jp/info/2026-2jisshiannnai.html
- JEES, tanggal tes 2026 & aturan satu level per sesi: https://info.jees-jlpt.jp/
- JEES FAQ hasil (waktu pengiriman hasil, tanpa penilaian ulang): https://info.jees-jlpt.jp/faq/results.html
- Situs resmi JLPT (bagian tes, susunan soal, skor & 基準点, ringkasan level, contoh soal):
  https://www.jlpt.jp/e/guideline/testsections.html · https://www.jlpt.jp/e/guideline/results.html ·
  https://www.jlpt.jp/e/about/levelsummary.html · https://www.jlpt.jp/e/samples/forlearners.html
  Catatan: saat riset (22 Des 2026) jlpt.jp sedang dalam pemeliharaan sehingga halaman susunan soal tidak bisa dibuka;
  karena itu jumlah soal per 問題 ditulis "kira-kira". Skala skor 0–60 × 3, lulus 90/180 dan 基準点 19 adalah aturan
  baku JLPT N1–N3 sejak 2010 — cek ulang di halaman results.html bila situsnya sudah pulih.
