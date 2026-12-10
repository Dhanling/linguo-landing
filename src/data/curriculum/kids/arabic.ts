// [silabus-kids-v1] Silabus Kelas Anak — Bahasa Arab (Fusha/MSA ramah anak, semua kata berharakat).
import type { SessionPreview } from "../types";
import type { KidsCurriculum } from "./types";

type Raw = [number, string, string[]];

const toSessions = (raw: Raw[]): SessionPreview[] =>
  raw.map(([number, title, topics]) => ({ number, title, topics }));

// ============================================================================
// Pre-A1 — Little Learner (5–8 tahun, 30 menit) · lisan, lagu, gerak
// ============================================================================

const pre1 = toSessions([
  [1, "Halo! Salam & nama", ["Kata: مَرْحَبًا (marḥaban), اَلسَّلَامُ عَلَيْكُمْ, اِسْمٌ (ism)", "Kalimat: اِسْمِي دِينَا (ismī Dina) = namaku Dina", "Aktivitas: lagu sapaan buatan pengajar + lempar bola sebut nama", "Target: anak bisa menyapa & menyebut namanya"]],
  [2, "Apa kabar? Perasaan", ["Kata: سَعِيدٌ (sa'īd), حَزِينٌ (ḥazīn), بِخَيْرٍ (bikhair)", "Kalimat: كَيْفَ حَالُكَ؟ – أَنَا بِخَيْرٍ (anā bikhair)", "Aktivitas: kartu wajah emoji, anak menirukan ekspresi", "Target: anak bisa menjawab 'apa kabar' & menyebut perasaan"]],
  [3, "Warna", ["Kata: أَحْمَرُ (aḥmar), أَزْرَقُ (azraq), أَخْضَرُ (akhḍar), أَصْفَرُ", "Kalimat: هٰذَا أَحْمَرُ (hādzā aḥmar) = ini merah", "Aktivitas: berburu benda berwarna di rumah lalu tunjukkan ke kamera", "Target: anak bisa menyebut 4–6 warna"]],
  [4, "Angka 1–5", ["Kata: وَاحِدٌ، اِثْنَانِ، ثَلَاثَةٌ، أَرْبَعَةٌ، خَمْسَةٌ", "Kalimat: كَمْ؟ – ثَلَاثَةٌ (kam? – tsalātsah)", "Aktivitas: lagu hitung jari buatan pengajar + tepuk tangan", "Target: anak bisa berhitung 1–5"]],
  [5, "Angka 6–10", ["Kata: سِتَّةٌ، سَبْعَةٌ، ثَمَانِيَةٌ، تِسْعَةٌ، عَشَرَةٌ", "Kalimat: عِنْدِي سَبْعَةُ أَقْلَامٍ = aku punya 7 pensil", "Aktivitas: lompat sesuai angka yang disebut pengajar", "Target: anak bisa berhitung 1–10"]],
  [6, "Bentuk", ["Kata: دَائِرَةٌ (dā'irah), مُرَبَّعٌ (murabba'), مُثَلَّثٌ (mutsallats)", "Kalimat: هٰذِهِ دَائِرَةٌ (hādzihi dā'irah)", "Aktivitas: menggambar bentuk di kertas lalu tebak bentuk di layar", "Target: anak bisa menyebut 3–4 bentuk"]],
  [7, "Anggota tubuh (kepala, wajah)", ["Kata: رَأْسٌ (ra's), عَيْنٌ ('ain), أَنْفٌ (anf), فَمٌ (fam)", "Kalimat: هٰذَا رَأْسِي (hādzā ra'sī) = ini kepalaku", "Aktivitas: lagu 'kepala pundak lutut kaki' versi Arab + tunjuk", "Target: anak bisa menunjuk & menyebut bagian wajah"]],
  [8, "Anggota tubuh (tangan, kaki)", ["Kata: يَدٌ (yad), رِجْلٌ (rijl), بَطْنٌ (baṭn), إِصْبَعٌ", "Kalimat: اِرْفَعْ يَدَكَ (irfa' yadak) = angkat tanganmu", "Aktivitas: game 'Simon berkata' dengan perintah Arab", "Target: anak bisa menyebut & menggerakkan tangan/kaki"]],
  [9, "Keluargaku", ["Kata: أَبِي (abī), أُمِّي (ummī), أَخِي (akhī), أُخْتِي", "Kalimat: هٰذِهِ أُمِّي (hādzihi ummī) = ini ibuku", "Aktivitas: tunjukkan foto keluarga ke kamera + lagu jari keluarga", "Target: anak bisa memperkenalkan anggota keluarga"]],
  [10, "Hewan peliharaan", ["Kata: قِطٌّ (qiṭṭ), كَلْبٌ (kalb), سَمَكَةٌ (samakah), طَائِرٌ", "Kalimat: عِنْدِي قِطٌّ ('indī qiṭṭ) = aku punya kucing", "Aktivitas: tirukan suara & gerak hewan, pengajar menebak", "Target: anak bisa menyebut hewan peliharaan"]],
  [11, "Mainanku", ["Kata: كُرَةٌ (kurah), دُمْيَةٌ (dumyah), سَيَّارَةٌ (sayyārah)", "Kalimat: أُحِبُّ الْكُرَةَ (uḥibbul kurah) = aku suka bola", "Aktivitas: show mainan favorit ke kamera + tebak mainan di kotak", "Target: anak bisa menyebut mainan & bilang suka"]],
  [12, "Di kelas (pensil, buku, tas)", ["Kata: قَلَمٌ (qalam), كِتَابٌ (kitāb), حَقِيبَةٌ (ḥaqībah)", "Kalimat: أَيْنَ الْقَلَمُ؟ (ainal qalam?) = di mana pensil?", "Aktivitas: lomba ambil benda sekolah tercepat di depan kamera", "Target: anak bisa menyebut 3–5 alat sekolah"]],
  [13, "Instruksi kelas (duduk, berdiri, dengar)", ["Kata: اِجْلِسْ (ijlis), قُمْ (qum), اِسْمَعْ (isma'), اُنْظُرْ", "Kalimat: قُمْ ... اِجْلِسْ (qum ... ijlis) = berdiri ... duduk", "Aktivitas: game gerak cepat ikuti perintah (TPR)", "Target: anak bisa merespons 4–5 perintah kelas"]],
  [14, "Buah", ["Kata: تُفَّاحَةٌ (tuffāḥah), مَوْزَةٌ (mauzah), تَمْرٌ (tamr)", "Kalimat: أُرِيدُ مَوْزَةً (urīdu mauzah) = aku mau pisang", "Aktivitas: tebak buah dari gambar setengah + kenal kurma Arab", "Target: anak bisa menyebut buah & meminta satu"]],
  [15, "Ulang tahun & umur", ["Kata: عُمْرٌ ('umr), عِيدُ مِيلَادٍ ('īdu mīlād), كَعْكَةٌ", "Kalimat: كَمْ عُمْرُكَ؟ – عُمْرِي سِتُّ سَنَوَاتٍ", "Aktivitas: lagu ulang tahun 'sanah ḥilwah' + tiup lilin pura-pura", "Target: anak bisa menyebut umurnya"]],
  [16, "Review: Show & Tell", ["Kata: ulang kosakata sesi 1–15 (warna, angka, keluarga, hewan)", "Kalimat: اِسْمِي ... عِنْدِي ... أُحِبُّ ...", "Aktivitas: anak pamer 1 benda favorit & ceritakan 3 kalimat", "Target: anak bisa bicara singkat tentang dirinya"]],
]);

