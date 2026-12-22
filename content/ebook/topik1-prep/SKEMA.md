# Skema unit modul TOPIK I Prep (content/ebook/topik1-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs topik1-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs topik1-prep` dan `node scripts/cek-latihan-ebook.mjs topik1-prep` — WAJIB 0 masalah.
Patokan gaya & bentuk berkas: `content/ebook/pte-prep/SKEMA.md` (aturan umum testprep) dan contoh unit
`ielts-prep/unit-06.json` (Reading), `ielts-prep/unit-01.json` (Listening + transkrip), `pte-prep/unit-15.json`
(naskah audio latihan di section tersendiri). Semua aturan PTE berlaku KECUALI yang khusus PTE dan yang ditimpa di bawah.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- TOPIK (한국어능력시험, *Test of Proficiency in Korean*) diselenggarakan 국립국제교육원 (NIIED), Kementerian Pendidikan Korea.
  Ada dua tes: **TOPIK I** (초급, level 1–2) dan TOPIK II (중·고급, level 3–6). Level TIDAK dipilih saat mendaftar —
  ditentukan dari skor total. Nilai berlaku **2 tahun**.
- **TOPIK I (PBT, kertas) — format yang dipakai buku ini**, satu sesi (1교시), total **100 menit**, tanpa jeda di antaranya:
  - **듣기 (Listening)** — **30 soal**, **40 menit**, 100 poin. Semua pilihan ganda 4 opsi (①②③④). Audio diputar
    **dua kali** untuk tiap soal/pasangan soal (menurut berkas audio contoh soal resmi; buku ini menyebutnya "diputar dua kali").
  - **읽기 (Reading)** — **40 soal**, **60 menit**, 100 poin. Semua pilihan ganda 4 opsi.
  - **Tidak ada Writing (쓰기)** di TOPIK I. Writing hanya ada di TOPIK II.
  - Total **200 poin**. **Level 1 = 80 poin ke atas**, **Level 2 = 140 poin ke atas**. Di bawah 80 = tidak mendapat level.
    Tidak ada batas minimum per bagian di TOPIK I — yang dihitung skor total.
  - Bobot tiap soal berbeda dan tercetak di samping nomornya; kira-kira 2–4 poin per soal. JANGAN menulis bobot pasti per nomor.
  - Lembar jawaban OMR, ditandai dengan spidol khusus (컴퓨터용 사인펜) yang disediakan. Tak ada pengurangan nilai untuk jawaban salah
    → JANGAN mengosongkan soal.
- **TOPIK IBT (internet)**: soalnya dikerjakan di komputer di pusat tes resmi. Menurut panduan kandidat IBT (berlaku sejak
  TOPIK IBT ke-5, 22 Februari 2025), TOPIK I IBT terdiri dari **Listening 26 soal (30 menit)** dan **Reading 26 soal (40 menit)**,
  skala skor berbeda (400). Jenis keterampilan yang diuji sama, tapi jumlah soal & skalanya lain. Buku ini mengikuti PBT;
  sebut IBT cukup satu–dua kalimat, jangan memberi batas level IBT.
- **TOPIK Speaking (말하기)**: tes TERPISAH berbasis komputer (mulai 2022/2023), nilainya tidak masuk ke TOPIK I. Cukup disebut.
- Rencana reformasi TOPIK diumumkan Kementerian Pendidikan Korea pada September 2026 dengan target sistem baru **mulai 2029**;
  sampai saat itu format di atas yang berlaku. (Sebut hanya di pengantar, singkat.)
- **Daftar kosakata**: NIIED TIDAK menerbitkan daftar kosakata resmi TOPIK. Patokan yang lazim dipakai: kosakata tingkat dasar
  (A) dari *한국어 학습용 어휘 목록* (국립국어원) dan *국제 통용 한국어 표준 교육과정*. Jangan menulis "N kata wajib TOPIK I".
  Boleh: "TOPIK I kira-kira menuntut 1.500–2.000 kosakata dasar" — tandai "kira-kira".

