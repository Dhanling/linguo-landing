# Skema unit modul Goethe-Zertifikat C1 Prep (content/ebook/goethe-c1-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs goethe-c1-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs goethe-c1-prep` — WAJIB 0 masalah.
Patokan gaya & bentuk berkas: `content/ebook/pte-prep/SKEMA.md`, modul kembaran `content/ebook/goethe-b1-prep/` dan unit IELTS
(`ielts-prep/unit-06.json` Reading, `unit-01.json` Listening, `unit-15.json` Speaking). Semua aturan blok, latihan, dan
pembahasan di SKEMA PTE berlaku di sini, KECUALI yang khusus PTE (nama penutur, jumlah unit, fakta tes).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
Sumber utama: *Handbuch Goethe-Zertifikat C1 — Prüfungsziele, Testbeschreibung* (Goethe-Institut, © 2024), yang memuat
Modellsatz resmi. Format ini **baru**: ujian C1 direvisi 2019–2023 dan versi baru berlaku sejak **1 Januari 2024** dengan nama
yang sama. Modul ini mengikuti format 2024 — BUKAN format C1 lama (yang punya Lesen dengan teks berlubang ketik, Hören 2 Teil,
Schreiben grafik, dsb.). Jangan pernah mendeskripsikan format lama.
- Goethe-Zertifikat C1 = ujian bahasa Jerman jenjang C1 GER (penggunaan bahasa yang kompeten: studi, kerja, kehidupan publik).
  Untuk dewasa, rekomendasi usia minimal 16 tahun. Tidak ada syarat ikut kursus; Goethe menyebut kira-kira 800–1.000 UE
  (unit pelajaran 45 menit) untuk mencapai level ini. Diakui banyak universitas di negara berbahasa Jerman sebagai syarat studi.
- **Empat modul**: Lesen, Hören, Schreiben (tertulis, kelompok) dan Sprechen (lisan, biasanya **berpasangan** dengan dua penguji;
  kalau peserta ganjil/tunggal → ujian sendiri, salah satu penguji menjadi lawan bicara). Tiap modul bisa diambil terpisah.
- Tiap modul **maksimal 100 poin**; **lulus = minimal 60 poin (60 %) per modul**. Predikat resmi: 90–100 *sehr gut*,
  80–89 *gut*, 70–79 *befriedigend*, 60–69 *ausreichend*, 0–59 *nicht bestanden*. Modul lulus → sertifikat modul;
  keempat modul lulus dalam satu tanggal atau dalam satu tahun (di Goethe-Institut di satu negara) → bisa mendapat sertifikat
  gabungan. Hasil diumumkan antara satu hari hingga enam minggu, tergantung pusat ujian.
- Versi kertas dan digital ada (tergantung lokasi); isinya sama. Kamus dan HP dilarang.
- **Lesen — 65 menit (termasuk 5 menit memindahkan jawaban), 4 Teil, 30 soal, ± 2.000 kata.** Urutan pengerjaan bebas;
  waktu per Teil hanya anjuran. Tiap soal benar = 1 poin, tanpa pengurangan.
  - Teil 1 (anjuran 10 menit, soal 1–8): artikel informatif/populer-ilmiah ± 320 kata dengan **8 celah** (+ 1 contoh);
    tiap celah **4 pilihan a/b/c/d** — menguji kosakata & struktur (preposisi, konektor, kata ganti relatif, kolokasi,
    *Funktionsverbgefüge*, kata keterangan).
  - Teil 2 (anjuran 20 menit, soal 9–15): artikel padat informasi ± 680 kata tentang tema ilmiah umum; **7 soal pilihan ganda
    a/b/c**; urutan soal = urutan teks.
  - Teil 3 (anjuran 20 menit, soal 16–23): komentar atau reportase ± 530 kata tentang tema kontroversial; **8 celah kalimat**,
    pilih dari **10 kalimat a–j** (+ contoh 0); **dua kalimat tidak terpakai**.
  - Teil 4 (anjuran 15 menit, soal 24–30): **tiga tulisan pakar** (± 430 kata total) di majalah/forum; **7 pernyataan** —
    siapa yang mengatakannya (a, b, c)? **Dua pernyataan tidak cocok dengan siapa pun → 0**.
