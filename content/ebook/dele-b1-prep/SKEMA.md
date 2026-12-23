# Skema unit modul DELE B1 Prep (content/ebook/dele-b1-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs dele-b1-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs dele-b1-prep` — WAJIB 0 masalah.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` dan unit `ielts-prep/` (Reading, Listening + transkrip, Speaking).
Semua aturan blok & latihan di SKEMA PTE berlaku, kecuali yang khusus PTE (mesin penilai, 22 tipe soal, penutur Lecturer/Anna dst.).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **DELE B1** (Diploma de Español como Lengua Extranjera, nivel B1) diterbitkan **Instituto Cervantes** atas nama Kementerian
  Pendidikan Spanyol; tingkat B1 CEFR. Diplomanya **berlaku tanpa batas waktu** (*validez indefinida*). Diselenggarakan di pusat ujian
  resmi (di Indonesia: Instituto Cervantes Yakarta) beberapa kali setahun. Jadwal & biaya ditentukan tiap pusat — JANGAN menulis
  tanggal atau harga. Format yang dipakai: format DELE B1 yang berlaku sekarang (struktur "DELE 2020": 4 pruebas).
- **Empat prueba**, masing-masing **25 poin**, total **100**:
  1. **Comprensión de lectura** — **70 menit**, **5 tareas, 30 ítems** (6 ítem per tarea).
  2. **Comprensión auditiva** — **40 menit**, **5 tareas, 30 ítems** (6 ítem per tarea). Semua audio **diputar dua kali**.
  3. **Expresión e interacción escritas** — **60 menit**, **2 tareas**.
  4. **Expresión e interacción orales** — **15 menit** ujian + **15 menit persiapan** (hanya untuk Tarea 1 dan 2), **4 tareas**.
  Tiga prueba tertulis dikerjakan di hari yang sama; prueba lisan bisa sebelum atau sesudah hari itu. Total waktu menurut brosur
  resmi: **3 jam 20 menit**.
- **Kelulusan (APTO / NO APTO)**: nilai dibagi dua grup — **Grupo 1** = Comprensión de lectura + Expresión e interacción escritas
  (/50), **Grupo 2** = Comprensión auditiva + Expresión e interacción orales (/50). Lulus = **minimal 30 poin di TIAP grup**
  (jadi minimal 60/100, dan nilai tinggi di satu grup tidak menutup grup lain).
- Pemahaman: tiap ítem benar = 1 poin mentah; **jawaban salah tidak dikurangi**. Skor mentah /30 dikonversi ke /25
  (mis. 18/30 = 15/25). Jawaban ditandai di *Hoja de respuestas*.
- **Bentuk tarea (menurut modelo/contoh soal yang mengikuti spesifikasi resmi):**
  - Lectura T1: 6 teks pendek orang yang mencari sesuatu ↔ **10 teks** (iklan/pengumuman, A–J); satu dipakai contoh, **3 tak dipakai**.
  - Lectura T2: satu teks panjang (informatif/biografi/sejarah) + 6 pilihan ganda **a/b/c**.
  - Lectura T3: **3 teks** pendek dari tiga orang tentang satu tema ↔ 6 pertanyaan "¿Qué persona…?" (A/B/C).
  - Lectura T4: teks dengan **6 celah**; 8 fragmen (A–H), **2 tak dipakai**.
  - Lectura T5: teks pendek (surat/surel/catatan) dengan **6 celah tata bahasa**, pilihan a/b/c.
  - Auditiva T1: **6 pesan pendek** (pesan suara, pengumuman, iklan), 1 soal a/b/c per pesan. ± 30 detik membaca soal.
  - Auditiva T2: **monolog** (pengalaman/anekdot seseorang), 6 soal a/b/c.
  - Auditiva T3: **6 berita** pendek dari program radio, 1 soal a/b/c per berita.
  - Auditiva T4: **6 orang** bicara singkat tentang satu tema ↔ **10 enunciados** (A–J, termasuk contoh); 3 tak dipakai.
  - Auditiva T5: **percakapan dua orang**; 6 pernyataan → orang A, orang B, atau **C = ninguno de los dos**.
  - Escritas T1: membalas pesan/surel/surat (teks pemicu diberikan) dengan poin wajib — **100–120 kata**.
  - Escritas T2: **pilih satu dari dua opsi** — teks forum/blog/diari/narasi dengan poin wajib — **130–150 kata**.
  - Orales T1: *presentación breve* **2–3 menit** (pilih 1 dari 2 tema; penguji tidak menyela). Catatan boleh dilihat, tidak boleh dibaca.
  - Orales T2: *conversación* dengan penguji tentang tema T1, **3–4 menit**.
  - Orales T3: *describir una fotografía* **1–2 menit** (pilih 1 dari 2) lalu pertanyaan penguji; total **2–3 menit**. Tanpa persiapan.
  - Orales T4: *diálogo en situación simulada* **2–3 menit** (biasanya terkait foto T3). Tanpa persiapan.
