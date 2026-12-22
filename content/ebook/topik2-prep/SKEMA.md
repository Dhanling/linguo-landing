# Skema unit modul TOPIK II Prep - Target Level 4 (content/ebook/topik2-prep)

Rakit: `node scripts/build-ebook-cover.mjs topik2-prep` → `node scripts/build-ebook-pdf.mjs topik2-prep` →
`node scripts/cek-latihan-ebook.mjs topik2-prep`. Periksa unit: `node scripts/cek-unit-ebook.mjs topik2-prep` — WAJIB 0 masalah.
Patokan bentuk berkas & gaya: `content/ebook/pte-prep/SKEMA.md` (ikuti semuanya kecuali yang khusus PTE) dan unit contoh
`content/ebook/ielts-prep/unit-06.json` (Reading), `unit-01.json` (Listening + transkrip), `unit-15.json` (Speaking).
Modul ini TANPA ruby (`meta.ruby: false`) — Hangul tak perlu cara baca, dan pembeli TOPIK II sudah membaca Hangul lancar.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- TOPIK (한국어능력시험, *Test of Proficiency in Korean*) diselenggarakan 국립국제교육원 (NIIED, Kementerian Pendidikan Korea).
  Ada dua tes terpisah: **TOPIK I** (level 1–2) dan **TOPIK II** (level 3–6). Level TIDAK dipilih saat mendaftar —
  level ditentukan dari **skor total**. Hasil berlaku **2 tahun** sejak pengumuman.
- **TOPIK II versi kertas (PBT)** — bentuk yang dibahas modul ini:
  | Sesi | Bagian | Waktu | Bentuk | Jumlah soal | Skor |
  |---|---|---|---|---|---|
  | 1교시 | 듣기 (Listening) | 60 menit | pilihan ganda 4 opsi (①–④) | 50 | 100 |
  | 1교시 | 쓰기 (Writing) | 50 menit | jawaban ditulis | 4 | 100 |
  | 2교시 | 읽기 (Reading) | 70 menit | pilihan ganda 4 opsi | 50 | 100 |
  Total **300 poin**, 104 soal; sesi 1 = 110 menit, sesi 2 = 70 menit. Tiap soal pilihan ganda bernilai **2 poin**.
  Tidak ada pengurangan nilai untuk jawaban salah → **jangan pernah mengosongkan** lembar jawaban.
- Batas level TOPIK II (skor total dari 300): **3급 120–149 · 4급 150–189 · 5급 190–229 · 6급 230–300**. Di bawah 120 = tidak
  mendapat level. Tidak ada nilai minimum per bagian. Target modul: **4급 = minimal 150**.
- 쓰기 (Writing):
  - **51번** & **52번** — 문장 완성형: melengkapi dua celah (㉠, ㉡) dalam teks pendek. 51 = teks praktis (pengumuman, pesan,
    e-mail), 52 = paragraf penjelasan ragam tulis. Masing-masing **10 poin**.
  - **53번** — 정보 설명형: menjelaskan data (grafik/survei/tabel) dalam **200–300 자** (termasuk spasi). **30 poin**.
  - **54번** — 의견 작성형 (논술): esai pendapat **600–700 자** (termasuk spasi) menjawab 2–3 pertanyaan pengarah. **50 poin**.
  - 53 dan 54 ditulis di 원고지 (kertas berpetak). Wajib ragam tulis **-다 (한다체)**; memakai -습니다/-요 menurunkan nilai.
    Kriteria yang diumumkan untuk 53–54: **isi & pelaksanaan tugas** (내용 및 과제 수행), **struktur/alur tulisan**
    (글의 전개 구조), **penggunaan bahasa** (언어 사용: ragam, tata bahasa, kosakata, ejaan). JANGAN menulis bobot rinci per kriteria.
  - Tulisan yang lebih pendek dari batas bawah atau melewati batas atas dikurangi nilainya (angka pengurangannya tak diumumkan —
    jangan mengarang).
- Urutan tipe soal di bawah ini mengikuti **pola yang konsisten di soal-soal resmi yang telah diterbitkan (기출)**. Sebut
  "biasanya" bila perlu; nomor bisa bergeser satu-dua di tes tertentu.
  - 듣기: 1–3 memilih gambar/grafik · 4–8 kalimat lanjutan (이어질 말) · 9–12 tindakan berikutnya (이어서 할 행동) ·
    13–16 isi yang cocok (일치) · 17–20 gagasan utama penutur laki-laki (중심 생각) · 21–50 **set dua soal** per rekaman:
    percakapan, wawancara, rapat, debat (31–32), kuliah/강연, dokumenter, dialog tamu-pembawa acara (대담), pidato.
    Tipe pertanyaan di set: gagasan utama, isi yang cocok, maksud/tujuan (의도·목적), siapa penuturnya, apa yang sedang
    dilakukan, isi sebelum rekaman (앞의 내용), sikap/cara bicara penutur (태도).
  - 읽기: 1–2 tata bahasa untuk celah · 3–4 ungkapan bermakna sama · 5–8 topik iklan/pengumuman · 9–12 isi yang cocok
    (grafik/pengumuman/berita) · 13–15 urutan kalimat · 16–18 isi celah · 19–24 set dua soal (kata sambung/ungkapan + isi;
    esai pribadi: perasaan + isi) · 25–27 judul berita · 28–31 isi celah · 32–34 isi yang cocok · 35–38 topik/gagasan utama ·
    39–41 letak kalimat sisipan (㉠–㉣) · 42–43 kutipan cerita (perasaan tokoh + isi) · 44–50 bacaan panjang
    (celah, gagasan utama, sikap penulis, tujuan penulisan).
  - Rekaman 듣기 1–20 pendek; mulai 21 satu rekaman untuk dua soal. JANGAN menulis berapa kali rekaman diputar.