- **Hören — ± 40 menit (termasuk jeda), 4 Teil, 30 soal, ± 2.300 kata; Teil 1 dan 3 diputar SEKALI, Teil 2 dan 4 DUA KALI.**
  Sesudah Teil 4 ada **3 menit** untuk memindahkan jawaban. Tempo bicara penutur asli. Semua soal 3 pilihan.
  - Teil 1 (soal 1–6): podcast/radio, satu pembicara mengulas **tiga buku/acara** (± 420 kata); **sekali**; 60 detik membaca soal;
    6 pernyataan → milik buku **a, b, atau c**.
  - Teil 2 (soal 7–15): **wawancara radio** dengan seorang pakar (seni, budaya, politik, sains), ± 620 kata; **dua kali**;
    60 detik membaca soal; 9 pernyataan → **a stimmt · b stimmt nicht · c dazu wird nichts gesagt**.
  - Teil 3 (soal 16–23): **diskusi** moderator + dua pakar tentang topik aktual, ± 710 kata; **sekali**, dipotong jadi
    **4 bagian**; tiap bagian **2 soal a/b/c**; **30 detik** membaca dua soal sebelum tiap bagian. Peserta diskusi saling memanggil nama.
  - Teil 4 (soal 24–30): **ceramah/kuliah** (konteks publik, kerja, atau akademik), ± 540 kata; **dua kali**; **90 detik**
    membaca soal; **7 soal a/b/c**.
- Tabel resmi poin Lesen/Hören (soal benar → poin): 30→100 · 29→97 · 28→93 · 27→90 · 26→87 · 25→83 · 24→80 · 23→77 · 22→73 ·
  21→70 · 20→67 · 19→63 · **18→60 (batas lulus)** · 17→57 · 16→53 · 15→50. Untuk tes mini berskala kecil di Unit 12, konversi
  SELALU diberi label **perkiraan**.
- **Schreiben — 75 menit, 2 Teil.** Panjang kedua teks bersama minimal ± 350 kata.
  - Teil 1 (anjuran 50 menit): **Diskussionsbeitrag** di forum internet serius (anonim, register **netral**), **± 230 kata**,
    menjawab **4 poin isi** (mis. menjelaskan kriteria, berargumen dengan contoh, menyebut alasan kontra, menjelaskan alternatif).
  - Teil 2 (anjuran 25 menit): **e-mail (semi-)formal** ke orang yang tidak akrab (atasan, dosen, penyedia layanan, instansi),
    bentuk **Sie**, **± 120 kata**, **4 poin isi** yang menuntut kepekaan (keluhan, permintaan khusus, menunjukkan pengertian, kompromi).
  - Kriteria per Teil: **Erfüllung** (poin isi, fungsi bahasa, register, kesopanan di Teil 2) · **Kohärenz** (susunan teks,
    penghubung) · **Wortschatz** · **Strukturen** (termasuk ejaan & tanda baca); skala **A–E** (A, B = setara C1; C sedikit di bawah;
    D jauh di bawah; E tak bisa dinilai). Kalau teks diperkirakan **kurang dari 50 % panjang** yang diminta atau **salah topik** →
    Erfüllung 0 → **seluruh Teil 0 poin**. Dinilai dua penguji terlatih; hasilnya dirata-rata. JANGAN menulis bobot poin per kriteria.
- **Sprechen — ± 20 menit untuk dua peserta; persiapan 20 menit** (diawasi, tanpa alat bantu). Catatan dari persiapan boleh dibawa
  dan dilihat, tapi harus bicara sebisa mungkin **bebas**. Dibuka obrolan pemanasan singkat (nama, asal, pekerjaan, lama belajar).
  - Teil 1 *Vortrag halten* (± 7 menit per orang): pilih **satu dari dua topik**; ceramah singkat di seminar **± 5 menit** dengan
    **4 poin** (mis. memberi contoh, berargumen pro/kontra, menanggapi langkah yang perlu, memberi usulan) — struktur pembuka, isi,
    penutup; lalu **± 2 menit tanya-jawab** (pasangan dan penguji bertanya; kamu juga harus bertanya pada pasangan sesudah ia presentasi).
  - Teil 2 *Diskussion führen* (± 5 menit berdua): topik kontroversial dengan **teks pemantik pendek + 4 poin**; bertukar argumen,
    menanggapi pasangan; konsensus tidak wajib, tapi sesuai tugas perlu kesepakatan atau rangkuman posisi. Penguji TIDAK menunjuk
    siapa yang mulai.
  - Kriteria: Teil 1 Erfüllung, **Kohärenz**, Wortschatz, Strukturen; Teil 2 Erfüllung, **Interaktion**, Wortschatz, Strukturen;
    **Aussprache** dinilai sekali untuk keseluruhan. Skala A–E seperti Schreiben.
