# Skema unit modul Goethe-Zertifikat A1 Prep (content/ebook/goethe-a1-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs goethe-a1-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs goethe-a1-prep` — WAJIB 0 masalah.
Patokan bentuk berkas & gaya: `content/ebook/pte-prep/SKEMA.md` dan unit `ielts-prep/` (Reading 06, Listening 01, Speaking 15).
Semua aturan PTE berlaku kecuali yang khusus PTE (tipe soal, penutur Lecturer/Professor/Anna/Ben/Chloe, grafik wajib).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
Sumber: Übungssatz 01 resmi (7. überarbeitete Auflage, Juli 2026) dan Durchführungsbestimmungen Goethe-Institut
(Stand 1. Januar 2025). Nama resmi: **Goethe-Zertifikat A1: Start Deutsch 1** (untuk dewasa; dianjurkan mulai usia 16).
Jangan tertukar dengan *Goethe-Zertifikat A1: Fit in Deutsch 1* (untuk remaja, formatnya lain).
- Dua bagian WAJIB: **ujian tertulis** (perorangan, tanpa jeda, total 65 menit) dan **ujian lisan** (berkelompok).
  Ujian **tidak modular**: tak bisa mengambil/mengulang satu bagian saja — kalau gagal, diulang seluruhnya.
  Biasanya tertulis lebih dulu; kalau beda hari, jaraknya paling lama 14 hari. Kamus tidak boleh dipakai.
  Ada versi kertas dan versi digital (di komputer pusat tes); isinya sama.
- **HÖREN · ca. 20 menit · 15 soal**, tiap soal 1 poin. Baca soal dulu, lalu dengar. Sekitar 5 menit (di dalam waktu ujian)
  untuk menyalin jawaban ke *Antwortbogen*.
  - Teil 1 — 6 percakapan pendek sehari-hari; pilih a, b, atau c (pilihan berupa teks atau gambar); tiap teks diputar **2 kali**.
  - Teil 2 — 4 pengumuman (*Durchsagen*: stasiun, bandara, toko, bus wisata); **Richtig/Falsch**; tiap teks diputar **1 kali**.
  - Teil 3 — 5 pesan telepon/mesin penjawab; pilih a, b, atau c; tiap teks diputar **2 kali**.
- **LESEN · 25 menit · 15 soal**, tiap soal 1 poin.
  - Teil 1 — 2 teks pendek (surat/e-mail/catatan) dengan 5 pernyataan **Richtig/Falsch**.
  - Teil 2 — 5 situasi; pilih di antara **dua** iklan/halaman web (**a atau b**) tempat informasinya ada.
  - Teil 3 — 5 papan/pengumuman/tulisan di tempat umum, masing-masing satu pernyataan **Richtig/Falsch**.
- **SCHREIBEN · 20 menit · 15 poin mentah**.
  - Teil 1 — isi **formulir**: 5 informasi yang hilang diambil dari teks pendek tentang orang lain; 5 × 1 poin.
  - Teil 2 — **pesan pendek ca. 30 kata** (e-mail/surat/kartu) yang menjawab **3 poin isi** dari soal; 10 poin:
    tiap poin isi 3 / 1,5 / 0 (penuh & dapat dipahami / sebagian / tidak), ditambah 1 / 0,5 / 0 untuk bentuk teks
    (sapaan & salam penutup yang sesuai). Dinilai dua penilai, diambil rata-rata, dibulatkan.
- **SPRECHEN · ca. 15 menit · berkelompok maks. 4 peserta · TANPA waktu persiapan · 15 poin mentah**. Dua penguji.
  - Teil 1 — *Sich vorstellen*: memperkenalkan diri dengan kata kunci **Name? Alter? Land? Wohnort? Sprachen? Beruf? Hobby?**,
    lalu penguji meminta **mengeja** sesuatu (nama/kota) dan menyebut **angka** (nomor telepon, nomor rumah, kode pos). 3 poin.
  - Teil 2 — *Um Informationen bitten und Informationen geben*: 2 tema (mis. *Essen und Trinken*, *Wochenende*);
    tiap peserta menarik kartu kata, membuat **pertanyaan** ke peserta lain, yang menjawab lalu bertanya ke peserta berikutnya. 6 poin.
  - Teil 3 — *Bitten formulieren und darauf reagieren*: menarik kartu bergambar, membuat **permintaan** (*Bitte …*, *Können Sie …?*),
    peserta lain menanggapi. 2 putaran. 6 poin.
  - Penilaian: per tugas poin penuh / setengah / 0. **Desain kartu Teil 2 & 3 baru**: 1 Januar–31 März 2027 desain lama dan baru
    dipakai berdampingan; mulai **1 April 2027 hanya desain baru** (kartu kata berlabel "Thema: …", kartu Teil 3 berupa foto).
    Tugasnya SAMA.
