# Skema unit modul JLPT N4 Prep (content/ebook/jlpt-n4-prep)

Modul ini dirakit `node scripts/build-ebook-pdf.mjs jlpt-n4-prep` (jalankan dari root repo linguo-landing).
Periksa berkas unit dengan `node scripts/cek-unit-ebook.mjs jlpt-n4-prep` — WAJIB 0 masalah.
Patokan bentuk berkas: `content/ebook/pte-prep/SKEMA.md` dan unit `ielts-prep/` (semua aturan di sana berlaku kecuali
yang khusus PTE/IELTS). Contoh ruby Jepang: `content/ebook/ja-b1/unit-01.json` (tapi di modul ini cara bacanya
**hiragana**, bukan rōmaji).

## Tentang tesnya (fakta yang HARUS konsisten di semua unit — jangan menulis angka di luar daftar ini)
- JLPT (日本語能力試験, Japanese-Language Proficiency Test), diselenggarakan Japan Foundation + JEES. Dua kali setahun
  (Juli dan Desember) di Indonesia; tes kertas, **semua soal pilihan ganda 4 opsi** (1–4), dijawab di lembar jawaban
  (LJK). Tidak ada tes bicara atau menulis.
- N4 = level kedua dari bawah. Patokan resmi (Can-do umum): bisa membaca dan memahami teks tentang topik sehari-hari yang
  akrab, ditulis dengan kosakata dan kanji dasar; bisa memahami percakapan sehari-hari yang diucapkan agak pelan.
- **Tiga sesi ujian (waktu sejak Desember 2020; sama di jadwal tes Desember 2026):**
  1. 言語知識（文字・語彙）— **25 menit**
  2. 言語知識（文法）・読解 — **55 menit**
  3. 聴解 — **35 menit**
  Total waktu menjawab 115 menit; di hari-H ada jeda di antara sesi dan waktu instruksi.
- **Penilaian:** dua bagian skor saja (bukan tiga seperti N1–N3):
  - 言語知識（文字・語彙・文法）・読解: **0–120**, batas minimum bagian (基準点) **38**
  - 聴解: **0–60**, batas minimum bagian **19**
  - Total **0–180**, lulus kalau total ≥ **90** DAN kedua bagian ≥ batas minimumnya. Satu bagian di bawah batas = gagal
    walaupun total di atas 90.
  - Skor adalah **skor berskala** (equating), BUKAN jumlah jawaban benar × poin tetap. Jangan menulis "satu soal = x poin".
    Tabel konversi di modul ini selalu ditandai **perkiraan**.
- **Susunan soal (大問) dan jumlah soal — "kira-kira", mengikuti panduan resmi sesudah revisi 2020; jumlahnya bisa
  bergeser sedikit tiap tes.** Tulis selalu "kira-kira" bila menyebut angka ini:
  - 文字・語彙: 問題1 漢字読み ± 7 · 問題2 表記 ± 5 · 問題3 文脈規定 ± 8 · 問題4 言い換え類義 ± 4 · 問題5 用法 ± 4
  - 文法: 問題1 文の文法1（文法形式の判断）± 13 · 問題2 文の文法2（文の組み立て, soal ★）± 4 · 問題3 文章の文法 ± 4
  - 読解: 問題4 内容理解（短文）± 3 · 問題5 内容理解（中文）± 3 · 問題6 情報検索 ± 2
  - 聴解: 問題1 課題理解 ± 8 · 問題2 ポイント理解 ± 7 · 問題3 発話表現 ± 5（dengan gambar, panah ke orang yang bicara）·
    問題4 即時応答 ± 8（tanpa gambar, tanpa teks; 3 pilihan, bukan 4）
  - Catatan: di 聴解 問題3 発話表現 dan 問題4 即時応答 pilihannya **3** (1–3), hanya didengar. Selain itu 4 pilihan.
- **Daftar kosakata/kanji resmi TIDAK diterbitkan** sejak JLPT baru (2010). Patokan umum (dari 出題基準 lama, tidak resmi):
  N4 kira-kira **300 kanji** dan **1.500 kosakata** (termasuk N5). Modul ini memakai daftar kanji/kosakata N4 yang lazim
  dipakai buku persiapan — tulis "kira-kira" dan "tidak resmi".
