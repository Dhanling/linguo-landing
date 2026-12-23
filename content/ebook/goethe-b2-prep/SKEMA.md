# Skema unit modul Goethe-Zertifikat B2 Prep (content/ebook/goethe-b2-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs goethe-b2-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs goethe-b2-prep` — WAJIB 0 masalah.
Patokan gaya & bentuk berkas: `content/ebook/pte-prep/SKEMA.md`, modul kakaknya `content/ebook/goethe-b1-prep/`
(baca `unit-01.json`, `unit-05.json`, `unit-12.json`) dan unit IELTS (`ielts-prep/unit-06.json` Reading,
`unit-01.json` Listening, `unit-15.json` Speaking). Semua aturan blok, latihan, dan pembahasan di SKEMA PTE berlaku
di sini, KECUALI yang khusus PTE (nama penutur, jumlah unit, fakta tes).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
Sumber utama: **Modellsatz resmi Goethe-Zertifikat B2 Erwachsene** (Goethe-Institut, 2. Auflage Agustus 2025 —
"entspricht in Aufgabentypen, Itemzahl, Zeitvorgaben den Originalaufgaben der Prüfung").
- Goethe-Zertifikat B2 = ujian bahasa Jerman jenjang B2 (Kerangka Acuan Eropa/GER). Versi dewasa: dianjurkan mulai usia
  **16 tahun** (versi remaja mulai 15 tahun — tidak dibahas di modul ini).
- **Empat modul**: Lesen, Hören, Schreiben, Sprechen; bisa diambil **satu per satu (modular)** atau sekaligus. Tiap modul
  **maksimal 100 poin**; **lulus = minimal 60 poin (60 %) per modul**. Modul yang belum lulus bisa diulang sendiri.
- Kamus, HP, dan perangkat lain tidak boleh dipakai. Jawaban ditulis dengan pulpen biru/hitam; **hanya lembar jawaban
  (Antwortbogen) yang dinilai**. Ujian tersedia dalam versi kertas atau digital, tergantung lokasi — jangan menulis klaim lain.
- **Lesen — 65 menit, 5 Teil, 30 soal** (tiap soal ± 3,33 poin). Boleh mulai dari Teil mana saja. Waktu per Teil di bawah
  adalah **anjuran** (vorgeschlagene Arbeitszeit). Jawaban dipindahkan ke lembar jawaban DI DALAM 65 menit itu.
  - Teil 1 (18 menit, soal 1–9): forum — **4 orang (a–d)** menulis pendapat/pengalaman tentang satu topik; 9 pertanyaan
    *"Wer …?"* / *"Für wen …?"* → pilih orangnya. **Satu orang boleh dipilih beberapa kali.** (+ contoh 0)
  - Teil 2 (12 menit, soal 10–15): **reportase/artikel majalah dengan 6 celah**; kalimat pengisi **a–h** + satu kalimat contoh
    (0). **Dua kalimat tidak terpakai.**
  - Teil 3 (12 menit, soal 16–21): artikel koran yang lebih panjang → **6 soal a/b/c** (awal kalimat + tiga lanjutan).
  - Teil 4 (12 menit, soal 22–27): **8 komentar pendek (a–h)** tentang satu topik + **6 judul/pernyataan** → komentar mana
    yang cocok dengan tiap judul? **Komentar a = contoh** (tak dipakai lagi); **satu komentar tidak cocok** dengan judul mana pun.
  - Teil 5 (6 menit, soal 28–30): teks peraturan (Studienordnung, syarat kontrak, tata tertib) — daftar isi **8 judul (a–h)**,
    satu dipakai di contoh, **3 pasal** harus diberi judul; **empat judul tidak terpakai**.