- **Penilaian tulisan & lisan**: dinilai penguji terlatih dengan **skala holistik** dan **skala analitik** (kategori yang lazim:
  *adecuación/cumplimiento de la tarea, coherencia, corrección, alcance*; untuk lisan juga *fluidez* dan *pronunciación*).
  Nilai tiap tarea dikonversi ke /25. Rincian bobot per kategori TIDAK ditulis sebagai angka pasti.
  Tulisan yang jauh di bawah jumlah kata atau tidak menjawab poin wajib dinilai rendah di *adecuación*.
- Ijazah dan rapor nilai diurus Instituto Cervantes; waktu keluarnya kira-kira beberapa bulan sesudah ujian — jangan tulis angka pasti.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | COMPRENSIÓN DE LECTURA · TAREA 1 | 6 orang ↔ 10 teks: syarat ganda, pengecoh sebagian cocok |
| 2 | COMPRENSIÓN DE LECTURA · TAREA 2 | Teks panjang + 6 pilihan ganda: parafrase, urutan waktu |
| 3 | COMPRENSIÓN DE LECTURA · TAREA 3 | Tiga teks pendek ↔ 6 pertanyaan "¿Qué persona…?" |
| 4 | COMPRENSIÓN DE LECTURA · TAREAS 4 Y 5 | Fragmen ke celah (rujukan & penghubung) + celah tata bahasa |
| 5 | COMPRENSIÓN AUDITIVA · TAREA 1 | Enam pesan pendek: tujuan pesan, ralat, angka & jam |
| 6 | COMPRENSIÓN AUDITIVA · TAREAS 2 Y 3 | Monolog pengalaman + enam berita radio |
| 7 | COMPRENSIÓN AUDITIVA · TAREAS 4 Y 5 | Enam orang ↔ enunciados + percakapan A/B/ninguno |
| 8 | EXPRESIÓN E INTERACCIÓN ESCRITAS · TAREA 1 | Membalas surel/pesan 100–120 kata: poin wajib & register |
| 9 | EXPRESIÓN E INTERACCIÓN ESCRITAS · TAREA 2 | Teks forum/blog/narasi 130–150 kata: opini, pengalaman, waktu lampau |
| 10 | EXPRESIÓN E INTERACCIÓN ORALES · TAREAS 1 Y 2 | Presentasi 2–3 menit + percakapan 3–4 menit |
| 11 | EXPRESIÓN E INTERACCIÓN ORALES · TAREAS 3 Y 4 | Deskripsi foto + dialog situasi simulasi |
| 12 | EXAMEN DE PRÁCTICA · PRUEBAS 1–4 | Tes latihan mini lengkap + kunci + konversi skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, gaya unit IELTS/PTE.
- Materi ujian (anuncios, teks, naskah dengar, soal, model jawaban): **bahasa Spanyol** standar (Spanyol semenanjung, *vosotros*
  boleh muncul di dialog informal), setara B1, buatan sendiri — TIDAK menyalin soal resmi atau buku. Nama & tempat fiktif tapi
  masuk akal. Aksen & tanda baca Spanyol wajib benar (á é í ó ú ñ ü ¿ ¡).
- Perintah berbahasa Spanyol di latihan WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Tanpa ruby (`meta.ruby: false`).
- Naskah audio: penutur HANYA `Man`, `Woman`, `Narrator`, `Speaker`, `Model`. Baris tanpa speaker = penanda (`**Mensaje 3**`).
  Contoh di bagian strategi berjudul "Cuplikan: …". Naskah latihan di section "Naskah audio latihan".
  Karena di ujian asli audio diputar DUA kali, minta pembaca memutar tiap naskah dua kali.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Ukuran: tiap unit 18–30 KB; 3–5 latihan, 15–22 item per unit. Kunci tersebar merata.

## Sumber (dicek 23 Desember 2026)
- https://cervantes.org/es/examenes/dele — halaman DELE resmi (situs sedang dirombak; jadwal 2026–2027, B1 ditawarkan di semua
  convocatoria umum). Pengalihan dari https://examenes.cervantes.es/es/dele/examenes/b1.
- https://ucm.es/data/cont/media/www/pag-93416/DELEEstructura2020.pdf — brosur resmi Instituto Cervantes "DELE 2020 · Estructura y
  duración": B1 = lectura 70 min, auditiva 40 min, escritas 60 min, orales 15 min + 15 min persiapan, total 3 j 20 min.
- https://agenda.cervantes.es/sites/default/files/guia_examen_dele_b1_1.pdf — Guía del examen DELE B1 (Instituto Cervantes);
  sumber grup nilai & skala penilaian. (Saat dicek server tidak merespons; isi grup dikonfirmasi lewat sumber sekunder di bawah.)
- https://www.uni-paderborn.de/en/zfs/dele/dele-b1 — pusat ujian resmi: 5 tareas/30 ítems, kata 100–120 & 130–150, 4 tareas lisan + durasinya.
- https://global-exam.com/blog/es/dele-b1-estructura-del-examen-y-puntuacion/ — konversi /30 → /25, grup 1 & 2, minimal 30 per grup.
- https://campus.hubscuola.it/content/uploads/2019/09/c7_sp_prove_dele_b1-1.pdf — contoh ujian lengkap berformat resmi (instruksi
  tiap tarea: 6 ↔ 10 teks dengan 3 tak dipakai, 8 fragmen dengan 2 tak dipakai, 10 enunciados, A/B/ninguno, durasi lisan).
