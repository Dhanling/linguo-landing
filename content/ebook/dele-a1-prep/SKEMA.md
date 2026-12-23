# Skema unit modul DELE A1 Prep (content/ebook/dele-a1-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs dele-a1-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs dele-a1-prep` — WAJIB 0 masalah.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` dan unit `ielts-prep/` (Reading, Listening + transkrip, Speaking);
patokan gaya modul ujian Eropa level dasar: `delf-a2-prep/` dan `goethe-a1-prep/`.
Semua aturan blok & latihan di SKEMA PTE berlaku, kecuali yang khusus PTE (mesin penilai, 22 tipe soal, penutur Lecturer/Anna dst.).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **DELE A1** (Diploma de Español como Lengua Extranjera, nivel A1) — diploma resmi yang diterbitkan **Instituto Cervantes**
  atas nama Kementerian Pendidikan Spanyol; Universidad de Salamanca ikut menyusun soal dan menilai. Tingkat A1 CEFR.
  Diploma **berlaku tanpa batas waktu** (*vigencia indefinida*). Boleh langsung mendaftar A1 tanpa ijazah lain.
  Jadwal & biaya ditentukan tiap sesi/pusat ujian (di Indonesia lewat pusat ujian DELE resmi) — JANGAN menulis tanggal atau harga.
- Format yang berlaku: **DELE A1 versi 2020** (*modelo 2020*). Empat prueba, masing-masing **25 poin**, total **100**.
- Urutan & durasi (halaman resmi + *Especificaciones DELE A1 2020*):
  1. **Prueba 1 · Comprensión de lectura** — **45 menit**, 4 tarea, **25 ítem**.
     - Tarea 1 (5 ítem): satu teks surat/surel/kartu pos, **150–175 kata**; 5 soal pilihan ganda **3 opsi**, soal terakhir opsinya bergambar.
     - Tarea 2 (6 ítem): **9 teks sangat pendek** (catatan, papan, tanda, iklan, instruksi; **20–30 kata**) → cocokkan **6** di antaranya dengan 6 pernyataan.
     - Tarea 3 (6 ítem): **9 iklan pendek** (20–30 kata) → cocokkan **6** di antaranya dengan 6 pernyataan orang (**10–25 kata**).
     - Tarea 4 (8 ítem): satu teks informatif (pengumuman, brosur, tiket, agenda), **175–210 kata**; 8 soal, **3 opsi**.
  2. **Prueba 2 · Comprensión auditiva** — **25 menit**, 4 tarea, **25 ítem**. **Setiap audio diputar DUA kali**, dengan jeda
     sebelum dan sesudahnya untuk membaca soal dan menjawab. Bicara lambat dan jelas.
     - Tarea 1 (5 ítem): **5 dialog sangat pendek** (2–3 giliran, **30–40 kata**) → tiap dialog satu pertanyaan, 3 opsi **gambar**.
     - Tarea 2 (5 ítem): **5 pesan/pengumuman sangat pendek** (tatap muka atau pengeras suara, **15–30 kata**) → cocokkan dengan **5 dari 8 gambar**.
     - Tarea 3 (8 ítem): **8 kalimat dari satu monolog** (15–25 kata tiap kalimat) → cocokkan **8 awal kalimat** dengan **8 dari 11 lanjutan**.
     - Tarea 4 (7 ítem): satu **percakapan dua orang** (**160–185 kata**) → lengkapi **7 kalimat pendek** dengan **7 dari 8 opsi**.
  3. **Prueba 3 · Expresión e interacción escritas** — **25 menit**, 2 tarea, total tulisan **45–65 kata**; tiap tarea **50%**.
     - Tarea 1: **mengisi formulir** (data pribadi/kebutuhan dasar), **15–25 kata**.
     - Tarea 2: **teks surat pendek** (kartu pos, surel, pesan, surat singkat) menanggapi teks/pengumuman, dengan **poin arahan** (*pautas*), **30–40 kata**.
  4. **Prueba 4 · Expresión e interacción orales** — **10 menit** + **10 menit persiapan** (boleh mencatat dan membuat draf yang
     boleh dilihat saat ujian). Dibuka dengan beberapa pertanyaan pemanasan (tidak dinilai). Dua penguji: *entrevistador* (bertanya)
     dan *calificador* (hanya menilai). Boleh diadakan pada hari lain, sebelum atau sesudah ujian tertulis.
     - Tarea 1 · *Presentación personal* (**1–2 menit**): monolog tentang data diri berdasarkan lembar (*lámina*) berisi poin — di contoh resmi
       ada **7 poin** (nama, umur, kewarganegaraan, tempat tinggal, pekerjaan, bahasa yang dikuasai, karakter).
     - Tarea 2 · *Exposición de un tema* (**2–3 menit**): monolog tentang satu tema lingkungan dekat (pilih dari opsi di lámina).
     - Tarea 3 · *Conversación con el entrevistador* (**3–4 menit**): menjawab pertanyaan penguji tentang isi tarea 1–2 dan
       **mengajukan dua pertanyaan** kepada penguji.
