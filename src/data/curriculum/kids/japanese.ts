// [silabus-kids-v1] Silabus Kelas Anak — Bahasa Jepang.
// Aksara: Pre-A1 lisan (kartu hiragana di Pre-A1.3) → hiragana A1.1–A1.2 →
// katakana A1.3 → 80 kanji kelas 1 SD Jepang bertahap di A2.
import type { SessionPreview } from "../types";
import type { KidsCurriculum } from "./types";

type Raw = [number, string, string[]];

const toSessions = (raw: Raw[]): SessionPreview[] =>
  raw.map(([number, title, topics]) => ({ number, title, topics }));

// ============================================================================
// Pre-A1 — Little Learner (5–8 tahun, 30 menit) — lisan, lagu, gerak
// ============================================================================

const pre1 = toSessions([
  [1, "Halo! Salam & nama", ["Kata: こんにちは (konnichiwa), さようなら (sayōnara), なまえ (namae)", "Kalimat: わたしは Dina です。(watashi wa Dina desu)", "Aktivitas: lagu sapaan buatan pengajar + lempar bola sebut nama", "Target: anak bisa menyapa & menyebut namanya"]],
  [2, "Apa kabar? Perasaan", ["Kata: げんき (genki), うれしい (ureshii), かなしい (kanashii), ねむい (nemui)", "Kalimat: げんき？— げんき！(genki? — genki!)", "Aktivitas: kartu wajah ekspresi + tebak perasaan dari mimik", "Target: anak bisa menjawab apa kabar & menyebut perasaannya"]],
  [3, "Warna", ["Kata: あか (aka), あお (ao), きいろ (kiiro), みどり (midori), しろ (shiro)", "Kalimat: なにいろ？— あか！(nani iro? — aka!)", "Aktivitas: berburu benda berwarna di rumah (color hunt)", "Target: anak bisa menyebut 5 warna"]],
  [4, "Angka 1–5", ["Kata: いち (ichi), に (ni), さん (san), よん (yon), ご (go)", "Kalimat: いち、に、さん！(ichi, ni, san!)", "Aktivitas: hitung jari + lompat sesuai angka di kartu", "Target: anak bisa berhitung 1–5"]],
  [5, "Angka 6–10", ["Kata: ろく (roku), なな (nana), はち (hachi), きゅう (kyū), じゅう (jū)", "Kalimat: なんこ？— じゅっこ！(nanko? — jukko!) – berapa? 10!", "Aktivitas: hitung mundur roket 10→1 lalu melompat", "Target: anak bisa berhitung 1–10 maju & mundur"]],
  [6, "Bentuk", ["Kata: まる (maru), さんかく (sankaku), しかく (shikaku), ほし (hoshi)", "Kalimat: これは まる です。(kore wa maru desu)", "Aktivitas: gambar bentuk di udara + cari bentuk di kamar", "Target: anak bisa menyebut 4 bentuk dasar"]],
  [7, "Anggota tubuh (kepala, wajah)", ["Kata: あたま (atama), め (me), みみ (mimi), はな (hana), くち (kuchi)", "Kalimat: これは め です。(kore wa me desu)", "Aktivitas: permainan ふくわらい (susun wajah) versi kertas", "Target: anak bisa menunjuk & menyebut bagian wajah"]],
  [8, "Anggota tubuh (tangan, kaki)", ["Kata: て (te), あし (ashi), かた (kata), ひざ (hiza), おなか (onaka)", "Kalimat: てを あげて！(te o agete) – angkat tangan!", "Aktivitas: lagu あたま・かた・ひざ・ポン + gerak", "Target: anak bisa menyebut & menggerakkan anggota tubuh"]],
  [9, "Keluargaku", ["Kata: おかあさん (okāsan), おとうさん (otōsan), おにいさん (onīsan), いもうと", "Kalimat: これは おかあさん です。(kore wa okāsan desu)", "Aktivitas: tunjukkan foto keluarga ke kamera + lagu jari keluarga", "Target: anak bisa memperkenalkan anggota keluarganya"]],
  [10, "Hewan peliharaan", ["Kata: いぬ (inu), ねこ (neko), うさぎ (usagi), さかな (sakana), とり (tori)", "Kalimat: いぬが すき。(inu ga suki) – aku suka anjing", "Aktivitas: tirukan suara hewan わんわん・にゃー + tebak hewan", "Target: anak bisa menyebut 5 hewan peliharaan"]],
  [11, "Mainanku", ["Kata: ボール (bōru), にんぎょう (ningyō), くるま (kuruma), けんだま (kendama)", "Kalimat: これは わたしの ボール。(kore wa watashi no bōru)", "Aktivitas: pamer mainan ke kamera + kenalan dengan けんだま", "Target: anak bisa menyebut mainan miliknya"]],
  [12, "Di kelas (pensil, buku, tas)", ["Kata: えんぴつ (enpitsu), ほん (hon), かばん (kaban), けしゴム (keshigomu)", "Kalimat: えんぴつは どこ？(enpitsu wa doko?)", "Aktivitas: lomba ambil benda tercepat di depan kamera", "Target: anak bisa menyebut 4 alat sekolah"]],
  [13, "Instruksi kelas (duduk, berdiri, dengar)", ["Kata: すわって (suwatte), たって (tatte), きいて (kiite), みて (mite)", "Kalimat: たって ください。(tatte kudasai) – silakan berdiri", "Aktivitas: game せんせいが いいました (Simon says)", "Target: anak bisa merespons 4 instruksi kelas"]],
  [14, "Buah", ["Kata: りんご (ringo), バナナ (banana), いちご (ichigo), みかん (mikan), ぶどう (budō)", "Kalimat: りんごを ください。(ringo o kudasai)", "Aktivitas: kotak misteri: tebak buah dari petunjuk", "Target: anak bisa menyebut & meminta 5 buah"]],
  [15, "Ulang tahun & umur", ["Kata: たんじょうび (tanjōbi), ケーキ (kēki), なんさい (nansai), プレゼント", "Kalimat: なんさい？— ななさい！(nansai? — nanasai!)", "Aktivitas: nyanyi lagu ulang tahun + tiup lilin kue kertas", "Target: anak bisa menyebut umurnya"]],
  [16, "Review: Show & Tell", ["Kata: これ (kore), すき (suki), いろ (iro), なまえ (namae), かぞく (kazoku)", "Kalimat: これは わたしの くま です。すき！", "Aktivitas: Show & Tell 1 benda kesayangan di depan kamera", "Target: anak bisa memperkenalkan diri & 1 benda kesayangan"]],
]);

