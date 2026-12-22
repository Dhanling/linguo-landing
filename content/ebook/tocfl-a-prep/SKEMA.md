# Skema unit modul TOCFL Band A Prep (content/ebook/tocfl-a-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs tocfl-a-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs tocfl-a-prep` — WAJIB 0 masalah.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` + unit IELTS (`ielts-prep/unit-06.json`, `unit-01.json`, `unit-15.json`).
Patokan aksara, fon & ruby: `content/ebook/zh-tw-a1/` (aksara tradisional, pinyin bernada di atas aksara).
Modul kembarannya: `content/ebook/tocfl-b-prep/` (Band B) — fakta tes di bawah sejalan dengan SKEMA modul itu.

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- **TOCFL** (*Test of Chinese as a Foreign Language*, 華語文能力測驗) diselenggarakan **華測會** — 國家華語測驗推動工作委員會
  (SC-TOP), Taiwan. Yang disebut "tes TOCFL" biasanya tes **聽讀**: dua tes terpisah, **聽力測驗** (listening) dan
  **閱讀測驗** (reading), masing-masing berskor sendiri. Tes 口語 (speaking) dan 寫作 (writing) terpisah lagi — modul ini membahas
  聽力 + 閱讀; speaking & writing Band A cukup diperkenalkan singkat di pengantar (lihat bawah).
- Strukturnya **四等八級**: 準備級 (2 level), **入門基礎級 = Band A** (Level 1 **入門級**, Level 2 **基礎級**),
  進階高階級 = Band B (Level 3–4), 流利精通級 = Band C (Level 5–6). Peserta mendaftar per BAND; levelnya (1, 2, atau tidak lulus)
  ditentukan skor — satu ujian mencakup dua level.
- Padanan resmi (halaman 等級對照): Level 1 入門級 ≈ **CEFR A1**, Level 2 基礎級 ≈ **CEFR A2**.
- Saran resmi (halaman 適用對象): 入門級 — jam belajar **120–240** (di wilayah berbahasa Mandarin) atau **240–480** (di luar),
  kosakata **± 800**; 基礎級 — **240–360** atau **480–720** jam, kosakata **± 1.200**. (Tabel padanan HSK di situs yang sama
  menyebut 500 dan 1.000 kata — kalau perlu satu angka, pakai "sekitar 800–1.200 kata".)
- **聽力 Band A** — 4 bagian, total **50 soal** pilihan ganda, waktu **± 60 menit**:
  1. **看圖回答** — ada SATU gambar; kamu mendengar pertanyaan lalu pilihan (A)(B)(C) (pilihan TIDAK tertulis). 3 pilihan.
  2. **問答理解** — ada TIGA gambar (A)(B)(C); kamu mendengar satu tanya-jawab pendek, pilih gambar yang cocok.
  3. **對話理解** — ada TIGA gambar; percakapan dua orang **empat kalimat**, lalu satu pertanyaan; pilih gambar.
  4. **對話** — percakapan dua orang lalu pertanyaan; **4 pilihan** (A)–(D) berupa teks yang juga tampil di layar.
  - Bagian 1–3: tiap soal dibacakan **DUA kali** (jeda ± 5 detik di antaranya, ± 5 detik sesudahnya). Bagian 4: dibacakan **SEKALI**.
  - Pembagian jumlah soal per bagian TIDAK diumumkan di situs resmi — jangan menulis angkanya.
- **閱讀 Band A** — 5 bagian, total **50 soal**, waktu **60 menit**:
  1. **單句理解** — satu kalimat + tiga gambar (A)(B)(C); pilih gambar yang sesuai.
  2. **看圖釋義** — satu gambar + tiga kalimat (A)(B)(C); pilih kalimat yang sesuai.
  3. **選詞填空** — satu gambar situasi, di bawahnya **lima kalimat** berceleh; pilih kata yang tepat menurut gambar & konteks.
  4. **完成段落** — teks pendek dengan **lima celah** dan **enam pilihan**; satu pilihan hanya dipakai sekali (ada satu sisa).
  5. **閱讀理解** — beberapa teks pendek, tiap teks satu pertanyaan dengan **4 pilihan**.
  - Jumlah soal per bagian tidak diumumkan di halaman resmi sekarang; brosur resmi lama (2015) menyebut kira-kira 40 soal tiga pilihan,
    5 soal empat pilihan, 5 soal menjodohkan. Boleh ditulis sebagai "kira-kira, menurut brosur resmi lama"; jangan lebih rinci.
