# Skema unit modul DELE A2 Prep (content/ebook/dele-a2-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs dele-a2-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs dele-a2-prep` — WAJIB 0 masalah.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` dan unit `ielts-prep/` (Reading, Listening + transkrip, Speaking).
Semua aturan blok & latihan di SKEMA PTE berlaku, kecuali yang khusus PTE (mesin penilai, 22 tipe soal, penutur Lecturer/Anna dst.).
Modul kembaran (contoh mutu & gaya): `content/ebook/delf-a2-prep/`.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **DELE A2** (Diploma de Español como Lengua Extranjera, *Diploma de español nivel A2*): ijazah resmi yang diterbitkan
  **Instituto Cervantes** atas nama Kementerian Pendidikan Spanyol; soal disusun bersama Universidad de Salamanca.
  Tingkat A2 CEFR. Ijazahnya **berlaku tanpa batas waktu** (*vigencia indefinida*). Tidak perlu punya DELE A1 dulu.
  Diselenggarakan di pusat ujian resmi Instituto Cervantes beberapa kali setahun; jadwal & biaya ditentukan Instituto Cervantes
  dan pusat ujian — JANGAN menulis tanggal atau harga.
- Format yang berlaku: **versi 2020** (Guía del examen DELE A2 © 2019). Empat prueba, masing-masing **/25**, total **/100**.
  - **Prueba 1 · Comprensión de lectura** — **60 menit**, **4 tarea, 25 ítem** (T1: 5 · T2: 8 · T3: 6 · T4: 6).
    Pilihan ganda **tiga opsi (a/b/c)** dan mencocokkan. Total panjang teks 1.325–1.725 kata.
    - T1: satu teks surat pribadi/surel (250–300 kata), 5 soal a/b/c. Ámbito personal.
    - T2: **delapan teks pendek** (50–80 kata: iklan, poster, pengumuman, blog, forum, brosur), 8 soal a/b/c. Ámbito público.
    - T3: **tiga teks** (100–120 kata: iklan, resep, jadwal acara, lowongan, brosur), **6 pernyataan dicocokkan** dengan teks A/B/C.
    - T4: satu teks naratif (375–425 kata: biografi singkat, diari, blog, berita, panduan wisata), 6 soal a/b/c;
      menilai ide pokok dan **perubahan topik**.
  - **Prueba 2 · Comprensión auditiva** — **40 menit**, **4 tarea, 25 ítem** (T1: 6 · T2: 6 · T3: 6 · T4: 7).
    **Tiap rekaman diputar dua kali**, ada jeda untuk membaca soal sebelum & sesudahnya. Total 975–1.465 kata.
    - T1: **enam percakapan pendek** (50–80 kata; obrolan sehari-hari & transaksi di toko, restoran, stasiun, bandara),
      6 soal dengan **tiga pilihan berupa gambar**.
    - T2: **enam pesan/potongan radio** (40–60 kata: berita, iklan, info acara/promosi), 6 soal a/b/c.
    - T3: **satu percakapan** dua orang (225–275 kata), **6 pernyataan dicocokkan dengan orangnya: pria, wanita, atau
      *ninguno de los dos*** (bukan keduanya).
    - T4: **tujuh pesan** (30–50 kata: pengumuman pengeras suara, iklan, pesan di mesin penjawab) dicocokkan dengan
      **tujuh dari sepuluh** pernyataan (3 pengecoh).
  - **Prueba 3 · Expresión e interacción escritas** — **45 menit**, **2 tarea**, total tulisan **130–150 kata**. Bobot tiap tarea 50 %.
    - T1 (*interacción*): membalas teks pendek (35–45 kata: surat, catatan, pesan, undangan, surel) dengan nota/postal/pesan/
      surel/surat pendek **60–70 kata**, ámbito personal (kebiasaan, keinginan, selera, kerja/studi, tempat tinggal…).
    - T2 (*expresión*): **pilih satu dari dua opsi**, **70–80 kata** — Opción A: teks tentang tema sehari-hari kehidupan pribadi;
      Opción B: teks biografis/naratif berdasarkan foto atau data. Menilai deskripsi & narasi masa lalu sederhana.
  - **Prueba 4 · Expresión e interacción orales** — **12 menit** + **12 menit persiapan** (boleh mencatat & membuat draf
    yang boleh dilihat saat ujian). Dibuka beberapa pertanyaan pemanasan. Dua penguji: *entrevistador* (bertanya) dan
    *calificador* (diam, menilai). **3 tarea**:
    - T1 *Presentación* — monolog **2–3 menit** tentang topik pribadi; pilih **satu dari dua** topik; lámina berisi poin-poin.
    - T2 *Descripción de una imagen* — monolog **2–3 menit** mendeskripsikan foto situasi sehari-hari (belanja, transportasi…).
    - T3 *Conversación* — percakapan **3–4 menit** dalam situasi simulasi yang berkaitan dengan foto T2.
- **Kelompok nilai & kelulusan**: **Grupo 1** = Comprensión de lectura + Expresión e interacción escritas (50 poin);
  **Grupo 2** = Comprensión auditiva + Expresión e interacción orales (50 poin). Hasil **«Apto»** bila **tiap grupo ≥ 30,00**
  poin. Satu prueba boleh menutupi yang lain DI DALAM grupnya, tapi grup tidak saling menutupi. Tak ada batas minimum per prueba.