- **Hören — ± 40 menit, 4 Teil, 30 soal.** Baca soal dulu, baru dengar. Sesudah Hören ada **5 menit** untuk memindahkan
  jawaban ke lembar jawaban.
  - Teil 1 (soal 1–10): **5 percakapan/ucapan pendek** sehari-hari — **didengar SEKALI** (beda dengan B1!); tiap teks 2 soal:
    satu **Richtig/Falsch** (biasanya tentang topik/situasi teks) + satu **a/b/c** (detail atau pendapat).
  - Teil 2 (soal 11–16): **wawancara radio** dengan seorang tokoh/ahli — **didengar DUA kali**; **6 soal a/b/c**;
    **90 detik** membaca soal.
  - Teil 3 (soal 17–22): **perbincangan radio beberapa orang** (moderator + dua tamu) — **didengar SEKALI**; 6 pernyataan
    *"Wer sagt das?"* → **a = Moderator, b = tamu 1, c = tamu 2**; **60 detik** membaca soal.
  - Teil 4 (soal 23–30): **ceramah/kuliah pendek (Vortrag)** — **didengar DUA kali**; **8 soal a/b/c**; **90 detik** membaca soal.
- **Schreiben — 75 menit, 2 Teil.** Boleh mulai dari mana saja.
  - Teil 1 (anjuran **50 menit**): **Forumsbeitrag ± 150 kata** — 4 poin isi (mis. pendapat, alasan, alternatif/usul,
    kelebihan & kekurangan). Wajib ada **pengantar dan penutup**.
  - Teil 2 (anjuran **25 menit**): **pesan/e-mail formal ± 100 kata** (mis. ke atasan, dosen, penyelenggara) — 4 poin isi
    (menjelaskan, menggambarkan, mengusulkan, meminta dengan sopan); kamu sendiri yang menentukan **urutan** poinnya;
    **sapaan dan salam penutup wajib**.
  - Kriteria per Teil: **Aufgabenerfüllung** (isi, panjang, fungsi bahasa, register), **Kohärenz** (susunan teks, logika,
    penghubung), **Wortschatz**, **Strukturen**; skala A–E. Kalau Aufgabenerfüllung = E (mis. **kurang dari 50 %** jumlah
    kata yang diminta, atau salah topik) seluruh Teil itu **0 poin**. Teil 1 bobotnya lebih besar dari Teil 2
    (lembar penilaian resmi: ± 60 vs ± 40 dari 100) — boleh disebut "kira-kira 60 : 40", jangan rinci lebih jauh.
- **Sprechen — ± 15 menit (ujian berpasangan; ada juga ujian sendiri), persiapan 15 menit** sendiri; boleh mencatat,
  tapi saat ujian harus **bicara bebas** (tidak membaca naskah).
  - Teil 1 *Vortrag halten* (± **4 menit per orang**, total ± 8 menit untuk berdua): pilih **satu dari dua topik**; presentasi
    pendek gaya seminar dengan **Einleitung – Hauptteil – Schluss** mengikuti 3 poin panduan (mis. jelaskan beberapa
    alternatif/bidang, jelaskan satu lebih rinci, sebut kelebihan-kekurangan dan nilai). Sesudahnya pasangan/penguji
    **bertanya**, kamu menjawab; kamu juga bertanya tentang presentasi pasangan.
  - Teil 2 *Diskussion führen* (± **5 menit** berdua): debat tentang **satu pertanyaan kontroversial** (mis. "Sollen …?");
    tukar pendapat dan argumen, tanggapi argumen pasangan, **di akhir rangkum: setuju atau tidak?** Ada butir bantuan
    (Stichpunkte) di lembar soal.
  - Kriteria: **Aufgabenerfüllung** (Teil 1 & 2), **Kohärenz** (Teil 1: penghubung, kelancaran), **Interaktion** (Teil 2:
    memulai, menjaga, mengakhiri percakapan, bereaksi, register), **Wortschatz**, **Strukturen** (per Teil), dan
    **Aussprache** untuk keseluruhan. Aufgabenerfüllung = E → Teil itu 0 poin.