- **Penilaian**:
  - Pemahaman: benar 1 poin, salah 0 — **tidak ada pengurangan** untuk jawaban salah. Skor = jumlah benar (maks. 25).
  - Tulisan: dua penilai independen, skala **holistik 0–3** per tarea (2 = setara A1, 3 = melampaui, 1 = belum A1, 0 = kosong/tak relevan).
    Tarea 2: **20–29 kata** paling tinggi masuk ke deskripsi pita 1; **0–19 kata → tidak dinilai (0)**. Melewatkan **satu** poin arahan
    masih pita 2; melewatkan **lebih dari satu** → pita 1. Skor mentah (maks. 3) diubah ke /25: *skor × 25 ÷ 3* (mis. 2 → 16,67).
  - Lisan: skala 0–3 untuk **Uso de la lengua (66%)** dan **Cumplimiento de la tarea (34%)**. Calificador 60% (Tarea 1 20%,
    Tarea 2 35%, Tarea 3 45%), entrevistador 40% (global). Lalu diubah ke /25.
  - Pita 2 Tarea 1 lisan: memberi informasi di **5–6 poin**; pita 3: semua poin + detail/komentar.
- **Lulus (Apto)**: dua grup, masing-masing minimal **30 dari 50**:
  - **Grupo 1** = Comprensión de lectura + Expresión e interacción escritas.
  - **Grupo 2** = Comprensión auditiva + Expresión e interacción orales.
  Tidak ada batas minimum per prueba — yang dihitung jumlah per grup. Hasil diumumkan **1–3 bulan** sesudah ujian lewat portal DELE.
- Isi bahasa mengikuti *Niveles de referencia para el español* (Plan curricular del Instituto Cervantes) tingkat A1 — tidak ada
  daftar kata resmi berbentuk daftar ujian. Lampiran kosakata modul ini disebut "inti A1", bukan "daftar resmi".