const pre2 = toSessions([
  [17, "Makanan favorit", ["Kata: أَرُزٌّ (aruzz), خُبْزٌ (khubz), دَجَاجٌ (dajāj), بَيْضٌ", "Kalimat: أُحِبُّ الْأَرُزَّ (uḥibbul aruzz) = aku suka nasi", "Aktivitas: piring pura-pura: anak 'masak' dari kartu gambar", "Target: anak bisa menyebut makanan favorit"]],
  [18, "Minuman, suka & tidak suka", ["Kata: مَاءٌ (mā'), حَلِيبٌ (ḥalīb), عَصِيرٌ ('aṣīr), شَايٌ", "Kalimat: أُحِبُّ ... / لَا أُحِبُّ ... (lā uḥibbu)", "Aktivitas: jempol atas/bawah untuk tiap minuman", "Target: anak bisa bilang suka & tidak suka"]],
  [19, "Rumahku (ruangan)", ["Kata: بَيْتٌ (bait), غُرْفَةٌ (ghurfah), مَطْبَخٌ (maṭbakh)", "Kalimat: هٰذَا مَطْبَخٌ (hādzā maṭbakh) = ini dapur", "Aktivitas: tur rumah singkat lewat kamera sambil menyebut ruangan", "Target: anak bisa menyebut 3–4 ruangan"]],
  [20, "Di kamarku", ["Kata: سَرِيرٌ (sarīr), بَابٌ (bāb), نَافِذَةٌ (nāfidzah)", "Kalimat: هٰذَا سَرِيرِي (hādzā sarīrī) = ini kasurku", "Aktivitas: 'sentuh benda!' — anak lari menyentuh benda di kamar", "Target: anak bisa menyebut benda di kamarnya"]],
  [21, "Pakaian", ["Kata: قَمِيصٌ (qamīṣ), سِرْوَالٌ (sirwāl), حِذَاءٌ (ḥidzā')", "Kalimat: أَلْبَسُ قَمِيصًا (albasu qamīṣan) = aku pakai kemeja", "Aktivitas: dandani boneka kertas sesuai perintah pengajar", "Target: anak bisa menyebut 3–4 pakaian"]],
  [22, "Cuaca", ["Kata: شَمْسٌ (syams), مَطَرٌ (maṭar), حَارٌّ (ḥārr), بَارِدٌ", "Kalimat: اَلْجَوُّ حَارٌّ (al-jawwu ḥārr) = cuacanya panas", "Aktivitas: lagu cuaca buatan pengajar + gerak hujan/matahari", "Target: anak bisa menyebut cuaca hari ini"]],
  [23, "Hewan di kebun binatang", ["Kata: أَسَدٌ (asad), فِيلٌ (fīl), زَرَافَةٌ (zarāfah), قِرْدٌ", "Kalimat: اَلْفِيلُ كَبِيرٌ (al-fīlu kabīr) = gajah besar", "Aktivitas: tebak hewan dari bayangan/siluet di layar", "Target: anak bisa menyebut 4 hewan kebun binatang"]],
  [24, "Hewan di peternakan & suaranya", ["Kata: بَقَرَةٌ (baqarah), خَرُوفٌ (kharūf), جَمَلٌ (jamal)", "Kalimat: مَاذَا يَقُولُ الْخَرُوفُ؟ = domba bilang apa?", "Aktivitas: tebak suara hewan + kenalan dengan unta gurun", "Target: anak bisa menyebut hewan ternak & menirukan suaranya"]],
  [25, "Angka 11–20", ["Kata: أَحَدَ عَشَرَ، اِثْنَا عَشَرَ، عِشْرُونَ ('isyrūn)", "Kalimat: كَمْ قِطًّا؟ (kam qiṭṭan?) = berapa kucing?", "Aktivitas: hitung lompatan sampai 20 bersama pengajar", "Target: anak bisa berhitung sampai 20"]],
  [26, "Besar-kecil, banyak-sedikit", ["Kata: كَبِيرٌ (kabīr), صَغِيرٌ (ṣaghīr), كَثِيرٌ (katsīr)", "Kalimat: اَلْفِيلُ كَبِيرٌ وَالْفَأْرُ صَغِيرٌ", "Aktivitas: sortir mainan besar-kecil di depan kamera", "Target: anak bisa membandingkan ukuran & jumlah"]],
  [27, "Aku bisa lari, lompat, berenang", ["Kata: أَجْرِي (ajrī), أَقْفِزُ (aqfizu), أَسْبَحُ (asbaḥu)", "Kalimat: أَنَا أَقْفِزُ! (anā aqfizu) = aku melompat!", "Aktivitas: lagu gerak buatan pengajar: lari, lompat, renang di tempat", "Target: anak bisa menyebut & memeragakan 3–4 gerakan"]],
  [28, "Kendaraan", ["Kata: سَيَّارَةٌ (sayyārah), حَافِلَةٌ (ḥāfilah), طَائِرَةٌ", "Kalimat: هٰذِهِ طَائِرَةٌ (hādzihi ṭā'irah) = ini pesawat", "Aktivitas: tirukan bunyi kendaraan, pengajar menebak", "Target: anak bisa menyebut 4 kendaraan"]],
  [29, "Di mana? (atas, bawah, dalam)", ["Kata: فَوْقَ (fauqa), تَحْتَ (taḥta), فِي (fī)", "Kalimat: اَلْقِطُّ تَحْتَ الطَّاوِلَةِ = kucing di bawah meja", "Aktivitas: sembunyikan boneka, anak menebak posisinya", "Target: anak bisa menjawab 'di mana?' dengan 3 kata tempat"]],
  [30, "Hari dalam seminggu", ["Kata: اَلسَّبْتُ، اَلْأَحَدُ، اَلْاِثْنَيْنِ ... اَلْجُمُعَةُ", "Kalimat: اَلْيَوْمَ يَوْمُ الْأَحَدِ = hari ini hari Ahad", "Aktivitas: lagu nama hari buatan pengajar + tepuk ritme", "Target: anak bisa melafalkan 7 nama hari"]],
  [31, "Rutinitas pagi & waktu makan", ["Kata: أَسْتَيْقِظُ (astaiqiẓu), أَغْسِلُ (aghsilu), آكُلُ", "Kalimat: أَغْسِلُ وَجْهِي (aghsilu wajhī) = aku cuci muka", "Aktivitas: peragakan urutan pagi, pengajar menyebut kata", "Target: anak bisa menyebut 3 kegiatan pagi"]],
  [32, "Review: cerita bergambar", ["Kata: ulang kosakata sesi 17–31 (rumah, hewan, cuaca, kendaraan)", "Kalimat: هٰذَا ... / أُحِبُّ ... / اَلْقِطُّ فِي ...", "Aktivitas: baca cerita bergambar bersama, anak menyebut gambar", "Target: anak bisa menceritakan gambar dengan kata-kata kunci"]],
]);

const pre3 = toSessions([
  [33, "Taman bermain", ["Kata: حَدِيقَةٌ (ḥadīqah), أُرْجُوحَةٌ (urjūḥah), زُحْلُوقَةٌ", "Kalimat: هَيَّا نَلْعَبُ! (hayyā nal'ab) = ayo main!", "Aktivitas: gambar taman bermain impian lalu sebutkan isinya", "Target: anak bisa mengajak bermain & menyebut wahana"]],
  [34, "Sekolah & temanku", ["Kata: مَدْرَسَةٌ (madrasah), صَدِيقٌ (ṣadīq), مُعَلِّمٌ", "Kalimat: هٰذَا صَدِيقِي (hādzā ṣadīqī) = ini temanku", "Aktivitas: ceritakan nama teman lewat gambar sederhana", "Target: anak bisa memperkenalkan teman"]],
  [35, "Pekerjaan (dokter, guru, polisi)", ["Kata: طَبِيبٌ (ṭabīb), مُعَلِّمٌ (mu'allim), شُرْطِيٌّ", "Kalimat: أَبِي طَبِيبٌ (abī ṭabīb) = ayahku dokter", "Aktivitas: tebak profesi dari gaya peragaan anak", "Target: anak bisa menyebut 3–4 pekerjaan"]],
  [36, "Laut & hewan laut", ["Kata: بَحْرٌ (baḥr), سَمَكٌ (samak), حُوتٌ (ḥūt), سُلَحْفَاةٌ", "Kalimat: اَلْحُوتُ فِي الْبَحْرِ = paus di laut", "Aktivitas: 'memancing' kartu hewan laut di layar", "Target: anak bisa menyebut hewan laut"]],
  [37, "Alam: matahari, bulan, bintang", ["Kata: شَمْسٌ (syams), قَمَرٌ (qamar), نَجْمٌ (najm), سَمَاءٌ", "Kalimat: اَلْقَمَرُ فِي السَّمَاءِ = bulan di langit", "Aktivitas: lagu bintang kecil versi Arab buatan pengajar", "Target: anak bisa menyebut benda langit"]],
  [38, "Sayuran", ["Kata: جَزَرٌ (jazar), طَمَاطِمُ (ṭamāṭim), خِيَارٌ (khiyār)", "Kalimat: اَلْجَزَرُ بُرْتُقَالِيٌّ = wortel oranye", "Aktivitas: kebun sayur pura-pura: tanam & panen kartu", "Target: anak bisa menyebut 3–4 sayuran"]],
  [39, "Di toko: \"Mau ini, berapa?\"", ["Kata: دُكَّانٌ (dukkān), بِكَمْ؟ (bikam), دِرْهَمٌ (dirham)", "Kalimat: أُرِيدُ هٰذَا، بِكَمْ؟ = mau ini, berapa?", "Aktivitas: main toko-tokoan dengan uang mainan", "Target: anak bisa meminta barang & bertanya harga"]],
  [40, "Hobi", ["Kata: اَلرَّسْمُ (ar-rasm), اَلْقِرَاءَةُ, كُرَةُ الْقَدَمِ", "Kalimat: أُحِبُّ الرَّسْمَ (uḥibbur rasm) = aku suka menggambar", "Aktivitas: charades hobi: anak memeragakan, pengajar menebak", "Target: anak bisa menyebut hobinya"]],
  [41, "Liburan & musim", ["Kata: عُطْلَةٌ ('uṭlah), صَيْفٌ (ṣaif), شِتَاءٌ (syitā')", "Kalimat: فِي الصَّيْفِ أَسْبَحُ = di musim panas aku berenang", "Aktivitas: koper pura-pura: masukkan barang sesuai musim", "Target: anak bisa menyebut musim & kegiatan liburan"]],
  [42, "Hari raya di negara Arab", ["Kata: رَمَضَانُ (ramaḍān), عِيدٌ ('īd), فَانُوسٌ (fānūs)", "Kalimat: عِيدٌ سَعِيدٌ! ('īd sa'īd) = selamat hari raya!", "Aktivitas: mewarnai lentera fanus khas Ramadan di Mesir", "Target: anak bisa mengucapkan selamat hari raya"]],
  [43, "Berhitung puluhan (sampai 100)", ["Kata: عِشْرُونَ، ثَلَاثُونَ، خَمْسُونَ، مِئَةٌ (mi'ah)", "Kalimat: عَشَرَةٌ، عِشْرُونَ، ثَلَاثُونَ ... مِئَةٌ", "Aktivitas: lompat per puluhan + game tangkap angka", "Target: anak bisa menyebut puluhan sampai 100"]],
  [44, "Lapar, capek, sakit", ["Kata: جَوْعَانُ (jau'ān), تَعْبَانُ (ta'bān), مَرِيضٌ", "Kalimat: أَنَا جَوْعَانُ (anā jau'ān) = aku lapar", "Aktivitas: peragakan kondisi tubuh, pengajar menebak", "Target: anak bisa menyatakan kondisi tubuhnya"]],
  [45, "Sopan santun (tolong, maaf, terima kasih)", ["Kata: مِنْ فَضْلِكَ (min faḍlik), شُكْرًا (syukran), آسِفٌ", "Kalimat: شُكْرًا – عَفْوًا (syukran – 'afwan)", "Aktivitas: boneka tangan bermain peran meminta & berterima kasih", "Target: anak bisa memakai kata tolong, maaf, terima kasih"]],
  [46, "Dongeng pendek", ["Kata: كَانَ يَا مَا كَانَ (kāna yā mā kān), جَمَلٌ, صَحْرَاءُ", "Kalimat: كَانَ هُنَاكَ جَمَلٌ = dahulu ada seekor unta", "Aktivitas: dongeng unta di gurun dengan boneka + tirukan suara", "Target: anak bisa menyebut tokoh & kata kunci dongeng"]],
  [47, "Proyek buku \"Tentang Aku\"", ["Kata: أَنَا (anā), عِنْدِي ('indī), أُحِبُّ (uḥibbu)", "Kalimat: اِسْمِي ... عُمْرِي ... أُحِبُّ ...", "Aktivitas: buat buku lipat bergambar diri sendiri (orang tua bantu)", "Target: anak bisa menjelaskan halaman bukunya secara lisan"]],
  [48, "Review & wisuda Little Learner", ["Kata: ulang kosakata pilihan Pre-A1 (40–60 kata)", "Kalimat: اِسْمِي ... أُحِبُّ ... عِنْدِي ...", "Aktivitas: presentasi buku 'Tentang Aku' + sertifikat Little Learner", "Target: anak bisa memperkenalkan diri ±5 kalimat lisan"]],
]);

