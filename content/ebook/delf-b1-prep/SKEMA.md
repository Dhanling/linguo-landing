# Skema unit modul DELF B1 Prep (content/ebook/delf-b1-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs delf-b1-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs delf-b1-prep` dan `node scripts/cek-latihan-ebook.mjs delf-b1-prep` — WAJIB 0 masalah.
Patokan bentuk berkas & gaya: `content/ebook/pte-prep/SKEMA.md` dan unit `ielts-prep/unit-06.json` (Reading),
`unit-01.json` (Listening + transkrip), `unit-15.json` (Speaking). Semua aturan blok/latihan PTE berlaku, kecuali yang khusus PTE.
Bahasa target: **Prancis**. `ruby: false`.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- DELF B1 *tout public* (Diplôme d'études en langue française), diterbitkan Kementerian Pendidikan Prancis dan dikelola
  **France Éducation international** (FEI). Diploma berlaku seumur hidup. Ada versi *junior/scolaire* dan *Prim/pro* —
  modul ini mengikuti versi *tout public* (bentuk soalnya sama dengan versi junior, temanya untuk orang dewasa).
- Empat épreuve, masing-masing **/25**, total **/100**. Lulus: **minimal 50/100** DAN **minimal 5/25 di tiap épreuve**
  (di bawah 5 = gugur, *éliminatoire*).
- **Épreuves collectives** (satu ruangan, berurutan), total **1 jam 55 menit**:
  - **Compréhension de l'oral** — ± 25 menit, **3 exercices**, rekaman total maks. **6 menit**, tiap dokumen diputar **2 kali**.
    Menurut contoh soal resmi (sujet démo B1TP_02): sebelum tiap exercice ada **1 menit** membaca soal → écoute 1 → jeda 10 detik →
    écoute 2 → jeda 30 detik. Ex. 1 = percakapan sehari-hari (7 poin), Ex. 2 dan Ex. 3 = dokumen radio (wawancara/reportase, 9 poin
    masing-masing). Semua soal **pilihan ganda A/B/C**, 1 atau 1,5 poin per soal; ± 6–7 soal per exercice.
  - **Compréhension des écrits** — **45 menit**. Menurut contoh soal resmi format baru: Ex. 1 (8 poin) = memilih dokumen sesuai
    kriteria — 4 iklan/teks pendek × 4 kriteria, centang **OUI/NON**, 0,5 poin per sel (16 sel); Ex. 2 (8 poin) dan Ex. 3 (9 poin) =
    artikel informatif/opini ± 350–450 kata, soal **pilihan ganda A/B/C** dan **Vrai/Faux** (tanpa justifikasi).
    (Situs FEI menyebut "2 exercices" untuk bagian ini, dan menyatakan **dua format** masih dipakai di sesi resmi — format lama
    punya soal terbuka & Vrai/Faux dengan justifikasi. Cukup sebut "di beberapa sesi masih bisa muncul format lama".)
  - **Production écrite** — **45 menit**, **1 tugas**, **minimal 160 kata**: menyatakan pendapat pribadi tentang tema umum
    (esai, surat/courriel, artikel, kontribusi forum). Grille: Réalisation de la tâche /5 · Cohérence et cohésion /5 ·
    Adéquation sociolinguistique /5 · Lexique /5 · Morphosyntaxe /5. Tiap kriteria bertingkat 0 · 1 · 3 · 5.
    **79 kata atau kurang (< 50 % dari 160) → seluruh tugas 0.** Hors-sujet membatasi nilai.
- **Épreuve individuelle — Production orale**: di depan **2 penguji**, **± 10–15 menit**, **persiapan 10 menit hanya untuk bagian 3**.
  Urutan (format grille sekarang):
  1. **Entretien dirigé** tanpa persiapan, 2–3 menit — berbicara tentang diri, kegiatan, minat, masa lalu, rencana.
  2. **Exercice en interaction** tanpa persiapan, 3–4 menit — main peran: menyelesaikan masalah/situasi tak biasa (penguji jadi
     penjual, teman, kolega, resepsionis…). Peserta menarik 2 subjek, memilih 1.
  3. **Expression d'un point de vue** dengan persiapan, 5–7 menit — dari teks pemicu pendek: menemukan tema, exposé ± 3 menit,
     lalu tanya jawab. Peserta menarik 2 subjek, memilih 1.
  Grille: tiap bagian Réalisation de la tâche /4 (0 · 1 · 2,5 · 4) → 12; Lexique /5 (0 · 1 · 3 · 5); Morphosyntaxe /4;
  Maîtrise du système phonologique /4 → total /25.
- Format pemahaman yang diperbarui (diumumkan FEI, berlaku bertahap sejak 2020): soal terbuka dihapus, pilihan ganda diperbanyak,
  jumlah tugas berubah, durasi épreuves collectives dari 1 j 45 → **1 j 55** (compréhension des écrits 35 → 45 menit).
- Hasil & jadwal sesi diatur pusat ujian (di Indonesia: IFI/Alliance Française). Modul TIDAK menyebut harga atau tanggal sesi.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan ujian
| No | `skill` | Isi |
|---|---|---|
| 1 | COMPRÉHENSION ORALE · EXERCICE 1 | Percakapan sehari-hari: cara membaca soal 1 menit, parafrase, pengecoh "kata yang terdengar" |
| 2 | COMPRÉHENSION ORALE · EXERCICE 2 | Dokumen radio (presentasi asosiasi/kesaksian): sikap & alasan pembicara |
| 3 | COMPRÉHENSION ORALE · EXERCICE 3 | Dokumen radio (wawancara pakar/reportase): pendapat, angka, sebab-akibat |
| 4 | COMPRÉHENSION ÉCRITE · EXERCICE 1 | Memilih dokumen sesuai kriteria (OUI/NON): negasi, syarat tersembunyi |
| 5 | COMPRÉHENSION ÉCRITE · EXERCICE 2 | Artikel dengan kesaksian (témoignages): Vrai/Faux & pilihan ganda |
| 6 | COMPRÉHENSION ÉCRITE · EXERCICE 3 | Artikel analitis/opini: pendapat penulis, nuansa, konektor |
| 7 | PRODUCTION ÉCRITE · TÂCHE ET STRUCTURE | Membaca konsigne, jenis teks (courriel, article, forum), kerangka 160–180 kata |
| 8 | PRODUCTION ÉCRITE · LANGUE B1 | Konektor, subjonctif dasar, passé composé/imparfait, pronoms relatifs, kesalahan khas |
| 9 | PRODUCTION ORALE · ENTRETIEN DIRIGÉ | Berbicara tentang diri: masa lalu, kini, rencana |
| 10 | PRODUCTION ORALE · INTERACTION | Main peran: protes, negosiasi, membujuk, register vous |
| 11 | PRODUCTION ORALE · POINT DE VUE | Dari teks pemicu ke exposé 3 menit + tanya jawab |
| 12 | TEST BLANC · ÉPREUVE COMPLÈTE | Tes latihan mini semua bagian + kunci + tabel skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, seperti unit IELTS/PTE.
  Jelaskan apa yang dinilai penguji dan kesalahan khas penutur Indonesia (lupa *ne … pas* dalam tulisan, *tu/vous* campur, gender
  kata benda, *être/avoir* di passé composé, kata Prancis yang mirip bahasa Inggris tapi beda arti).
- Materi ujian (naskah audio, iklan, artikel, konsigne, model jawaban): **bahasa Prancis** baku setara B1, aksen lengkap (é è ê à ç ô û î ï),
  apostrof tipografis boleh `'` biasa. Nama & lembaga fiktif tapi masuk akal; jangan menyalin soal resmi.
- Istilah ujian ditulis Prancis (Compréhension de l'oral, Production écrite, entretien dirigé, …), tidak diterjemahkan.
- Markdown ringan `**tebal**`, `*miring*`. `·` ditulis langsung. Tanpa entitas HTML. Tanpa " / " di item latihan.
- Perintah latihan berbahasa Prancis WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private bahasa Prancis Linguo secara umum (tanpa harga/tautan).
- Tiap unit 18–30 KB; 3–5 latihan; total 15–22 item per unit.

## Naskah audio (`transkrip`)
- Penutur HANYA: `Man`, `Woman`, `Narrator`, `Speaker`, `Model`. Baris tanpa `speaker` = penanda yang dibacakan narator
  (mis. `{"text":"**Exercice 1**"}`). Teks audio tanpa markdown lain selain penanda.
- Urutan kunci `"type"` lalu `"title"` di baris yang sama. Contoh di bagian strategi: judul berawalan **"Cuplikan: …"**.
- Unit 1–3 dan 12 WAJIB punya naskah latihan di section "Naskah audio latihan" (dibuka paragraf "Putar audionya dulu …").
  Unit 9–11 boleh punya blok `Model` (model jawaban lisan).

## Latihan
- Pilihan ganda: `"Question … (A) … (B) … (C) … ____"`, `"pilihan":["A","B","C"]`, kunci huruf, tersebar merata.
- OUI/NON: `"pilihan":["OUI","NON"]`. Vrai/Faux: `"pilihan":["VRAI","FAUX"]`.
- Isian terbuka satu kata (koreksi kata, konjugasi): kunci SATU bentuk, huruf kecil, beraksen benar.
- Tiap item tepat satu `____`. Jumlah kunci = jumlah item. Pembahasan: tabel `["No","Jawaban","Alasan & pengecoh"]` + kotak "Yang perlu dicatat".

## Sumber (dicek 22 Des 2026)
- https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b1?langue=fr — struktur épreuve, durasi, batas lulus.
- https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b1/exemples-sujets?langue=fr — contoh soal; catatan dua format.
- https://www.france-education-international.fr/document/delf-b1-tp-candidat-coll-exemple1 — sujet démo B1TP_02 (format baru: CO 7+9+9, CE 8+8+9, OUI/NON 0,5).
- https://www.france-education-international.fr/document/delf-b1-tp-surveillant-coll-exemple1 — jeda rekaman (1 menit, 10 detik, 30 detik).
- https://www.france-education-international.fr/document/delf-b1-tp-examinateur-ind — urutan & durasi production orale.
- https://www.france-education-international.fr/document/grille-pe-b1 dan https://www.france-education-international.fr/document/grille-po-b1 — grille penilaian.
- https://france-education-international.fr/document/kit-evolutions-dd — perubahan format (1 j 45 → 1 j 55, soal terbuka dihapus).