- TOPIK II **versi internet (IBT)** juga ada di sejumlah negara (format IBT baru sejak 22 Februari 2025): menurut panduan
  peserta IBT 2025, 듣기 30 soal, 읽기 30 soal, 쓰기 3 soal, total 125 menit, skor maksimal 600 — **bukan** 300.
  Tipe soalnya mirip PBT dengan sebagian soal dikurangi; urutan dan nomornya berbeda. Modul ini memakai PBT; strategi per tipe
  soal tetap berlaku di IBT. Cek jenis tes yang tersedia di lokasimu saat mendaftar.
- **TOPIK 말하기 (Speaking)** adalah tes terpisah berbasis internet dengan skor sendiri; tidak dibahas di modul ini (cukup
  disebut satu kalimat di pengantar).
- Pemerintah Korea mengumumkan rencana pembaruan TOPIK (pengumuman rancangan 2027, uji coba 2028, berlaku rencananya 2029).
  Format PBT di modul ini adalah format yang berlaku sekarang (2026).
- Target pembaca: sudah menyelesaikan kira-kira TOPIK I level 2 / setara 한국어 A2–B1, mengincar **level 4 (150+)** untuk
  syarat kuliah S1/S2 di Korea, kerja (mis. E-7), atau naik jabatan. Hitungan target yang dipakai di seluruh modul
  (perkiraan, bukan aturan): 듣기 55–60 + 읽기 55–65 + 쓰기 35–45 ≈ 150–165.

## Daftar unit (14) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | 듣기 · 1–12번 | gambar/grafik (1–3), kalimat lanjutan (4–8), tindakan berikutnya (9–12) |
| 2 | 듣기 · 13–20번 | isi yang cocok (13–16), gagasan utama penutur (17–20) |
| 3 | 듣기 · 21–30번 | set percakapan & wawancara: gagasan, maksud/tujuan, siapa penutur, isi cocok |
| 4 | 듣기 · 31–40번 | debat, kuliah, pidato, acara edukasi, 대담: sikap penutur & isi sebelum rekaman |
| 5 | 듣기 · 41–50번 | kuliah & dokumenter panjang: gagasan, alasan, cara/sikap penutur |
| 6 | 쓰기 · 51–52번 | 문장 완성형: ragam praktis (51) & ragam tulis paragraf (52) |
| 7 | 쓰기 · 53번 | menjelaskan grafik/survei 200–300 자 |
| 8 | 쓰기 · 54번 | esai pendapat 600–700 자 |
| 9 | 읽기 · 1–12번 | tata bahasa celah, ungkapan sama makna, topik iklan, isi cocok (grafik/pengumuman) |
| 10 | 읽기 · 13–24번 | urutan kalimat, isi celah, set kata sambung, esai pribadi (perasaan) |
| 11 | 읽기 · 25–31번 | judul berita & isi celah |
| 12 | 읽기 · 32–41번 | isi cocok, gagasan utama, letak kalimat sisipan |
| 13 | 읽기 · 42–50번 | kutipan cerita & bacaan panjang (sikap penulis, tujuan) |
| 14 | 모의고사 · 미니 테스트 | tes latihan mini lengkap (듣기, 쓰기, 읽기 skala kecil) + kunci + konversi skor perkiraan |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek, langsung ke inti — gaya unit
  IELTS/PTE. Istilah tipe soal tulis dalam bahasa Korea + artinya di kemunculan pertama (mis. *중심 생각* "gagasan utama").
- Materi tes (naskah, bacaan, soal, opsi, model jawaban): **bahasa Korea** standar setara TOPIK II level 3–5, otentik, tanpa
  romanisasi. Semua soal dan bacaan **buatan sendiri** — jangan menyalin 기출 atau buku. Nama orang/lembaga fiktif tapi wajar;
  fakta umum harus benar.
- Ejaan & spasi (띄어쓰기) Korea harus benar: -는 것, 수 있다, 할 때, -ㄹ 뿐만 아니라, dst. Periksa partikel (은/는, 이/가, 을/를,
  와/과, 으로/로) dan bentuk honorifik.
- Markdown ringan: `**tebal**`, `*miring*`. Titik tengah tulis langsung `·`. Tanpa entitas HTML. Jangan pakai " / " di item latihan.
- Tanda celah TOPIK ditulis `㉠`, `㉡` di teks bacaan/naskah; di item latihan celah yang ditanyakan = `____`.
- Tanpa ruby. Jangan pakai `[x|y]`.
- Tiap unit 18–30 KB. JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).