// ============================================================================
// A1 — Young Explorer (9–12 tahun, 45 menit) · mulai baca-tulis
// ============================================================================

const a1_1 = toSessions([
  [49, "Perkenalan lengkap (nama, umur, asal)", ["Kata: اِسْمٌ, عُمْرٌ, مِنْ (min), إِنْدُونِيسِيَا", "Kalimat: أَنَا مِنْ إِنْدُونِيسِيَا = aku dari Indonesia", "Aktivitas: kartu identitas diri + wawancara bergantian", "Target: anak bisa memperkenalkan nama, umur, asal"]],
  [50, "Huruf hijaiyah: bentuk awal-tengah-akhir & menyambung", ["Kata: بَابٌ (bāb), بَيْتٌ (bait), كَلْبٌ (kalb)", "Kalimat: ب ← بـ ـبـ ـب (bentuk huruf ba di awal-tengah-akhir)", "Aktivitas: rangkai huruf jadi kata di papan tulis Zoom", "Target: anak bisa membaca & menulis kata bermakna pendek"]],
  [51, "Angka 1–100", ["Kata: angka Arab ١ ٢ ٣ ... ١٠٠, وَاحِدٌ وَعِشْرُونَ", "Kalimat: رَقْمِي ... (raqmī) = nomorku ...", "Aktivitas: bingo angka Arab-Hindi (١٢٣) di layar", "Target: anak bisa membaca & menyebut angka 1–100"]],
  [52, "Keluarga & ciri fisik", ["Kata: طَوِيلٌ (ṭawīl), قَصِيرٌ (qaṣīr), شَعْرٌ (sya'r)", "Kalimat: أَبِي طَوِيلٌ وَأُمِّي قَصِيرَةٌ", "Aktivitas: tebak anggota keluarga dari deskripsi; kenal akhiran ة", "Target: anak bisa mendeskripsikan anggota keluarga"]],
  [53, "Hewan: punya apa, bisa apa", ["Kata: ذَيْلٌ (dzail), جَنَاحٌ (janāḥ), يَطِيرُ (yaṭīru)", "Kalimat: لِلطَّائِرِ جَنَاحَانِ، هُوَ يَطِيرُ", "Aktivitas: tebak hewan dari 3 petunjuk tertulis", "Target: anak bisa menulis 2 kalimat tentang hewan"]],
  [54, "Mata pelajaran", ["Kata: رِيَاضِيَّاتٌ, عُلُومٌ ('ulūm), رَسْمٌ, رِيَاضَةٌ", "Kalimat: مَادَّتِي الْمُفَضَّلَةُ ... = pelajaran favoritku ...", "Aktivitas: survei pelajaran favorit + grafik sederhana", "Target: anak bisa menyebut pelajaran & favoritnya"]],
  [55, "Jadwal sekolah & hari", ["Kata: جَدْوَلٌ (jadwal), يَوْمَ الْأَحَدِ, دَرْسٌ (dars)", "Kalimat: يَوْمَ الْاِثْنَيْنِ عِنْدِي رِيَاضِيَّاتٌ", "Aktivitas: isi tabel jadwal sekolah sendiri dalam bahasa Arab", "Target: anak bisa membaca & menjelaskan jadwalnya"]],
  [56, "Jam berapa?", ["Kata: سَاعَةٌ (sā'ah), اَلْوَاحِدَةُ, وَالنِّصْفُ (wan-niṣf)", "Kalimat: كَمِ السَّاعَةُ؟ – اَلسَّاعَةُ الثَّالِثَةُ", "Aktivitas: jam kertas dengan jarum, putar & tebak", "Target: anak bisa bertanya & menyebut jam (tepat/setengah)"]],
  [57, "Rutinitas harian", ["Kata: أَنَامُ (anāmu), أَذْهَبُ (adzhabu), أَدْرُسُ (adrusu)", "Kalimat: أَذْهَبُ إِلَى الْمَدْرَسَةِ فِي السَّابِعَةِ", "Aktivitas: komik 4 panel 'hariku' dengan teks singkat", "Target: anak bisa menceritakan rutinitas dengan jam"]],
  [58, "Sarapan & makan siang", ["Kata: فَطُورٌ (faṭūr), غَدَاءٌ (ghadā'), جُبْنٌ, فُولٌ", "Kalimat: آكُلُ الْخُبْزَ فِي الْفَطُورِ", "Aktivitas: bandingkan sarapan Arab (ful, hummus) & Indonesia", "Target: anak bisa menyebut menu makannya"]],
  [59, "Suka & tidak suka (kalimat lengkap)", ["Kata: أُحِبُّ, لَا أُحِبُّ, لِأَنَّ (li'anna), لَذِيذٌ", "Kalimat: لَا أُحِبُّ الْبَصَلَ لِأَنَّهُ حَارٌّ", "Aktivitas: tabel suka/tidak suka lalu tanya balik ke pengajar", "Target: anak bisa menyatakan suka/tidak suka + alasan"]],
  [60, "Di rumahku ada…", ["Kata: فِي بَيْتِي (fī baitī), يُوجَدُ (yūjadu), حَمَّامٌ", "Kalimat: فِي بَيْتِي ثَلَاثُ غُرَفٍ = di rumahku ada 3 kamar", "Aktivitas: gambar denah rumah & beri label Arab", "Target: anak bisa menulis 3 kalimat tentang rumahnya"]],
  [61, "Kata depan tempat", ["Kata: أَمَامَ (amāma), خَلْفَ (khalfa), بِجَانِبِ, بَيْنَ", "Kalimat: اَلْكُرْسِيُّ أَمَامَ الْمَكْتَبِ", "Aktivitas: susun benda sesuai instruksi lalu foto ke kamera", "Target: anak bisa memakai 5–6 kata depan tempat"]],
  [62, "Pakaian & warna", ["Kata: فُسْتَانٌ (fustān), ثَوْبٌ (tsaub), قُبَّعَةٌ, أَبْيَضُ", "Kalimat: أَلْبَسُ ثَوْبًا أَبْيَضَ / فُسْتَانًا أَحْمَرَ", "Aktivitas: peragaan busana; kenal warna bentuk muannats (حَمْرَاءُ)", "Target: anak bisa mendeskripsikan pakaian & warnanya"]],
  [63, "Cuaca & musim", ["Kata: رَبِيعٌ (rabī'), خَرِيفٌ (kharīf), رِيَاحٌ, غَائِمٌ", "Kalimat: فِي الشِّتَاءِ الْجَوُّ بَارِدٌ", "Aktivitas: bandingkan cuaca Jakarta vs Kairo di peta cuaca", "Target: anak bisa membaca & menulis laporan cuaca singkat"]],
  [64, "Review + presentasi \"Keluargaku\"", ["Kata: ulang kosakata A1.1 (keluarga, jam, rumah, cuaca)", "Kalimat: هٰذِهِ عَائِلَتِي... أَبِي... أُمِّي...", "Aktivitas: presentasi poster keluarga 6–8 kalimat", "Target: anak bisa presentasi keluarga & menjawab pertanyaan"]],
]);

