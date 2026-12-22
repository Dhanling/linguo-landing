# Skema unit modul TOCFL Band B Prep (content/ebook/tocfl-b-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs tocfl-b-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs tocfl-b-prep` — WAJIB 0 masalah.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` + unit IELTS (`ielts-prep/unit-06.json`, `unit-01.json`, `unit-15.json`).
Patokan aksara & fon: `content/ebook/zh-tw-a1/` (aksara tradisional, pinyin bernada).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **TOCFL** (*Test of Chinese as a Foreign Language*, 華語文能力測驗) diselenggarakan **華測會** — 國家華語測驗推動工作委員會
  (*Steering Committee for the Test of Proficiency–Huayu*, SC-TOP), Taiwan. Tes "聽讀" terdiri atas dua tes terpisah:
  **聽力測驗** (listening) dan **閱讀測驗** (reading). Ada juga tes 口語 (speaking) dan 寫作 (writing) yang terpisah — modul ini
  hanya membahas 聽力 + 閱讀.
- Strukturnya **四等八級**: 準備級 (2 level), **入門基礎級 = Band A** (Level 1 入門級, Level 2 基礎級),
  **進階高階級 = Band B** (Level 3 **進階級**, Level 4 **高階級**), 流利精通級 = Band C (Level 5–6). Peserta memilih BAND,
  lalu levelnya (3 atau 4, atau tidak lulus) ditentukan oleh skor — satu ujian mencakup dua level.
- Tabel padanan resmi (halaman 等級對照): Level 3 進階級 ≈ **CEFR B1**, kosakata ± **2.500** kata; Level 4 高階級 ≈ **CEFR B2**,
  kosakata ± **5.000** kata.
- **聽力 Band B**: 2 bagian — **對話** (percakapan dua orang) dan **段落** (monolog/penuturan satu orang); total **50 soal**
  pilihan ganda **empat pilihan** (A–D, pilihannya berupa teks tertulis); waktu **± 60 menit**. Tiap rekaman diputar **SEKALI**;
  satu rekaman bisa diikuti satu atau beberapa soal; ada jeda singkat (± 5 detik) sesudah pilihan sebelum soal berikutnya.
  Pembagian jumlah soal per bagian TIDAK diumumkan — jangan menulis angkanya.
- **閱讀 Band B**: 2 bagian — **選詞填空** (teks pendek dengan beberapa celah, tiap celah empat pilihan, dipilih menurut konteks)
  dan **閱讀理解** (membaca bahan/teks lalu menjawab beberapa soal); total **50 soal** empat pilihan; waktu **60 menit**.
  Pembagian jumlah soal per bagian TIDAK diumumkan — jangan menulis angkanya; boleh "menurut contoh soal resmi, satu teks
  選詞填空 memuat beberapa celah (contohnya ± 5)".
- **Skor**: skor skala (model Rasch), **maksimum 80 untuk tiap tes**, dihitung terpisah untuk 聽力 dan 閱讀. Ambang lulus resmi:
  | Tes | Level 3 進階級 | Level 4 高階級 |
  |---|---|---|
  | 聽力 | **46** | **61** |
  | 閱讀 | **48** | **64** |
  Skor skala BUKAN jumlah jawaban benar; tabel konversi jumlah benar → level di modul ini SELALU ditandai **perkiraan**.
- Ada versi aksara tradisional dan sederhana; modul ini memakai **aksara tradisional (正體字)** dan kosakata Taiwan.
- **Daftar kosakata**: sampai 2026 rujukannya **華語八千詞表** (TOCFL 8000). Pengumuman 華測會 (Nov 2026): 華測八千詞表 dan
  TBCL digabung menjadi **《TBCL華語文詞表 2026 修訂版》** (7 tingkat), dipakai sebagai rujukan penyusunan soal **mulai 2027**;
  daftar 8000 lama disimpan tapi **tidak diperbarui lagi**. Modul ini mengikuti kosakata tingkat menengah yang ada di kedua daftar.
  Jangan menulis jumlah kata per tingkat TBCL (tidak kami verifikasi) — cukup "TBCL tingkat menengah (kira-kira 3–4)".
- Ada juga TOCFL CAT (adaptif, tanpa memilih band) — cukup disebut sekali di pengantar sebagai format lain; modul ini membahas tes per band.
- Target pembaca: pelajar Mandarin ± 1–2 tahun (lulus Band A/HSK 3–4 lama) yang mengincar **Level 4 高階級**, minimal Level 3.

## Daftar unit (12) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | 聽力 LISTENING · 第一部分 對話 | Dialog sehari-hari: maksud penutur, nada (語氣), jawaban tak langsung |
| 2 | 聽力 LISTENING · 第一部分 對話 | Dialog kampus/kantor/layanan: ralat, keputusan akhir, angka & waktu, 反問句 |
| 3 | 聽力 LISTENING · 第二部分 段落 | Pengumuman, siaran, pesan suara: detail, angka, urutan |
| 4 | 聽力 LISTENING · 第二部分 段落 | Ceramah/laporan/cerita pendek: gagasan utama, sikap penutur, simpulan |
| 5 | 閱讀 READING · 第一部分 選詞填空 | Kata isi: 近義詞 (pasangan sinonim), kolokasi |
| 6 | 閱讀 READING · 第一部分 選詞填空 | Kata fungsi: 關聯詞, 把/被, 了/著/過, komplemen |
| 7 | 閱讀 READING · 第一部分 選詞填空 | Kohesi wacana: rujukan, urutan, gaya tulis (書面語: 於、以、之、其) |
| 8 | 閱讀 READING · 第二部分 閱讀理解 | Bahan praktis: pengumuman, iklan, jadwal, tabel, surel |
| 9 | 閱讀 READING · 第二部分 閱讀理解 | Teks pendek: gagasan utama & detail, parafrasa |
| 10 | 閱讀 READING · 第二部分 閱讀理解 | Teks panjang: simpulan, sikap penulis, menebak arti kata + manajemen waktu 60 menit |
| 11 | 詞彙語法 VOCAB & GRAMMAR · 進階高階核心 | Kosakata & pola inti Band B: kosakata tema, 關聯詞, 書面語 ↔ 口語, kosakata khas Taiwan |
| 12 | 模擬測驗 MINI TEST · 聽力＋閱讀 | Tes latihan mini lengkap + kunci + tabel konversi perkiraan |

