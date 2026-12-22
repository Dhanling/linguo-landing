# Skema unit modul Goethe-Zertifikat B1 Prep (content/ebook/goethe-b1-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs goethe-b1-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs goethe-b1-prep` — WAJIB 0 masalah.
Patokan gaya & bentuk berkas: `content/ebook/pte-prep/SKEMA.md` dan unit IELTS
(`ielts-prep/unit-06.json` Reading, `unit-01.json` Listening, `unit-15.json` Speaking). Semua aturan blok,
latihan, dan pembahasan di SKEMA PTE berlaku di sini, KECUALI yang khusus PTE (nama penutur, jumlah unit, fakta tes).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
Sumber: Modellsatz resmi *Zertifikat B1* (Goethe-Institut bersama ÖSD dan Universitas Freiburg — "entspricht in
Aufgabentypen, Itemzahl, Zeitvorgaben den Originalaufgaben") dan halaman ujian B1 Goethe-Institut.
- Goethe-Zertifikat B1 = ujian bahasa Jerman jenjang B1 (Kerangka Acuan Eropa/GER). Untuk dewasa: usia mulai 16 tahun
  (ada juga versi remaja, tidak dibahas di modul ini).
- **Empat modul**: Lesen, Hören, Schreiben, Sprechen. Bisa diambil **satu per satu (modular)** atau sekaligus.
  Tiap modul bernilai **maksimal 100 poin**; **lulus = minimal 60 poin (60 %) per modul**. Modul yang lulus mendapat
  sertifikat sendiri; modul yang gagal bisa diulang tanpa mengulang modul lain.
- Kamus dan HP tidak boleh dipakai. Di sebagian lokasi tersedia versi digital (Lesen, Hören, Schreiben dikerjakan di laptop
  pusat ujian; Sprechen tetap dengan penguji) — cek lokasi ujianmu. Jangan menulis klaim lain soal versi digital.
- **Lesen — 65 menit, 5 Teil, 30 soal.** Boleh mulai dari Teil mana saja; jawaban ditulis ke lembar jawaban dalam waktu ujian.
  - Teil 1 (10 menit, soal 1–6): satu teks pribadi (blog/e-mail) → 6 pernyataan **Richtig/Falsch**.
  - Teil 2 (20 menit, soal 7–12): dua teks koran/majalah → tiap teks 3 soal **a/b/c** (7–9, 10–12).
  - Teil 3 (10 menit, soal 13–19): 7 situasi orang ↔ 10 iklan (a–j). Satu iklan dipakai di contoh; tiap iklan hanya sekali;
    **satu situasi tidak punya iklan yang cocok → tulis 0**.
  - Teil 4 (15 menit, soal 20–26): 7 komentar pembaca (Leserbriefe) tentang satu topik → **Ja/Nein**: apakah orang ini
    setuju/mendukung (mis. "Ist die Person für ein Verbot?").
  - Teil 5 (10 menit, soal 27–30): teks aturan/petunjuk (Hausordnung, syarat, instruksi) → 4 soal **a/b/c**.
- **Hören — ± 40 menit, 4 Teil, 30 soal.** Soal dibaca dulu sebelum mendengar; sesudah Hören ada **5 menit** untuk
  memindahkan jawaban ke lembar jawaban.
  - Teil 1 (soal 1–10): 5 teks pendek (pesan suara, pengumuman, radio, info lalu lintas) — **didengar DUA kali**;
    tiap teks 2 soal: satu **Richtig/Falsch** + satu **a/b/c**.
  - Teil 2 (soal 11–15): satu monolog (pemandu tur, ceramah pendek, info acara) — **didengar SEKALI**; 5 soal **a/b/c**;
    60 detik membaca soal.
  - Teil 3 (soal 16–22): satu percakapan sehari-hari dua orang — **didengar SEKALI**; 7 soal **Richtig/Falsch**; 60 detik membaca soal.
  - Teil 4 (soal 23–30): diskusi radio (moderator + dua tamu) — **didengar DUA kali**; 8 pernyataan **"Wer sagt was?"**:
    a = Moderator, b = tamu 1, c = tamu 2; 60 detik membaca soal.
- **Schreiben — 60 menit, 3 Aufgabe.** Boleh mulai dari mana saja.
  - Aufgabe 1 (anjuran 20 menit): e-mail pribadi ke teman, **± 80 kata**, menjawab **tiga poin isi** (biasanya: beschreiben,
    begründen, einen Vorschlag machen). Perhatikan susunan: sapaan, pembuka, urutan poin, penutup.
  - Aufgabe 2 (anjuran 25 menit): pendapat di forum/buku tamu online menanggapi satu komentar, **± 80 kata**.
  - Aufgabe 3 (anjuran 15 menit): e-mail semi-formal/formal (ke guru kursus, atasan, tetangga yang tidak akrab),
    **± 40 kata** — minta maaf/membatalkan/meminta sesuatu; sapaan dan salam penutup wajib.
  - Dinilai per Aufgabe dengan empat kriteria: **Erfüllung** (isi & jumlah kata, poin isi, register), **Kohärenz**
    (penghubung kalimat, alur), **Wortschatz**, **Strukturen**; skala A–E. Kalau Erfüllung = E (mis. kurang dari 50 % jumlah
    kata atau salah topik) seluruh Aufgabe itu 0 poin. JANGAN menulis bobot poin per Aufgabe — tidak kita kutip.
- **Sprechen — ± 15 menit untuk DUA peserta (ujian berpasangan), persiapan 15 menit (sendiri, boleh mencatat, saat ujian
  harus bicara bebas — tidak membaca catatan).**
  - Teil 1 *Gemeinsam etwas planen* (± 3 menit): merencanakan sesuatu bersama pasangan dengan 4 poin panduan; usul,
    tanggapi usul, putuskan bersama.
  - Teil 2 *Ein Thema präsentieren* (± 3 menit per orang): pilih satu dari dua topik; presentasi mengikuti **5 slide**:
    (1) perkenalkan topik & struktur, (2) pengalaman pribadi, (3) situasi di negara asal + contoh, (4) kelebihan,
    kekurangan, pendapat + contoh, (5) penutup & terima kasih.
  - Teil 3 *Über ein Thema sprechen* (± 2 menit): beri **tanggapan (Rückmeldung)** atas presentasi pasangan + **satu
    pertanyaan**; jawab tanggapan & pertanyaan penguji/pasangan atas presentasimu.
  - Kriteria: Teil 1 Erfüllung, Interaktion, Wortschatz, Strukturen; Teil 2 Erfüllung, Kohärenz, Wortschatz, Strukturen;
    Teil 3 Erfüllung; **Aussprache** dinilai untuk keseluruhan.
- Hasil skor resmi yang dikutip hanya: 100 poin per modul, lulus 60. Skor 60–79 / 80–89 / 90–100 sering disebut
  "ausreichend/befriedigend… gut… sehr gut" — **jangan** ditulis; cukup "lulus" vs "belum lulus". Tabel konversi jumlah
  soal benar → poin di modul ini SELALU diberi label **perkiraan** (Lesen & Hören: 30 soal, ± 3,33 poin per soal; 18 soal
  benar ≈ 60 poin).

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | LESEN · TEIL 1 | Blog/e-mail pribadi, Richtig/Falsch; tenses lampau (Perfekt/Präteritum) sebagai jebakan urutan waktu |
| 2 | LESEN · TEIL 2 | Dua teks koran, a/b/c; parafrase, kata "nicht/kein/nur/erst" |
| 3 | LESEN · TEIL 3 | Situasi ↔ iklan (a–j + 0); syarat tersembunyi (waktu, harga, tempat, level) |
| 4 | LESEN · TEIL 4 & 5 | Leserbriefe Ja/Nein (sikap penulis, ironi, "zwar … aber") + Hausordnung a/b/c (dürfen, müssen, nicht brauchen zu) |
| 5 | HÖREN · TEIL 1 & 2 | Pesan & pengumuman (dengar dua kali) + monolog tur/info (sekali) |
| 6 | HÖREN · TEIL 3 & 4 | Percakapan R/F (sekali) + diskusi radio "Wer sagt was?" (dua kali) |
| 7 | SCHREIBEN · AUFGABE 1 & 3 | E-mail pribadi ± 80 kata + e-mail formal ± 40 kata; register du/Sie |
| 8 | SCHREIBEN · AUFGABE 2 | Forumsbeitrag ± 80 kata: pendapat, alasan, contoh, penghubung |
| 9 | SPRECHEN · TEIL 1 | Gemeinsam etwas planen: usul, setuju, menolak sopan, kompromi |
| 10 | SPRECHEN · TEIL 2 & 3 | Präsentation 5 slide + Rückmeldung dan pertanyaan |
| 11 | GRAMMATIK & WORTSCHATZ · B1 | Konektor & Nebensatz (weil, obwohl, damit, trotzdem, deshalb), Relativsatz, Passiv, Konjunktiv II, verba + preposisi |
| 12 | MODELLTEST · ALLE MODULE | Tes latihan mini semua modul (skala diperkecil) + kunci + tabel konversi skor **perkiraan** |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, gaya unit IELTS/PTE.
  Jelaskan kesalahan khas penutur Indonesia (urutan kata V2 dan kata kerja di akhir Nebensatz, artikel/kasus, *du/Sie* campur,
  *weil* + verba di akhir, false friend, ejaan ß/Umlaut).
- Materi tes (teks bacaan, naskah dengar, soal, model jawaban): **bahasa Jerman standar** setara B1, otentik, dengan konteks
  D-A-CH (Jerman, Austria, Swiss) — nama, kota, lembaga fiktif tapi masuk akal. SEMUA teks dan soal buatan sendiri;
  jangan menyalin Modellsatz/buku.
- Nama bagian ditulis dalam bahasa Jerman seperti di tes (Lesen Teil 1, Hören Teil 4, Aufgabe 2, Richtig/Falsch …).
- Ejaan Jerman baru (Rechtschreibreform): *dass*, *muss*, *Straße*; Umlaut ditulis ä ö ü (bukan ae/oe/ue).
- Perintah latihan berbahasa Jerman WAJIB disusul ` — Artinya: ` + terjemahan Indonesia.
- Markdown ringan: `**tebal**`, `*miring*`; `·` ditulis langsung; tanpa entitas HTML; tanpa " / " di dalam item latihan
  (tulis "Richtig oder Falsch", bukan "Richtig / Falsch").
- `ruby: false` (tanpa cara baca). JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum
  (tanpa harga/tautan).
- Ukuran tiap unit **18–30 KB**; 3–5 latihan, **15–22 item** per unit.

## Bentuk berkas & blok
Sama dengan SKEMA PTE: `jenis: "testprep"`, `skill`, `title`, `title_target` (Jerman), `goal`, `bekal` (3), `sections`
(4–6 bagian: bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan → tugas terbuka/menilai diri),
`exercises`, `answers` (satu string per latihan, kunci dipisah " — "), `pembahasan` (tabel `["No","Jawaban","Alasan & pengecoh"]`
+ model jawaban dalam `kotak` + kotak "Yang perlu dicatat").
Blok: `p`, `sub`, `list`, `kotak`, `tabel`, `passage`, `transkrip`. JSON indentasi 1 spasi.

### Naskah audio (`transkrip`)
- Tulis `{"type": "transkrip", "title": "…", "lines": [...]}` — kunci `"type"` lalu `"title"` di baris yang sama.
- Penutur yang boleh: **`Man`**, **`Woman`**, **`Speaker`**, **`Narrator`**, **`Model`**. Baris tanpa `speaker` = penanda
  yang dibacakan narator (mis. `{"text": "**Text 1**"}`, `{"text": "**Teil 3**"}`).
  - Hören Teil 1: tiap teks ditulis SEKALI di naskah; beri penanda `**Text 1**` … (di tes diputar dua kali — reader bisa diputar ulang).
  - Hören Teil 2: `Speaker` (pemandu/pembicara) atau `Man`/`Woman`.
  - Hören Teil 3: `Man` + `Woman`.
  - Hören Teil 4: **Moderator = `Speaker`**, tamu perempuan = `Woman`, tamu laki-laki = `Man`. Nama tamu disebut di teks
    (moderator menyapa "Frau Kaiser", "Herr Brandt") dan di pertanyaan pilihan a/b/c.
  - Sprechen: model jawaban/dialog contoh → `Model` (satu orang) atau `Man` + `Woman` (dialog Teil 1).
- Blok contoh di bagian strategi berjudul **"Cuplikan: …"** (tidak ikut audio). Naskah latihan di section "Naskah audio latihan"
  dibuka paragraf "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya."
- Total naskah beraudio di unit Hören: 600–1.100 kata.

### Latihan
- `{"prompt":"… — Artinya: …","tipe":"isian","pilihan":[…],"items":["… ____"]}`; tiap item tepat satu `____`.
- Richtig/Falsch: `"pilihan":["Richtig","Falsch"]`. Ja/Nein: `["Ja","Nein"]`. a/b/c: opsi di dalam item
  `"… (a) … (b) … (c) … ____"`, `"pilihan":["a","b","c"]`. Teil 3 iklan: `"pilihan":["a","b","c","d","e","f","g","h","i","j","0"]`.
  Hören Teil 4: `"pilihan":["a","b","c"]` (a Moderator, b tamu 1, c tamu 2 — tulis di prompt).
- Schreiben/Sprechen: latihan TERTUTUP yang melatih keputusan (pilih konektor dari bank kata, pilih sapaan/salam yang tepat,
  pilih kalimat yang benar tata bahasanya a/b/c, tandai poin isi yang terlewat Ja/Nein, pilih reaksi yang sopan). Tugas
  menulis/bicara terbuka di `sections`, model jawaban di `pembahasan`.
- Isian terbuka: kunci SATU kata/frasa pendek, satu bentuk sah saja.
- Kunci tersebar merata; pengecoh bermutu.

## Lampiran (meta.back)
Kosakata & Redemittel inti B1 per tema (tabel), konektor & pola kalimat wajib, rencana belajar 2/4/8 minggu, tips hari-H.

## Sumber
- Modellsatz Zertifikat B1 (Erwachsene), Goethe-Institut: https://www.goethe.de/pro/relaunch/prf/materialien/B1/b1_modellsatz_erwachsene.pdf
- Halaman ujian Goethe-Zertifikat B1: https://www.goethe.de/ins/rw/de/spr/prf/gzb1.cfm · informasi tambahan: https://www.goethe.de/ins/uy/de/spr/prf/gzb1/inf.html
- Ujian digital Goethe-Institut (contoh Indonesia): https://www.goethe.de/ins/id/de/sta/ban/prf/ddp.html