const a1_2 = toSessions([
  [65, "Hobi & olahraga", ["Kata: سِبَاحَةٌ (sibāḥah), كُرَةُ السَّلَّةِ, دَرَّاجَةٌ", "Kalimat: هِوَايَتِي السِّبَاحَةُ = hobiku berenang", "Aktivitas: wawancara hobi bergantian + catat jawaban", "Target: anak bisa bertanya & bercerita tentang hobi"]],
  [66, "Bisa & tidak bisa", ["Kata: أَسْتَطِيعُ (astaṭī'u), لَا أَسْتَطِيعُ, أَطْبُخُ", "Kalimat: أَسْتَطِيعُ أَنْ أَسْبَحَ = aku bisa berenang", "Aktivitas: tantangan 'bisakah kamu…?' sambil memeragakan", "Target: anak bisa menyatakan kemampuan"]],
  [67, "Akhir pekan", ["Kata: عُطْلَةُ الْأُسْبُوعِ, أَزُورُ (azūru), جَدَّتِي", "Kalimat: فِي عُطْلَةِ الْأُسْبُوعِ أَزُورُ جَدَّتِي", "Aktivitas: tahu akhir pekan di banyak negara Arab = Jumat–Sabtu", "Target: anak bisa menulis 3 kalimat kegiatan akhir pekan"]],
  [68, "Tempat-tempat di kota", ["Kata: مَسْجِدٌ (masjid), سُوقٌ (sūq), مُسْتَشْفًى, مَكْتَبَةٌ", "Kalimat: أَيْنَ السُّوقُ؟ (ainas sūq?)", "Aktivitas: susun kota mini dari kartu tempat", "Target: anak bisa menyebut 6 tempat di kota"]],
  [69, "Arah sederhana", ["Kata: يَمِينٌ (yamīn), يَسَارٌ (yasār), مُسْتَقِيمًا", "Kalimat: اِذْهَبْ مُسْتَقِيمًا ثُمَّ يَمِينًا", "Aktivitas: pandu pengajar di peta kota bergambar", "Target: anak bisa memberi & mengikuti arah sederhana"]],
  [70, "Ke sekolah naik apa?", ["Kata: بِالسَّيَّارَةِ, بِالْحَافِلَةِ, مَشْيًا (masyyan)", "Kalimat: أَذْهَبُ إِلَى الْمَدْرَسَةِ بِالْحَافِلَةِ", "Aktivitas: survei transportasi keluarga + diagram batang", "Target: anak bisa menyebut transportasi ke sekolah"]],
  [71, "Belanja: harga & uang", ["Kata: سِعْرٌ (si'r), رِيَالٌ (riyāl), غَالٍ (ghālin), رَخِيصٌ", "Kalimat: بِكَمْ هٰذَا؟ – بِعَشَرَةِ رِيَالَاتٍ", "Aktivitas: kenal mata uang riyal & dirham + belanja pura-pura", "Target: anak bisa bertanya & menyebut harga"]],
  [72, "Memesan di kantin/restoran", ["Kata: قَائِمَةٌ (qā'imah), شَطِيرَةٌ, فَلَافِلُ, حُمُّصٌ", "Kalimat: أُرِيدُ فَلَافِلَ مِنْ فَضْلِكَ", "Aktivitas: roleplay restoran dengan menu Arab bergambar", "Target: anak bisa memesan makanan dengan sopan"]],
  [73, "Sakit & ke dokter", ["Kata: صُدَاعٌ (ṣudā'), حُمَّى (ḥummā), دَوَاءٌ (dawā')", "Kalimat: عِنْدِي صُدَاعٌ = aku sakit kepala", "Aktivitas: roleplay dokter & pasien dengan alat pura-pura", "Target: anak bisa menyebut keluhan sakit"]],
  [74, "Sedang apa sekarang?", ["Kata: اَلْآنَ (al-āna), يَقْرَأُ (yaqra'u), تَلْعَبُ", "Kalimat: مَاذَا تَفْعَلُ الْآنَ؟ – أَقْرَأُ كِتَابًا", "Aktivitas: tebak kegiatan dari foto; kenal هُوَ/هِيَ (dia lk/pr)", "Target: anak bisa menyebut kegiatan yang sedang dilakukan"]],
  [75, "Bulan & ulang tahun", ["Kata: يَنَايِرُ, فِبْرَايِرُ ... دِيسَمْبِرُ, شَهْرٌ", "Kalimat: عِيدُ مِيلَادِي فِي شَهْرِ مَايُو", "Aktivitas: kalender ulang tahun keluarga + lagu nama bulan", "Target: anak bisa menyebut bulan ulang tahunnya"]],
  [76, "Undangan pesta", ["Kata: دَعْوَةٌ (da'wah), حَفْلَةٌ (ḥaflah), تَعَالَ (ta'āla)", "Kalimat: تَعَالَ إِلَى حَفْلَتِي يَوْمَ السَّبْتِ", "Aktivitas: buat kartu undangan pesta berbahasa Arab", "Target: anak bisa menulis undangan singkat"]],
  [77, "Hewan liar & habitatnya", ["Kata: صَحْرَاءُ (ṣaḥrā'), غَابَةٌ (ghābah), صَقْرٌ, ذِئْبٌ", "Kalimat: يَعِيشُ الْجَمَلُ فِي الصَّحْرَاءِ", "Aktivitas: cocokkan hewan dengan habitat (unta, elang, oryx)", "Target: anak bisa menulis di mana hewan hidup"]],
  [78, "Membaca cerita pendek", ["Kata: قِصَّةٌ (qiṣṣah), وَلَدٌ (walad), بِنْتٌ (bint)", "Kalimat: ذَهَبَ الْوَلَدُ إِلَى السُّوقِ = anak itu pergi ke pasar", "Aktivitas: baca cerita 6 kalimat berharakat + jawab pertanyaan", "Target: anak bisa membaca cerita pendek & memahaminya"]],
  [79, "Menulis kartu ucapan", ["Kata: تَهْنِئَةٌ (tahni'ah), كُلُّ عَامٍ وَأَنْتَ بِخَيْرٍ", "Kalimat: عِيدُ مِيلَادٍ سَعِيدٌ يَا ... = selamat ulang tahun ...", "Aktivitas: tulis kartu ucapan untuk keluarga & bacakan", "Target: anak bisa menulis ucapan selamat singkat"]],
  [80, "Review + roleplay toko", ["Kata: ulang kosakata A1.2 (kota, harga, makanan, kegiatan)", "Kalimat: بِكَمْ ...؟ / أُرِيدُ ... / شُكْرًا", "Aktivitas: roleplay toko suq lengkap dari sapaan sampai bayar", "Target: anak bisa bertransaksi sederhana dalam bahasa Arab"]],
]);