- **Hitungan skor**: Hören 15 + Lesen 15 + Schreiben 15 + Sprechen 15 poin mentah; tiap bagian dikali **1,66**, dijumlah, dibulatkan.
  Maksimal **100** (tertulis 75, lisan 25). **Lulus: minimal 60 poin total**, semua bagian diikuti. Tidak ada batas minimal per bagian,
  tapi kalau tertulis di bawah **35** poin, lulus mustahil walau lisan sempurna.
  Predikat: 100–90 *sehr gut*, 89–80 *gut*, 79–70 *befriedigend*, 69–60 *ausreichend*, 59–0 *nicht bestanden*.
- Kosakata: modul memakai kosakata dan tema yang lazim di daftar kata resmi Start Deutsch 1 (Wortliste). Jangan menyebut jumlah kata pasti.

## Daftar unit (10) — JANGAN mengubah `skill`; urutannya: bahan bahasa dulu, lalu urutan ujian
| No | `skill` | Isi |
|---|---|---|
| 1 | WORTSCHATZ · KERNTHEMEN | Kosakata inti per tema: orang, angka/jam/tanggal/harga, keluarga, makanan, belanja, rumah, kota & transportasi, waktu, kesehatan, kerja & sekolah |
| 2 | GRAMMATIK · KERNSTRUKTUREN | Pola kalimat wajib: posisi verba, W-Fragen & Ja/Nein, konjugasi, artikel nominatif/akusatif, negasi nicht/kein, Modalverben & möchte, trennbare Verben, Imperativ Sie, preposisi waktu/tempat, Perfekt pengenalan |
| 3 | HÖREN · TEIL 1 | Percakapan pendek a/b/c, diputar 2× |
| 4 | HÖREN · TEIL 2 & 3 | Durchsagen R/F (1×) + pesan telepon a/b/c (2×) |
| 5 | LESEN · TEIL 1 | Surat/e-mail pendek, Richtig/Falsch |
| 6 | LESEN · TEIL 2 & 3 | Iklan/web a/b + papan pengumuman R/F |
| 7 | SCHREIBEN · TEIL 1 & 2 | Formulir + pesan ca. 30 kata |
| 8 | SPRECHEN · TEIL 1 | Perkenalan, mengeja, angka |
| 9 | SPRECHEN · TEIL 2 & 3 | Bertanya-menjawab dengan kartu kata + permintaan dengan kartu gambar |
| 10 | MODELLTEST · ALLE TEILE | Tes latihan mini lengkap + kunci + tabel konversi skor (perkiraan) |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: bahasa Indonesia santai-jelas ("kamu"). Materi ujian (teks, naskah dengar, soal, model jawaban):
  **bahasa Jerman** baku tingkat A1, kalimat pendek, kosakata Start Deutsch 1. Semua teks buatan sendiri.
- Nama bagian ujian ditulis dalam bahasa Jerman seperti di ujian (Hören, Lesen, Schreiben, Sprechen, Teil 1, Richtig/Falsch).
- `ruby: false`. Ejaan Jerman baku (ß, umlaut). Kata benda huruf besar. Sapaan formal *Sie* di situasi resmi, *du* di pesan ke teman.
- Perintah latihan berbahasa Jerman WAJIB disusul ` — Artinya: ` + terjemahan.
- Naskah audio: penutur hanya `Man`, `Woman`, `Narrator`, `Speaker`, `Model`. Tanpa nomor penutur lain. Penanda nomor = baris tanpa speaker,
  mis. `{"text":"**Nummer 1**"}`. Contoh di bagian strategi berjudul "Cuplikan: …". Untuk Teil 1 & 3 teks DIPUTAR DUA KALI di ujian —
  naskah cukup ditulis sekali; minta pembaca memutar audio dua kali.
- Jangan menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Latihan: aturan sama dengan SKEMA PTE (satu `____` per item, tanpa " / ", kunci ∈ pilihan, 3–5 latihan, 15–22 item per unit).

## Sumber
- Übungssatz 01 Start Deutsch 1 (7. überarbeitete Auflage Juli 2026): https://www.goethe.de/pro/relaunch/prf/materialien/A1_sd1/sd_1_uebungssatz01.pdf
- Durchführungsbestimmungen Start Deutsch 1 (Stand 1. Januar 2025): https://www.goethe.de/resources/files/pdf347/dfb-v1.pdf
- Durchführungsbestimmungen (Stand 1. September 2023, isi skor sama): https://www.goethe.de/resources/files/pdf325/durchfuehrungsbestimmungen_a1_start_deutsch_1.pdf
- Halaman ujian: https://www.goethe.de/ins/de/de/prf/gzsd1.cfm