const pre2 = toSessions([
  [17, "Makanan favorit", ["Kata: ごはん (gohan), パン (pan), おすし (osushi), ラーメン (rāmen), たまご", "Kalimat: おすしが すき。(osushi ga suki)", "Aktivitas: tempel gambar makanan favorit di piring kertas", "Target: anak bisa menyebut makanan favoritnya"]],
  [18, "Minuman, suka & tidak suka", ["Kata: みず (mizu), ぎゅうにゅう (gyūnyū), おちゃ (ocha), ジュース (jūsu)", "Kalimat: すき！／すきじゃない。(suki! / suki janai)", "Aktivitas: game jempol atas/bawah untuk tiap minuman", "Target: anak bisa bilang suka & tidak suka"]],
  [19, "Rumahku (ruangan)", ["Kata: いえ (ie), だいどころ (daidokoro), おふろ (ofuro), へや (heya), にわ (niwa)", "Kalimat: ここは だいどころ。(koko wa daidokoro)", "Aktivitas: tur rumah lewat kamera (house tour)", "Target: anak bisa menyebut ruangan di rumahnya"]],
  [20, "Di kamarku", ["Kata: ベッド (beddo), つくえ (tsukue), いす (isu), まど (mado), ドア (doa)", "Kalimat: つくえを タッチ！(tsukue o tacchi!)", "Aktivitas: touch & tell: sentuh benda di kamar yang disebut", "Target: anak bisa menyebut 5 benda di kamar"]],
  [21, "Pakaian", ["Kata: シャツ (shatsu), ズボン (zubon), スカート (sukāto), くつ (kutsu), ぼうし", "Kalimat: あかい シャツ！(akai shatsu!)", "Aktivitas: dandani boneka kertas (paper doll)", "Target: anak bisa menyebut pakaian + warnanya"]],
  [22, "Cuaca", ["Kata: はれ (hare), あめ (ame), くもり (kumori), ゆき (yuki), かぜ (kaze)", "Kalimat: きょうは はれ。(kyō wa hare) – hari ini cerah", "Aktivitas: lagu あめふり (dōyō klasik) + gerak cuaca", "Target: anak bisa menyebut cuaca hari ini"]],
  [23, "Hewan di kebun binatang", ["Kata: ぞう (zō), きりん (kirin), ライオン (raion), さる (saru), パンダ (panda)", "Kalimat: ぞうは おおきい。(zō wa ōkii)", "Aktivitas: lagu hewan buatan pengajar + tirukan gerak hewan", "Target: anak bisa menyebut 5 hewan kebun binatang"]],
  [24, "Hewan di peternakan & suaranya", ["Kata: うし (ushi), ぶた (buta), にわとり (niwatori), ひつじ (hitsuji)", "Kalimat: うしは モーモー。にわとりは コケコッコー。", "Aktivitas: tebak hewan dari suaranya (onomatope Jepang)", "Target: anak bisa menyebut hewan ternak & suaranya"]],
  [25, "Angka 11–20", ["Kata: じゅういち (jūichi), じゅうに (jūni), じゅうご (jūgo), にじゅう (nijū)", "Kalimat: じゅう＋いち＝じゅういち (10 + 1 = 11)", "Aktivitas: lompat & hitung sampai 20 dengan kartu angka", "Target: anak bisa berhitung 1–20"]],
  [26, "Besar-kecil, banyak-sedikit", ["Kata: おおきい (ōkii), ちいさい (chiisai), たくさん (takusan), すこし (sukoshi)", "Kalimat: おおきい りんご！ちいさい りんご！", "Aktivitas: bandingkan benda di rumah: besar vs kecil", "Target: anak bisa membandingkan ukuran & jumlah"]],
  [27, "Aku bisa lari, lompat, berenang", ["Kata: はしる (hashiru), とぶ (tobu), およぐ (oyogu), おどる (odoru)", "Kalimat: およげる？— うん、およげる！(bisa berenang?)", "Aktivitas: TPR: peragakan gerak sesuai kata kerja", "Target: anak bisa menyebut 4 gerakan yang ia bisa"]],
  [28, "Kendaraan", ["Kata: くるま (kuruma), でんしゃ (densha), バス (basu), ひこうき, しんかんせん", "Kalimat: でんしゃで いく。(densha de iku)", "Aktivitas: lagu kereta buatan pengajar + tirukan suara kendaraan", "Target: anak bisa menyebut 5 kendaraan"]],
  [29, "Di mana? (atas, bawah, dalam)", ["Kata: うえ (ue), した (shita), なか (naka), よこ (yoko), はこ (hako)", "Kalimat: ねこは はこの なか。(neko wa hako no naka)", "Aktivitas: sembunyikan boneka, anak tebak posisinya", "Target: anak bisa menyebut posisi benda"]],
  [30, "Hari dalam seminggu", ["Kata: げつ, か, すい, もく, きん, ど, にち ＋ようび (yōbi)", "Kalimat: きょうは げつようび。(kyō wa getsuyōbi)", "Aktivitas: lagu 7 hari buatan pengajar + kalender bergambar", "Target: anak bisa menyebut 7 hari berurutan"]],
  [31, "Rutinitas pagi & waktu makan", ["Kata: おきる (okiru), はをみがく (ha o migaku), いただきます, ごちそうさま", "Kalimat: いただきます！(diucapkan sebelum makan)", "Aktivitas: urutkan kartu kegiatan pagi lalu peragakan", "Target: anak bisa mengucap salam makan & urutan pagi"]],
  [32, "Review: cerita bergambar", ["Kata: ねこ (neko), いぬ (inu), あか (aka), おおきい (ōkii), すき (suki)", "Kalimat: ねこは おおきい。いぬは ちいさい。", "Aktivitas: dengar cerita bergambar & tunjuk gambarnya", "Target: anak bisa menceritakan gambar dengan 2–3 kata"]],
]);