const a1_3 = toSessions([
  [81, "Sahabatku (sifat)", ["Kata: لَطِيفٌ (laṭīf), ذَكِيٌّ (dzakiyy), مَرِحٌ (mariḥ)", "Kalimat: صَدِيقَتِي لَطِيفَةٌ وَذَكِيَّةٌ", "Aktivitas: tulis profil sahabat; latih sifat + ة untuk perempuan", "Target: anak bisa mendeskripsikan sifat teman"]],
  [82, "Cita-citaku", ["Kata: مُهَنْدِسٌ (muhandis), طَيَّارٌ, رَسَّامٌ, مُمَرِّضَةٌ", "Kalimat: أُرِيدُ أَنْ أَكُونَ طَبِيبًا = aku ingin jadi dokter", "Aktivitas: gambar diri di masa depan + 3 kalimat alasan", "Target: anak bisa menyebut cita-cita & alasannya"]],
  [83, "Kemarin aku… (lampau 1)", ["Kata: ذَهَبْتُ (dzahabtu), أَكَلْتُ (akaltu), لَعِبْتُ", "Kalimat: أَمْسِ ذَهَبْتُ إِلَى الْحَدِيقَةِ", "Aktivitas: kartu kata kerja: ubah 'sekarang' jadi 'kemarin'", "Target: anak bisa bercerita 3 kalimat tentang kemarin"]],
  [84, "Liburanku (lampau 2)", ["Kata: سَافَرْتُ (sāfartu), رَأَيْتُ (ra'aitu), شَاطِئٌ", "Kalimat: سَافَرْتُ إِلَى بَالِي وَرَأَيْتُ الْبَحْرَ", "Aktivitas: ceritakan foto liburan lewat layar", "Target: anak bisa menulis paragraf liburan 4–5 kalimat"]],
  [85, "Membandingkan (lebih…)", ["Kata: أَكْبَرُ (akbar), أَصْغَرُ (aṣghar), أَطْوَلُ, أَسْرَعُ", "Kalimat: اَلْفِيلُ أَكْبَرُ مِنَ الْأَسَدِ", "Aktivitas: lomba banding: dua gambar, anak buat kalimat", "Target: anak bisa membandingkan dua benda"]],
  [86, "Musik & lagu", ["Kata: أُغْنِيَةٌ (ughniyah), مُوسِيقَى, أُغَنِّي (ughannī)", "Kalimat: أُحِبُّ أَنْ أُغَنِّيَ = aku suka bernyanyi", "Aktivitas: nyanyikan lagu Fusha buatan pengajar + tepuk ritme darbuka", "Target: anak bisa membicarakan musik favorit"]],
  [87, "Kartun & film favorit", ["Kata: رُسُومٌ مُتَحَرِّكَةٌ, فِيلْمٌ, بَطَلٌ (baṭal)", "Kalimat: فِيلْمِي الْمُفَضَّلُ ... وَبَطَلُهُ ...", "Aktivitas: ceritakan tokoh kartun favorit, pengajar menebak", "Target: anak bisa menyebut film/kartun & tokohnya"]],
  [88, "Jaga lingkungan", ["Kata: نَظِيفٌ (naẓīf), شَجَرَةٌ, قُمَامَةٌ (qumāmah), مَاءٌ", "Kalimat: لَا تَرْمِ الْقُمَامَةَ! = jangan buang sampah!", "Aktivitas: buat poster 'jaga bumi' dengan slogan Arab", "Target: anak bisa menulis 2–3 ajakan jaga lingkungan"]],
  [89, "Negara & bendera", ["Kata: مِصْرُ (miṣr), اَلسُّعُودِيَّةُ, اَلْمَغْرِبُ, عَلَمٌ", "Kalimat: عَلَمُ مِصْرَ أَحْمَرُ وَأَبْيَضُ وَأَسْوَدُ", "Aktivitas: tebak bendera negara-negara Arab di peta", "Target: anak bisa menyebut 5 negara Arab & benderanya"]],
  [90, "Festival di negara Arab", ["Kata: عِيدُ الْفِطْرِ, رَمَضَانُ, فَانُوسٌ, عِيدِيَّةٌ", "Kalimat: فِي الْعِيدِ نَأْخُذُ الْعِيدِيَّةَ = saat Id kami dapat uang Id", "Aktivitas: video singkat lentera Ramadan Kairo + bandingkan dengan Lebaran", "Target: anak bisa menceritakan tradisi Idulfitri di negara Arab"]],
  [91, "Makanan khas negara Arab", ["Kata: كَبْسَةٌ (kabsah), حُمُّصٌ, كُسْكُسٌ, تَمْرٌ", "Kalimat: اَلْكَبْسَةُ أَكْلَةٌ مِنَ السُّعُودِيَّةِ", "Aktivitas: peta kuliner: tempel makanan di negaranya", "Target: anak bisa menyebut 3 makanan khas & asalnya"]],
  [92, "Permainan tradisional", ["Kata: لُعْبَةٌ (lu'bah), اَلْحَجْلَةُ (al-ḥajlah), حَبْلٌ", "Kalimat: نَلْعَبُ الْحَجْلَةَ فِي السَّاحَةِ", "Aktivitas: main hajlah (engklek Arab) di rumah + bandingkan engklek", "Target: anak bisa menjelaskan cara main secara singkat"]],
  [93, "Membuat pertanyaan", ["Kata: مَنْ (man), مَا (mā), أَيْنَ (aina), مَتَى (matā), لِمَاذَا", "Kalimat: مَتَى تَنَامُ؟ – أَنَامُ فِي التَّاسِعَةِ", "Aktivitas: 20 pertanyaan: tebak tokoh dengan kata tanya", "Target: anak bisa membuat pertanyaan dengan 5 kata tanya"]],
  [94, "Gadget & aman di internet", ["Kata: حَاسُوبٌ (ḥāsūb), هَاتِفٌ (hātif), كَلِمَةُ السِّرِّ", "Kalimat: لَا أُعْطِي كَلِمَةَ السِّرِّ لِأَحَدٍ", "Aktivitas: kuis aman/tidak aman di internet", "Target: anak bisa menyebut 3 aturan aman di internet"]],
  [95, "Proyek poster \"Negaraku\"", ["Kata: عَاصِمَةٌ ('āṣimah), جَزِيرَةٌ, جَاكَرْتَا, عَلَمٌ", "Kalimat: عَاصِمَةُ إِنْدُونِيسِيَا جَاكَرْتَا", "Aktivitas: buat poster Indonesia (ibu kota, makanan, bendera)", "Target: anak bisa menulis 5–6 kalimat tentang Indonesia"]],
  [96, "Review A1 + e-sertifikat A1", ["Kata: ulang kosakata A1 (sifat, lampau, negara, kata tanya)", "Kalimat: أَمْسِ ... / ... أَكْبَرُ مِنْ ... / مَتَى ...؟", "Aktivitas: presentasi poster 'Negaraku' + asesmen ringan A1", "Target: anak tuntas A1 & menerima e-sertifikat"]],
]);

// ============================================================================
// A2 — Young Explorer (9–12 tahun, 45 menit) · cerita, proyek, presentasi
// ============================================================================