- Kosakata: Goethe tidak menerbitkan daftar kata wajib C1; acuannya *Profile Deutsch* dan teks otentik. Jangan menulis
  "daftar kosakata resmi C1".

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | LESEN · TEIL 1 | Lückentext 4 pilihan: preposisi + kasus, konektor, *Funktionsverbgefüge*, kolokasi, kata ganti relatif/*da-/wo-* |
| 2 | LESEN · TEIL 2 | Artikel padat informasi, 7 soal a/b/c: parafrase, nominalisasi, hedging (*soll*, *gilt als*, *laut*) |
| 3 | LESEN · TEIL 3 | Komentar: memasukkan 8 kalimat dari 10 (a–j); kohesi: kata ganti, *dies*, konektor, kontras |
| 4 | LESEN · TEIL 4 | Tiga tulisan pakar, 7 pernyataan a/b/c/0; sikap implisit, *zwar … aber*, membedakan fakta yang disebut vs pendapat |
| 5 | HÖREN · TEIL 1 | Podcast tiga buku (sekali): menangkap ciri pembeda tiap buku |
| 6 | HÖREN · TEIL 2 | Wawancara pakar (dua kali): stimmt · stimmt nicht · dazu wird nichts gesagt |
| 7 | HÖREN · TEIL 3 | Diskusi moderator + dua pakar (sekali, 4 bagian): opini, bantahan, siapa bicara |
| 8 | HÖREN · TEIL 4 | Ceramah (dua kali): struktur ceramah, angka, sebab-akibat, catatan cepat |
| 9 | SCHREIBEN · TEIL 1 | Diskussionsbeitrag ± 230 kata: 4 poin isi, paragraf, register netral, konektor C1 |
| 10 | SCHREIBEN · TEIL 2 | E-mail semi-formal ± 120 kata: keluhan/permintaan halus, Konjunktiv II, register Sie |
| 11 | SPRECHEN · TEIL 1 & 2 | Vortrag 5 menit + tanya-jawab; diskusi 5 menit berdua: Redemittel, interaksi, menjaga giliran |
| 12 | MODELLTEST · ALLE MODULE | Tes latihan mini keempat modul (skala diperkecil) + kunci + tabel konversi skor **perkiraan** |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, gaya unit IELTS/PTE/Goethe B1.
  Level C1: jangan menjelaskan grammar dasar. Jelaskan jebakan level atas dan kesalahan khas penutur Indonesia: preposisi tetap
  verba/nomina (*Einfluss auf*, *Kritik an*), *Funktionsverbgefüge* (*in Frage stellen*, *zur Verfügung stehen*), Genitiv &
  preposisi Genitiv (*angesichts*, *infolge*), nominalisasi, Konjunktiv I dalam kutipan, partikel modal, register netral vs akrab,
  urutan kata di anak kalimat bertingkat, kata semu-sinonim (*scheinbar/anscheinend*, *effektiv/effizient*).
- Materi tes (teks bacaan, naskah dengar, soal, model jawaban): **bahasa Jerman standar C1**, otentik, gaya pers/akademik/radio,
  konteks D-A-CH. Nama, kota, lembaga, studi fiktif tapi masuk akal (jangan mengarang data seakan fakta nyata tentang lembaga
  nyata). SEMUA teks dan soal buatan sendiri; jangan menyalin Modellsatz (contoh: StadtTours, Handy der Eltern, Datenschutz,
  Handschrift, Wohnen der Zukunft, EU-Maßnahmen, Studienwahl, Großraumbüro, Klimastreik, Impfpflicht = JANGAN dipakai sebagai tema).
- Nama bagian ditulis dalam bahasa Jerman seperti di tes (Lesen Teil 1, Hören Teil 2, Schreiben Teil 1, Sprechen Teil 2 …).
- Ejaan Jerman baru (*dass*, *muss*, *Straße*), Umlaut ä ö ü. Tanda kutip Jerman „…“ boleh.
- Perintah latihan berbahasa Jerman WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Markdown ringan: `**tebal**`, `*miring*`; `·` ditulis langsung; tanpa entitas HTML; tanpa " / " di dalam item latihan.
- `ruby: false`. JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Ukuran tiap unit **18–30 KB**; 3–5 latihan, **15–22 item** per unit.

## Bentuk berkas & blok
Sama dengan SKEMA PTE: `jenis: "testprep"`, `skill`, `title`, `title_target` (Jerman), `goal`, `bekal` (3), `sections`
(4–6 bagian: bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan → tugas terbuka/menilai diri),
`exercises`, `answers` (satu string per latihan, kunci dipisah " — "), `pembahasan` (tabel `["No","Jawaban","Alasan & pengecoh"]`
+ model jawaban dalam `kotak` + kotak "Yang perlu dicatat"). Blok: `p`, `sub`, `list`, `kotak`, `tabel`, `passage`, `transkrip`.
JSON indentasi 1 spasi. JANGAN menambah kunci `audio` (diisi terpusat sesudahnya).

### Naskah audio (`transkrip`)
- Tulis `{"type": "transkrip", "title": "…", "lines": [...]}` — kunci `"type"` lalu `"title"` di baris yang sama.
- Penutur yang boleh HANYA: **`Man`**, **`Woman`**, **`Speaker`**, **`Narrator`**, **`Model`**. Baris tanpa `speaker` = penanda
  yang dibacakan narator (mis. `{"text": "**Abschnitt 1**"}`).
  - Hören Teil 1 (podcast): `Speaker` atau `Woman`/`Man` (satu suara).
  - Hören Teil 2 (wawancara): moderator = `Woman`, pakar = `Man` (atau sebaliknya; nama disebut di teks).
  - Hören Teil 3 (diskusi): **moderator = `Speaker`**, pakar perempuan = `Woman`, pakar laki-laki = `Man`; mereka saling memanggil
    nama (*Frau Dr. Albers*, *Herr Kessler*). Tandai bagian dengan baris narator `**Abschnitt 1**` … `**Abschnitt 4**`.
  - Hören Teil 4 (ceramah): `Woman` atau `Man`.
  - Sprechen: model ceramah → `Model`; model diskusi → `Man` + `Woman`.
- Blok contoh di bagian strategi berjudul **"Cuplikan: …"** (tidak ikut audio). Naskah latihan di section "Naskah audio latihan"
  dibuka paragraf "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya."
- Total naskah beraudio di unit Hören: 600–1.100 kata.

### Latihan
- `{"prompt":"… — Artinya: …","tipe":"isian","pilihan":[…],"items":["… ____"]}`; tiap item tepat satu `____`.
- Lesen Teil 1: item = kalimat dengan celah + opsi di ujung: `"1. Die Stadt hat ____ der hohen Kosten auf das Projekt verzichtet. (a) wegen (b) trotz (c) statt (d) dank"`, `"pilihan":["a","b","c","d"]`.
- a/b/c: opsi di dalam item `"… (a) … (b) … (c) … ____"`, `"pilihan":["a","b","c"]`.
- Lesen Teil 3: kalimat a–j dicetak di `sections` (tabel atau list); item = `"Lücke 16: ____"`, `"pilihan":["a","b","c","d","e","f","g","h","i","j"]`.
- Lesen Teil 4: `"pilihan":["a","b","c","0"]`.
- Hören Teil 2: `"pilihan":["a","b","c"]` dengan a = stimmt, b = stimmt nicht, c = dazu wird nichts gesagt (tulis di prompt).
- Schreiben/Sprechen: latihan TERTUTUP yang melatih keputusan (pilih konektor dari bank kata, pilih kalimat beregister tepat a/b/c,
  tandai poin isi yang terlewat Ja/Nein, pilih Redemittel yang pas, koreksi preposisi). Tugas terbuka di `sections`, model di `pembahasan`.
- Isian terbuka: kunci SATU kata/frasa pendek, satu bentuk sah saja.
- Kunci tersebar merata; pengecoh bermutu (kata dari teks dengan makna lain; masuk akal tapi tak disebut; kebalikan).

## Lampiran (meta.back)
Kosakata & ungkapan inti C1 per tema (tabel: Deutsch · Arti · Contoh), *Funktionsverbgefüge* & verba/nomina + preposisi,
konektor & Redemittel C1 (Schreiben/Sprechen), rencana belajar 2/4/8 minggu, tips hari-H.

## Sumber
- Handbuch Goethe-Zertifikat C1, Prüfungsziele · Testbeschreibung (2024): https://goethe.de/pro/relaunch/prf/bg/Handbuch_Pruefungsziele_Testbeschreibung_C1.pdf
- Durchführungsbestimmungen Goethe-Zertifikat C1: https://www.goethe.de/pro/relaunch/prf/fr/Durchfuehrungsbestimmungen_C1_neu.pdf
- Halaman ujian Goethe-Zertifikat C1: https://www.goethe.de/ins/de/de/prf/gzc1.cfm · informasi tambahan: https://www.goethe.de/ins/cs/de/spr/prf/gzc1/w24.html