## Bahasa, aksara & ruby
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek. Jelaskan kesalahan khas penutur Indonesia.
- Materi tes (dialog, naskah, teks, soal, pilihan): **Mandarin Taiwan, aksara TRADISIONAL** (臺/台, 這, 說, 會, 們, 點 …),
  kosakata dan latar Taiwan (捷運, 悠遊卡, 便利商店, 機車, 健保卡, 宿舍, 學期, 期中考, 台北/台中/高雄 …). Nama fiktif (王小明 dll).
  JANGAN memakai aksara sederhana; periksa ulang (这/說 dsb.). Tingkat bahasa B1–B2.
- **Ruby (Band B)**: pinyin bernada HANYA di tabel kosakata, tabel pola, dan tabel/penjelasan di pembahasan — sintaks
  `[詞語|cíyǔ]` per kata. Bacaan, dialog, naskah transkrip, item latihan, dan pilihan **TANPA pinyin** (seperti tes aslinya).
  Di kalimat Indonesia boleh menyebut kata Mandarin tanpa ruby atau dengan ruby kalau baru diperkenalkan.
- Markdown ringan `**tebal**`, `*miring*`. Titik tengah tulis `·`. Tanpa entitas HTML. Tak ada " / " di item.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Semua soal & teks BUATAN SENDIRI — jangan menyalin soal resmi.

## Bentuk berkas `unit-NN.json`
Sama dengan PTE: `jenis:"testprep"`, `skill`, `title` (Indonesia), `title_target` (Mandarin tradisional + boleh pinyin? TIDAK — tulis hanzi saja),
`goal`, `bekal` (3), `sections` (4–6: bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan → tugas terbuka/menilai diri),
`exercises`, `answers`, `pembahasan`. Indentasi 1 spasi. Ukuran berkas **18–30 KB**.

## Naskah audio (`transkrip`)
- Penutur HANYA: `Man`, `Woman`, `Narrator`, `Speaker` (monolog/kalimat lepas), `Model`.
- Tulis PERSIS `{"type": "transkrip", "title": "…", "lines": [...]}` — kunci `type` lalu `title` di baris yang sama.
- Blok contoh di strategi: judul berawalan **"Cuplikan: …"** (tak ikut audio).
- Baris tanpa speaker = penanda narator, mis. `{"text": "**第一題**"}` atau `{"text": "**第三到四題**"}`. Pertanyaan soal dibacakan
  `Narrator` sesudah percakapan, mis. `{"speaker": "Narrator", "text": "問：女的為什麼不去？"}`.
- TANPA ruby di transkrip. Unit 1–4 dan 12 WAJIB punya section "Naskah audio latihan" (dibuka paragraf "Putar audionya dulu dan kerjakan
  latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya."). Total naskah beraudio per unit listening 400–1.000 aksara-kata.

## Latihan
- `prompt`: Mandarin/Inggris + ` — Artinya: ` + terjemahan Indonesia, ATAU langsung bahasa Indonesia. JANGAN diawali "Latihan 1.".
- Pilihan ganda: `"第1題：問句……？ (A) … (B) … (C) … (D) … ____"`, `"pilihan":["A","B","C","D"]`, kunci huruf.
- 選詞填空: satu item = satu celah: `"……這家店的服務越來越____，客人也越來越多。 (A) 好處 (B) 周到 (C) 方便 (D) 熱鬧"` — `____` di posisi celah.
- Tiap item tepat SATU `____`; celah lain ditulis `(…)`. Kunci ∈ pilihan, tersebar merata (A/B/C/D seimbang).
- 3–5 latihan, total 15–22 item per unit (unit 12 boleh 22). Pengecoh bermutu (kata dari teks tapi makna lain, masuk akal tapi tak disebut, bertentangan).
- Jumlah potongan `answers[k]` (dipisah " — ") = jumlah item.

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` per latihan (kutip frasa sumber dengan *miring*; boleh ruby untuk kata kunci), model
jawaban tugas terbuka di `kotak`, lalu `kotak` "Yang perlu dicatat" (2–3 poin).

## Sumber (diakses 22 Des 2026)
- Format 聽力 Band B: https://tocfl.edu.tw/tocfl/index.php/test/listening/list/4 · contoh soal: …/listening/list/5
- Format 閱讀 Band B: https://tocfl.edu.tw/tocfl/index.php/test/reading/list/4 · contoh soal: …/reading/list/5
- Ambang lulus 聽力: https://tocfl.edu.tw/tocfl/index.php/test/listening/list/6 · 閱讀: https://tocfl.edu.tw/tocfl/index.php/test/reading/list/6
- Padanan CEFR & kosakata: https://tocfl.edu.tw/tocfl/index.php/test/reading/list/8
- Daftar kosakata & pengumuman TBCL 2026: https://tocfl.edu.tw/tocfl/index.php/exam/download ·
  https://tocfl.edu.tw/tocfl/assets/files/vocabulary/Announcement%20Regarding%20Adjustments%20to%20TOCFL%20Vocabulary%20Proficiency%20Level%20References.pdf ·
  https://bcoct.naer.edu.tw/MTSS/