const a2_1 = toSessions([
  [97, "Rencana akhir pekan (akan)", ["Kata: سَـ / سَوْفَ (sa-/saufa), غَدًا (ghadan), سَأَزُورُ", "Kalimat: سَأَذْهَبُ إِلَى الْمَتْحَفِ غَدًا", "Aktivitas: tulis agenda akhir pekan lalu ceritakan", "Target: anak bisa menyatakan rencana dengan سَـ/سَوْفَ"]],
  [98, "Prakiraan cuaca", ["Kata: دَرَجَةُ الْحَرَارَةِ, عَاصِفَةٌ, رُطُوبَةٌ", "Kalimat: سَيَكُونُ الْجَوُّ مُمْطِرًا غَدًا", "Aktivitas: jadi presenter cuaca TV untuk kota Arab", "Target: anak bisa membawakan prakiraan cuaca singkat"]],
  [99, "Membantu di rumah", ["Kata: أُرَتِّبُ (urattibu), أَغْسِلُ الصُّحُونَ, أُسَاعِدُ", "Kalimat: أُسَاعِدُ أُمِّي فِي الْمَطْبَخِ", "Aktivitas: tabel tugas rumah mingguan + laporan lisan", "Target: anak bisa menceritakan tugas rumahnya"]],
  [100, "Aturan rumah & sekolah (harus/tidak boleh)", ["Kata: يَجِبُ (yajibu), مَمْنُوعٌ (mamnū'), لَا تَـ...", "Kalimat: يَجِبُ أَنْ نَحْتَرِمَ الْمُعَلِّمَ", "Aktivitas: buat papan aturan kelas dengan ikon & teks Arab", "Target: anak bisa menulis aturan dengan يَجِبُ/مَمْنُوعٌ"]],
  [101, "Kebiasaan sehat", ["Kata: صِحَّةٌ (ṣiḥḥah), خُضْرَوَاتٌ, نَوْمٌ, رِيَاضَةٌ", "Kalimat: أَشْرَبُ الْمَاءَ كُلَّ يَوْمٍ", "Aktivitas: jurnal kebiasaan sehat 3 hari", "Target: anak bisa menjelaskan kebiasaan sehatnya"]],
  [102, "Resep sederhana (instruksi)", ["Kata: اِخْلِطْ (ikhliṭ), قَطِّعْ (qaṭṭi'), أَضِفْ (aḍif)", "Kalimat: قَطِّعِ الْخِيَارَ ثُمَّ أَضِفِ الْمِلْحَ", "Aktivitas: buat salad/selai kurma sederhana bersama di depan kamera", "Target: anak bisa memberi instruksi resep berurutan"]],
  [103, "Belanja baju (ukuran, mencoba)", ["Kata: مَقَاسٌ (maqās), كَبِيرٌ جِدًّا, أُجَرِّبُ", "Kalimat: هَلْ أَسْتَطِيعُ أَنْ أُجَرِّبَهُ؟", "Aktivitas: roleplay toko baju dengan ukuran & warna", "Target: anak bisa bertanya ukuran & minta mencoba"]],
  [104, "Waktu aku kecil", ["Kata: كُنْتُ (kuntu), عِنْدَمَا كُنْتُ صَغِيرًا, أُحِبُّ", "Kalimat: عِنْدَمَا كُنْتُ صَغِيرًا كُنْتُ أُحِبُّ الدُّمَى", "Aktivitas: ceritakan foto masa kecil", "Target: anak bisa bercerita tentang masa kecil dengan كَانَ"]],
  [105, "Hewan langka", ["Kata: اَلْمَهَا الْعَرَبِيُّ, نَادِرٌ (nādir), نَمِرٌ", "Kalimat: اَلْمَهَا الْعَرَبِيُّ حَيَوَانٌ نَادِرٌ", "Aktivitas: kartu fakta oryx Arab & orangutan Indonesia", "Target: anak bisa menulis kartu fakta hewan langka"]],
  [106, "Membaca peta", ["Kata: خَرِيطَةٌ (kharīṭah), شَمَالٌ, جَنُوبٌ, شَرْقٌ, غَرْبٌ", "Kalimat: اَلْمَدِينَةُ شَمَالَ مَكَّةَ = Madinah di utara Mekah", "Aktivitas: cari kota di peta Jazirah Arab dengan arah mata angin", "Target: anak bisa membaca peta dengan 4 arah"]],
  [107, "Pesan/email ke teman", ["Kata: رِسَالَةٌ (risālah), عَزِيزِي (azīzī), مَعَ السَّلَامَةِ", "Kalimat: عَزِيزِي أَحْمَدُ، كَيْفَ حَالُكَ؟", "Aktivitas: tulis email ke sahabat pena imajiner di Mesir", "Target: anak bisa menulis pesan 5–6 kalimat"]],
  [108, "Perasaan & alasan (karena)", ["Kata: غَاضِبٌ (ghāḍib), خَائِفٌ (khā'if), لِأَنَّ", "Kalimat: أَنَا سَعِيدٌ لِأَنَّ الْيَوْمَ عُطْلَةٌ", "Aktivitas: roda perasaan: putar & beri alasan", "Target: anak bisa menyatakan perasaan + alasan"]],
  [109, "Cerita bergambar panjang", ["Kata: فِي الْبِدَايَةِ, ثُمَّ, فَجْأَةً (faj'atan)", "Kalimat: فَجْأَةً سَمِعَ الْوَلَدُ صَوْتًا", "Aktivitas: susun 6 gambar acak lalu ceritakan", "Target: anak bisa menceritakan alur cerita bergambar"]],
  [110, "Libur sekolah", ["Kata: إِجَازَةٌ (ijāzah), مُخَيَّمٌ (mukhayyam), قَرْيَةٌ", "Kalimat: فِي الْإِجَازَةِ سَأَزُورُ قَرْيَةَ جَدِّي", "Aktivitas: bandingkan libur sekolah Indonesia & negara Arab", "Target: anak bisa merencanakan & menceritakan liburan"]],
  [111, "Lomba & olahraga", ["Kata: سِبَاقٌ (sibāq), فَازَ (fāza), فَرِيقٌ, مِيدَالِيَةٌ", "Kalimat: فَازَ فَرِيقُنَا فِي السِّبَاقِ", "Aktivitas: komentator mini: siarkan lomba lari unta/sepak bola", "Target: anak bisa melaporkan hasil lomba"]],
  [112, "Review + presentasi \"Hari Terbaikku\"", ["Kata: ulang kosakata A2.1 (rencana, aturan, perasaan)", "Kalimat: كَانَ أَفْضَلُ يَوْمٍ ... لِأَنَّ ...", "Aktivitas: presentasi 'Hari Terbaikku' dengan foto/gambar", "Target: anak bisa presentasi 8–10 kalimat berurutan"]],
]);

const a2_2 = toSessions([
  [113, "Negara & benua", ["Kata: قَارَّةٌ (qārrah), آسِيَا, إِفْرِيقِيَا, أُورُوبَّا", "Kalimat: مِصْرُ فِي قَارَّةِ إِفْرِيقِيَا", "Aktivitas: puzzle peta dunia: tempel negara Arab ke benuanya", "Target: anak bisa menyebut negara Arab di Asia & Afrika"]],
  [114, "Kota besar di negara Arab", ["Kata: مَكَّةُ, اَلْمَدِينَةُ, اَلْقَاهِرَةُ, دُبَيُّ", "Kalimat: فِي دُبَيَّ بُرْجُ خَلِيفَةَ، أَعْلَى بُرْجٍ", "Aktivitas: tur virtual Mekah, Madinah, Kairo, Dubai lewat foto", "Target: anak bisa menyebut 1 fakta tiap kota"]],
  [115, "Perjalanan: bandara & kereta", ["Kata: مَطَارٌ (maṭār), جَوَازُ سَفَرٍ, قِطَارٌ, تَذْكِرَةٌ", "Kalimat: أَيْنَ بَوَّابَةُ الرِّحْلَةِ؟ = di mana gerbangnya?", "Aktivitas: roleplay check-in bandara dengan tiket buatan sendiri", "Target: anak bisa bertanya di bandara/stasiun"]],
  [116, "Menginap di hotel", ["Kata: فُنْدُقٌ (funduq), غُرْفَةٌ, مِفْتَاحٌ (miftāḥ)", "Kalimat: عِنْدِي حَجْزٌ بِاسْمِ ... = saya ada pesanan atas nama", "Aktivitas: roleplay resepsionis hotel bergantian", "Target: anak bisa check-in & meminta bantuan"]],
  [117, "Siap-siap bepergian", ["Kata: حَقِيبَةُ سَفَرٍ, نَظَّارَةٌ, فُرْشَاةُ أَسْنَانٍ", "Kalimat: يَجِبُ أَنْ آخُذَ ... = aku harus bawa ...", "Aktivitas: checklist koper Arab untuk perjalanan ke gurun", "Target: anak bisa membuat daftar barang bawaan"]],
  [118, "Tokoh terkenal", ["Kata: عَالِمٌ ('ālim), اِبْنُ بَطُّوطَةَ, رَحَّالَةٌ, وُلِدَ", "Kalimat: سَافَرَ اِبْنُ بَطُّوطَةَ إِلَى إِنْدُونِيسِيَا", "Aktivitas: kartu biografi penjelajah Ibnu Battuta (singgah di Samudra Pasai)", "Target: anak bisa menceritakan 4 fakta tokoh"]],
  [119, "Penemuan & teknologi", ["Kata: اِخْتِرَاعٌ (ikhtirā'), اَلْجَزَرِيُّ, آلَةٌ, رُوبُوتٌ", "Kalimat: اِخْتَرَعَ الْجَزَرِيُّ سَاعَةَ الْفِيلِ", "Aktivitas: gambar penemuan impian + jelaskan fungsinya", "Target: anak bisa menjelaskan penemuan sederhana"]],
  [120, "Luar angkasa", ["Kata: كَوْكَبٌ (kaukab), صَارُوخٌ, رَائِدُ فَضَاءٍ, اَلْمِرِّيخُ", "Kalimat: اَلْمِرِّيخُ كَوْكَبٌ أَحْمَرُ", "Aktivitas: tahu misi Mars UEA 'Hope' (al-Amal) + gambar roket", "Target: anak bisa menyebut planet & 2 fakta antariksa"]],
  [121, "Dinosaurus", ["Kata: دِينَاصُورٌ, ضَخْمٌ (ḍakhm), عَاشَ ('āsya), أَسْنَانٌ", "Kalimat: عَاشَ الدِّينَاصُورُ قَبْلَ مَلَايِينِ السِّنِينَ", "Aktivitas: buat kartu dinosaurus dengan ukuran & makanannya", "Target: anak bisa mendeskripsikan dinosaurus dalam lampau"]],
  [122, "Laut & ekosistem", ["Kata: اَلْبَحْرُ الْأَحْمَرُ, مَرْجَانٌ (marjān), دُلْفِينٌ", "Kalimat: فِي الْبَحْرِ الْأَحْمَرِ مَرْجَانٌ جَمِيلٌ", "Aktivitas: rantai makanan laut dari kartu gambar", "Target: anak bisa menjelaskan ekosistem laut sederhana"]],
  [123, "Cuaca ekstrem & tetap aman", ["Kata: عَاصِفَةٌ رَمْلِيَّةٌ, فَيَضَانٌ, زِلْزَالٌ", "Kalimat: عِنْدَ الْعَاصِفَةِ نَبْقَى فِي الْبَيْتِ", "Aktivitas: poster tips aman badai pasir & banjir", "Target: anak bisa memberi 3 tips keselamatan"]],
  [124, "Paling… (superlatif)", ["Kata: أَكْبَرُ (akbar), أَطْوَلُ, أَعْلَى, أَسْرَعُ", "Kalimat: اَلنِّيلُ أَطْوَلُ نَهْرٍ فِي إِفْرِيقِيَا", "Aktivitas: kuis rekor dunia 'paling' bergantian", "Target: anak bisa membuat kalimat superlatif"]],
  [125, "Membaca artikel anak", ["Kata: مَقَالَةٌ (maqālah), عُنْوَانٌ, فِكْرَةٌ رَئِيسِيَّةٌ", "Kalimat: اَلْفِكْرَةُ الرَّئِيسِيَّةُ هِيَ ...", "Aktivitas: baca artikel anak tentang unta + temukan ide pokok", "Target: anak bisa menemukan ide pokok bacaan pendek"]],
  [126, "Diari perjalanan", ["Kata: يَوْمِيَّاتٌ (yaumiyyāt), زُرْتُ, اِسْتَمْتَعْتُ", "Kalimat: اَلْيَوْمَ زُرْتُ الْأَهْرَامَ وَاسْتَمْتَعْتُ", "Aktivitas: tulis diari 3 hari perjalanan imajiner ke Mesir", "Target: anak bisa menulis diari perjalanan berurutan"]],
  [127, "Kuis dunia", ["Kata: سُؤَالٌ (su'āl), جَوَابٌ, صَحِيحٌ, خَطَأٌ", "Kalimat: مَا عَاصِمَةُ الْأُرْدُنِّ؟ – عَمَّانُ", "Aktivitas: game show kuis negara Arab dengan poin & bel", "Target: anak bisa bertanya & menjawab fakta dunia"]],
  [128, "Review + presentasi negara", ["Kata: ulang kosakata A2.2 (perjalanan, kota, superlatif)", "Kalimat: سَأُحَدِّثُكُمْ عَنْ ... = aku akan bercerita tentang ...", "Aktivitas: presentasi 1 negara Arab pilihan dengan slide", "Target: anak bisa presentasi negara 10 kalimat + tanya jawab"]],
]);