const pre3 = toSessions([
  [33, "Taman bermain", ["Kata: すべりだい (suberidai), ブランコ (buranko), すなば (sunaba), てつぼう", "Kalimat: いっしょに あそぼう！(isshoni asobō!)", "Aktivitas: lagu むすんでひらいて + gerak tangan", "Target: anak bisa menyebut permainan di taman"]],
  [34, "Sekolah & temanku", ["Kata: がっこう (gakkō), ともだち (tomodachi), せんせい (sensei), ランドセル", "Kalimat: ともだちの なまえは リナ。(tomodachi no namae wa Rina)", "Aktivitas: lihat foto ランドセル (tas sekolah Jepang) + gambar teman", "Target: anak bisa menyebut nama temannya"]],
  [35, "Pekerjaan (dokter, guru, polisi)", ["Kata: いしゃ (isha), せんせい (sensei), けいさつかん (keisatsukan), コック", "Kalimat: おいしゃさん です。(oishasan desu)", "Aktivitas: main peran pakai topi/alat mainan", "Target: anak bisa menyebut 4 pekerjaan"]],
  [36, "Laut & hewan laut", ["Kata: うみ (umi), さかな (sakana), たこ (tako), かに (kani), くじら (kujira)", "Kalimat: うみに くじらが いる。(umi ni kujira ga iru)", "Aktivitas: mewarnai hewan laut + tebak bayangan", "Target: anak bisa menyebut 5 hewan laut"]],
  [37, "Alam: matahari, bulan, bintang", ["Kata: たいよう (taiyō), つき (tsuki), ほし (hoshi), そら (sora), くも (kumo)", "Kalimat: おつきさま きれい。(otsukisama kirei)", "Aktivitas: lagu きらきらぼし (melodi tradisional) + gerak jari", "Target: anak bisa menyebut benda di langit"]],
  [38, "Sayuran", ["Kata: にんじん (ninjin), トマト (tomato), キャベツ (kyabetsu), じゃがいも", "Kalimat: にんじん たべる？— たべる！", "Aktivitas: tebak sayur di kotak + kartu hiragana あ・い・う", "Target: anak bisa menyebut 4 sayur & mengenali あいう"]],
  [39, "Di toko: \"Mau ini, berapa?\"", ["Kata: これ (kore), ください (kudasai), いくら (ikura), えん (en)", "Kalimat: これ ください。いくら？(kore kudasai. ikura?)", "Aktivitas: main toko-tokoan dengan uang mainan yen", "Target: anak bisa meminta barang & menanyakan harga"]],
  [40, "Hobi", ["Kata: えをかく (e o kaku), うた (uta), サッカー (sakkā), ほん (hon)", "Kalimat: えを かくのが すき。(e o kaku no ga suki)", "Aktivitas: tebak hobi dari gerakan + kartu hiragana え・お", "Target: anak bisa menyebut hobinya"]],
  [41, "Liburan & musim", ["Kata: はる (haru), なつ (natsu), あき (aki), ふゆ (fuyu), さくら (sakura)", "Kalimat: なつは あつい。ふゆは さむい。", "Aktivitas: roda 4 musim Jepang: tempel gambar tiap musim", "Target: anak bisa menyebut 4 musim di Jepang"]],
  [42, "Hari raya di Jepang", ["Kata: こどものひ (kodomo no hi), こいのぼり (koinobori), たなばた, おしょうがつ", "Kalimat: おめでとう！(omedetō!)", "Aktivitas: buat こいのぼり kertas untuk こどものひ (5 Mei)", "Target: anak bisa menyebut 3 hari raya Jepang"]],
  [43, "Berhitung puluhan (sampai 100)", ["Kata: じゅう (jū), にじゅう (nijū), ごじゅう (gojū), ひゃく (hyaku)", "Kalimat: じゅう、にじゅう、さんじゅう … ひゃく！", "Aktivitas: lompat & tepuk tiap kelipatan sepuluh", "Target: anak bisa berhitung puluhan sampai 100"]],
  [44, "Lapar, capek, sakit", ["Kata: おなかすいた (onaka suita), つかれた (tsukareta), いたい (itai), ねむい", "Kalimat: あたまが いたい。(atama ga itai) – kepalaku sakit", "Aktivitas: main dokter-dokteran dengan boneka", "Target: anak bisa bilang lapar, capek & sakit"]],
  [45, "Sopan santun (tolong, maaf, terima kasih)", ["Kata: ありがとう (arigatō), ごめんなさい (gomen nasai), おねがいします, どうぞ", "Kalimat: ありがとう ございます。＋ おじぎ (membungkuk)", "Aktivitas: latihan おじぎ dalam situasi pendek", "Target: anak bisa berterima kasih, minta maaf & tolong"]],
  [46, "Dongeng pendek", ["Kata: もも (momo), いぬ (inu), さる (saru), きじ (kiji), おに (oni)", "Kalimat: むかしむかし … (mukashi mukashi) – pada zaman dahulu", "Aktivitas: かみしばい (cerita bergambar) Momotarō", "Target: anak bisa menyebut tokoh dongeng ももたろう"]],
  [47, "Proyek buku \"Tentang Aku\"", ["Kata: なまえ (namae), ～さい (sai), すき (suki), かぞく (kazoku)", "Kalimat: わたしは ○○。○さい。○が すき。", "Aktivitas: buku mini Tentang Aku + jiplak hiragana awal namaku", "Target: anak bisa bercerita tentang dirinya 3 kalimat"]],
  [48, "Review & wisuda Little Learner", ["Kata: おめでとう (omedetō), そつぎょう (sotsugyō), がんばったね (ganbatta ne)", "Kalimat: わたしは ○○ です。○さい です。", "Aktivitas: pentas mini lagu かえるのうた + sertifikat", "Target: anak bisa memperkenalkan diri & menyanyi 1 lagu"]],
]);

// ============================================================================
// A1 — Young Explorer (9–12 tahun, 45 menit) — hiragana → katakana
// ============================================================================

const a1_1 = toSessions([
  [49, "Perkenalan lengkap (nama, umur, asal)", ["Kata: はじめまして (hajimemashite), ～さい (sai), インドネシア, よろしく", "Kalimat: インドネシアから きました。(Indoneshia kara kimashita)", "Aktivitas: kartu じこしょうかい + rekam video perkenalan", "Target: anak bisa memperkenalkan nama, umur & asal"]],
  [50, "Hiragana あいうえお", ["Kata: あい (ai), いえ (ie), うえ (ue), あお (ao), かお (kao)", "Kalimat: わたしの なまえは ○○ です。(ditulis hiragana)", "Aktivitas: tabel 46 hiragana + lagu あいうえお buatan pengajar", "Target: anak bisa membaca baris あ–か & menulis namanya"]],
  [51, "Angka 1–100", ["Kata: じゅう (jū), ひゃく (hyaku), ななじゅう (nanajū), きゅうじゅうきゅう", "Kalimat: ぜんぶで なんこ？— さんじゅうご こ。", "Aktivitas: bingo angka 1–100 + baca hiragana baris さ・た", "Target: anak bisa menyebut & menulis angka 1–100"]],
  [52, "Keluarga & ciri fisik", ["Kata: ちち (chichi), はは (haha), あに (ani), あね (ane), せがたかい", "Kalimat: ははは かみが ながい です。(haha wa kami ga nagai desu)", "Aktivitas: gambar & deskripsikan keluarga + hiragana な・は", "Target: anak bisa mendeskripsikan anggota keluarga"]],
  [53, "Hewan: punya apa, bisa apa", ["Kata: はな (hana), しっぽ (shippo), はね (hane), とべる (toberu)", "Kalimat: ぞうは はなが ながい です。(zō wa hana ga nagai desu)", "Aktivitas: teka-teki hewan: Aku punya…, siapa aku?", "Target: anak bisa mendeskripsikan hewan 2 kalimat"]],
  [54, "Mata pelajaran", ["Kata: こくご (kokugo), さんすう (sansū), りか (rika), おんがく (ongaku), たいいく", "Kalimat: さんすうが すきです。(sansū ga suki desu)", "Aktivitas: survei pelajaran favorit + hiragana ま・や", "Target: anak bisa menyebut mata pelajaran favoritnya"]],
  [55, "Jadwal sekolah & hari", ["Kata: じかんわり (jikanwari), げつようび, かようび, すいようび", "Kalimat: げつようびに おんがくが あります。", "Aktivitas: tulis じかんわり sendiri + hiragana ら・わ・ん", "Target: anak bisa membacakan jadwal sekolahnya"]],
  [56, "Jam berapa?", ["Kata: ～じ (ji), ～ふん/ぷん (fun/pun), はん (han), いま (ima)", "Kalimat: いま なんじですか。— さんじはん です。", "Aktivitas: jam kertas berjarum + game tebak jam", "Target: anak bisa menyebut jam & setengah jam"]],
  [57, "Rutinitas harian", ["Kata: おきます (okimasu), たべます (tabemasu), いきます (ikimasu), ねます", "Kalimat: ろくじに おきます。(rokuji ni okimasu)", "Aktivitas: komik 4 panel rutinitas harian", "Target: anak bisa menceritakan rutinitas dengan ～ます"]],
  [58, "Sarapan & makan siang", ["Kata: あさごはん, ひるごはん, おにぎり (onigiri), みそしる, べんとう", "Kalimat: あさごはんに パンを たべます。", "Aktivitas: rancang kotak べんとう di kertas + hiragana が・ざ", "Target: anak bisa menyebut menu sarapan & makan siang"]],
  [59, "Suka & tidak suka (kalimat lengkap)", ["Kata: すき (suki), きらい (kirai), だいすき (daisuki), あまり (amari)", "Kalimat: やさいは あまり すきじゃないです。", "Aktivitas: survei suka-tidak suka + tulis 3 kalimat", "Target: anak bisa menyatakan suka & tidak suka dengan sopan"]],
  [60, "Di rumahku ada…", ["Kata: あります (arimasu), います (imasu), テレビ (terebi), れいぞうこ", "Kalimat: いえに ねこが います。テレビが あります。", "Aktivitas: denah rumah + bedakan あります (benda) / います (makhluk)", "Target: anak bisa menyebut isi rumah dengan あります/います"]],
  [61, "Kata depan tempat", ["Kata: うえ (ue), した (shita), まえ (mae), うしろ (ushiro), となり (tonari)", "Kalimat: ほんは つくえの うえに あります。", "Aktivitas: cari benda di gambar kamar + hiragana きゃ・しゅ", "Target: anak bisa menjelaskan letak benda"]],
  [62, "Pakaian & warna", ["Kata: あかい (akai), あおい (aoi), くろい (kuroi), ゆかた (yukata), くつした", "Kalimat: あおい シャツを きています。", "Aktivitas: peragaan busana di depan kamera + kenal ゆかた", "Target: anak bisa mendeskripsikan pakaiannya"]],
  [63, "Cuaca & musim", ["Kata: あつい (atsui), さむい (samui), あたたかい, すずしい (suzushii)", "Kalimat: なつは あついです。ふゆは さむいです。", "Aktivitas: tabel musim Jepang vs musim di Indonesia", "Target: anak bisa membandingkan cuaca 2 negara"]],
  [64, "Review + presentasi \"Keluargaku\"", ["Kata: かぞく (kazoku), ～にん (nin), やさしい (yasashii), おもしろい", "Kalimat: かぞくは よにん です。(kazoku wa yonin desu)", "Aktivitas: presentasi poster Keluargaku tulisan hiragana", "Target: anak bisa presentasi 5 kalimat & membaca hiragana dasar"]],
]);

