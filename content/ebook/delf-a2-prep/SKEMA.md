# Skema unit modul DELF A2 Prep (content/ebook/delf-a2-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs delf-a2-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs delf-a2-prep` — WAJIB 0 masalah.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` dan unit `ielts-prep/` (Reading, Listening + transkrip, Speaking).
Semua aturan blok & latihan di SKEMA PTE berlaku, kecuali yang khusus PTE (mesin penilai, 22 tipe soal, penutur Lecturer/Anna dst.).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **DELF A2 tout public** (Diplôme d'études en langue française), diterbitkan Kementerian Pendidikan Prancis dan dikelola
  **France Éducation international**. Tingkat A2 CEFR. Ijazahnya **berlaku seumur hidup**. Diselenggarakan di pusat ujian resmi
  (di Indonesia: jaringan IFI). Jadwal & biaya ditentukan tiap pusat ujian — JANGAN menulis tanggal atau harga.
- Empat épreuve, masing-masing **/25**, total **/100**. **Lulus: minimal 50/100**, dan **tiap épreuve minimal 5/25**
  (di bawah 5 = gugur walaupun total ≥ 50).
- **Épreuves collectives** (berurutan, satu ruangan), total **1 jam 40 menit**:
  1. **Compréhension de l'oral** — 25 menit, /25. Beberapa dokumen rekaman pendek tentang kehidupan sehari-hari,
     **diputar dua kali** (*deux écoutes*), total durasi dokumen **maksimal 5 menit**. 4 exercice.
  2. **Compréhension des écrits** — 30 menit, /25. Beberapa dokumen tertulis pendek tentang kehidupan sehari-hari. 4 exercice.
  3. **Production écrite** — 45 menit, /25. **2 exercice**, masing-masing **minimal 60 kata**, masing-masing **/12,5**:
     (1) mendeskripsikan/menceritakan peristiwa atau pengalaman pribadi; (2) teks interaksi: mengundang, berterima kasih,
     minta maaf, mengusulkan, meminta, memberi kabar, memberi selamat (pesan/surel/surat untuk teman).
- **Épreuve individuelle — Production orale**: persiapan **10 menit**, ujian **6–8 menit**, /25. Kandidat menarik **dua subjek
  untuk bagian 2** dan **dua subjek untuk bagian 3**, lalu memilih satu dari masing-masing. Tiga bagian berurutan:
  1. *Entretien dirigé* (tanpa persiapan, ± 1 menit 30) — memperkenalkan diri, menjawab pertanyaan penguji.
  2. *Monologue suivi* (dengan persiapan, ± 2 menit) — bicara sendiri tentang topik pribadi, lalu 2–3 pertanyaan tambahan.
  3. *Exercice en interaction* (dengan persiapan, 3–4 menit) — bermain peran situasi sehari-hari; penguji memerankan
     penjual/petugas/teman. Wajib menyapa dan memakai sopan santun dasar.
- **Format baru (sejak 2020)**: pemahaman lisan & tulis berupa **pilihan ganda (A/B/C, sebagian bergambar), mencocokkan, dan
  vrai/faux** atas **beberapa dokumen pendek**. Menurut contoh soal resmi (SUJET_DÉMO_A2TP_02):
  - CO Ex. 1 annonces publiques (6 dokumen, 1 soal per dokumen) · Ex. 2 radio (3 dokumen, 2 soal per dokumen) ·
    Ex. 3 pesan di mesin penjawab (6 soal) · Ex. 4 empat dialog dicocokkan dengan **6 situasi** (2 pengecoh).
  - CE Ex. 1 mencocokkan 6 dokumen dengan **8 orang** (2 pengecoh) · Ex. 2 pesan/pengumuman (6 soal) ·
    Ex. 3 dokumen praktis di tempat kerja/rumah (instruksi, catatan, cara pakai) · Ex. 4 artikel pendek (pilihan ganda + vrai/faux).
  - Nilai tiap soal **berbeda-beda (0,5 sampai 2 poin)**; per exercice kira-kira 6–7 poin. Jangan menulis angka per soal lain.
  - France Éducation international menyatakan **dua format** dipakai di sesi resmi (beda jumlah soal, panjang dokumen, bentuk soal;
    format lain memuat sebagian jawaban singkat tertulis dan vrai/faux dengan kutipan pembenaran). "Aucun format n'avantage ni ne
    désavantage." Modul melatih format baru, dengan satu catatan untuk format lain.
- **Grille Production écrite (per exercice, /12,5)**: 5 kriteria × 2,5 — *réalisation de la tâche*, *cohérence et cohésion*,
  *adéquation sociolinguistique*, *lexique*, *morphosyntaxe*. Tingkat: 0 · 0,5 · 1,5 (A2) · 2,5 (A2+).
  Kurang dari 50% kata yang diminta (**29 kata atau kurang**) → **0** untuk exercice itu. Hors-sujet dipotong berat.
- **Grille Production orale (/25)**: réalisation de la tâche entretien dirigé /4, monologue suivi /4, interaction /4;
  lexique /5, morphosyntaxe /4, maîtrise du système phonologique /4 (tiga terakhir untuk ketiga bagian).
- Penilaian ganda (dua penilai) wajib untuk semua keterampilan.

## Daftar unit (10) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | COMPRÉHENSION ORALE · EXERCICE 1 | Annonces publiques: stasiun, toko, museum, bus |
| 2 | COMPRÉHENSION ORALE · EXERCICES 2 & 3 | Radio & pesan di mesin penjawab: angka, jam, harga |
| 3 | COMPRÉHENSION ORALE · EXERCICE 4 | Empat dialog ↔ enam situasi: actes de parole |
| 4 | COMPRÉHENSION DES ÉCRITS · EXERCICE 1 | Mencocokkan dokumen dengan orang (iklan, buku, kegiatan) |
| 5 | COMPRÉHENSION DES ÉCRITS · EXERCICES 2 & 3 | Pesan, pengumuman, instruksi & catatan kerja |
| 6 | COMPRÉHENSION DES ÉCRITS · EXERCICE 4 | Artikel pendek: pilihan ganda + vrai/faux |
| 7 | PRODUCTION ÉCRITE · EXERCICE 1 | Menceritakan peristiwa: passé composé, imparfait, impressions |
| 8 | PRODUCTION ÉCRITE · EXERCICE 2 | Pesan interaksi: inviter, remercier, s'excuser, féliciter, demander |
| 9 | PRODUCTION ORALE · 3 PARTIES | Entretien dirigé, monologue suivi, exercice en interaction |
| 10 | TEST BLANC · ÉPREUVES COLLECTIVES | Tes latihan mini lengkap + kunci + konversi skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, gaya unit IELTS/PTE.
- Materi ujian (annonces, dialog, dokumen, artikel, perintah, model jawaban): **bahasa Prancis** standar setara A2, buatan sendiri
  (tidak menyalin soal resmi). Tempat & nama fiktif tapi masuk akal. Aksen wajib benar (é è ê à ù ç ô î). Apostrof tipografis ’.
- Perintah berbahasa Prancis di latihan WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Tanpa ruby (`meta.ruby: false`).
- Naskah audio: penutur HANYA `Man`, `Woman`, `Narrator`, `Speaker`, `Model`. Baris tanpa speaker = penanda (`**Document 3**`).
  Contoh di bagian strategi berjudul "Cuplikan: …". Naskah latihan di section "Naskah audio latihan".
  Karena di ujian asli dokumen diputar DUA kali, minta pembaca memutar tiap dokumen dua kali.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Ukuran: tiap unit 18–30 KB; 3–5 latihan, 15–22 item per unit. Kunci A/B/C tersebar merata.

## Sumber (dicek 22 Desember 2026)
- https://www.france-education-international.fr/diplome/delf-tout-public/niveau-a2 — épreuves, durasi, /25, ambang 50/100 & 5/25.
- https://www.france-education-international.fr/diplome/delf-tout-public/niveau-a2/exemples-sujets — contoh soal; "deux formats".
- https://www.france-education-international.fr/document/delf-a2-tp-candidat-coll-exemple10 — SUJET_DÉMO_A2TP_02 (format baru):
  struktur 4+4 exercice, deux écoutes, 5 min dokumen, 1 jam 40, production écrite 60 kata.
- https://www.france-education-international.fr/document/delf-a2-tp-candidat-coll-exemple2 — format lain (jawaban singkat, V/F + justifikasi).
- https://www.france-education-international.fr/document/delf-a2-tp-examinateur-ind — production orale: tarik 2 subjek, 10 menit, durasi tiap bagian.
- https://www.france-education-international.fr/document/grille-pe-a2 — grille production écrite (5 × 2,5; ≤ 29 kata = 0).
- https://www.france-education-international.fr/document/grille-po-a2 — grille production orale (4+4+4+5+4+4).