const a2_3 = toSessions([
  [129, "Menggambar & kerajinan", ["Kata: خَطٌّ عَرَبِيٌّ (khaṭṭ), وَرَقٌ, مِقَصٌّ, لَوْنٌ", "Kalimat: أَكْتُبُ اسْمِي بِالْخَطِّ الْعَرَبِيِّ", "Aktivitas: kaligrafi nama sendiri dengan spidol pipih", "Target: anak bisa menjelaskan langkah membuat karya"]],
  [130, "Alat musik", ["Kata: عُودٌ ('ūd), طَبْلَةٌ (ṭablah), نَايٌ (nāy), دُفٌّ", "Kalimat: أَعْزِفُ عَلَى الدُّفِّ = aku memainkan rebana", "Aktivitas: dengar bunyi oud & darbuka, buat rebana dari toples", "Target: anak bisa menyebut 3 alat musik Arab"]],
  [131, "Ulasan film sederhana", ["Kata: قِصَّةٌ, مُمْتِعٌ (mumti'), مُمِلٌّ (mumill), نُجُومٌ", "Kalimat: اَلْفِيلْمُ مُمْتِعٌ، أُعْطِيهِ أَرْبَعَ نُجُومٍ", "Aktivitas: tulis ulasan film keluarga + rating bintang", "Target: anak bisa menulis ulasan 4–5 kalimat"]],
  [132, "Buku favorit", ["Kata: كَاتِبٌ (kātib), شَخْصِيَّةٌ, صَفْحَةٌ, نِهَايَةٌ", "Kalimat: كِتَابِي الْمُفَضَّلُ ... لِأَنَّ ...", "Aktivitas: book talk: tunjukkan buku & ceritakan isinya", "Target: anak bisa merekomendasikan buku"]],
  [133, "Membuat komik", ["Kata: قِصَّةٌ مُصَوَّرَةٌ, فُقَّاعَةُ كَلَامٍ, بَطَلٌ", "Kalimat: قَالَ الْبَطَلُ: \"هَيَّا!\"", "Aktivitas: komik 4 panel dengan balon kata kanan-ke-kiri", "Target: anak bisa menulis dialog komik pendek"]],
  [134, "Lelucon & tebak-tebakan", ["Kata: نُكْتَةٌ (nuktah), لُغْزٌ (lughz), أَضْحَكُ", "Kalimat: مَا هُوَ الشَّيْءُ الَّذِي ...؟ = apakah benda yang ...?", "Aktivitas: tebak-tebakan anak Arab klasik (fawazir) bergantian", "Target: anak bisa menyampaikan 1 teka-teki"]],
  [135, "Pesta & perayaan", ["Kata: زِينَةٌ (zīnah), هَدِيَّةٌ (hadiyyah), بَالُونٌ", "Kalimat: نُزَيِّنُ الْبَيْتَ لِلْعِيدِ", "Aktivitas: rencanakan pesta Id: dekorasi, makanan, hadiah", "Target: anak bisa merencanakan pesta dalam bahasa Arab"]],
  [136, "Mengundang & menolak dengan sopan", ["Kata: لِلْأَسَفِ (lil-asaf), مَشْغُولٌ, بِكُلِّ سُرُورٍ", "Kalimat: شُكْرًا، لٰكِنْ لِلْأَسَفِ أَنَا مَشْغُولٌ", "Aktivitas: roleplay telepon: undang, terima, tolak", "Target: anak bisa menerima & menolak undangan sopan"]],
  [137, "Memberi saran", ["Kata: أَنْصَحُكَ (anṣaḥuka), يَجِبُ, مِنَ الْأَفْضَلِ", "Kalimat: أَنْصَحُكَ أَنْ تَنَامَ مُبَكِّرًا", "Aktivitas: kolom 'tanya kakak': beri saran untuk masalah teman", "Target: anak bisa memberi saran sederhana"]],
  [138, "Menurutku… (pendapat)", ["Kata: فِي رَأْيِي (fī ra'yī), أُوَافِقُ, لَا أُوَافِقُ", "Kalimat: فِي رَأْيِي الْقِطَطُ أَفْضَلُ مِنَ الْكِلَابِ", "Aktivitas: setuju/tidak setuju dengan pernyataan lucu", "Target: anak bisa menyampaikan pendapat + alasan"]],
  [139, "Teka-teki & logika", ["Kata: حَلٌّ (ḥall), فَكِّرْ (fakkir), لِأَنَّ, إِذَنْ", "Kalimat: اَلْحَلُّ هُوَ ... لِأَنَّ ...", "Aktivitas: teka-teki logika & sudoku angka Arab ١–٤", "Target: anak bisa menjelaskan cara menyelesaikan teka-teki"]],
  [140, "Menulis naskah drama pendek", ["Kata: مَسْرَحِيَّةٌ (masraḥiyyah), مَشْهَدٌ, حِوَارٌ", "Kalimat: اَلْمَشْهَدُ الْأَوَّلُ: فِي السُّوقِ", "Aktivitas: tulis naskah 1 adegan 'Juha dan keledainya' versi anak", "Target: anak bisa menulis dialog drama 8–10 baris"]],
  [141, "Latihan drama", ["Kata: دَوْرٌ (daur), صَوْتٌ عَالٍ, تَعْبِيرٌ", "Kalimat: أَنَا أَلْعَبُ دَوْرَ جُحَا = aku memerankan Juha", "Aktivitas: latihan baca naskah dengan intonasi & ekspresi", "Target: anak bisa membaca naskah lancar & ekspresif"]],
  [142, "Pentas drama", ["Kata: جُمْهُورٌ (jumhūr), تَصْفِيقٌ, سِتَارَةٌ", "Kalimat: شُكْرًا لِلْمُشَاهَدَةِ! = terima kasih sudah menonton!", "Aktivitas: pentas drama via Zoom dengan kostum sederhana, keluarga menonton", "Target: anak bisa membawakan drama pendek"]],
  [143, "Puisi pendek", ["Kata: قَصِيدَةٌ (qaṣīdah), قَافِيَةٌ (qāfiyah), بَيْتٌ", "Kalimat: أُمِّي أُمِّي يَا نُورِي ... (contoh bait berima)", "Aktivitas: tulis puisi 4 baris berima untuk ibu/ayah", "Target: anak bisa membaca & menulis puisi pendek"]],
  [144, "Review", ["Kata: ulang kosakata A2.3 (seni, pendapat, saran, drama)", "Kalimat: فِي رَأْيِي ... / أَنْصَحُكَ ... / لِلْأَسَفِ ...", "Aktivitas: kuis campuran + tampilkan karya terbaik A2.3", "Target: anak bisa memakai ungkapan pendapat & saran"]],
]);