const a1_2 = toSessions([
  [65, "Hobi & olahraga", ["Kata: サッカー (sakkā), すいえい (suiei), じてんしゃ (jitensha), けんだま", "Kalimat: しゅみは サッカー です。(shumi wa sakkā desu)", "Aktivitas: wawancara hobi + coba trik けんだま sederhana", "Target: anak bisa menceritakan hobi & olahraganya"]],
  [66, "Bisa & tidak bisa", ["Kata: できます (dekimasu), できません (dekimasen), じょうず (jōzu), へた", "Kalimat: すいえいが できます。(suiei ga dekimasu)", "Aktivitas: tantangan bisa? (lompat 1 kaki, hitung mundur)", "Target: anak bisa menyatakan bisa & tidak bisa"]],
  [67, "Akhir pekan", ["Kata: しゅうまつ (shūmatsu), どようび, あそびます (asobimasu), こうえん", "Kalimat: どようびに こうえんで あそびます。", "Aktivitas: kalender akhir pekan + tulis 3 kalimat hiragana", "Target: anak bisa menceritakan kegiatan akhir pekan"]],
  [68, "Tempat-tempat di kota", ["Kata: えき (eki), びょういん (byōin), としょかん (toshokan), コンビニ", "Kalimat: えきは どこですか。(eki wa doko desu ka)", "Aktivitas: bangun kota mini dari kertas & balok", "Target: anak bisa menyebut 5 tempat di kota"]],
  [69, "Arah sederhana", ["Kata: みぎ (migi), ひだり (hidari), まっすぐ (massugu), まがって (magatte)", "Kalimat: みぎに まがって ください。", "Aktivitas: pandu boneka di peta grid lewat instruksi arah", "Target: anak bisa memberi & mengikuti arah"]],
  [70, "Ke sekolah naik apa?", ["Kata: でんしゃ (densha), バス (basu), じてんしゃ, あるいて (aruite)", "Kalimat: バスで がっこうに いきます。", "Aktivitas: survei transportasi keluarga + grafik sederhana", "Target: anak bisa menyebut cara ke sekolah dengan で"]],
  [71, "Belanja: harga & uang", ["Kata: えん (en), ひゃくえん (hyaku en), せんえん (sen en), やすい, たかい", "Kalimat: この ペンは いくらですか。— ひゃくえんです。", "Aktivitas: toko 100 yen (ひゃくえんショップ) dengan uang mainan", "Target: anak bisa menanyakan & menyebut harga"]],
  [72, "Memesan di kantin/restoran", ["Kata: メニュー (menyū), カレーライス, ひとつ (hitotsu), おいしい", "Kalimat: カレーライスを ひとつ ください。", "Aktivitas: roleplay kantin sekolah & restoran", "Target: anak bisa memesan makanan dengan sopan"]],
  [73, "Sakit & ke dokter", ["Kata: ねつ (netsu), かぜ (kaze), くすり (kusuri), びょういん (byōin)", "Kalimat: どう しましたか。— おなかが いたいです。", "Aktivitas: roleplay dokter & pasien", "Target: anak bisa menjelaskan keluhan sakit"]],
  [74, "Sedang apa sekarang?", ["Kata: よんでいます, たべています, ねています, あそんでいます", "Kalimat: いま なにを していますか。", "Aktivitas: tebak gerak \"sedang apa?\" dengan kartu gambar", "Target: anak bisa menyebut kegiatan dengan ～ています"]],
  [75, "Bulan & ulang tahun", ["Kata: いちがつ (ichigatsu), しがつ (shigatsu), ついたち (tsuitachi), ふつか", "Kalimat: たんじょうびは ごがつ いつかです。", "Aktivitas: kalender ulang tahun keluarga", "Target: anak bisa menyebut tanggal ulang tahunnya"]],
  [76, "Undangan pesta", ["Kata: パーティー (pātī), いっしょに (isshoni), きて (kite), たのしみ", "Kalimat: パーティーに きませんか。(pātī ni kimasen ka)", "Aktivitas: buat kartu undangan pesta tulisan hiragana", "Target: anak bisa mengajak teman dengan ～ませんか"]],
  [77, "Hewan liar & habitatnya", ["Kata: もり (mori), やま (yama), くま (kuma), きつね (kitsune), たぬき", "Kalimat: くまは もりに すんでいます。", "Aktivitas: peta habitat + fakta monyet salju (にほんざる)", "Target: anak bisa menyebut hewan & tempat tinggalnya"]],
  [78, "Membaca cerita pendek", ["Kata: おじいさん (ojiisan), おばあさん (obāsan), かぶ (kabu), ひっぱる", "Kalimat: うんとこしょ、どっこいしょ！", "Aktivitas: baca cerita おおきなかぶ (Lobak Raksasa) & peragakan", "Target: anak bisa membaca cerita pendek hiragana"]],
  [79, "Menulis kartu ucapan", ["Kata: おめでとう (omedetō), ありがとう, ～へ (e), ～より (yori)", "Kalimat: ○○へ おたんじょうび おめでとう！○○より", "Aktivitas: tulis kartu ucapan hiragana untuk keluarga", "Target: anak bisa menulis kartu ucapan singkat"]],
  [80, "Review + roleplay toko", ["Kata: いらっしゃいませ (irasshaimase), ふたつ (futatsu), おつり (otsuri)", "Kalimat: りんごを ふたつ ください。", "Aktivitas: roleplay toko lengkap: sapa, pesan, bayar", "Target: anak bisa berbelanja & membaca semua hiragana"]],
]);