- Di soal 聴解, audio diputar **sekali**. Di 課題理解 dan ポイント理解 pertanyaan dibacakan dulu sebelum percakapan
  (ポイント理解: ada waktu membaca pilihan sebelum audio). Di 発話表現 dan 即時応答 pilihan tidak tercetak — hanya didengar.
- Tes Desember 2026 = 6 Des 2026 (sesuai halaman JEES). Jangan menulis tanggal tes 2027 secara pasti.

## Daftar unit (10) — JANGAN mengubah `skill`; urutannya urutan tes
| No | `skill` | Isi |
|---|---|---|
| 1 | 文字・語彙 · 漢字読み・表記 | 問題1 漢字読み + 問題2 表記: bacaan on/kun, bunyi panjang, tsu kecil, dakuten, kanji mirip |
| 2 | 文字・語彙 · 文脈・言い換え・用法 | 問題3 文脈規定, 問題4 言い換え類義, 問題5 用法 + kosakata N4 per tema |
| 3 | 文法 · 文法形式の判断 1 | Bentuk kata kerja N4: 可能・受身・使役・意向・命令/禁止, て形 + ～てしまう/～ておく/～てみる/～てある |
| 4 | 文法 · 文法形式の判断 2 | 条件（と・ば・たら・なら）, 授受（あげる・くれる・もらう + て形）, 敬語 dasar, そうだ・ようだ・らしい, ～のに・～ても・～ために・～ように |
| 5 | 文法 · 文の組み立て・文章の文法 | 問題2 (★) + 問題3 文章の文法: menyusun 4 keping, kata sambung & penunjuk |
| 6 | 読解 · 内容理解（短文・中文） | 問題4 & 5: memo, email, pengumuman pendek; esai ± 450 karakter |
| 7 | 読解 · 情報検索 | 問題6: brosur, jadwal, tabel harga — mencari syarat |
| 8 | 聴解 · 課題理解・ポイント理解 | 問題1 & 2: "apa yang dilakukan selanjutnya" & "kenapa/apa" |
| 9 | 聴解 · 発話表現・即時応答 | 問題3 & 4: ungkapan situasi, jawaban cepat (3 pilihan) |
| 10 | 模擬試験 · ミニテスト | Tes latihan mini semua bagian + kunci + tabel konversi skor **perkiraan** |

## Bahasa & gaya
- Pengantar, strategi, pembahasan: **bahasa Indonesia** santai-jelas ("kamu"), kalimat pendek. Gaya seperti unit IELTS.
  Jelaskan jebakan khas pembelajar Indonesia (bunyi panjang おう/おお, っ, は/が, に/で, bentuk sopan vs biasa).
- Materi tes (bacaan, naskah dengar, soal): **bahasa Jepang** setara N4, buatan sendiri — JANGAN menyalin soal resmi/buku.
- Nama bagian ujian ditulis dalam bahasa Jepang seperti di tes (漢字読み, 課題理解, …), boleh disertai penjelasan Indonesia.
- **Furigana (ruby) di N4: di atas SEMUA kanji** di bacaan, contoh, tabel, pembahasan, judul. Sintaks per kata:
  `[学生|がくせい]`, okurigana di luar kurung: `[食|た]べます`, `[新|あたら]しい`. Cara baca hiragana (katakana untuk
  kata katakana tidak perlu ruby). Jangan menaruh `[`, `]`, `|` lain di dalam ruby.
  - PENGECUALIAN: item latihan yang menguji cara baca (漢字読み) atau penulisan (表記) — kata yang diuji ditulis TANPA ruby
    (漢字読み: kanji polos; 表記: hiragana polos), kanji lain di kalimat itu tetap beruby.
  - `transkrip` (naskah audio): TANPA ruby, tulis kanji polos dengan kanji level N5–N4 saja (audio dibangkitkan dari
    teksnya). Kalau perlu cara baca, cetak di tabel kosakata/pembahasan.