### Urutan & tipe soal TOPIK I PBT (menurut contoh soal resmi & soal yang dipublikasikan NIIED)
| Nomor | Bagian | Tipe |
|---|---|---|
| 듣기 1–4 | Listening | 질문에 알맞은 대답 — pertanyaan 네/아니요 (1–2) dan kata tanya (3–4); pilih jawaban yang tepat |
| 듣기 5–6 | Listening | 이어지는 말 — ungkapan sehari-hari (salam, terima kasih, maaf, telepon), pilih balasan |
| 듣기 7–10 | Listening | 여기는 어디입니까? — tempat percakapan |
| 듣기 11–14 | Listening | 무엇에 대해 말하고 있습니까? — topik (날씨, 가족, 취미, 주말…) |
| 듣기 15–16 | Listening | 알맞은 그림 — pilih gambar yang cocok dengan percakapan |
| 듣기 17–21 | Listening | 들은 내용과 같은 것 — isi yang sama |
| 듣기 22–24 | Listening | 여자의 중심 생각 — pikiran utama si perempuan |
| 듣기 25–30 | Listening | Pasangan 2 soal per audio: pengumuman/siaran (25–26), percakapan (27–28), wawancara/percakapan lebih panjang (29–30): tujuan/alasan/topik + isi yang sama |
| 읽기 31–33 | Reading | 무엇에 대한 내용입니까? — topik dua kalimat pendek |
| 읽기 34–39 | Reading | 빈칸 — isian kata/partikel/ungkapan |
| 읽기 40–42 | Reading | 맞지 않는 것 — teks praktis (pengumuman, iklan, tiket, pesan, jadwal) |
| 읽기 43–45 | Reading | 같은 내용 — isi yang sama, teks pendek |
| 읽기 46–48 | Reading | 중심 생각 — pikiran utama |
| 읽기 49–56 | Reading | Pasangan 2 soal per teks: isian (kata, ungkapan, penghubung) + isi yang sama / topik |
| 읽기 57–58 | Reading | 순서 — susun urutan kalimat (가)(나)(다)(라) |
| 읽기 59–62 | Reading | Pasangan: posisi kalimat sisipan ㉠–㉣ + isi; isian + isi |
| 읽기 63–70 | Reading | Pasangan pada teks lebih panjang: tujuan menulis (email/pengumuman), isian, isi yang sama, yang bisa disimpulkan |
Angka nomor ini boleh dipakai. Kalau ragu soal rentang yang persis, tulis "kira-kira nomor …".

## Daftar unit (12) — JANGAN mengubah `skill`
| No | `skill` | Isi |
|---|---|---|
| 1 | 어휘 · 주제별 핵심 어휘 | Kosakata inti per tema (tabel 한국어 · Romanisasi · Indonesia), angka asli & Sino, waktu, tempat |
| 2 | 문법 · 조사와 어미 | Pola wajib: partikel (은/는, 이/가, 을/를, 에, 에서, 에게, 도, 만, 와/과·하고, (으)로, 부터·까지), ujaran -아요/어요, -았/었-, -(으)ㄹ 거예요, -고 싶다, -(으)세요, -지 않다/안, -(으)ㄹ 수 있다, -아서/어서, -(으)니까, -고, -지만, -(으)면, -(으)려고, -는데, verba tak beraturan dasar |
| 3 | 듣기 · 1–6번 | Jawaban yang tepat + ungkapan lanjutan |
| 4 | 듣기 · 7–16번 | Tempat, topik, gambar |
| 5 | 듣기 · 17–24번 | Isi yang sama + pikiran utama |
| 6 | 듣기 · 25–30번 | Audio dua soal: pengumuman, percakapan, wawancara |
| 7 | 읽기 · 31–39번 | Topik + isian partikel/kosakata |
| 8 | 읽기 · 40–48번 | Teks praktis, isi yang sama, pikiran utama |
| 9 | 읽기 · 49–56번 | Teks pendek dua soal: isian & penghubung |
| 10 | 읽기 · 57–62번 | Urutan kalimat & posisi kalimat sisipan |
| 11 | 읽기 · 63–70번 | Teks panjang: tujuan, isian, simpulan + manajemen waktu Reading |
| 12 | 모의고사 · 미니 테스트 | Tes latihan mini (듣기 10 + 읽기 14), kunci, konversi skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, seperti unit IELTS/PTE.
  Fokus: bagaimana soal dibuat, di mana pengecoh ditaruh, kesalahan khas penutur Indonesia (partikel 은/는 vs 이/가, 에 vs 에서,
  bunyi ㅓ/ㅗ, ㅂ/ㅃ/ㅍ, angka asli vs Sino, tingkat tutur).
- Materi ujian (naskah dengar, bacaan, soal, opsi): **bahasa Korea** standar tingkat TOPIK I (해요체 di dialog, 합니다체
  di pengumuman/siaran, 반말 tidak dipakai kecuali jelas antara teman — sebaiknya hindari), otentik, buatan sendiri.
  JANGAN menyalin soal resmi. Nama orang Korea fiktif (민수, 지영, 수진, 준호 …) dan tempat fiktif yang masuk akal.
- **Tanpa ruby.** Hangul ditulis apa adanya. Tabel kosakata boleh kolom **Romanisasi** (Romanisasi Revisi, mis. *hakgyo*).
  Jangan menulis romanisasi di dalam bacaan/naskah/soal.
- Perintah soal ditulis seperti TOPIK (bahasa Korea), disusul ` — Artinya: ` + terjemahan Indonesia. Contoh:
  `"[1~4] 다음을 듣고 물음에 맞는 대답을 고르십시오. — Artinya: dengarkan, lalu pilih jawaban yang sesuai dengan pertanyaannya."`
- Markdown ringan: `**tebal**`, `*miring*` saja. Titik tengah `·` langsung. Tanpa entitas HTML. Tak ada " / " di item latihan.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private bahasa Korea Linguo secara umum (tanpa harga/tautan).
- Tiap unit **18–30 KB**, 4–6 section.