const a1_3 = toSessions([
  [81, "Sahabatku (sifat)", ["Kata: やさしい (yasashii), おもしろい (omoshiroi), しんせつ (shinsetsu)", "Kalimat: リナさんは やさしいです。(Rina-san wa yasashii desu)", "Aktivitas: kartu sahabatku + kenal katakana アイウエオ", "Target: anak bisa mendeskripsikan sifat sahabatnya"]],
  [82, "Cita-citaku", ["Kata: パイロット (pairotto), いしゃ (isha), ケーキやさん, サッカーせんしゅ", "Kalimat: しょうらい いしゃに なりたいです。", "Aktivitas: gambar diri di masa depan + katakana カ・サ・タ", "Target: anak bisa menyebut cita-citanya"]],
  [83, "Kemarin aku… (lampau 1)", ["Kata: きのう (kinō), たべました, みました (mimashita), いきました", "Kalimat: きのう ラーメンを たべました。", "Aktivitas: diari kemarin 3 kalimat bentuk ～ました", "Target: anak bisa bercerita tentang kemarin"]],
  [84, "Liburanku (lampau 2)", ["Kata: やすみ (yasumi), たのしかった (tanoshikatta), あつかった, うみ", "Kalimat: やすみは たのしかったです。", "Aktivitas: cerita liburan pakai 3 foto", "Target: anak bisa bercerita liburan dengan ～かった"]],
  [85, "Membandingkan (lebih…)", ["Kata: ～より (yori), ～のほうが (no hō ga), はやい (hayai), おもい", "Kalimat: ぞうは ねこより おおきいです。", "Aktivitas: lomba bandingkan hewan & benda dengan kartu", "Target: anak bisa membandingkan 2 hal dengan より"]],
  [86, "Musik & lagu", ["Kata: うた (uta), ギター (gitā), たいこ (taiko), うたいます (utaimasu)", "Kalimat: うたを うたうのが すきです。", "Aktivitas: nyanyi かえるのうた bergiliran (kanon) + katakana ギター", "Target: anak bisa membicarakan musik kesukaannya"]],
  [87, "Kartun & film favorit", ["Kata: アニメ (anime), えいが (eiga), まんが (manga), キャラクター", "Kalimat: すきな アニメは ○○ です。", "Aktivitas: tulis judul & tokoh kartun favorit dalam katakana", "Target: anak bisa menyebut film favorit & alasannya"]],
  [88, "Jaga lingkungan", ["Kata: ゴミ (gomi), リサイクル (risaikuru), すてる (suteru), もったいない", "Kalimat: ゴミを ひろいましょう。(gomi o hiroimashō)", "Aktivitas: pilah sampah ala Jepang (bisa dibakar, botol, kaleng)", "Target: anak bisa mengajak menjaga lingkungan"]],
  [89, "Negara & bendera", ["Kata: にほん (Nihon), アメリカ, かんこく (Kankoku), ちゅうごく", "Kalimat: にほんの はたは しろと あか です。", "Aktivitas: kuis bendera + tulis nama negara dalam katakana", "Target: anak bisa menyebut negara & warna benderanya"]],
  [90, "Festival di Jepang", ["Kata: たなばた, たんざく (tanzaku), なつまつり, はなび (hanabi)", "Kalimat: たんざくに ねがいごとを かきます。", "Aktivitas: tulis harapan di たんざく ala たなばた (7 Juli)", "Target: anak bisa menceritakan festival たなばた"]],
  [91, "Makanan khas Jepang", ["Kata: すし (sushi), たこやき (takoyaki), もち (mochi), おにぎり, ラーメン", "Kalimat: たこやきを たべたいです。(takoyaki o tabetai desu)", "Aktivitas: buat menu restoran Jepang berhuruf katakana", "Target: anak bisa menyebut makanan Jepang & ～たい"]],
  [92, "Permainan tradisional", ["Kata: けんだま (kendama), こま (koma), おりがみ (origami), あやとり", "Kalimat: いっしょに おりがみを しましょう。", "Aktivitas: lipat origami kodok/bangau langkah demi langkah", "Target: anak bisa menyebut & memainkan permainan Jepang"]],
  [93, "Membuat pertanyaan", ["Kata: なに (nani), どこ (doko), だれ (dare), いつ (itsu), どうして", "Kalimat: どこに すんでいますか。(doko ni sunde imasu ka)", "Aktivitas: wawancara pengajar dengan 10 pertanyaan", "Target: anak bisa membuat 5 jenis pertanyaan"]],
  [94, "Gadget & aman di internet", ["Kata: スマホ (sumaho), タブレット, パスワード (pasuwādo), ゲーム", "Kalimat: パスワードは ひみつ です。(pasuwādo wa himitsu desu)", "Aktivitas: poster 3 aturan aman internet berhuruf katakana", "Target: anak bisa menyebut aturan aman berinternet"]],
  [95, "Proyek poster \"Negaraku\"", ["Kata: くに (kuni), しゅと (shuto), ジャカルタ (Jakaruta), ことば", "Kalimat: インドネシアの しゅとは ジャカルタ です。", "Aktivitas: poster Negaraku (hiragana + katakana) & presentasi", "Target: anak bisa presentasi negaranya 5 kalimat"]],
  [96, "Review A1 + e-sertifikat A1", ["Kata: ひらがな (hiragana), カタカナ (katakana), ふくしゅう (fukushū)", "Kalimat: ～ました・～たいです・～より (review pola A1)", "Aktivitas: kuis campuran baca-dengar + e-sertifikat A1", "Target: anak bisa membaca hiragana & katakana"]],
]);

// ============================================================================
// A2 — Young Explorer (9–12 tahun, 45 menit) — 80 kanji kelas 1 SD Jepang
// ============================================================================