- Markdown ringan `**tebal**`, `*miring*`. Titik tengah `·` langsung. Tanpa entitas HTML. Tak ada " / " di item latihan.
- `passage` tanpa kunci `words` (tidak relevan untuk bahasa Jepang).
- JANGAN menyebut "Simulasi" Linguo. Boleh menyebut kelas Private Linguo secara umum (tanpa harga/tautan).
- Ukuran unit 18–30 KB; 3–5 latihan, total 15–22 item per unit.

## Latihan
- `prompt` ditulis dalam bahasa Jepang gaya instruksi JLPT lalu ` — Artinya: ` + terjemahan Indonesia.
  Contoh: `"＿＿＿の ことばは ひらがなで どう かきますか。1・2・3・4から いちばん いい ものを えらんで ください。 — Artinya: Bagaimana kata yang digarisbawahi ditulis dalam hiragana? Pilih satu yang paling tepat dari 1–4."`
- Pilihan ganda: opsi DI DALAM item, `"pilihan":["1","2","3","4"]`, kunci = angka. Format item:
  `"[毎朝|まいあさ] ____ を [飲|の]みます。 (1) コーヒー (2) ... (3) ... (4) ..."` — `____` tepat satu kali, di posisi
  celah; untuk soal yang tak punya celah (mis. pilih arti), taruh `____` di ujung sebelum opsi.
  Kata yang digarisbawahi di soal ditandai `**tebal**` (karena tak ada garis bawah).
- 即時応答: `"pilihan":["1","2","3"]`.
- Soal ★ (文の組み立て): item = kalimat dengan empat keping bernomor, `____` = posisi ★; kunci = nomor keping di ★.
  Tulis keping lain sebagai `(…)`. Contoh: `"あの (…) (…) ____ (…) です。 (1) かいた (2) 人 (3) 絵を (4) が"`.
- Kunci tersebar merata (1–4 kira-kira sama sering). Jumlah kunci = jumlah item.
- Untuk latihan 聴解: naskah audio di section "Naskah audio latihan" (dibuka paragraf "Putar audionya dulu dan kerjakan
  latihan TANPA membaca naskah di bawah; naskah ini untuk memeriksa sesudahnya."). Penutur hanya `Man`, `Woman`,
  `Narrator`, `Speaker`, `Model`. Baris tanpa speaker = penanda narator, mis. `{"text":"**1番**"}`.
  Blok contoh di bagian strategi berjudul "Cuplikan: …". Urutan kunci `"type"` lalu `"title"` di baris yang sama.
  Pilihan 発話表現・即時応答 yang di tes asli hanya didengar: di naskah dibacakan `Narrator` sebagai "1. … 2. … 3. …",
  dan di item latihan opsinya tercetak juga (supaya bisa dikoreksi).

## Pembahasan
Tabel `["No","Jawaban","Alasan & pengecoh"]` (kutip bentuk Jepang beruby, jelaskan kenapa pengecoh salah), lalu
`kotak` "Yang perlu dicatat" (2–3 poin).

## Sumber
- JEES, info pelaksanaan JLPT Desember 2026 (jadwal & durasi N4: 25/55/35 menit): https://info.jees-jlpt.jp/info/2026-2jisshiannnai.html
- JLPT resmi, hasil & batas lulus (N4: 0–180, lulus 90; 0–120 batas 38; 0–60 batas 19): https://www.jlpt.jp/e/guideline/results.html
- JLPT resmi, susunan soal per bagian: https://www.jlpt.jp/e/guideline/testsections.html
- JLPT resmi, revisi waktu & jumlah soal N4/N5 sejak Desember 2020: https://www.jlpt.jp/e/topics/202009091599642827.html
- Catatan: saat modul ditulis (22 Des 2026) situs jlpt.jp sedang dalam pemeliharaan, jadi jumlah soal per 大問 tidak bisa
  dicek ulang langsung — semuanya ditulis "kira-kira". Durasi dicek di halaman JEES; batas lulus dikonfirmasi dari
  kutipan halaman hasil resmi.