- **Penilaian pemahaman**: otomatis, 1 poin per jawaban benar, **salah tidak dikurangi** → jangan pernah mengosongkan jawaban.
- **Penilaian tulis**: dua penilai independen, nilainya dirata-rata. Tiap tarea dinilai dengan skala 0–3 untuk dua kategori:
  **Uso de la lengua (66 %)** dan **Cumplimiento de la tarea (34 %)**. Banda **2 = tingkat A2**, 3 = A2 dengan mantap,
  1 = belum A2, 0 = kosong/tak sesuai/tak terbaca. Rumus: nilai langsung × 25 ÷ 3 (contoh resmi: 2 → 16,67).
  Cumplimiento banda 2 = semua poin dijawab, paling banyak satu yang terlewat/keliru; banda 1 = dua poin atau lebih terlewat;
  banda 3 = semua poin + detail, komentar, penilaian, atau alasan.
- **Penilaian lisan**: *calificador* 60 % (T1 dan T2 masing-masing ¼, T3 ½ dari bagiannya), *entrevistador* 40 % (nilai
  global). Masing-masing menilai Uso de la lengua (66 %) dan Cumplimiento de la tarea (34 %), skala 0–3. Untuk banda 2 Cumplimiento:
  T1 minimal **lima poin** lámina terjawab, T2 **semua poin**.
- Hasil diumumkan **1–3 bulan** sesudah ujian lewat portal Instituto Cervantes.
- Bahasa soal: variasi **Spanyol semenanjung** (peninsular) kontemporer. Jawaban kandidat boleh memakai norma Hispanik mana pun
  asal konsisten.

## Daftar unit (10) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | COMPRENSIÓN DE LECTURA · TAREA 1 | Surel/surat pribadi 250–300 kata, 5 soal a/b/c |
| 2 | COMPRENSIÓN DE LECTURA · TAREA 2 | Delapan teks pendek: iklan, poster, aturan, pengumuman |
| 3 | COMPRENSIÓN DE LECTURA · TAREA 3 | Tiga teks ↔ enam pernyataan |
| 4 | COMPRENSIÓN DE LECTURA · TAREA 4 | Teks naratif/biografi 375–425 kata, perubahan topik |
| 5 | COMPRENSIÓN AUDITIVA · TAREAS 1 Y 2 | Percakapan pendek (pilihan gambar) & potongan radio |
| 6 | COMPRENSIÓN AUDITIVA · TAREAS 3 Y 4 | Pria/wanita/ninguno & tujuh pesan ↔ sepuluh pernyataan |
| 7 | EXPRESIÓN E INTERACCIÓN ESCRITAS · TAREA 1 | Membalas surel/pesan 60–70 kata |
| 8 | EXPRESIÓN E INTERACCIÓN ESCRITAS · TAREA 2 | Opción A & B 70–80 kata: pretérito indefinido & imperfecto |
| 9 | EXPRESIÓN E INTERACCIÓN ORALES · TAREAS 1–3 | Presentación, descripción de una imagen, conversación |
| 10 | EXAMEN DE PRÁCTICA · TODAS LAS PRUEBAS | Tes latihan mini lengkap + kunci + konversi skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, gaya unit IELTS/PTE/DELF.
- Materi ujian (teks, naskah dengar, soal, model jawaban): **bahasa Spanyol** standar semenanjung setara A2, buatan sendiri
  (tidak menyalin soal resmi). Tempat & nama fiktif tapi masuk akal. Aksen & tanda baca wajib benar (á é í ó ú ñ ü, ¿…? ¡…!).
- Perintah berbahasa Spanyol di latihan WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Tanpa ruby (`meta.ruby: false`).
- Naskah audio: penutur HANYA `Man`, `Woman`, `Narrator`, `Speaker`, `Model`. Baris tanpa speaker = penanda (`**Conversación 3**`).
  Contoh di bagian strategi berjudul "Cuplikan: …". Naskah latihan di section "Naskah audio latihan".
  Karena di ujian asli tiap rekaman diputar DUA kali, minta pembaca memutar tiap rekaman dua kali.
- Pilihan gambar Tarea 1 auditiva ditulis sebagai deskripsi gambar dalam kurung siku, mis. `(A) [gambar: payung]`.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Ukuran: tiap unit 18–30 KB; 3–5 latihan, 15–22 item per unit. Kunci A/B/C tersebar merata.

## Sumber (dicek 23 Desember 2026)
- Guía del examen DELE A2 (versión 2020, © 2019 Instituto Cervantes, NIPO 503-14-007-X):
  https://examenes.cervantes.es/sites/default/files/DELE_A2_v2020_Guia_de_examen.pdf
  (situs examenes.cervantes.es kini dialihkan ke cervantes.org; berkas dibaca lewat arsip web.archive.org) — struktur prueba,
  jumlah tarea & ítem, panjang teks, jumlah kata tulisan, durasi lisan, skala & bobot penilaian, Grupo 1/2 ≥ 30,00, «Apto».
- Lembar "Estructura y duración de los exámenes DELE 2020" (Instituto Cervantes, lewat Universidad Complutense):
  https://ucm.es/data/cont/media/www/pag-93416/DELEEstructura2020.pdf — 60/40/45/12 (+12) menit, total 2 j 49 mnt.
- Halaman DELE Instituto Cervantes: https://cervantes.org/es/examenes/dele — konvokasi 2027 (situs sedang dipindahkan).