- **Skor**: skor skala (model Rasch), **maksimum 80 untuk tiap tes**, dihitung terpisah. Ambang lulus resmi:
  | Tes | Level 1 入門級 | Level 2 基礎級 |
  |---|---|---|
  | 聽力 | **41** | **57** |
  | 閱讀 | **42** | **60** |
  Skor skala BUKAN jumlah jawaban benar; tabel konversi jumlah benar → level di modul ini SELALU ditandai **perkiraan**.
- Tes di Taiwan & banyak lokasi luar negeri berbasis komputer (klik pilihan di layar). Ada juga **TOCFL CAT** (adaptif, tanpa memilih
  band) — cukup disebut sekali di pengantar.
- **Kosakata**: sampai 2026 rujukannya **華語八千詞表** (TOCFL 8000). Pengumuman 華測會 (2026): 華測八千詞表 dan TBCL digabung menjadi
  **《TBCL華語文詞表 2026 修訂版》** (7 tingkat), dipakai sebagai rujukan penyusunan soal **mulai 2027**; daftar 8000 lama disimpan tapi
  tidak diperbarui lagi. Modul ini memakai kosakata dasar yang ada di kedua daftar. Jangan menulis jumlah kata per tingkat TBCL;
  cukup "TBCL tingkat dasar (kira-kira tingkat 1–2)".
- **口語 Band A** (singkat): tiga tipe — 回答問題, 經驗描述, 影片描述; tiap soal diputar dua kali; jangan menyebut nama sendiri.
  **寫作 Band A**: 2 tugas — 圖片描述 (cerita pendek dari 2 gambar) dan 書信寫作 (surat pendek **70–120 aksara**, tanda baca Mandarin).
- Target pembaca: pemula ± 6–12 bulan belajar (± HSK 2–3) yang mengincar **Level 2 基礎級**, minimal Level 1.

## Daftar unit (10) — JANGAN mengubah `skill`; urutan: bahan bahasa dulu, lalu urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | 詞彙 VOCAB · 入門基礎核心詞彙 | Kosakata inti per tema (angka & waktu, orang & keluarga, makanan & minuman, tempat & transportasi, belanja & uang, kegiatan & cuaca) + 量詞 + kata khas Taiwan |
| 2 | 語法 GRAMMAR · 入門基礎句型 | Pola kalimat wajib Band A: 是/有/在, tanya 嗎/呢/什麼/哪/幾/多少, 了/過/在/著, 比 & 一樣, 會/能/可以/想/要, 因為…所以/雖然…但是/如果…就, 一邊…一邊, 得, 從…到, 離, 給, 把 dasar |
| 3 | 聽力 LISTENING · 第一部分 看圖回答 | Satu gambar, pertanyaan + 3 pilihan lisan |
| 4 | 聽力 LISTENING · 第二～三部分 問答理解・對話理解 | Tanya-jawab & dialog 4 kalimat, pilih gambar |
| 5 | 聽力 LISTENING · 第四部分 對話 | Dialog + 4 pilihan teks, dibacakan sekali |
| 6 | 閱讀 READING · 第一～二部分 單句理解・看圖釋義 | Kalimat ↔ gambar |
| 7 | 閱讀 READING · 第三部分 選詞填空 | Gambar situasi + 5 kalimat berceleh |
| 8 | 閱讀 READING · 第四部分 完成段落 | Teks 5 celah, 6 pilihan |
| 9 | 閱讀 READING · 第五部分 閱讀理解 | Teks pendek praktis (pesan, iklan, jadwal) + 4 pilihan; manajemen waktu |
| 10 | 模擬測驗 MINI TEST · 聽力＋閱讀 | Tes latihan mini lengkap + kunci + tabel konversi perkiraan |

