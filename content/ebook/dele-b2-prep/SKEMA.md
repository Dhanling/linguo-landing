# Skema unit modul DELE B2 Prep (content/ebook/dele-b2-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs dele-b2-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs dele-b2-prep` — WAJIB 0 masalah.
Patokan gaya & bentuk berkas: `content/ebook/pte-prep/SKEMA.md` (bentuk berkas, jenis blok, aturan latihan), modul kembaran
`content/ebook/delf-b2-prep/`, dan unit contoh `ielts-prep/unit-06.json`, `unit-01.json`, `unit-15.json`.
Bedanya dengan DELF/IELTS: DELE B2 adalah ujian kertas Instituto Cervantes; pemahamannya pilihan ganda/pencocokan
(tiga opsi atau mencocokkan dengan huruf), dan kelulusan dihitung **per grup**, bukan per épreuve.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **DELE B2** (*Diploma de Español como Lengua Extranjera*, nivel B2 MCER), diterbitkan **Instituto Cervantes** atas nama
  Kementerian Pendidikan Spanyol. Diploma DELE **berlaku tanpa batas waktu** (tidak kedaluwarsa). Hasil: **APTO** atau **NO APTO**.
- Model ujian yang berlaku: cuadro de especificaciones Instituto Cervantes (2018), tetap sama di lembar struktur "DELE 2020".
  Total waktu ujian **3 jam 50 menit** (menurut lembar struktur resmi DELE 2020).
- Empat prueba, masing-masing bernilai **25 poin**, total **100**. Dua grup:
  - **Grupo 1** = Comprensión de lectura + Expresión e interacción escritas (maks. 50).
  - **Grupo 2** = Comprensión auditiva + Expresión e interacción orales (maks. 50).
  - **APTO: minimal 30/50 di TIAP grup** (jadi minimal 60/100). Di dalam satu grup, prueba yang kuat bisa menutup yang lemah;
    antargrup TIDAK bisa saling menutup.
- Expresión oral bisa dijadwalkan di hari lain (sebelum atau sesudah prueba tertulis).
- **Prueba 1 · Comprensión de lectura — 70 menit, 36 ítem**
  - Tarea 1 — 6 ítem: satu teks informatif kompleks (400–450 kata), 6 pertanyaan pilihan ganda **tiga opsi** (a/b/c).
  - Tarea 2 — 10 ítem: **empat teks** pendek (130–150 kata tiap teks) tentang satu tema (opini, pengalaman), 10 pernyataan
    dicocokkan dengan teks A–D.
  - Tarea 3 — 6 ítem: teks 400–450 kata dengan **6 celah**, pilih dari **8 fragmen** (2 pengecoh).
  - Tarea 4 — 14 ítem: teks 400–450 kata (sastra, sejarah, biografi…) dengan **14 celah** gramatika/leksikon, tiga opsi.
- **Prueba 2 · Comprensión auditiva — 40 menit, 30 ítem** (menurut model resmi tiap audio diputar **dua kali**)
  - Tarea 1 — 6 ítem: enam percakapan pendek (40–60 kata), satu pertanyaan tiga opsi per percakapan.
  - Tarea 2 — 6 ítem: satu percakapan dua orang (250–300 kata); tiap pernyataan milik **Hombre, Mujer, atau Ninguno de los dos**.
  - Tarea 3 — 6 ítem: wawancara radio/TV (400–450 kata), 6 pertanyaan tiga opsi.
  - Tarea 4 — 6 ítem: enam monolog/percakapan pendek (50–70 kata); cocokkan 6 penutur dengan **9 pernyataan** (3 pengecoh).
  - Tarea 5 — 6 ítem: konferensi/pidato/monolog (400–450 kata), 6 pertanyaan tiga opsi.
- **Prueba 3 · Expresión e interacción escritas — 80 menit, 2 tarea**
  - Tarea 1 — **150–180 kata**: dengarkan teks lisan (berita, iklan, tawaran, komentar…; 200–250 kata) lalu tulis **surat atau
    surel** (formal atau informal) yang memuat isi terpenting rekaman, mengikuti konvensi genre.
  - Tarea 2 — **150–180 kata**: **pilih satu dari dua opsi** — Opción A: artikel yang mengomentari **grafik/tabel** data;
    Opción B: artikel blog atau **reseña** berdasarkan teks pemicu (berita singkat, sinopsis film/buku/drama; 200–250 kata).
- **Prueba 4 · Expresión e interacción orales — 20 menit + 20 menit persiapan** (persiapan untuk Tarea 1 dan 2)
  - Tarea 1 — 6–7 menit: menilai keuntungan & kerugian **5–7 usulan** untuk memecahkan satu masalah (monolog singkat) lalu
    bercakap dengan penguji. Peserta memilih satu dari dua tema.
  - Tarea 2 — 5–6 menit: monolog singkat tentang satu **foto** (situasi) lalu bercakap tentang pengalaman & opini. Pilih satu dari
    dua foto.
  - Tarea 3 — 3–4 menit: percakapan informal dari **stimulus tertulis atau grafik** (hasil survei, berita tren). Pilih satu dari
    dua tema. Tanpa persiapan.
- Penilaian menulis & bicara: skala **holistik + analitis** oleh penguji terlatih (kategori analitis yang dipakai di guía resmi:
  menulis — adecuación a la tarea, coherencia, corrección, alcance; bicara — coherencia, fluidez, corrección, alcance).
  JANGAN menulis bobot poin tiap kriteria.