const a2_1 = toSessions([
  [97, "Rencana akhir pekan (akan)", ["Kata: 日 (hi/nichi), 月 (tsuki/getsu), よてい (yotei), つもり", "Kalimat: 日よう日に こうえんへ いくつもりです。", "Aktivitas: kanji 日・月 dari gambar + kalender rencana", "Target: anak bisa menyatakan rencana dengan ～つもり"]],
  [98, "Prakiraan cuaca", ["Kata: 天気 (tenki), 雨 (ame), たいふう (taifū), くもり (kumori)", "Kalimat: あしたは 雨でしょう。(ashita wa ame deshō)", "Aktivitas: jadi penyiar 天気よほう di depan kamera", "Target: anak bisa membacakan prakiraan cuaca"]],
  [99, "Membantu di rumah", ["Kata: 手つだい (tetsudai), そうじ (sōji), せんたく (sentaku), 力 (chikara)", "Kalimat: まいにち そうじを 手つだいます。", "Aktivitas: daftar tugas rumah + kanji 手・力", "Target: anak bisa menyebut tugas rumah yang ia bantu"]],
  [100, "Aturan rumah & sekolah (harus/tidak boleh)", ["Kata: 先生 (sensei), 学校 (gakkō), ルール (rūru), しゅくだい", "Kalimat: ろうかを はしっては いけません。", "Aktivitas: poster aturan kelas + kanji 先・生・学・校", "Target: anak bisa menyebut larangan & kewajiban"]],
  [101, "Kebiasaan sehat", ["Kata: 目 (me), 口 (kuchi), 耳 (mimi), はやね (hayane), はやおき", "Kalimat: やさいを たべた ほうが いいです。", "Aktivitas: jurnal sehat 1 minggu + kanji piktograf 目・口・耳", "Target: anak bisa menyebut kebiasaan sehat"]],
  [102, "Resep sederhana (instruksi)", ["Kata: 一 (ichi), 二 (ni), 三 (san), しお (shio), にぎります", "Kalimat: ごはんに しおを かけて、にぎります。", "Aktivitas: praktik membuat おにぎり bersama orang tua", "Target: anak bisa memberi instruksi resep dengan ～て"]],
  [103, "Belanja baju (ukuran, mencoba)", ["Kata: 大 (dai), 中 (chū), 小 (shō), サイズ (saizu), しちゃく", "Kalimat: きてみても いいですか。(kite mite mo ii desu ka)", "Aktivitas: roleplay toko baju ukuran 小・中・大", "Target: anak bisa menanyakan ukuran & minta mencoba"]],
  [104, "Waktu aku kecil", ["Kata: 子ども (kodomo), 年 (toshi), ～とき (toki), あかちゃん", "Kalimat: 小さい とき、にんじんが きらいでした。", "Aktivitas: lini masa foto masa kecil + kanji 子・年", "Target: anak bisa bercerita masa kecil dengan ～とき"]],
  [105, "Hewan langka", ["Kata: 犬 (inu), 虫 (mushi), トキ (toki), めずらしい (mezurashii)", "Kalimat: トキは にほんの めずらしい とりです。", "Aktivitas: kartu fakta hewan langka (トキ vs komodo) + kanji 犬・虫", "Target: anak bisa menjelaskan 1 hewan langka"]],
  [106, "Membaca peta", ["Kata: 右 (migi), 左 (hidari), 上 (ue), 下 (shita), ちず (chizu)", "Kalimat: えきの 右に こうえんが あります。", "Aktivitas: baca peta kota + kanji 右・左・上・下", "Target: anak bisa menjelaskan letak tempat di peta"]],
  [107, "Pesan/email ke teman", ["Kata: 名前 (namae), 文 (bun), 字 (ji), メール (mēru), てがみ", "Kalimat: リナさん、お元気ですか。(o-genki desu ka)", "Aktivitas: tulis pesan ke sahabat pena (simulasi) + kanji 名・文・字", "Target: anak bisa menulis pesan pendek 4 kalimat"]],
  [108, "Perasaan & alasan (karena)", ["Kata: 人 (hito), 女の子 (onna no ko), 男の子 (otoko no ko), ～から", "Kalimat: テストが あるから、しんぱいです。", "Aktivitas: roda perasaan + jelaskan alasannya", "Target: anak bisa menyatakan perasaan + alasan"]],
  [109, "Cerita bergambar panjang", ["Kata: 入る (hairu), 出る (deru), かめ (kame), りゅうぐうじょう", "Kalimat: むかしむかし、うらしまたろうが いました。", "Aktivitas: かみしばい Urashima Tarō + urutkan 6 gambar", "Target: anak bisa menceritakan ulang dongeng singkat"]],
  [110, "Libur sekolah", ["Kata: 休み (yasumi), 夕がた (yūgata), なつ休み (natsuyasumi), しゅくだい", "Kalimat: なつ休みに おばあさんの いえへ いきました。", "Aktivitas: kalender liburan + kanji 休・夕", "Target: anak bisa menceritakan liburan sekolahnya"]],
  [111, "Lomba & olahraga", ["Kata: うんどうかい (undōkai), リレー (rirē), 立つ (tatsu), 正しい", "Kalimat: リレーで 一ばんに なりました。", "Aktivitas: kenal うんどうかい (hari olahraga sekolah) + kanji 立・正", "Target: anak bisa menceritakan lomba yang diikutinya"]],
  [112, "Review + presentasi \"Hari Terbaikku\"", ["Kata: いちばん (ichiban), たのしかった, ～とき (toki), ～から (kara)", "Kalimat: いちばん たのしかった 日は …です。", "Aktivitas: presentasi Hari Terbaikku + kuis 40 kanji pertama", "Target: anak bisa presentasi 6–8 kalimat & membaca 40 kanji"]],
]);

const a2_2 = toSessions([
  [113, "Negara & benua", ["Kata: アジア (Ajia), ヨーロッパ, アフリカ, 四 (yon), 五 (go), 六 (roku)", "Kalimat: にほんは アジアに あります。", "Aktivitas: peta dunia: tempel nama benua + kanji 四・五・六", "Target: anak bisa menyebut benua & letak negara"]],
  [114, "Kota besar di Jepang", ["Kata: とうきょう (Tōkyō), おおさか (Ōsaka), きょうと, 町 (machi), 村 (mura)", "Kalimat: きょうとには おてらが たくさん あります。", "Aktivitas: tur virtual kota Jepang lewat peta online", "Target: anak bisa menyebut 3 kota besar & ciri khasnya"]],
  [115, "Perjalanan: bandara & kereta", ["Kata: くうこう (kūkō), しんかんせん, きっぷ (kippu), 車 (kuruma), 早い", "Kalimat: しんかんせんは とても 早いです。", "Aktivitas: roleplay beli きっぷ + baca jadwal kereta", "Target: anak bisa membeli tiket & menanyakan jam berangkat"]],
  [116, "Menginap di hotel", ["Kata: ホテル, りょかん (ryokan), かぎ (kagi), 七 八 九 十", "Kalimat: チェックインを おねがいします。", "Aktivitas: roleplay resepsionis ホテル & りょかん + kanji 七〜十", "Target: anak bisa check-in & bertanya di hotel"]],
  [117, "Siap-siap bepergian", ["Kata: パスポート, にもつ (nimotsu), 百 (hyaku), 千 (sen), 円 (en)", "Kalimat: なにを もって いきますか。", "Aktivitas: daftar isi koper + hitung uang saku 千円", "Target: anak bisa menyiapkan daftar bawaan perjalanan"]],
  [118, "Tokoh terkenal", ["Kata: 王さま (ōsama), 見る (miru), はかせ (hakase), ゆうめい (yūmei)", "Kalimat: のぐちひでよは ゆうめいな はかせです。", "Aktivitas: kartu tokoh Jepang vs Indonesia + kanji 王・見", "Target: anak bisa memperkenalkan 1 tokoh terkenal"]],
  [119, "Penemuan & teknologi", ["Kata: ロボット (robotto), カップラーメン, 本 (hon), 金 (kin/kane)", "Kalimat: カップラーメンは にほんで うまれました。", "Aktivitas: rancang robot impian & presentasikan fungsinya", "Target: anak bisa menjelaskan 1 penemuan"]],
  [120, "Luar angkasa", ["Kata: 空 (sora), 火 (ka), 水 (sui), 木 (moku), 土 (do), わくせい", "Kalimat: 火よう日の 火は かせい (Mars) です。", "Aktivitas: rahasia 月火水木金土日: bulan, matahari & 5 planet", "Target: anak bisa menulis kanji 7 hari & artinya"]],
  [121, "Dinosaurus", ["Kata: きょうりゅう (kyōryū), 石 (ishi), かせき (kaseki), ～メートル", "Kalimat: ティラノサウルスは にくを たべました。", "Aktivitas: gali fosil mainan + fakta museum dinosaurus Fukui", "Target: anak bisa mendeskripsikan 1 dinosaurus"]],
  [122, "Laut & ekosistem", ["Kata: 貝 (kai), さんご (sango), いきもの (ikimono), プラスチック", "Kalimat: うみに 貝や さかなが います。", "Aktivitas: diagram rantai makanan laut + kanji 貝", "Target: anak bisa menjelaskan cara menjaga laut"]],
  [123, "Cuaca ekstrem & tetap aman", ["Kata: じしん (jishin), たいふう (taifū), 山 (yama), 川 (kawa), にげる", "Kalimat: じしんの とき、つくえの 下に はいります。", "Aktivitas: latihan siaga gempa ala sekolah Jepang + kanji 山・川", "Target: anak bisa menyebut langkah aman saat bencana"]],
  [124, "Paling… (superlatif)", ["Kata: いちばん (ichiban), 白 (shiro), 赤 (aka), 青 (ao), たかい", "Kalimat: にほんの 山で ふじさんが いちばん たかいです。", "Aktivitas: kuis paling tinggi/panjang + kanji 白・赤・青", "Target: anak bisa membuat kalimat superlatif"]],
  [125, "Membaca artikel anak", ["Kata: 花 (hana), 草 (kusa), さくら (sakura), おはなみ (ohanami)", "Kalimat: さくらは はるに さきます。", "Aktivitas: baca artikel pendek tentang おはなみ + jawab 5 soal", "Target: anak bisa memahami artikel pendek"]],
  [126, "Diari perjalanan", ["Kata: 足 (ashi), にっき (nikki), あるきました, 一日目 (ichinichime)", "Kalimat: 一日目に きょうとへ いきました。", "Aktivitas: tulis diari perjalanan khayalan 3 hari ke Jepang", "Target: anak bisa menulis diari 6 kalimat"]],
  [127, "Kuis dunia", ["Kata: せかい (sekai), くに (kuni), しつもん (shitsumon), こたえ", "Kalimat: せかいで いちばん ながい 川は どこですか。", "Aktivitas: kuis cepat ala game show 15 soal", "Target: anak bisa bertanya & menjawab soal pengetahuan"]],
  [128, "Review + presentasi negara", ["Kata: ゆうめい (yūmei), たべもの, ～てみたい (te mitai), りゆう", "Kalimat: にほんへ いって みたいです。", "Aktivitas: presentasi 1 negara 2 menit + kuis 73 kanji", "Target: anak bisa presentasi negara dengan 8 kalimat"]],
]);