## Bahasa, aksara & ruby
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek. Jelaskan kesalahan khas penutur Indonesia.
- Materi tes (dialog, naskah, teks, soal, pilihan): **Mandarin Taiwan, aksara TRADISIONAL** (臺/台, 這, 說, 會, 們, 點, 錢, 買, 賣, 車, 學, 氣 …),
  kosakata & latar Taiwan (捷運, 悠遊卡, 便利商店, 機車, 夜市, 珍珠奶茶, 宿舍, 台北/台中/高雄, 計程車, 腳踏車, 冷氣 …). Nama fiktif
  (王大明, 林美美, 李文文, 陳老師 …). JANGAN aksara sederhana. Tingkat bahasa A1–A2 — kalimat pendek, kosakata dasar.
- **Ruby (Band A)**: pinyin bernada DI ATAS SEMUA hanzi di bacaan (`passage`), tabel kosakata/pola, contoh kalimat, `title_target`, item
  latihan dan pilihan, serta pembahasan — sintaks `[詞語|cíyǔ]` **per kata** (bukan per kalimat; satu gugus 1–4 aksara).
  Tanda baca Mandarin (，。？！、) ditaruh DI LUAR kurung ruby. Pengecualian: **naskah `transkrip` TANPA ruby** (audio dibangkitkan
  dari teksnya) — kalau perlu cara baca kalimat penting, cetak di tabel/pembahasan.
  Di kalimat Indonesia, kata Mandarin yang disebut juga diberi ruby: `kata [比|bǐ] untuk membandingkan`.
- Ejaan pinyin: tanda nada di atas vokal (ā á ǎ à, ǖ ǘ ǚ ǜ). Nada netral tanpa tanda untuk partikel/akhiran (的 de, 了 le, 嗎 ma, 呢 ne,
  吧 ba, 們 men, 子 zi, 個 ge) dan reduplikasi kekerabatan (爸爸 bàba, 媽媽 māma, 謝謝 xièxie). Kata yang di Taiwan berbunyi penuh ditulis penuh:
  朋友 péngyǒu, 喜歡 xǐhuān, 時候 shíhòu, 認識 rènshì, 衣服 yīfú, 休息 xiūxí, 知道 zhīdào, 漂亮 piàoliàng, 便宜 piányí, 東西 dōngxi (barang),
  星期 xīngqí, 垃圾 lèsè, 和 hàn/hé (pakai hé). 不 dan 一 ditulis dengan perubahan nadanya (bú shì, yí ge, yìqǐ). Nada 3+3 ditulis nada dasar.
- Markdown ringan `**tebal**`, `*miring*`. Titik tengah tulis `·`. Tanpa entitas HTML. Tak ada " / " di item.
- **Gambar**: soal bergambar ditulis dengan deskripsi gambar berbahasa Indonesia dalam kurung siku sudut: `【Gambar: …】`
  (JANGAN pakai `[ … ]` biasa dengan garis tegak — itu sintaks ruby). Untuk pilihan berupa gambar: `(A) 【Gambar: …】 (B) 【…】 (C) 【…】`.
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Semua soal & teks BUATAN SENDIRI — jangan menyalin soal resmi atau contoh di situs TOCFL.

## Bentuk berkas `unit-NN.json`
Sama dengan PTE: `jenis:"testprep"`, `skill`, `title` (Indonesia), `title_target` (Mandarin tradisional beruby), `goal`, `bekal` (3),
`sections` (4–6: bentuk soal & cara dinilai → strategi → contoh dibedah → bahan latihan → tugas terbuka/menilai diri),
`exercises`, `answers`, `pembahasan`. Indentasi 1 spasi. Ukuran berkas **18–30 KB**.

