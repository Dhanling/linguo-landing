# Skema unit modul DELF A1 Prep (content/ebook/delf-a1-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs delf-a1-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs delf-a1-prep` — WAJIB 0 masalah.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md`, unit `ielts-prep/` (Reading, Listening + transkrip, Speaking),
dan modul kakaknya `content/ebook/delf-a2-prep/` (gaya, istilah, tata letak). Semua aturan blok & latihan di SKEMA PTE berlaku,
kecuali yang khusus PTE (mesin penilai, 22 tipe soal, penutur Lecturer/Anna dst.).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **DELF A1 tout public** (Diplôme d'études en langue française), diterbitkan Kementerian Pendidikan Prancis dan dikelola
  **France Éducation international**. Tingkat A1 CEFR — tingkat pertama DELF. Ijazahnya **berlaku seumur hidup**.
  Diselenggarakan di pusat ujian resmi (di Indonesia: jaringan IFI). Jadwal & biaya ditentukan tiap pusat ujian —
  JANGAN menulis tanggal atau harga.
- Empat épreuve, masing-masing **/25**, total **/100**. **Lulus: minimal 50/100**, dan **tiap épreuve minimal 5/25**
  (di bawah 5 = *éliminatoire*, gugur walaupun total ≥ 50).
- **Épreuves collectives** (berurutan, satu ruangan), total **1 jam 20 menit**:
  1. **Compréhension de l'oral** — **± 20 menit**, /25. Beberapa dokumen rekaman sangat pendek tentang kehidupan sehari-hari,
     **diputar dua kali** (*deux écoutes*), durasi dokumen **maksimal 3 menit** (total). Sebelum tiap pemutaran ada bunyi tanda.
  2. **Compréhension des écrits** — **30 menit**, /25. Beberapa dokumen tertulis tentang kehidupan sehari-hari. 4 exercice.
  3. **Production écrite** — **30 menit**, /25. **2 exercice**: (1) **mengisi formulir/fiche** — /10, 1 poin per kolom;
     (2) **menulis pesan/kartu pos/surat pendek** tentang kehidupan sehari-hari, **minimal 40 kata** — /15.
- **Épreuve individuelle — Production orale**: persiapan **10 menit** (untuk bagian 2 dan 3), ujian **5–7 menit**, /25.
  Sebelum mulai, kandidat **menarik 6 kartu kata kunci** untuk bagian 2 dan **2 subjek** untuk bagian 3, lalu memilih satu subjek.
  Tiga bagian berurutan:
  1. *Entretien dirigé* (tanpa persiapan, **± 1 menit**) — menjawab pertanyaan penguji tentang diri sendiri, keluarga, kesukaan, kegiatan.
  2. *Échange d'informations* (dengan persiapan, **± 2 menit**) — kandidat **bertanya kepada penguji** berdasarkan kata di kartu
     (mis. kartu « Date de naissance ? » → *Vous avez quel âge ?*). Kata kartu tak harus dipakai harfiah.
  3. *Dialogue simulé / jeu de rôle* (dengan persiapan, **± 2 menit**) — kandidat jadi pembeli/klien; menanyakan harga, menyebut
     jumlah, lalu **membayar dengan uang mainan** (koin & uang kertas euro) yang diberikan penguji. Contoh subjek resmi: hotel,
     toko baju, pasar, kafe, stasiun, toko buku, teater.
- **Format yang dilatih (contoh soal resmi SUJET_DÉMO_A1TP, "Exemple 2")** — seluruh soal pemahaman **dicentang** (A/B/C, sebagian
  pilihannya berupa gambar; oui/non):
  - CO Ex. 1 pesan di mesin penjawab, 4 soal (4 poin) · Ex. 2 pengumuman (mis. bandara), 4 soal (4 poin) · Ex. 3 pesan suara rekan
    kerja, 4 soal (4 poin) · Ex. 4 **empat dialog pendek ↔ enam gambar** (2 pengecoh), jeda 15 detik sesudah tiap dialog,
    **2 poin per jawaban** (8 poin) · Ex. 5 satu pesan: **benda mana yang disebut?** 5 benda, centang *oui/non* (5 poin).
  - CE Ex. 1 pesan/surel dari teman (6 poin) · Ex. 2 papan pengumuman/poster praktis (6 poin) · Ex. 3 beberapa iklan pendek di papan
    pengumuman (6 poin) · Ex. 4 artikel pendek (7 poin). Tiap exercice 5 soal; nilai per soal **1 sampai 2 poin**.
  - France Éducation international menyatakan **dua format** pemahaman lisan & tulis dipakai di sesi resmi (beda jumlah exercice & soal,
    panjang dokumen, bentuk soal); "Aucun format n'avantage ni ne désavantage." Format lain ("Exemple 1") memuat **sebagian jawaban
    singkat tertulis** (hari, jam, barang yang dibawa) dan CO Ex. 4 berisi **lima dialog ↔ enam gambar**. Modul melatih format
    centang, dengan catatan untuk format jawaban singkat. Di pemahaman, **ejaan tidak dinilai** kecuali membuat jawaban tak bisa dipahami.
- **Production écrite Ex. 1 (formulir, /10)**: 1 poin per kolom yang diisi koheren (nama depan, tanggal lahir, kewarganegaraan, surel,
  alamat, kode pos, negara, telepon, pekerjaan, tanggal…). Ejaan fonetik yang bunyinya sama diterima.
- **Grille Production écrite Ex. 2 (/15)**: 5 kriteria × 3 — *réalisation de la tâche*, *cohérence et cohésion*,
  *adéquation sociolinguistique*, *lexique*, *morphosyntaxe*. Tingkat: 0 · 0,5 (di bawah A1) · 2 (A1) · 3 (A1+).
  Kurang dari 50% kata yang diminta (**19 kata atau kurang**) → **0** untuk exercice itu. Hors-sujet dipotong berat.
- **Grille Production orale (/25)**: réalisation de la tâche entretien dirigé /4, échange d'informations /4, dialogue simulé /4;
  lexique /5, morphosyntaxe /4, maîtrise du système phonologique /4 (tiga terakhir untuk ketiga bagian). Tingkat: 0 · 1 · 2,5 (A1) · 4
  (A1+); lexique 0 · 1 · 3 · 5.
- Penilaian ganda (dua penilai/penguji) wajib untuk semua keterampilan.

## Daftar unit (10) — JANGAN mengubah `skill`; urutannya: bahasa inti dulu, lalu urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | VOCABULAIRE · THÈMES A1 | Kosakata inti: angka, jam, tanggal, harga, 10 tema sehari-hari, dengan artikel |
| 2 | GRAMMAIRE · STRUCTURES A1 | Pola wajib: être/avoir, présent, artikel, negasi, pertanyaan, futur proche, preposisi, *je voudrais* |
| 3 | COMPRÉHENSION ORALE · EXERCICES 1 À 3 | Pesan di mesin penjawab & pengumuman: 4 soal per dokumen |
| 4 | COMPRÉHENSION ORALE · EXERCICES 4 & 5 | Empat dialog ↔ enam gambar (situasi); benda yang disebut (oui/non) |
| 5 | COMPRÉHENSION DES ÉCRITS · EXERCICES 1 & 2 | Pesan dari teman & papan/poster praktis (arah, jam, syarat) |
| 6 | COMPRÉHENSION DES ÉCRITS · EXERCICES 3 & 4 | Iklan pendek di papan pengumuman & artikel pendek |
| 7 | PRODUCTION ÉCRITE · EXERCICES 1 & 2 | Formulir 10 kolom + pesan/kartu pos minimal 40 kata |
| 8 | PRODUCTION ORALE · ENTRETIEN & ÉCHANGE | Bagian 1 entretien dirigé + bagian 2 échange d'informations (kartu kata) |
| 9 | PRODUCTION ORALE · DIALOGUE SIMULÉ | Bagian 3 bermain peran: bertanya harga, jumlah, membayar |
| 10 | TEST BLANC · TOUTES LES ÉPREUVES | Tes latihan mini lengkap + kunci + konversi skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, gaya unit IELTS/PTE/DELF A2.
- Materi ujian (pesan, pengumuman, dialog, dokumen, artikel, perintah, model jawaban): **bahasa Prancis** standar setara A1, buatan
  sendiri (tidak menyalin soal resmi). Tempat & nama fiktif tapi masuk akal. Aksen wajib benar (é è ê à ù ç ô î). Apostrof tipografis ’.
- Perintah berbahasa Prancis di latihan WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Pilihan bergambar di ujian asli ditulis sebagai deskripsi gambar singkat dalam bahasa Prancis (mis. *(A) un vélo*).
- Tanpa ruby (`meta.ruby: false`).
- Naskah audio: penutur HANYA `Man`, `Woman`, `Narrator`, `Speaker`, `Model`. Baris tanpa speaker = penanda (`**Document 3**`).
  Contoh di bagian strategi berjudul "Cuplikan: …". Naskah latihan di section "Naskah audio latihan". Tanpa field `audio`
  (audio Google Gemini TTS dibuat terpusat). Minta pembaca memutar tiap dokumen dua kali.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Ukuran: tiap unit 18–30 KB; 3–5 latihan, 15–22 item per unit. Kunci tersebar merata.

## Sumber (dicek 23 Desember 2026)
- https://www.france-education-international.fr/diplome/delf-tout-public/niveau-a1 — épreuves, durasi (20/30/30 menit, 5–7 menit + 10 menit
  persiapan), /25, ambang 50/100 & 5/25 éliminatoire, formulir + pesan 40 kata.