const a2_3 = toSessions([
  [129, "Menggambar & kerajinan", ["Kata: おりがみ, 糸 (ito), 竹 (take), はさみ (hasami), のり (nori)", "Kalimat: かみを はんぶんに おります。", "Aktivitas: origami bangau (つる) langkah demi langkah + kanji 糸・竹", "Target: anak bisa menjelaskan langkah membuat kerajinan"]],
  [130, "Alat musik", ["Kata: 音 (oto), たいこ (taiko), ふえ (fue), しゃみせん (shamisen)", "Kalimat: たいこの 音は 大きいです。", "Aktivitas: dengar & tebak suara alat musik Jepang + kanji 音", "Target: anak bisa menyebut & mendeskripsikan alat musik"]],
  [131, "Ulasan film sederhana", ["Kata: しゅじんこう (shujinkō), さいご (saigo), おすすめ (osusume)", "Kalimat: この えいがは おもしろかったです。", "Aktivitas: tulis ulasan film + beri bintang 1–5", "Target: anak bisa menulis ulasan film 5 kalimat"]],
  [132, "Buku favorit", ["Kata: 本 (hon), えほん (ehon), さくしゃ (sakusha), よみました", "Kalimat: すきな 本は ○○ です。", "Aktivitas: book talk 1 menit tentang buku favorit", "Target: anak bisa menceritakan buku favoritnya"]],
  [133, "Membuat komik", ["Kata: まんが (manga), ふきだし (fukidashi), コマ (koma), せりふ", "Kalimat: 「たすけて！」と いいました。", "Aktivitas: buat よんコマまんが (komik 4 panel)", "Target: anak bisa menulis dialog komik pendek"]],
  [134, "Lelucon & tebak-tebakan", ["Kata: なぞなぞ (nazonazo), だじゃれ (dajare), こたえ, ヒント", "Kalimat: パンは パンでも たべられない パンは？(フライパン)", "Aktivitas: tukar なぞなぞ & だじゃれ dengan pengajar", "Target: anak bisa membuat 1 tebak-tebakan"]],
  [135, "Pesta & perayaan", ["Kata: おしょうがつ, お年玉 (otoshidama), おせち (osechi), もちつき", "Kalimat: あけまして おめでとう ございます。", "Aktivitas: tulis kartu tahun baru ねんがじょう + kanji 玉", "Target: anak bisa menjelaskan tradisi おしょうがつ"]],
  [136, "Mengundang & menolak dengan sopan", ["Kata: ざんねん (zannen), ちょっと (chotto), また こんど (mata kondo)", "Kalimat: ざんねんですが、その日は ちょっと…。", "Aktivitas: roleplay undangan: menerima vs menolak sopan", "Target: anak bisa menolak ajakan dengan sopan"]],
  [137, "Memberi saran", ["Kata: なやみ (nayami), アドバイス, ～ほうがいい, ～ましょう", "Kalimat: はやく ねた ほうが いいですよ。", "Aktivitas: kolom curhat: beri saran untuk 3 masalah", "Target: anak bisa memberi saran dengan ～たほうがいい"]],
  [138, "Menurutku… (pendapat)", ["Kata: おもいます (omoimasu), さんせい (sansei), はんたい (hantai)", "Kalimat: ねこの ほうが かわいいと おもいます。", "Aktivitas: kartu ini atau itu: pilih & beri alasan", "Target: anak bisa menyatakan pendapat + alasan"]],
  [139, "Teka-teki & logika", ["Kata: パズル (pazuru), ヒント (hinto), わかった (wakatta), かず", "Kalimat: こたえは 三かもしれません。", "Aktivitas: teka-teki logika & pola angka bersama", "Target: anak bisa menjelaskan cara berpikirnya"]],
  [140, "Menulis naskah drama pendek", ["Kata: げき (geki), やく (yaku), せりふ (serifu), ばめん (bamen)", "Kalimat: わたしは おにの やくです。", "Aktivitas: tulis naskah adaptasi ももたろう (3 adegan)", "Target: anak bisa menulis naskah dialog pendek"]],
  [141, "Latihan drama", ["Kata: れんしゅう (renshū), こえ (koe), 大きく (ōkiku), かお", "Kalimat: もっと 大きい こえで！(motto ōkii koe de!)", "Aktivitas: latihan dialog & ekspresi bersama pengajar", "Target: anak bisa membawakan dialog dengan ekspresi"]],
  [142, "Pentas drama", ["Kata: はっぴょう (happyō), おきゃくさん, はくしゅ (hakushu), どきどき", "Kalimat: これから げきを はじめます。", "Aktivitas: pentas drama online, keluarga menonton & merekam", "Target: anak bisa tampil membawakan drama pendek"]],
  [143, "Puisi pendek", ["Kata: はいく (haiku), 五・七・五 (go-shichi-go), きせつ (kisetsu)", "Kalimat: ふるいけや かわずとびこむ 水の音 (Bashō)", "Aktivitas: tulis haiku 5-7-5 sendiri tentang musim", "Target: anak bisa menulis 1 haiku sederhana"]],
  [144, "Review", ["Kata: げき (geki), はいく (haiku), まんが (manga), いけん (iken)", "Kalimat: ～と おもいます・～た ほうが いい (review A2.3)", "Aktivitas: kuis A2.3 + pameran karya (komik, haiku)", "Target: anak bisa memakai pola pendapat & saran"]],
]);