- Skor yang dikutip hanya: 100 poin per modul, lulus 60. **Jangan** menulis predikat (gut/sehr gut) atau rentang nilai lain.
  Tabel konversi jumlah soal benar → poin SELALU diberi label **perkiraan** (Lesen & Hören: 30 soal, ± 3,33 poin per soal;
  18 soal benar ≈ 60 poin).

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | LESEN · TEIL 1 | Forum 4 orang ↔ 9 pertanyaan "Wer …?"; sikap & parafrase, orang dipilih berulang |
| 2 | LESEN · TEIL 2 | Reportase dengan 6 celah, kalimat a–h (2 sisa); kohesi: pronomen, konektor, kata penunjuk |
| 3 | LESEN · TEIL 3 | Artikel koran, 6 soal a/b/c; parafrase, nuansa (kaum, eher, zunehmend), pendapat vs fakta |
| 4 | LESEN · TEIL 4 & 5 | 8 komentar pendek ↔ 6 judul (1 sisa) + peraturan: 3 pasal ↔ judul (4 sisa) |
| 5 | HÖREN · TEIL 1 | 5 percakapan/ucapan pendek (sekali dengar), R/F + a/b/c |
| 6 | HÖREN · TEIL 2 | Wawancara radio (dua kali), 6 soal a/b/c; sikap narasumber, ralat |
| 7 | HÖREN · TEIL 3 & 4 | Perbincangan radio "Wer sagt das?" (sekali) + Vortrag 8 soal a/b/c (dua kali) |
| 8 | SCHREIBEN · TEIL 1 | Forumsbeitrag ± 150 kata: 4 poin isi, struktur, Redemittel pendapat & argumen |
| 9 | SCHREIBEN · TEIL 2 | Pesan formal ± 100 kata: register Sie, urutan poin, meminta sopan (Konjunktiv II) |
| 10 | SPRECHEN · TEIL 1 & 2 | Vortrag 4 menit (Einleitung–Hauptteil–Schluss) + tanya-jawab; Diskussion 5 menit |
| 11 | GRAMMATIK & WORTSCHATZ · B2 | Nominalisierung, Passiv & Passiversatz, Konnektor dua bagian, Partizipialattribut, Konjunktiv I/II, Nomen-Verb-Verbindungen |
| 12 | MODELLTEST · ALLE MODULE | Tes latihan mini semua modul (skala diperkecil) + kunci + tabel konversi skor **perkiraan** |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, gaya unit IELTS/PTE.
  Jelaskan kesalahan khas penutur Indonesia di tingkat B2 (urutan kata di Nebensatz dan sesudah konektor seperti *deshalb*,
  deklinasi adjektiva, *Rektion* verba + preposisi, register *Sie*, kalimat terlalu panjang tanpa struktur, terjemahan harfiah).
- Materi tes (teks bacaan, naskah dengar, soal, model jawaban): **bahasa Jerman standar** setara B2, otentik, konteks D-A-CH,
  topik abstrak-umum (kerja, pendidikan, lingkungan, teknologi, masyarakat, kesehatan) — nama, kota, lembaga fiktif tapi masuk
  akal. SEMUA teks dan soal buatan sendiri; jangan menyalin Modellsatz/buku.
- Nama bagian ditulis dalam bahasa Jerman seperti di tes (Lesen Teil 1, Hören Teil 3, Schreiben Teil 2, Vortrag, Diskussion …).
- Ejaan Jerman baru: *dass*, *muss*, *Straße*; Umlaut ä ö ü. Bentuk gender boleh *Studierende*, *Kolleginnen und Kollegen*.
- Perintah latihan berbahasa Jerman WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Markdown ringan: `**tebal**`, `*miring*`; `·` ditulis langsung; tanpa entitas HTML; tanpa " / " di dalam item latihan.
- `ruby: false`. JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Ukuran tiap unit **18–30 KB**; 3–5 latihan, **15–22 item** per unit.

## Bentuk berkas & blok
Sama dengan SKEMA PTE: `jenis: "testprep"`, `skill`, `title`, `title_target` (Jerman), `goal`, `bekal` (3), `sections`
(4–6 bagian: bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan → tugas terbuka/menilai diri),
`exercises`, `answers` (satu string per latihan, kunci dipisah " — "), `pembahasan` (tabel `["No","Jawaban","Alasan & pengecoh"]`
+ model jawaban dalam `kotak` + kotak "Yang perlu dicatat"). Blok: `p`, `sub`, `list`, `kotak`, `tabel`, `passage`, `transkrip`.

