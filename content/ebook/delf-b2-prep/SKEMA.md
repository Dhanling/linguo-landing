# Skema unit modul DELF B2 Prep (content/ebook/delf-b2-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs delf-b2-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs delf-b2-prep` — WAJIB 0 masalah.
Patokan gaya & bentuk berkas: `content/ebook/pte-prep/SKEMA.md` (bentuk berkas, jenis blok, aturan latihan) dan unit contoh
`ielts-prep/unit-06.json` (Reading), `ielts-prep/unit-01.json` (Listening + transkrip), `ielts-prep/unit-15.json` (Speaking).
Bedanya dengan IELTS/PTE: DELF B2 adalah ujian kertas, pemahamannya **seluruhnya pilihan ganda tiga opsi (A/B/C)**,
dan produksinya (menulis & bicara) dinilai dua penguji manusia memakai grille resmi.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **DELF B2 tout public** (*Diplôme d'études en langue française*), diterbitkan France Éducation international (FEI) atas nama
  Kementerian Pendidikan Prancis. Diploma DELF **berlaku seumur hidup** (tidak kedaluwarsa). Level B2 CECR (CEFR).
- Empat épreuve, masing-masing **/25**, total **/100**. **Lulus: minimal 50/100**, dan **minimal 5/25 di tiap épreuve**
  (di bawah 5 = gugur walau total ≥ 50).
- Tiga épreuve kolektif (satu ruangan), total **2 jam 30 menit**; production orale individual di depan dua penguji.
- **Format baru (sejak 2020 untuk A2, B1, B2)**: bagian pemahaman sepenuhnya soal pilihan ganda. FEI menyatakan dua format
  pemahaman masih sama-sama bisa keluar di sesi resmi (jumlah latihan, jumlah soal, panjang dokumen, bentuk soal berbeda),
  dan "tak satu format pun menguntungkan atau merugikan". Modul ini melatih **format baru** (contoh soal resmi "Exemple 1",
  SUJET_DÉMO_B2TP_02). Jangan mengarang rincian format lama; cukup sebut "format lama memakai sebagian soal terbuka".
- **1 · Compréhension de l'oral (CO)** — ± 30 menit, /25. Total durasi semua rekaman maks. **15 menit**. Tiap rekaman didahului
  bunyi penanda. Jawab dengan mencentang A, B, atau C.
  - Exercice 1 — **9 poin**, **7 soal**; satu dokumen (contoh resmi: émission radio), **diputar 2 kali**.
  - Exercice 2 — **9 poin**, **7 soal**; satu dokumen (émission radio/reportase), **diputar 2 kali**.
  - Exercice 3 — **7 poin**, **6 soal**; **3 dokumen pendek, masing-masing diputar 1 kali**, 2 soal per dokumen.
- **2 · Compréhension des écrits (CE)** — **1 jam**, /25.
  - Exercice 1 — **9 poin**, **7 soal**: *Comprendre un texte informatif ou argumentatif* (artikel majalah/berita, ± 450–550 kata menurut contoh).
  - Exercice 2 — **9 poin**, **7 soal**: *Comprendre un texte informatif ou argumentatif* (artikel kedua).
  - Exercice 3 — **7 poin**, **6 soal**: *Comprendre le point de vue d'un locuteur francophone* — tiga opini (mis. forum),
    tiap pernyataan dicocokkan ke orangnya (A/B/C = tiga nama).
- Bobot soal pemahaman **tidak sama**: menurut contoh resmi tiap soal bernilai **0,5 · 1 · 1,5 · 2 · 2,5 poin** — soal yang
  menuntut inferensi/sikap penulis biasanya bernilai lebih besar. Jawaban tak ada nilai minus → jangan pernah kosong.
- Bentuk soal khas format baru: kalimat rumpang dengan tiga opsi di tengah (*Les parents seraient… A très opposés à / B plutôt
  partagés sur / C globalement favorables à … l'utilisation du téléphone*), pertanyaan langsung, dan pencocokan opini. Opsi
  hampir selalu **parafrase**, bukan kutipan kata per kata dari teks.
- **3 · Production écrite (PE)** — **1 jam**, /25, **minimal 250 kata**. *Prise de position personnelle argumentée*:
  contribution à un débat (forum/blog), **lettre formelle** (ke wali kota, direktur, redaksi…), article critique, dsb.
  Grille resmi: 5 kriteria × 5 poin — Réalisation de la tâche · Cohérence et cohésion · Adéquation sociolinguistique ·
  Lexique · Morphosyntaxe. Kotak di grille: 0 (tak dijawab/tak cukup) · 1 (di bawah B2) · 3 (B2) · 5 (B2+).
  **≤ 124 kata (kurang dari 50% dari 250) = 0 di semua kriteria.** Hors-sujet membatasi nilai (thématique: tak bisa B2+ untuk
  tâche & lexique; discursif — mis. genre salah — tak bisa B2/B2+ untuk tâche & cohérence).
- **4 · Production orale (PO)** — persiapan **30 menit**, ujian **20 menit**, /25. Peserta **menarik dua subjek dan memilih satu**
  (dokumen pemicu pendek: artikel/kutipan). Dua bagian bersambung:
  - *Monologue suivi* (dengan persiapan) **5–7 menit**: *dégager le problème soulevé par le document* lalu menyampaikan pendapat
    secara jelas dan berargumen.
  - *Exercice en interaction* (tanpa persiapan) **10–13 menit**: debat — membela pendapatmu menghadapi penguji.
  Grille resmi: 5 kriteria × 5 poin — Réalisation de la tâche (monologue) · Réalisation de la tâche (interaction) · Lexique ·
  Morphosyntaxe · Maîtrise du système phonologique (tiga kriteria bahasa untuk kedua bagian).
- Penilaian ganda (*double évaluation*) wajib untuk PE & PO.
- Jangan menulis: jumlah kata tiap teks CE sebagai angka pasti, durasi tiap rekaman, tanggal pasti peralihan format,
  "skor rata-rata", atau biaya ujian.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan ujian
| No | `skill` | Isi |
|---|---|---|
| 1 | COMPRÉHENSION DE L'ORAL · EXERCICE 1 | Dokumen radio panjang, dua kali dengar: membaca soal, prediksi, parafrase, rencana dengar ke-1 vs ke-2 |
| 2 | COMPRÉHENSION DE L'ORAL · EXERCICE 2 | Dokumen kedua: menangkap pendapat jurnalis/tamu, nuansa (*plutôt, certes, pourtant*), soal bernilai 2,5 |
| 3 | COMPRÉHENSION DE L'ORAL · EXERCICE 3 | Tiga dokumen pendek, SEKALI dengar: ide utama & niat penutur dalam satu kali dengar |
| 4 | COMPRÉHENSION DES ÉCRITS · EXERCICE 1 | Artikel informatif/argumentatif: peta teks, mencocokkan opsi dengan paragraf, parafrase |
| 5 | COMPRÉHENSION DES ÉCRITS · EXERCICE 2 | Artikel kedua: sikap penulis, konektor logis, kata modalisasi (conditionnel *serait*), jebakan "kata sama, makna lain" |
| 6 | COMPRÉHENSION DES ÉCRITS · EXERCICE 3 | Tiga opini: memetakan posisi tiap orang, nuansa pro/kontra, manajemen waktu 60 menit CE |
| 7 | PRODUCTION ÉCRITE · LETTRE FORMELLE | Membaca consigne, genre surat resmi (format, salam, formule de politesse), rencana 3 bagian |
| 8 | PRODUCTION ÉCRITE · ARTICLE & FORUM | Contribution à un débat / article critique / blog: judul, chapeau, sapaan pembaca, register |
| 9 | PRODUCTION ÉCRITE · LANGUE B2 | Konektor, concession, subjonctif, nominalisasi, register; copie skor 1–3 vs 5; manajemen 60 menit |
| 10 | PRODUCTION ORALE · MONOLOGUE SUIVI | Dokumen pemicu → problématique → plan 2–3 argumen; 30 menit persiapan; model monolog |
| 11 | PRODUCTION ORALE · DÉBAT | Interaksi: membela, menyanggah dengan sopan, mengakui, minta klarifikasi, mengulur waktu; fonologi |
| 12 | EXAMEN BLANC · ÉPREUVES COMPLÈTES | Tes latihan mini semua bagian + kunci + tabel konversi skor PERKIRAAN |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek. Jelaskan cara berpikir dan
  kesalahan khas penutur Indonesia (gender & kesesuaian, subjonctif setelah *bien que / il faut que*, register *tu/vous*,
  tanda baca Prancis: spasi sebelum `: ; ? !` dan « guillemets »).
- Materi ujian (rekaman, teks, soal, model jawaban): **bahasa Prancis** baku setara B2, aksen benar (é è ê à ç œ « »).
  Topik masyarakat: kerja, pendidikan, lingkungan, kota, digital, kesehatan, budaya, konsumsi. Nama, lembaga, angka
  survei FIKTIF tapi masuk akal; jangan mengutip artikel nyata. JANGAN menyalin soal resmi.
- Istilah ujian ditulis dalam bahasa Prancis (compréhension de l'oral, production écrite, monologue suivi…), boleh diterangkan.
- `ruby: false` — tanpa ruby.
- Markdown ringan: `**tebal**`, `*miring*`. Titik tengah tulis langsung `·`. Tanpa entitas HTML. Tanpa " / " di item latihan.
- Tiap unit **18–30 KB**; 3–5 latihan, **15–22 item**.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan). Untuk ujian penuh,
  rujuk "contoh soal resmi di situs France Éducation international".

## Bentuk berkas `unit-NN.json` (indentasi 1 spasi)
```json
{
 "jenis": "testprep",
 "skill": "COMPRÉHENSION DE L'ORAL · EXERCICE 1",
 "title": "Judul unit (Indonesia/istilah ujian)",
 "title_target": "Subjudul bahasa Prancis",
 "goal": "…",
 "bekal": ["…", "…", "…"],
 "sections": [ { "title": "…", "blocks": [ … ] } ],
 "exercises": [ … ],
 "answers": [ "B — A — C", … ],
 "pembahasan": [ { "title": "Pembahasan", "blocks": [ … ] } ]
}
```
Pola `sections` (4–6): bentuk soal & cara dinilai → strategi langkah demi langkah → contoh dibedah → bahan latihan
(teks `passage` / naskah `transkrip`) → tugas terbuka + menilai diri.

## Blok
Sama dengan SKEMA PTE: `p`, `sub`, `list`, `kotak`, `tabel` (jumlah sel = jumlah head), `passage`, `transkrip`.
- `transkrip`: **urutan kunci `"type"` lalu `"title"` di baris yang sama**. Penutur HANYA `Man`, `Woman`, `Narrator`,
  `Speaker` (kalimat lepas), `Model` (model jawaban lisan). Baris tanpa speaker = penanda yang dibacakan narator,
  mis. `{"text":"**Document 1**"}`. Contoh di bagian strategi berjudul "Cuplikan: …" (tidak ikut audio).
  Naskah latihan ditaruh di section "Naskah audio latihan", dibuka dengan paragraf: "Putar audionya dulu dan kerjakan latihan
  TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya." Untuk Exercice 1–2 tambahkan: putar DUA kali
  (seperti ujian); Exercice 3: SEKALI.
- Unit 1, 2, 3, 12 WAJIB punya naskah audio latihan (500–1.100 kata per unit). Unit 10 dan 11 boleh punya blok `Model`.

## Latihan
- Ikuti aturan latihan SKEMA PTE. Pilihan ganda ala DELF: **tiga opsi**, `"pilihan":["A","B","C"]`, opsi ditulis di dalam item:
  `"Selon la journaliste, les hôtels de travail… (A) … (B) … (C) … ____"`.
- Perintah berbahasa Prancis WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Tiap item tepat satu `____`. Kunci tersebar merata (A, B, C kira-kira seimbang per unit).
- Latihan PE/PO (tak bisa dikoreksi otomatis): latihan TERTUTUP yang melatih keputusan — memilih konektor dari bank kata,
  memilih formule yang sesuai register (A/B/C), menandai kalimat yang salah (subjonctif/indicatif), memilih plan yang menjawab
  consigne, mengoreksi satu kata. Tugas menulis/bicara terbuka di `sections`, model jawabannya di `pembahasan`.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` (kutip frasa sumber dengan *miring*), model jawaban (kotak) untuk tugas terbuka,
lalu `kotak` "Yang perlu dicatat" (2–3 poin).

## Sumber resmi (dicek 22 Des 2026)
- https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2?langue=fr — struktur, durasi, /25, 50/100, 5/25.
- https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2/exemples-sujets?langue=fr — dua format pemahaman diedarkan di sesi resmi; contoh 1 & 2.
- https://www.france-education-international.fr/document/delf-b2-tp-candidat-coll-exemple1 — contoh format baru: CO 9+9+7, CE 9+9+7, 7/7/6 soal, 3 opsi, PE 250 kata.
- https://www.france-education-international.fr/document/delf-b2-tp-correcteur-coll-exemple1 — barème per soal (0,5–2,5 poin).
- https://www.france-education-international.fr/document/delf-b2-tp-candidat-ind — PO: 2 subjek pilih 1, 30 menit persiapan, monolog 5–7 menit, debat 10–13 menit.
- https://www.france-education-international.fr/document/grille-pe-b2 dan https://www.france-education-international.fr/document/grille-po-b2 — grille penilaian.
- https://france-education-international.fr/document/kit-evolutions-dd — evolusi format pemahaman sejak 2020 (A2, B1, B2).