const a2_4 = toSessions([
  [145, "Daur ulang", ["Kata: إِعَادَةُ التَّدْوِيرِ, بِلَاسْتِيكٌ, زُجَاجَةٌ", "Kalimat: نَسْتَطِيعُ أَنْ نَصْنَعَ ... مِنَ الزُّجَاجَةِ", "Aktivitas: kerajinan pot dari botol bekas + jelaskan langkah", "Target: anak bisa menjelaskan cara daur ulang"]],
  [146, "Gaya hidup sehat", ["Kata: نِظَامٌ غِذَائِيٌّ, سُكَّرٌ, نَشِيطٌ (nasyīṭ)", "Kalimat: يَجِبُ أَنْ نَأْكُلَ قَلِيلًا مِنَ السُّكَّرِ", "Aktivitas: rancang piring makan sehat seminggu", "Target: anak bisa memberi tips hidup sehat"]],
  [147, "Uang saku & menabung", ["Kata: مَصْرُوفٌ (maṣrūf), أُوَفِّرُ (uwaffiru), حَصَّالَةٌ", "Kalimat: أُوَفِّرُ نِصْفَ مَصْرُوفِي لِأَشْتَرِيَ ...", "Aktivitas: rencana tabungan 4 minggu + hitung", "Target: anak bisa menjelaskan rencana menabung"]],
  [148, "Bijak di internet", ["Kata: مَعْلُومَاتٌ شَخْصِيَّةٌ, غَرِيبٌ, أُخْبِرُ", "Kalimat: إِذَا رَأَيْتُ شَيْئًا سَيِّئًا أُخْبِرُ أَبِي", "Aktivitas: skenario: apa yang kamu lakukan jika…?", "Target: anak bisa menjelaskan sikap aman di internet"]],
  [149, "Wawancara cita-cita", ["Kata: مِهْنَةٌ (mihnah), لِمَاذَا, حُلْمٌ (ḥulm)", "Kalimat: مَا حُلْمُكَ؟ – حُلْمِي أَنْ أَكُونَ ...", "Aktivitas: wawancarai anggota keluarga tentang pekerjaannya", "Target: anak bisa melakukan & melaporkan wawancara"]],
  [150, "Sekolah di negara Arab", ["Kata: زِيٌّ مَدْرَسِيٌّ, طَابُورٌ, فُسْحَةٌ (fusḥah)", "Kalimat: عُطْلَتُنَا يَوْمَ الْأَحَدِ وَعُطْلَتُهُمْ يَوْمَ الْجُمُعَةِ", "Aktivitas: bandingkan hari sekolah anak Mesir/Saudi dan Indonesia", "Target: anak bisa membandingkan dua sistem sekolah"]],
  [151, "Video call dengan teman", ["Kata: مُكَالَمَةٌ (mukālamah), أَسْمَعُكَ, اَلصَّوْتُ", "Kalimat: هَلْ تَسْمَعُنِي؟ – نَعَمْ، أَسْمَعُكَ جَيِّدًا", "Aktivitas: simulasi video call: sapa, cerita, pamit", "Target: anak bisa membuka & menutup percakapan video call"]],
  [152, "Berita anak", ["Kata: خَبَرٌ (khabar), مُذِيعٌ (mudzī'), حَدَثَ (ḥadatsa)", "Kalimat: حَدَثَ الْيَوْمَ فِي مَدْرَسَتِي ...", "Aktivitas: jadi penyiar berita: laporkan kejadian di rumah/sekolah", "Target: anak bisa melaporkan berita singkat"]],
  [153, "Bercerita urut (pertama, lalu, akhirnya)", ["Kata: أَوَّلًا (awwalan), بَعْدَ ذٰلِكَ, أَخِيرًا", "Kalimat: أَوَّلًا ... ثُمَّ ... وَأَخِيرًا ...", "Aktivitas: ceritakan ulang dongeng Juha dengan penanda urutan", "Target: anak bisa bercerita runtut dengan penanda urutan"]],
  [154, "Menulis cerita pendek", ["Kata: بِدَايَةٌ, مُشْكِلَةٌ (musykilah), نِهَايَةٌ", "Kalimat: كَانَ يَا مَا كَانَ ... وَفِي النِّهَايَةِ ...", "Aktivitas: tulis cerita 10–12 kalimat dengan awal-masalah-akhir", "Target: anak bisa menulis cerita pendek utuh"]],
  [155, "Debat mini", ["Kata: أُؤَيِّدُ (u'ayyidu), أُعَارِضُ (u'āriḍu), دَلِيلٌ", "Kalimat: أُعَارِضُ لِأَنَّ ... = aku tidak setuju karena ...", "Aktivitas: debat 'Sekolah libur 3 hari seminggu?' pro & kontra", "Target: anak bisa menyampaikan 2 argumen + alasan"]],
  [156, "Asesmen akhir 1/2", ["Kata: قِرَاءَةٌ (qirā'ah), اِسْتِمَاعٌ (istimā')", "Kalimat: اِقْرَأِ النَّصَّ وَأَجِبْ = bacalah teks lalu jawab", "Aktivitas: asesmen Linguo: membaca & menyimak teks pendek", "Target: anak bisa menyelesaikan bagian membaca & menyimak"]],
  [157, "Asesmen akhir 2/2", ["Kata: مُحَادَثَةٌ (muḥādatsah), كِتَابَةٌ (kitābah)", "Kalimat: اُكْتُبْ عَنْ ... / تَحَدَّثْ عَنْ ...", "Aktivitas: asesmen Linguo: bicara (wawancara) & menulis paragraf", "Target: anak bisa menyelesaikan bagian bicara & menulis"]],
  [158, "Proyek akhir: persiapan", ["Kata: مَشْرُوعٌ (masyrū'), عَرْضٌ ('arḍ), صُوَرٌ", "Kalimat: مَوْضُوعُ مَشْرُوعِي هُوَ ...", "Aktivitas: pilih topik (mis. 'Kota Arab impianku') + susun slide", "Target: anak bisa menyiapkan kerangka presentasi"]],
  [159, "Presentasi proyek akhir", ["Kata: شُكْرًا لِاسْتِمَاعِكُمْ, أَسْئِلَةٌ, خُلَاصَةٌ", "Kalimat: فِي الْخُلَاصَةِ ... هَلْ عِنْدَكُمْ أَسْئِلَةٌ؟", "Aktivitas: presentasi 3–5 menit di depan keluarga via Zoom", "Target: anak bisa presentasi & menjawab pertanyaan"]],
  [160, "Wisuda Young Explorer + rekomendasi lanjut", ["Kata: تَخَرُّجٌ (takharruj), شَهَادَةٌ (syahādah), مُبَارَكٌ!", "Kalimat: أَلْفُ مَبْرُوكٍ! = selamat seribu kali!", "Aktivitas: wisuda + sertifikat + rekomendasi lanjut A2 → B1 dewasa", "Target: anak tuntas A2 & siap ke jalur dewasa"]],
]);

const kids: KidsCurriculum = {
  slug: "arabic",
  overview:
    "Kelas Bahasa Arab Anak Linguo mengajarkan bahasa Arab Fusha (MSA) untuk percakapan sehari-hari lewat lagu, gerak, cerita, dan proyek — bukan kelas agama. Anak yang sudah kenal huruf hijaiyah dari mengaji akan diajak naik ke membaca kata dan kalimat bermakna.",
  exams:
    "Belum ada ujian anak internasional baku; kemajuan dinilai lewat asesmen Linguo per level (setara CEFR Pre-A1 → A2)",
  scriptNote:
    "Huruf hijaiyah ditulis kanan-ke-kiri dan semua kata diberi harakat; Pre-A1 lisan, baca-tulis kata mulai A1.1.",
  levels: [
    {
      code: "Pre-A1",
      tier: "Little Learner",
      age: "5–8 tahun",
      duration: "30 menit/sesi",
      name: "Little Learner",
      description:
        "Anak mengenal bunyi dan kosakata Arab sehari-hari lewat lagu, gerak, flashcard, dan permainan. Fokus lisan, hampir tanpa baca-tulis.",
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
      name: "Young Explorer A1",
      description:
        "Anak mulai membaca dan menulis kata Arab bersambung, membuat kalimat lengkap tentang diri dan sekitarnya, serta mengenal mudzakkar/muannats (ة) secara sederhana.",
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
      name: "Young Explorer A2",
      description:
        "Anak bercerita, menulis pesan dan cerita pendek, berpresentasi, dan mengenal budaya dunia Arab. Ditutup asesmen akhir dan proyek sebelum lanjut ke jalur dewasa.",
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