### Naskah audio (`transkrip`)
- Tulis `{"type": "transkrip", "title": "…", "lines": [...]}` — kunci `"type"` lalu `"title"` di baris yang sama.
- Penutur yang boleh: **`Man`**, **`Woman`**, **`Speaker`**, **`Narrator`**, **`Model`**. Baris tanpa `speaker` = penanda
  yang dibacakan narator (mis. `{"text": "**Text 1**"}`).
  - Hören Teil 1: `Man` + `Woman` (percakapan) atau satu penutur (pesan, pengumuman); penanda `**Text 1**` … `**Text 5**`.
  - Hören Teil 2: pewawancara = `Speaker`, narasumber = `Woman` atau `Man` (namanya disebut di teks: "Frau Dr. Keller").
  - Hören Teil 3: **Moderator = `Speaker`**, tamu perempuan = `Woman`, tamu laki-laki = `Man`; nama tamu disebut di teks
    dan di pilihan a/b/c.
  - Hören Teil 4: penceramah = `Man` atau `Woman` (satu orang).
  - Sprechen: model presentasi → `Model`; contoh diskusi → `Man` + `Woman`.
- Tanpa kata pengisi seperti "äh" berlebihan; tulis seperti bahasa lisan wajar. Naskah tidak memakai markdown selain penanda.
- Blok contoh di bagian strategi berjudul **"Cuplikan: …"** (tidak ikut audio). Naskah latihan di section "Naskah audio latihan"
  dibuka paragraf "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya."
- Total naskah beraudio di unit Hören: 700–1.200 kata. Audio TIDAK dibangkitkan oleh penulis unit.

### Latihan
- `{"prompt":"… — Artinya: …","tipe":"isian","pilihan":[…],"items":["… ____"]}`; tiap item tepat satu `____`.
- Lesen Teil 1: `"pilihan":["a","b","c","d"]` (nama orang ditulis di prompt: a Lena, b …).
- Lesen Teil 2: `"pilihan":["a","b","c","d","e","f","g","h"]`; kalimat a–h dicetak di `sections` (passage/kotak).
- a/b/c: opsi di dalam item `"… (a) … (b) … (c) … ____"`, `"pilihan":["a","b","c"]`.
- Lesen Teil 4: `"pilihan":["b","c","d","e","f","g","h"]` (a = contoh). Teil 5: `"pilihan"` = judul yang tersedia (huruf).
- Richtig/Falsch: `["Richtig","Falsch"]`. Hören Teil 3: `["a","b","c"]` (a Moderator, b tamu 1, c tamu 2 — tulis di prompt).
- Schreiben/Sprechen: latihan TERTUTUP yang melatih keputusan (pilih konektor/Redemittel dari bank kata, pilih kalimat
  yang tepat register/tata bahasanya a/b/c, tandai poin isi yang terlewat Ja/Nein, pilih reaksi diskusi yang tepat).
  Tugas menulis/bicara terbuka di `sections`, model jawaban di `pembahasan`.
- Isian terbuka: kunci SATU kata/frasa pendek, satu bentuk sah saja.
- Kunci tersebar merata; pengecoh bermutu (kata sama makna lain · masuk akal tapi tak disebut · bertentangan).

## Lampiran (meta.back)
Kosakata & Nomen-Verb-Verbindungen inti B2 per tema (tabel), Redemittel Schreiben & Sprechen, konektor B2,
rencana belajar 2/4/8 minggu, tips hari-H.

## Sumber
- Modellsatz Goethe-Zertifikat B2 Erwachsene (Goethe-Institut, 2. Auflage 2025): https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf
- Prüfungsziele & Testbeschreibung Goethe-Zertifikat B2: https://www.goethe.de/pro/relaunch/prf/sr/Pruefungsziele_Testbeschreibung_B2.pdf
- Halaman ujian & latihan Goethe-Zertifikat B2: https://www.goethe.de/ins/lk/de/spr/prf/ueb/pb2.html · https://www.goethe.de/ins/su/de/spr/prf/gzb2/wi9.html
- Ringkasan format (pembanding): Hueber "Prüfung Express – Goethe-Zertifikat B2" (2020), contoh halaman: https://shop.hueber.de/media/hueber_dateien/Internet_Muster/Red1/9783195216517_Muster_1.pdf