## Naskah audio (`transkrip`)
- Penutur HANYA: `Man`, `Woman`, `Narrator`, `Speaker` (kalimat lepas), `Model`.
- Tulis PERSIS `{"type": "transkrip", "title": "…", "lines": [...]}` — kunci `type` lalu `title` di baris yang sama.
- Blok contoh di strategi: judul berawalan **"Cuplikan: …"** (tak ikut audio).
- Baris tanpa speaker = penanda narator, mis. `{"text": "**第一題**"}`. Pertanyaan & pilihan lisan dibacakan `Narrator`:
  `{"speaker": "Narrator", "text": "問：他在做什麼？ A：他在吃飯。 B：他在睡覺。 C：他在看書。"}`.
- Bagian 1–3 dibacakan dua kali di tes asli; di naskah cukup ditulis sekali + catatan di paragraf pembuka "putar dua kali".
- Unit 3, 4, 5, 10 WAJIB punya section "Naskah audio latihan" (dibuka paragraf "Putar audionya dulu dan kerjakan latihan TANPA membaca
  naskah di bawah; naskah ini untuk memeriksa sesudahnya.").

## Latihan
- `prompt`: Mandarin + ` — Artinya: ` + terjemahan Indonesia, ATAU langsung bahasa Indonesia. JANGAN diawali "Latihan 1.".
- Pilihan ganda: `"第1題：問句……？ (A) … (B) … (C) … ____"`, `"pilihan":["A","B","C"]` (atau A–D untuk 對話/閱讀理解), kunci huruf.
- 完成段落: `"pilihan":["A","B","C","D","E","F"]`, satu item per celah, satu huruf tidak dipakai.
- Tiap item tepat SATU `____`; celah lain ditulis `(…)`. Kunci ∈ pilihan, tersebar merata.
- 3–5 latihan, total 15–22 item per unit. Pengecoh bermutu (kata dari teks tapi makna lain, masuk akal tapi tak disebut, bertentangan).
- Unit 1–2 (bahan bahasa): latihan tertutup — pilih arti, pilih 量詞, pilih kata yang pas, pilih kalimat benar (A/B/C/D).

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` per latihan (kutip frasa sumber dengan *miring*; ruby untuk kata kunci), model jawaban
tugas terbuka di `kotak`, lalu `kotak` "Yang perlu dicatat" (2–3 poin).

## Sumber (diakses 22 Des 2026)
- Struktur level & pengantar: https://tocfl.edu.tw/tocfl/index.php/test/listening/list/1
- Jam belajar & kosakata yang disarankan: https://tocfl.edu.tw/tocfl/index.php/test/listening/list/2
- Deskripsi kemampuan: https://tocfl.edu.tw/tocfl/index.php/test/listening/list/3
- Format 聽力: https://tocfl.edu.tw/tocfl/index.php/test/listening/list/4 · contoh soal & aturan putar: …/listening/list/5
- Format 閱讀: https://tocfl.edu.tw/tocfl/index.php/test/reading/list/4 · contoh soal: …/reading/list/5
- Ambang lulus 聽力: https://tocfl.edu.tw/tocfl/index.php/test/listening/list/6 · 閱讀: https://tocfl.edu.tw/tocfl/index.php/test/reading/list/6
- Padanan CEFR/HSK: https://tocfl.edu.tw/tocfl/index.php/test/listening/list/7
- 口語 Band A: https://tocfl.edu.tw/tocfl/index.php/test/speaking/list/4 · 寫作 Band A: https://tocfl.edu.tw/tocfl/index.php/test/writing/list/4
- Daftar kosakata & pengumuman TBCL 2026: https://tocfl.edu.tw/tocfl/index.php/exam/download ·
  https://tocfl.edu.tw/tocfl/assets/files/vocabulary/Announcement%20Regarding%20Adjustments%20to%20TOCFL%20Vocabulary%20Proficiency%20Level%20References.pdf ·
  https://bcoct.naer.edu.tw/MTSS/
- CAT (adaptif): https://tocfl.edu.tw/tocfl/index.php/sign_up/faq
- Brosur resmi lama (2015, rincian jumlah soal reading): https://tocfl.edu.tw/OS/dm/TOCFL_En_DM.pdf