## Daftar unit (10) — JANGAN mengubah `skill`; urutannya: bahan bahasa dulu, lalu urutan ujian
| No | `skill` | Isi |
|---|---|---|
| 1 | VOCABULARIO · TEMAS ESENCIALES | Kosakata inti per tema: angka, jam, tanggal, harga, keluarga, makanan, belanja, rumah, kota & transportasi, kerja, waktu luang, cuaca |
| 2 | GRAMÁTICA · ESTRUCTURAS BÁSICAS | Pola wajib: ser/estar/hay, artikel & kesesuaian, presente reguler/irreguler, gustar, tener que/ir a + infinitif, preposisi, kata tanya |
| 3 | COMPRENSIÓN DE LECTURA · TAREAS 1 Y 2 | Surel 150–175 kata (5 ítem) + 9 teks pendek ↔ 6 pernyataan |
| 4 | COMPRENSIÓN DE LECTURA · TAREAS 3 Y 4 | 9 iklan ↔ 6 orang + teks informatif 175–210 kata (8 ítem) |
| 5 | COMPRENSIÓN AUDITIVA · TAREAS 1 Y 2 | 5 dialog dengan opsi gambar + 5 pesan ↔ 8 gambar |
| 6 | COMPRENSIÓN AUDITIVA · TAREAS 3 Y 4 | Monolog 8 awal kalimat ↔ 11 lanjutan + percakapan 7 kalimat ↔ 8 opsi |
| 7 | EXPRESIÓN E INTERACCIÓN ESCRITAS · TAREA 1 | Mengisi formulir 15–25 kata |
| 8 | EXPRESIÓN E INTERACCIÓN ESCRITAS · TAREA 2 | Surel/kartu pos/pesan 30–40 kata dengan semua pautas |
| 9 | EXPRESIÓN E INTERACCIÓN ORALES · TAREAS 1–3 | Presentación personal, exposición de un tema, conversación + 2 pertanyaan |
| 10 | EXAMEN DE PRÁCTICA · TODAS LAS PRUEBAS | Tes latihan mini lengkap + kunci + tabel konversi skor (perkiraan) |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, gaya unit IELTS/PTE/DELF.
- Materi ujian (surel, papan, iklan, dialog, monolog, perintah, model jawaban): **bahasa Spanyol** standar (Spanyol semenanjung;
  boleh menyebut variasi Amerika Latin di catatan), setara A1, buatan sendiri — tidak menyalin soal resmi. Nama & tempat fiktif tapi
  masuk akal. Aksen & tanda wajib benar: á é í ó ú ñ ü, **¿…?** dan **¡…!** pembuka.
- Perintah latihan berbahasa Spanyol WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Tanpa ruby (`meta.ruby: false`).
- Opsi bergambar di ujian asli ditulis sebagai deskripsi singkat dalam bahasa Spanyol (mis. *(A) una camiseta roja*).
- Naskah audio: penutur HANYA `Man`, `Woman`, `Narrator`, `Speaker`, `Model`. Baris tanpa speaker = penanda (`**Diálogo 3**`).
  Contoh di bagian strategi berjudul "Cuplikan: …". Naskah latihan di section "Naskah audio latihan". Minta pembaca memutar tiap
  audio DUA kali, seperti di ujian.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Ukuran: tiap unit 18–30 KB; 3–5 latihan, 15–22 item per unit. Kunci tersebar merata.

## Sumber (dicek 23 Desember 2026)
- https://examenes.cervantes.es/es/dele/examenes/a1 (kini dialihkan ke https://cervantes.org/es/examenes/dele; isi dibaca dari arsip
  web.archive.org) — struktur versi 2020: 45/25/25/10+10 menit, ítem per tarea, 3 tarea lisan.
- https://examenes.cervantes.es/sites/default/files/Especificaciones_DELE_A1_2020.pdf — spesifikasi tiap tarea (jumlah teks, kata, opsi).
- https://examenes.cervantes.es/sites/default/files/DELE_A1_v2020_Guía de examen.pdf (Guía del examen DELE A1, v2020) — skala
  holistik tulisan, skala lisan, bobot 66/34 · 60/40 · 20/35/45, rumus /25, Grupo 1–2 minimal 30, dua kali pemutaran audio,
  vigencia indefinida, hasil 1–3 bulan.
- https://ucm.es/data/cont/media/www/pag-93416/DELEEstructura2020.pdf — brosur resmi "DELE 2020" (durasi per level).
  Catatan: brosur ini menulis Comprensión auditiva A1 **20 menit**, sedangkan halaman resmi, spesifikasi, dan guía menulis **25 menit** —
  modul memakai 25 menit.
- https://cervantes.org/es/examenes/dele — jadwal sesi 2026–2027 (A1 ada di sesi April, Mei, November).