- https://www.france-education-international.fr/diplome/delf-tout-public/niveau-a1/exemples-sujets — contoh soal; "deux formats".
- https://www.france-education-international.fr/document/delfa1toutpubliccandidatexemple2 — SUJET_DÉMO_A1TP (format centang):
  CO 5 exercice (4+4+4+8+5), dokumen maks. 3 menit, deux écoutes; CE 4 exercice (6+6+6+7); PE 10 + 15; total kolektif 1 jam 20.
- https://www.france-education-international.fr/document/delfa1toutpubliccorrecteurexemple2 — corrigé & barème (2 poin per gambar CO Ex. 4;
  1–2 poin per soal CE; ejaan tak dinilai di pemahaman; formulir 1 poin per kolom, ejaan fonetik diterima).
- https://www.france-education-international.fr/document/delf-dalf-a1-tp-candidat-coll-sujet-demo — format lain (jawaban singkat tertulis,
  CO Ex. 4 lima dialog).
- https://www.france-education-international.fr/document/delf-dalf-a1-tp-examinateur-sujet-demo0 — production orale: 6 kartu + 2 subjek,
  10 menit, ± 1 / 2 / 2 menit, uang mainan.
- https://www.france-education-international.fr/document/grille-pe-a1 — grille production écrite (5 × 3; ≤ 19 kata = 0).
- https://www.france-education-international.fr/document/grille-po-a1 — grille production orale (4+4+4+5+4+4).