## Bentuk berkas `unit-NN.json`
Sama persis dengan SKEMA PTE: `jenis:"testprep"`, `skill`, `title`, `title_target` (bahasa Korea, mis. "듣기 1~12번: 그림, 이어질 말,
이어서 할 행동"), `goal`, `bekal` (3 butir), `sections` (4–6 bagian: bentuk soal & cara dinilai → strategi → contoh dibedah →
bahan latihan (naskah/bacaan) → tugas terbuka/menilai diri), `exercises`, `answers`, `pembahasan`. Indentasi 1 spasi.
- `passage`: jangan isi `words` (perakit mencetak "N words"). Boleh `label` (mis. "가", "나", "다" untuk urutan kalimat,
  atau nomor soal).
- `transkrip`: `{"type": "transkrip", "title": "…", "lines": [...]}` — kunci `"type"` lalu `"title"` di baris yang sama.
  Penutur HANYA `Man` (남자), `Woman` (여자), `Narrator`, `Speaker` (satu penutur/kuliah), `Model` (model jawaban lisan).
  Baris tanpa speaker = penanda nomor yang dibacakan narator: `{"text":"**1번**"}`. Contoh di bagian strategi berjudul
  "Cuplikan: …" (tak ikut audio). Naskah latihan di section "Naskah audio latihan" yang dibuka paragraf
  "Putar audionya dulu dan kerjakan latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya."
  Unit 1–5 dan 14 WAJIB punya naskah audio latihan (total 600–1.300 kata/어절 Korea per unit).
- `grafik`: bentuk seperti PTE (`jenis` garis/batang/pai). Unit 7 (53번) WAJIB ≥ 3 grafik; unit 9 boleh 1 grafik (soal 9–12).
  Judul & label grafik dalam bahasa Korea.

## Latihan
- Pilihan ganda gaya TOPIK: opsi ditulis di dalam item dengan ①②③④, `"pilihan":["①","②","③","④"]`, kunci = salah satu simbol.
  Contoh item: `"3번. 남자가 이어서 할 행동으로 알맞은 것을 고르십시오. ① 서류를 복사한다 ② 회의실을 예약한다 ③ 부장님께 전화한다 ④ 자료를 출력한다 ____"`.
- Perintah (prompt) bahasa Korea gaya TOPIK, WAJIB disusul ` — Artinya: ` + terjemahan Indonesia. Jangan diawali "Latihan 1.".
- Tiap item tepat SATU `____`. Tanpa " / ". Jumlah item = jumlah kunci. Kunci tersebar merata (tiap simbol muncul kira-kira sama).
- Urutan kalimat (13–15): kalimat (가)(나)(다)(라) dicetak di item; opsi ① (가)-(다)-(나)-(라) … dst.
- Letak kalimat sisipan (39–41): teks dengan ㉠ ㉡ ㉢ ㉣ di item atau passage; opsi ① ㉠ ② ㉡ ③ ㉢ ④ ㉣.
- 쓰기: latihan TERTUTUP (pilih isian ㉠ yang paling tepat & paling "TOPIK", pilih kalimat berakhiran ragam tulis yang benar,
  pilih kalimat yang salah, pilih penghubung, pilih data yang wajib disebut). Tugas menulis terbuka di `sections` + model
  jawaban di `pembahasan` + daftar periksa. Jumlah 자 model jawaban harus benar-benar dalam batas.
- Per unit 3–5 latihan, **15–22 item**.
- Pengecoh bermutu: memakai kata dari teks tapi maknanya lain, masuk akal tapi tak disebut, berlawanan.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` per soal (kutip frasa Korea sumbernya dengan *miring*, jelaskan pengecoh dalam
bahasa Indonesia), model jawaban tugas terbuka dalam `kotak`, lalu `kotak` "Yang perlu dicatat" (2–3 poin).

## Sumber (dicek Desember 2026)
- Situs resmi TOPIK (NIIED): https://www.topik.go.kr — struktur tes, batas level, masa berlaku.
- Pemerintah Kota Ansan, ringkasan resmi struktur TOPIK (영역, 시간, 문항수): https://www.ansan.go.kr/global/common/cntnts/selectContents.do?cntnts_id=C0001001
- HKEAA, *TOPIK IBT Guideline for Candidates* (Sep 2025) — format IBT sejak 22 Feb 2025: https://www.hkeaa.edu.hk/DocLibrary/ipe/TOPIK/TOPIK-ibt-Guideline-for-Candidates-HK-Sep-2025.pdf
- Universitas Suwon, leaflet TOPIK IBT 2025: https://oia.suwon.ac.kr/usr/file/oia/topic_ibt_leaflet_2025.pdf
- Berita rencana pembaruan TOPIK (Korea Times, 29 Sep 2026): https://koreatimes.co.kr/southkorea/education/20260929/korea-turns-to-ai-to-modernize-topik-national-language-exam
- Catatan: tipe soal per nomor diturunkan dari pola soal resmi yang telah diterbitkan NIIED; bukan daftar resmi bernomor.