## Bentuk berkas `unit-NN.json`
Sama dengan PTE: `jenis:"testprep"`, `skill` (persis tabel), `title`, `title_target` (subjudul berbahasa Korea, mis.
"듣기 1~6번: 알맞은 대답 고르기"), `goal`, `bekal` (3 butir), `sections`, `exercises`, `answers`, `pembahasan`.
Indentasi 1 spasi; blok transkrip ditulis `{"type": "transkrip", "title": "…", "lines": [` dengan `type` lalu `title` di baris yang sama.

### Blok
`p`, `sub`, `list`, `kotak`, `tabel`, `passage`, `transkrip` (lihat SKEMA PTE). Khusus modul ini:
- `passage`: JANGAN isi `words` (perakit mencetak "N words"). Label paragraf boleh (가)(나)(다)(라) untuk soal urutan,
  dan ㉠ ㉡ ㉢ ㉣ ditulis langsung di dalam teks untuk soal sisipan.
- Teks praktis (pengumuman, iklan, tiket, jadwal) untuk 읽기 40–42: tulis sebagai `passage` berjudul (mis. "안내문 1") dengan
  paragraf baris-baris pendek, ATAU `tabel` dua kolom. Tanpa gambar.
- Soal gambar (듣기 15–16): opsi gambar dideskripsikan dengan kata, dalam bahasa Indonesia di kurung siku:
  `① [Gambar: laki-laki menyerahkan buku kepada perempuan di perpustakaan] ② […] ③ […] ④ […]`.
- **Naskah audio (`transkrip`)**: bahasa Korea, penutur HANYA `Man` (남자), `Woman` (여자), `Narrator`, `Speaker`
  (pengumuman/kalimat lepas), `Model`. Baris tanpa speaker = penanda yang dibacakan narator: `{"text":"**1번**"}`.
  Blok contoh di strategi berjudul "Cuplikan: …" (tak ikut audio). Naskah latihan di section terakhir sebelum pembahasan,
  berjudul **"Naskah audio latihan"**, dibuka paragraf: "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di bawah;
  naskah ini untuk memeriksa sesudahnya. Di tes asli tiap audio diputar dua kali." Judul blok transkrip satu baris pendek
  (mis. "듣기 연습 1: 1~6번"). Tanpa ruby/romanisasi di naskah. Unit 3–6 dan 12 WAJIB punya naskah audio; 300–900 kata Korea per unit
  (hitung kasar).

## Latihan
- Pilihan ganda gaya TOPIK: opsi di dalam item dengan ① ② ③ ④, `____` di ujung, `"pilihan":["①","②","③","④"]`, kunci = simbol.
  Contoh item: `"1번. ① 네, 학생이에요. ② 아니요, 학생이 있어요. ③ 네, 학생이 아니에요. ④ 아니요, 학생을 좋아해요. ____"`.
- Isian partikel/kosakata boleh pakai bank kata (`pilihan` = 6–8 bentuk, kunci ∈ pilihan) — SATU `____` per item.
- Urutan kalimat: item "Kalimat pertama: ____", "Sesudah kalimat pertama: ____", … dengan pilihan ["(가)","(나)","(다)","(라)"]
  — atau gaya TOPIK asli (pilih urutan ①–④). Sisipan: pilihan ["㉠","㉡","㉢","㉣"].
- Kunci tersebar merata (tiap simbol ① ② ③ ④ kira-kira sama banyak dalam satu unit). 3–5 latihan, total **15–22 item** per unit.
- Jumlah potongan `answers[k]` (dipisah " — ") = jumlah item. Tiap kunci ∈ pilihan.
- Pengecoh bermutu: memakai kata yang terdengar/tertulis di teks tapi maknanya lain, masuk akal tapi tak disebut, berlawanan.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` (kutip frasa Korea sumbernya dengan *miring* + artinya bila perlu),
lalu `kotak` "Yang perlu dicatat" (2–3 poin).

## Sumber
- Struktur TOPIK I PBT (듣기 40분 30문항 100점, 읽기 60분 40문항 100점, 1급 80점·2급 140점): halaman informasi TOPIK
  https://www.topik.go.kr (situs resmi NIIED; halaman panduan ujian), dirangkum juga di
  https://en.wikipedia.org/wiki/Test_of_Proficiency_in_Korean dan halaman pemerintah kota Ansan
  https://www.ansan.go.kr/global/common/cntnts/selectContents.do?cntnts_id=C0001001 (catatan: tabel level di halaman Ansan
  salah geser — 2급 tertulis 120; angka resmi 2급 = 140, 3급 = 120 untuk TOPIK II).
- TOPIK IBT (TOPIK I: 26+26 soal, 30+40 menit, berlaku sejak IBT ke-5, 22 Feb 2025): panduan kandidat HKEAA
  https://www.hkeaa.edu.hk/DocLibrary/ipe/TOPIK/TOPIK-ibt-Guideline-for-Candidates-HK-Sep-2025.pdf dan https://www.topikguide.com/itopik/
- Masa berlaku 2 tahun, tes Speaking terpisah: https://www.koreajoongangdaily.com/korea/your-guide-to-taking-the-topik-in-2025/12397882
- Rencana reformasi TOPIK 2029: https://koreatimes.co.kr/southkorea/education/20260929/korea-turns-to-ai-to-modernize-topik-national-language-exam