const a2_4 = toSessions([
  [145, "Daur ulang", ["Kata: リサイクル, ペットボトル, 森 (mori), 林 (hayashi), もったいない", "Kalimat: ペットボトルは リサイクルします。", "Aktivitas: kerajinan dari botol bekas + kanji 森・林", "Target: anak bisa menjelaskan cara daur ulang"]],
  [146, "Gaya hidup sehat", ["Kata: 田 (ta), おこめ (okome), えいよう (eiyō), うんどう (undō)", "Kalimat: まいにち 三十ぷん うんどうします。", "Aktivitas: piring gizi seimbang ala きゅうしょく + kanji 田", "Target: anak bisa menyusun rencana hidup sehat"]],
  [147, "Uang saku & menabung", ["Kata: おこづかい (okozukai), ちょきん (chokin), つかう (tsukau)", "Kalimat: ちょきんして 本を かいたいです。", "Aktivitas: rencana tabungan 1 bulan + celengan kertas", "Target: anak bisa menjelaskan rencana menabung"]],
  [148, "Bijak di internet", ["Kata: SNS, しらない人 (shiranai hito), ひみつ (himitsu), ほうこく", "Kalimat: しらない 人に 名前を おしえません。", "Aktivitas: kuis situasi online: aman atau bahaya?", "Target: anak bisa menyebut aturan aman di internet"]],
  [149, "Wawancara cita-cita", ["Kata: インタビュー, しょうらい (shōrai), ゆめ (yume), どうして", "Kalimat: しょうらいの ゆめは なんですか。", "Aktivitas: wawancara anggota keluarga & laporkan ke pengajar", "Target: anak bisa mewawancarai & melaporkan hasilnya"]],
  [150, "Sekolah di Jepang", ["Kata: ランドセル, きゅうしょく (kyūshoku), そうじ (sōji), うわばき", "Kalimat: にほんの 子どもは きょうしつを そうじします。", "Aktivitas: diagram Venn sekolah Jepang vs Indonesia", "Target: anak bisa membandingkan sekolah 2 negara"]],
  [151, "Video call dengan teman", ["Kata: もしもし (moshimoshi), きこえますか, ミュート (myūto), またね", "Kalimat: こえが きこえますか。(koe ga kikoemasu ka)", "Aktivitas: simulasi video call dengan teman Jepang (pengajar)", "Target: anak bisa membuka & menutup video call"]],
  [152, "Berita anak", ["Kata: ニュース (nyūsu), きのう (kinō), ～そうです (sō desu), じけん", "Kalimat: きのう 大きい じしんが あったそうです。", "Aktivitas: jadi pembaca berita anak selama 1 menit", "Target: anak bisa melaporkan berita singkat"]],
  [153, "Bercerita urut (pertama, lalu, akhirnya)", ["Kata: まず (mazu), つぎに (tsugi ni), それから (sorekara), さいごに", "Kalimat: まず 手を あらって、つぎに ごはんを たべます。", "Aktivitas: urutkan kartu cerita lalu ceritakan", "Target: anak bisa bercerita urut dengan kata penghubung"]],
  [154, "Menulis cerita pendek", ["Kata: はじめ (hajime), なか (naka), おわり (owari), ある日 (aru hi)", "Kalimat: ある日、ふしぎな ねこに あいました。", "Aktivitas: tulis cerita 10 kalimat (hiragana, katakana, kanji)", "Target: anak bisa menulis cerita pendek berstruktur"]],
  [155, "Debat mini", ["Kata: さんせい (sansei), はんたい (hantai), なぜなら (nazenara)", "Kalimat: はんたいです。なぜなら …からです。", "Aktivitas: debat 2 menit: Sekolah perlu seragam?", "Target: anak bisa mempertahankan pendapat dengan alasan"]],
  [156, "Latihan JLPT N5", ["Kata: もじ・ごい (moji goi), ぶんぽう (bunpō), どっかい, ちょうかい", "Kalimat: ～は ～です・～ます・～ました (pola N5)", "Aktivitas: latihan soal gaya JLPT N5 + strategi waktu", "Target: anak bisa mengerjakan soal gaya N5 dengan percaya diri"]],
  [157, "Latihan JLPT N4", ["Kata: もんだい (mondai), こたえ (kotae), じかん (jikan), ふくしゅう", "Kalimat: ～たことが あります・～ながら (pola N4)", "Aktivitas: latihan soal gaya JLPT N4 (kanji, tata bahasa, dengar)", "Target: anak bisa mengenali tipe soal N4"]],
  [158, "Proyek akhir: persiapan", ["Kata: テーマ (tēma), しらべる (shiraberu), スライド, げんこう", "Kalimat: わたしの テーマは ○○ です。", "Aktivitas: pilih tema, riset & susun 5 slide", "Target: anak bisa menyiapkan presentasi proyek"]],
  [159, "Presentasi proyek akhir", ["Kata: はっぴょう (happyō), しつもん, ～について (ni tsuite)", "Kalimat: きょうは ○○について はっぴょうします。", "Aktivitas: presentasi 3–5 menit + tanya jawab, keluarga diundang", "Target: anak bisa presentasi & menjawab pertanyaan"]],
  [160, "Wisuda Young Explorer + rekomendasi lanjut", ["Kata: そつぎょう (sotsugyō), おめでとう, これから, がんばります", "Kalimat: これからも にほんごを がんばります！", "Aktivitas: refleksi portofolio + wisuda & sertifikat online", "Target: anak siap lanjut ke jalur dewasa A2 → B1"]],
]);

const kids: KidsCurriculum = {
  slug: "japanese",
  overview:
    "Kelas Bahasa Jepang anak yang dimulai dari lagu, gerak dan permainan, lalu bertahap ke baca-tulis hiragana, katakana dan kanji dasar. Anak juga mengenal budaya Jepang seperti こどもの日, たなばた, origami dan bento.",
  exams: "JLPT N5 (≈A1) → N4 (≈A2)",
  scriptNote:
    "Pre-A1 lisan, hiragana dikuasai di A1.1–A1.2, katakana di A1.3, lalu 80 kanji kelas 1 SD Jepang bertahap di A2.",
  levels: [
    {
      code: "Pre-A1",
      tier: "Little Learner",
      age: "5–8 tahun",
      duration: "30 menit/sesi",
      name: "Kenal Bahasa Jepang",
      description:
        "Anak mengenal bahasa Jepang lewat dōyō (lagu anak), gerak, kartu gambar dan permainan, hampir tanpa baca-tulis. Di akhir level anak mulai mengenal beberapa hiragana lewat kartu.",
      sublevels: [
        { code: "Pre-A1.1", name: "Halo, Dunia!", sessions: pre1 },
        { code: "Pre-A1.2", name: "Rumah & Sekitarku", sessions: pre2 },
        { code: "Pre-A1.3", name: "Petualangan Kecil", sessions: pre3 },
      ],
    },
    {
      code: "A1",
      tier: "Young Explorer",
      age: "9–12 tahun",
      duration: "45 menit/sesi",
      name: "Dasar Bahasa Jepang",
      description:
        "Anak menguasai hiragana dan katakana sambil berbicara dalam kalimat lengkap bentuk sopan ～ます. Setara arah JLPT N5.",
      sublevels: [
        { code: "A1.1", name: "Aku & Duniaku", sessions: a1_1 },
        { code: "A1.2", name: "Hari-hariku", sessions: a1_2 },
        { code: "A1.3", name: "Teman & Petualangan", sessions: a1_3 },
      ],
    },
    {
      code: "A2",
      tier: "Young Explorer",
      age: "9–12 tahun",
      duration: "45 menit/sesi",
      name: "Jelajah Bahasa Jepang",
      description:
        "Anak membaca cerita, menulis, berpresentasi dan membuat proyek sambil mempelajari 80 kanji kelas 1 SD Jepang. Ditutup dengan latihan soal gaya JLPT N5/N4.",
      sublevels: [
        { code: "A2.1", name: "Cerita Kita", sessions: a2_1 },
        { code: "A2.2", name: "Dunia Luas", sessions: a2_2 },
        { code: "A2.3", name: "Kreatif & Seru", sessions: a2_3 },
        { code: "A2.4", name: "Siap Naik Level", sessions: a2_4 },
      ],
    },
  ],
};

export default kids;