- Jawaban salah di pemahaman tidak mengurangi nilai → jangan ada lembar kosong.
- Jangan menulis: bobot poin tiap ítem pemahaman, tabel konversi resmi (tidak diterbitkan — konversi di Unit 12 ditandai
  PERKIRAAN), biaya ujian, durasi tiap audio, atau tanggal model baru.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan ujian
| No | `skill` | Isi |
|---|---|---|
| 1 | COMPRENSIÓN DE LECTURA · TAREA 1 | Teks informatif panjang, 6 soal a/b/c: parafrase, urutan, pengecoh |
| 2 | COMPRENSIÓN DE LECTURA · TAREA 2 | Empat teks opini, 10 pernyataan: peta posisi, sinonim, sikap penulis |
| 3 | COMPRENSIÓN DE LECTURA · TAREA 3 | Teks berlubang 6 celah, 8 fragmen: kohesi, rujukan, konektor |
| 4 | COMPRENSIÓN DE LECTURA · TAREA 4 | 14 celah gramatika & leksikon (subjuntivo, preposisi, konektor) + manajemen 70 menit |
| 5 | COMPRENSIÓN AUDITIVA · TAREAS 1 Y 2 | Enam percakapan pendek + Hombre/Mujer/Ninguno |
| 6 | COMPRENSIÓN AUDITIVA · TAREA 3 | Wawancara radio: detail & implikasi |
| 7 | COMPRENSIÓN AUDITIVA · TAREAS 4 Y 5 | Enam monolog pendek (9 pernyataan) + konferensi |
| 8 | EXPRESIÓN ESCRITA · TAREA 1 | Surat/surel dari rekaman: mencatat, memilih isi, register |
| 9 | EXPRESIÓN ESCRITA · TAREA 2 | Artikel grafik (Opción A) atau blog/reseña (Opción B) |
| 10 | EXPRESIÓN ORAL · TAREA 1 | Menilai usulan: monolog + percakapan |
| 11 | EXPRESIÓN ORAL · TAREAS 2 Y 3 | Foto situasi + survei/grafik |
| 12 | EXAMEN DE PRÁCTICA · PRUEBAS COMPLETAS | Tes mini semua prueba + kunci + konversi skor PERKIRAAN |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"). Jelaskan cara berpikir dan kesalahan khas
  penutur Indonesia (ser/estar, pretérito indefinido vs imperfecto, subjuntivo sesudah *aunque/para que/cuando* (masa depan),
  por/para, *usted* vs *tú*, gender & kesesuaian, tanda baca ¿? ¡!).
- Materi ujian: **bahasa Spanyol** baku (Spanyol semenanjung, *vosotros* hanya di percakapan informal), aksen benar
  (á é í ó ú ñ ü ¿ ¡). Nama, lembaga, angka FIKTIF tapi masuk akal. JANGAN menyalin soal resmi.
- Istilah ujian dalam bahasa Spanyol (prueba, tarea, ítem, comprensión auditiva…).
- `ruby: false`. Markdown ringan, `·` langsung, tanpa entitas HTML, tanpa " / " di item latihan.
- Tiap unit 18–30 KB; 3–5 latihan, 15–22 item.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
  Untuk ujian penuh rujuk "modelo de examen resmi di situs Instituto Cervantes".

## Blok & latihan
Sama dengan SKEMA PTE/DELF B2. `transkrip`: urutan kunci `"type"` lalu `"title"` di baris yang sama; penutur HANYA `Man`,
`Woman`, `Narrator`, `Speaker`, `Model`; baris tanpa speaker = penanda (`{"text":"**Conversación 1**"}`); contoh di bagian
strategi berjudul "Cuplikan: …". Naskah latihan di section "Naskah audio latihan" dengan paragraf pembuka baku
("Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya.").
Unit 5, 6, 7, 8 (rekaman pemicu Tarea 1 menulis) dan 12 WAJIB punya naskah audio. Unit 10–11 boleh blok `Model`.
Pilihan ganda: `"pilihan":["A","B","C"]`, opsi ditulis `(A) … (B) … (C) …` di item. Pencocokan: huruf teks/fragmen/pernyataan.
Tarea 2 auditiva: `"pilihan":["Hombre","Mujer","Ninguno"]`.

## Sumber resmi (dicek 23 Des 2026)
- Cuadro de especificaciones DELE B2, © Instituto Cervantes 2018 (salinan PDF: https://adelante.jp/pdf/dele/b2/especificaciones.pdf) —
  durasi, jumlah ítem tiap tarea, panjang teks, bentuk tugas, 150–180 kata, tugas lisan & waktunya.
- Lembar "Estructura y duración de los exámenes — DELE 2020", Instituto Cervantes (salinan: https://ucm.es/data/cont/media/www/pag-93416/DELEEstructura2020.pdf) —
  70/40/80/20+20 menit, total 3 j 50 mnt; prueba oral bisa sebelum/sesudah tertulis.
- https://cervantes.org/es/examenes/dele — jadwal sesi DELE 2026–2027 (situs ujian sedang dibangun ulang; examenes.cervantes.es dialihkan ke sini).
- Guía del examen DELE B2 (Instituto Cervantes; https://agenda.cervantes.es/sites/default/files/guia_examen_dele_b2_0.pdf) — dua grup,
  30 poin per grup, APTO/NO APTO, skala holistik + analitis. CATATAN: berkas ini gagal diunduh saat riset; aturan 30/50 per grup
  dikonfirmasi lewat beberapa sumber sekunder yang seragam — cek ulang bila situs resmi sudah pulih.
