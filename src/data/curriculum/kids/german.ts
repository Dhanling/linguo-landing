// [silabus-kids-v1] Silabus Kelas Anak — Bahasa Jerman (Deutsch für Kinder).
// Trik visual artikel: der = biru, die = merah, das = hijau (mulai Pre-A1.2).
// Kasus Akkusativ/Dativ baru dikenalkan sederhana di A1.3/A2.
import type { SessionPreview } from "../types";
import type { KidsCurriculum } from "./types";

type Raw = [number, string, string[]];

const toSessions = (raw: Raw[]): SessionPreview[] =>
  raw.map(([number, title, topics]) => ({ number, title, topics }));

// ============================================================================
// Pre-A1 — Little Learner (5–8 tahun, 30 menit) — lisan, lagu & gerak
// ============================================================================

const pre1 = toSessions([
  [1, "Halo! Salam & nama", ["Kata: Hallo, Tschüss, der Name, ich, du", "Kalimat: Ich heiße Dina. — Wie heißt du?", "Aktivitas: lagu sapaan + lempar bola sebut nama", "Target: anak bisa menyapa & menyebut namanya"]],
  [2, "Apa kabar? Perasaan", ["Kata: gut, schlecht, froh, traurig, müde", "Kalimat: Wie geht's? — Mir geht's gut!", "Aktivitas: kartu wajah emosi + tirukan ekspresi di kamera", "Target: anak bisa menjawab kabar & menyebut perasaan"]],
  [3, "Warna", ["Kata: rot, blau, gelb, grün, orange, schwarz, weiß", "Kalimat: Was ist rot? — Der Apfel ist rot.", "Aktivitas: game \"Ich sehe was, was du nicht siehst\" berburu warna", "Target: anak bisa menyebut 7 warna dasar"]],
  [4, "Angka 1–5", ["Kata: eins, zwei, drei, vier, fünf", "Kalimat: Wie viele? — Drei!", "Aktivitas: lagu hitung jari + tunjukkan jari di kamera", "Target: anak bisa berhitung 1–5"]],
  [5, "Angka 6–10", ["Kata: sechs, sieben, acht, neun, zehn", "Kalimat: Ich zähle bis zehn!", "Aktivitas: lompat & tepuk sambil berhitung sampai zehn", "Target: anak bisa berhitung 1–10"]],
  [6, "Bentuk", ["Kata: der Kreis, das Dreieck, das Quadrat, der Stern, das Herz", "Kalimat: Das ist ein Kreis.", "Aktivitas: cari bentuk di kamar + gambar monster dari bentuk", "Target: anak bisa menyebut 5 bentuk"]],
  [7, "Anggota tubuh (kepala, wajah)", ["Kata: der Kopf, das Auge, die Nase, der Mund, das Ohr, die Haare", "Kalimat: Das ist meine Nase.", "Aktivitas: game \"Zeig mir deine Nase!\" tunjuk cepat", "Target: anak bisa menunjuk & menyebut bagian wajah"]],
  [8, "Anggota tubuh (tangan, kaki)", ["Kata: die Hand, der Arm, das Bein, der Fuß, die Schulter, das Knie", "Kalimat: Kopf, Schulter, Knie und Fuß!", "Aktivitas: lagu \"Kopf, Schulter, Knie und Fuß\" + gerak makin cepat", "Target: anak bisa menyebut bagian tubuh sambil bergerak"]],
  [9, "Keluargaku", ["Kata: die Mama, der Papa, die Oma, der Opa, der Bruder, die Schwester", "Kalimat: Das ist meine Mama.", "Aktivitas: tunjukkan foto keluarga di kamera + boneka jari", "Target: anak bisa mengenalkan anggota keluarga"]],
  [10, "Hewan peliharaan", ["Kata: der Hund, die Katze, der Fisch, der Vogel, das Kaninchen", "Kalimat: Ich habe eine Katze. — Miau!", "Aktivitas: tebak suara hewan (Wau wau!) + tirukan geraknya", "Target: anak bisa menyebut hewan peliharaan"]],
  [11, "Mainanku", ["Kata: der Ball, die Puppe, der Teddy, das Auto, der Baustein", "Kalimat: Das ist mein Ball.", "Aktivitas: tebak mainan dari kantong misteri + pamer di kamera", "Target: anak bisa menyebut & menunjukkan mainannya"]],
  [12, "Di kelas (pensil, buku, tas)", ["Kata: der Stift, das Buch, die Tasche, das Heft, die Schere", "Kalimat: Hast du einen Stift? — Ja!", "Aktivitas: game \"Hol mal…!\" ambil benda di meja secepatnya", "Target: anak bisa menyebut alat sekolah"]],
  [13, "Instruksi kelas (duduk, berdiri, dengar)", ["Kata: aufstehen, hinsetzen, hören, schauen, klatschen, springen", "Kalimat: Steh auf! Setz dich! Hör zu!", "Aktivitas: game \"Simon sagt\" dengan perintah gerak", "Target: anak bisa mengikuti instruksi kelas"]],
  [14, "Buah", ["Kata: der Apfel, die Banane, die Birne, die Erdbeere, die Traube", "Kalimat: Ich mag Äpfel. Lecker!", "Aktivitas: kotak buah misteri + mewarnai buah", "Target: anak bisa menyebut buah & bilang suka"]],
  [15, "Ulang tahun & umur", ["Kata: der Geburtstag, der Kuchen, die Kerze, das Geschenk, alt", "Kalimat: Wie alt bist du? — Ich bin sechs.", "Aktivitas: lagu tradisional \"Hoch soll er leben\" + tiup lilin pura-pura", "Target: anak bisa menyebut umurnya"]],
  [16, "Review: Show & Tell", ["Kata: ulang Farben, Zahlen, Tiere, Familie", "Kalimat: Das ist mein Teddy. Er ist braun.", "Aktivitas: Show & Tell benda favorit di depan kamera", "Target: anak bisa memperkenalkan 1 benda dengan 2 kalimat"]],
]);

const pre2 = toSessions([
  [17, "Makanan favorit", ["Kata: das Brot, die Nudeln, der Reis, die Pizza, das Ei, der Käse", "Kalimat: Ich esse gern Nudeln.", "Aktivitas: kenalan warna artikel der biru, die merah, das hijau + sortir", "Target: anak bisa menyebut makanan favorit"]],
  [18, "Minuman, suka & tidak suka", ["Kata: das Wasser, die Milch, der Saft, der Kakao, der Tee", "Kalimat: Milch? — Ja, bitte! / Nein, danke!", "Aktivitas: main kafe pura-pura + jempol atas/bawah", "Target: anak bisa menerima & menolak minuman dengan sopan"]],
  [19, "Rumahku (ruangan)", ["Kata: das Haus, die Küche, das Bad, das Wohnzimmer, der Garten", "Kalimat: Wo ist Mama? — In der Küche.", "Aktivitas: tur rumah lewat kamera + stiker warna artikel", "Target: anak bisa menyebut ruangan di rumah"]],
  [20, "Di kamarku", ["Kata: das Bett, der Tisch, der Stuhl, die Lampe, der Schrank", "Kalimat: Das ist mein Bett.", "Aktivitas: gambar kamar impian, warnai benda sesuai der/die/das", "Target: anak bisa menyebut benda di kamarnya"]],
  [21, "Pakaian", ["Kata: die Hose, das T-Shirt, der Rock, die Jacke, die Mütze", "Kalimat: Das ist meine Jacke.", "Aktivitas: lomba pakai baju cepat sesuai perintah", "Target: anak bisa menyebut pakaian sehari-hari"]],
  [22, "Cuaca", ["Kata: die Sonne, der Regen, der Wind, der Schnee, die Wolke", "Kalimat: Wie ist das Wetter? — Es regnet.", "Aktivitas: lagu cuaca buatan pengajar + gerak hujan & angin", "Target: anak bisa menyebut cuaca hari ini"]],
  [23, "Hewan di kebun binatang", ["Kata: der Löwe, der Elefant, der Affe, die Giraffe, das Zebra", "Kalimat: Der Elefant ist groß.", "Aktivitas: jalan-jalan Zoo virtual + tirukan gerak hewan", "Target: anak bisa menyebut hewan kebun binatang"]],
  [24, "Hewan di peternakan & suaranya", ["Kata: die Kuh, das Schwein, das Pferd, das Schaf, die Ente, der Hahn", "Kalimat: Die Kuh macht „Muh“. Der Hahn macht „Kikeriki“!", "Aktivitas: lagu \"Alle meine Entchen\" + tebak suara hewan", "Target: anak bisa menyebut hewan ternak & suaranya"]],
  [25, "Angka 11–20", ["Kata: elf, zwölf, dreizehn, fünfzehn, achtzehn, zwanzig", "Kalimat: Ich habe zwölf Stifte.", "Aktivitas: hitung benda di rumah + bingo angka", "Target: anak bisa berhitung sampai 20"]],
  [26, "Besar-kecil, banyak-sedikit", ["Kata: groß, klein, viel, wenig, lang, kurz", "Kalimat: Der Elefant ist groß. Die Maus ist klein.", "Aktivitas: sortir mainan besar/kecil di depan kamera", "Target: anak bisa membedakan ukuran & jumlah"]],
  [27, "Aku bisa lari, lompat, berenang", ["Kata: laufen, springen, schwimmen, tanzen, klettern, fliegen", "Kalimat: Ich kann springen! — Kannst du fliegen?", "Aktivitas: gerak TPR + tebak gaya hewan", "Target: anak bisa bilang apa yang ia bisa lakukan"]],
  [28, "Kendaraan", ["Kata: das Auto, der Bus, der Zug, das Fahrrad, das Flugzeug", "Kalimat: Der Zug macht „Tschu-tschu“!", "Aktivitas: lagu \"Die Räder vom Bus\" + gerak kendaraan", "Target: anak bisa menyebut kendaraan"]],
  [29, "Di mana? (atas, bawah, dalam)", ["Kata: auf, unter, in, neben, hinter", "Kalimat: Wo ist die Katze? — Unter dem Tisch.", "Aktivitas: petak umpet boneka, anak tebak posisinya", "Target: anak bisa menjawab Wo? dengan kata posisi"]],
  [30, "Hari dalam seminggu", ["Kata: Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag", "Kalimat: Heute ist Montag. (semua hari = der, biru!)", "Aktivitas: lagu hari buatan pengajar + kalender putar", "Target: anak bisa menyebut 7 hari berurutan"]],
  [31, "Rutinitas pagi & waktu makan", ["Kata: aufstehen, Zähne putzen, waschen, das Frühstück, das Mittagessen", "Kalimat: Guten Morgen! Ich putze meine Zähne.", "Aktivitas: pantomim rutinitas + urutkan kartu gambar", "Target: anak bisa menceritakan rutinitas pagi"]],
  [32, "Review: cerita bergambar", ["Kata: ulang Tiere, Haus, Wetter, Fahrzeuge", "Kalimat: Die Katze ist im Haus. Es regnet.", "Aktivitas: cerita bergambar, anak tunjuk & sebut + sortir der/die/das", "Target: anak bisa menyebut isi gambar dengan kalimat pendek"]],
]);

const pre3 = toSessions([
  [33, "Taman bermain", ["Kata: die Rutsche, die Schaukel, der Sandkasten, rutschen, schaukeln", "Kalimat: Ich rutsche gern!", "Aktivitas: pantomim permainan taman + lagu buatan pengajar", "Target: anak bisa menyebut permainan di taman"]],
  [34, "Sekolah & temanku", ["Kata: die Schule, der Freund, die Freundin, die Lehrerin, spielen", "Kalimat: Das ist mein Freund Ben.", "Aktivitas: gambar teman + kenalkan ke pengajar", "Target: anak bisa mengenalkan temannya"]],
  [35, "Pekerjaan (dokter, guru, polisi)", ["Kata: der Arzt, die Lehrerin, der Polizist, der Koch, der Bauer", "Kalimat: Wer bin ich? — Du bist Arzt!", "Aktivitas: tebak profesi dari kostum & pantomim", "Target: anak bisa menyebut 5 pekerjaan"]],
  [36, "Laut & hewan laut", ["Kata: das Meer, der Fisch, der Hai, der Wal, die Krabbe, der Seestern", "Kalimat: Der Wal ist sehr groß.", "Aktivitas: berenang seperti ikan + gambar akuarium", "Target: anak bisa menyebut hewan laut"]],
  [37, "Alam: matahari, bulan, bintang", ["Kata: die Sonne, der Mond, der Stern, der Himmel, der Tag, die Nacht", "Kalimat: Der Mond ist am Himmel. Gute Nacht!", "Aktivitas: lagu \"Weißt du, wie viel Sternlein stehen\" + gambar langit", "Target: anak bisa membedakan siang & malam"]],
  [38, "Sayuran", ["Kata: die Karotte, die Tomate, die Gurke, die Kartoffel, der Mais", "Kalimat: Karotten? Lecker! / Igitt!", "Aktivitas: masak sup sayur pura-pura di panci mainan", "Target: anak bisa menyebut sayuran"]],
  [39, "Di toko: \"Mau ini, berapa?\"", ["Kata: der Laden, das Eis, der Euro, bitte, danke", "Kalimat: Ich möchte das, bitte. — Was kostet das?", "Aktivitas: main toko dengan uang mainan Euro", "Target: anak bisa meminta barang & bertanya harga"]],
  [40, "Hobi", ["Kata: malen, singen, tanzen, lesen, Fußball spielen", "Kalimat: Ich male gern. Und du?", "Aktivitas: tebak hobi lewat pantomim", "Target: anak bisa menyebut hobinya"]],
  [41, "Liburan & musim", ["Kata: der Frühling, der Sommer, der Herbst, der Winter, der Schnee", "Kalimat: Im Winter schneit es.", "Aktivitas: sortir gambar 4 musim + bandingkan dengan Indonesia", "Target: anak bisa menyebut 4 musim di Jerman"]],
  [42, "Hari raya di Jerman", ["Kata: die Laterne, Sankt Martin, Weihnachten, Ostern, das Osterei", "Kalimat: Frohe Weihnachten! Frohe Ostern!", "Aktivitas: buat lampion kertas + lagu \"Ich geh mit meiner Laterne\"", "Target: anak bisa bercerita soal St. Martin, Natal & Paskah"]],
  [43, "Berhitung puluhan (sampai 100)", ["Kata: zehn, zwanzig, dreißig, vierzig, fünfzig, hundert", "Kalimat: Zehn, zwanzig, dreißig… hundert!", "Aktivitas: lompat & tepuk tiap puluhan + bingo", "Target: anak bisa menyebut puluhan sampai 100"]],
  [44, "Lapar, capek, sakit", ["Kata: der Hunger, der Durst, müde, krank, der Bauch", "Kalimat: Ich habe Hunger. Mein Bauch tut weh.", "Aktivitas: pantomim kondisi tubuh + dokter-dokteran boneka", "Target: anak bisa bilang lapar, haus, capek, sakit"]],
  [45, "Sopan santun (tolong, maaf, terima kasih)", ["Kata: bitte, danke, Entschuldigung, gern geschehen", "Kalimat: Danke schön! — Bitte schön!", "Aktivitas: wayang tangan: situasi pinjam barang & minta maaf", "Target: anak bisa memakai kata sopan yang tepat"]],
  [46, "Dongeng pendek", ["Kata: das Rotkäppchen, der Wolf, die Oma, der Wald, der Korb", "Kalimat: „Oma, warum hast du so große Ohren?“", "Aktivitas: dongeng Grimm \"Rotkäppchen\" + boneka jari", "Target: anak bisa ikut mengucapkan dialog dongeng"]],
  [47, "Proyek buku \"Tentang Aku\"", ["Kata: ich, mein, gern, kann, habe", "Kalimat: Ich heiße… Ich bin… Ich mag…", "Aktivitas: buat buku mini \"Das bin ich\" (gambar + stiker)", "Target: anak bisa bercerita tentang dirinya 3–4 kalimat"]],
  [48, "Review & wisuda Little Learner", ["Kata: ulang semua tema Pre-A1", "Kalimat: Ich heiße… und ich kann Deutsch!", "Aktivitas: pentas lagu favorit + sertifikat Little Learner", "Target: anak bisa bicara & bernyanyi dengan percaya diri"]],
]);

// ============================================================================
// A1 — Young Explorer (9–12 tahun, 45 menit) — mulai baca-tulis
// ============================================================================

const a1_1 = toSessions([
  [49, "Perkenalan lengkap (nama, umur, asal)", ["Kata: der Name, das Alter, kommen aus, wohnen, Indonesien", "Kalimat: Ich komme aus Indonesien und wohne in Bandung.", "Aktivitas: tulis kartu profil \"Steckbrief\"", "Target: anak bisa memperkenalkan diri lisan & tulis"]],
  [50, "Das Alphabet + Umlaut ä ö ü & ß", ["Kata: das Alphabet, der Buchstabe, ä, ö, ü, ß (Eszett)", "Kalimat: Wie schreibt man das? — D-I-N-A.", "Aktivitas: lagu ABC + eja nama di papan tulis Zoom + latih bunyi Umlaut", "Target: anak bisa mengeja nama & membaca ä ö ü ß"]],
  [51, "Angka 1–100", ["Kata: einundzwanzig, zweiunddreißig, siebzig, neunzig, hundert", "Kalimat: 21 = einundzwanzig (satuan dulu, baru puluhan!)", "Aktivitas: bingo angka + dikte nomor telepon", "Target: anak bisa membaca & menulis angka 1–100"]],
  [52, "Keluarga & ciri fisik", ["Kata: groß, klein, die Haare, blond, braun, die Brille", "Kalimat: Mein Bruder ist groß und hat kurze Haare.", "Aktivitas: tebak anggota keluarga dari deskripsi", "Target: anak bisa mendeskripsikan anggota keluarga"]],
  [53, "Hewan: punya apa, bisa apa", ["Kata: das Fell, der Schwanz, der Flügel, schnell, haben, können", "Kalimat: Der Vogel hat Flügel. Er kann fliegen.", "Aktivitas: kuis \"Wer bin ich?\" dari kartu fakta hewan", "Target: anak bisa menulis 2 fakta tentang hewan"]],
  [54, "Mata pelajaran", ["Kata: Mathe, Deutsch, Kunst, Sport, Musik, Englisch", "Kalimat: Mein Lieblingsfach ist Kunst.", "Aktivitas: survei pelajaran favorit + diagram batang", "Target: anak bisa menyebut pelajaran favoritnya"]],
  [55, "Jadwal sekolah & hari", ["Kata: der Stundenplan, die Pause, am Montag, haben", "Kalimat: Am Montag habe ich Mathe und Sport.", "Aktivitas: isi Stundenplan sendiri dalam bahasa Jerman", "Target: anak bisa membaca & menulis jadwal sekolah"]],
  [56, "Jam berapa?", ["Kata: die Uhr, die Stunde, halb, Viertel nach, Viertel vor", "Kalimat: Wie spät ist es? — Halb acht. (= 7.30!)", "Aktivitas: jam kertas buatan sendiri + tebak jam", "Target: anak bisa menyebut jam bulat, setengah & seperempat"]],
  [57, "Rutinitas harian", ["Kata: aufstehen, frühstücken, Hausaufgaben machen, schlafen", "Kalimat: Um sieben Uhr stehe ich auf.", "Aktivitas: komik 4 panel \"Mein Tag\"", "Target: anak bisa menceritakan hari dengan jam"]],
  [58, "Sarapan & makan siang", ["Kata: das Brötchen, die Butter, das Müsli, die Marmelade, die Suppe", "Kalimat: Zum Frühstück esse ich ein Brötchen.", "Aktivitas: susun menu sarapan ala Jerman vs Indonesia", "Target: anak bisa menyebut menu makan sehari-hari"]],
  [59, "Suka & tidak suka (kalimat lengkap)", ["Kata: mögen, gern, nicht gern, lecker, toll, langweilig", "Kalimat: Ich spiele gern Fußball, aber ich lese nicht gern.", "Aktivitas: survei suka/tidak suka + tabel jempol", "Target: anak bisa membuat kalimat suka dengan aber"]],
  [60, "Di rumahku ada…", ["Kata: es gibt, das Sofa, der Fernseher, der Kühlschrank, die Treppe", "Kalimat: In meinem Haus gibt es drei Zimmer.", "Aktivitas: gambar denah rumah + label benda warna der/die/das", "Target: anak bisa mendeskripsikan rumahnya"]],
  [61, "Kata depan tempat", ["Kata: auf, unter, neben, zwischen, vor, hinter", "Kalimat: Das Buch liegt auf dem Tisch.", "Aktivitas: pengajar sembunyikan benda, anak tulis posisinya", "Target: anak bisa menulis letak benda"]],
  [62, "Pakaian & warna", ["Kata: der Pullover, das Kleid, die Jeans, die Socken, tragen", "Kalimat: Heute trage ich Jeans. Mein Pullover ist blau.", "Aktivitas: peragaan busana di depan kamera", "Target: anak bisa mendeskripsikan pakaiannya"]],
  [63, "Cuaca & musim", ["Kata: sonnig, kalt, warm, heiß, der Grad, die Jahreszeit", "Kalimat: Im Winter ist es in Deutschland kalt.", "Aktivitas: bandingkan cuaca Berlin & Jakarta hari ini", "Target: anak bisa menulis laporan cuaca singkat"]],
  [64, "Review + presentasi \"Keluargaku\"", ["Kata: ulang Familie, Haus, Stundenplan, Uhrzeit", "Kalimat: Das ist meine Familie. Mein Vater heißt…", "Aktivitas: presentasi \"Meine Familie\" dengan foto di layar", "Target: anak bisa presentasi 1 menit tentang keluarga"]],
]);

const a1_2 = toSessions([
  [65, "Hobi & olahraga", ["Kata: das Hobby, Fußball, Rad fahren, schwimmen, oft, manchmal", "Kalimat: Ich spiele zweimal pro Woche Fußball.", "Aktivitas: wawancara hobi pengajar & tulis hasilnya", "Target: anak bisa bercerita hobi & seberapa sering"]],
  [66, "Bisa & tidak bisa", ["Kata: können, Gitarre spielen, kochen, pfeifen, gut", "Kalimat: Kannst du schwimmen? — Ja, ich kann gut schwimmen.", "Aktivitas: tantangan \"Kannst du…?\" (lompat 1 kaki, bersiul)", "Target: anak bisa memakai können dalam tanya-jawab"]],
  [67, "Akhir pekan", ["Kata: das Wochenende, besuchen, ausschlafen, der Ausflug", "Kalimat: Am Samstag besuche ich meine Oma.", "Aktivitas: isi kalender akhir pekan & bandingkan", "Target: anak bisa menceritakan kegiatan akhir pekan"]],
  [68, "Tempat-tempat di kota", ["Kata: die Bäckerei, der Park, der Supermarkt, das Kino, die Bibliothek", "Kalimat: Wo ist die Bäckerei? — Neben dem Park.", "Aktivitas: bangun kota dari kertas + fakta Brezel di Bäckerei", "Target: anak bisa menyebut tempat di kota"]],
  [69, "Arah sederhana", ["Kata: links, rechts, geradeaus, die Straße, die Ecke", "Kalimat: Geh geradeaus und dann links!", "Aktivitas: game robot: anak arahkan pengajar di peta layar", "Target: anak bisa memberi arah sederhana"]],
  [70, "Ke sekolah naik apa?", ["Kata: der Bus, das Fahrrad, die U-Bahn, zu Fuß, das Auto", "Kalimat: Wie kommst du zur Schule? — Mit dem Rad.", "Aktivitas: survei transportasi keluarga + grafik", "Target: anak bisa menjawab naik apa ke sekolah"]],
  [71, "Belanja: harga & uang", ["Kata: der Euro, der Cent, kosten, teuer, billig, die Kasse", "Kalimat: Was kostet der Apfel? — 50 Cent.", "Aktivitas: main pasar dengan uang mainan Euro", "Target: anak bisa bertanya & menyebut harga"]],
  [72, "Memesan di kantin/restoran", ["Kata: die Speisekarte, die Pommes, die Wurst, das Getränk, bestellen", "Kalimat: Ich hätte gern Pommes, bitte.", "Aktivitas: roleplay restoran dengan menu buatan sendiri", "Target: anak bisa memesan makanan dengan sopan"]],
  [73, "Sakit & ke dokter", ["Kata: der Arzt, das Fieber, der Husten, die Kopfschmerzen", "Kalimat: Was fehlt dir? — Ich habe Fieber.", "Aktivitas: roleplay dokter & pasien", "Target: anak bisa menjelaskan keluhan sakit"]],
  [74, "Sedang apa sekarang?", ["Kata: jetzt, gerade, lesen, essen, schreiben, malen", "Kalimat: Was machst du gerade? — Ich lese gerade.", "Aktivitas: tebak aksi pantomim (Jerman tanpa bentuk -ing!)", "Target: anak bisa bilang apa yang sedang dilakukan"]],
  [75, "Bulan & ulang tahun", ["Kata: Januar, März, Mai, August, Dezember, der Monat", "Kalimat: Ich habe im Mai Geburtstag.", "Aktivitas: lagu bulan buatan pengajar + garis waktu ultah keluarga", "Target: anak bisa menyebut bulan ulang tahunnya"]],
  [76, "Undangan pesta", ["Kata: die Einladung, die Party, der Gast, feiern, kommen", "Kalimat: Ich lade dich zu meiner Party ein!", "Aktivitas: tulis kartu undangan (tanggal, jam, tempat)", "Target: anak bisa menulis undangan sederhana"]],
  [77, "Hewan liar & habitatnya", ["Kata: der Wald, der Fuchs, das Reh, der Igel, der Bär, der Dschungel", "Kalimat: Der Fuchs lebt im Wald.", "Aktivitas: peta habitat: tempel hewan di hutan, gurun, laut", "Target: anak bisa menulis di mana hewan hidup"]],
  [78, "Membaca cerita pendek", ["Kata: die Geschichte, der Anfang, das Ende, lesen", "Kalimat: Es war einmal… (Pada suatu hari…)", "Aktivitas: baca cerita pendek + jawab Wer? Wo? Was?", "Target: anak bisa memahami cerita pendek"]],
  [79, "Menulis kartu ucapan", ["Kata: die Karte, Herzlichen Glückwunsch, Viele Grüße, liebe/lieber", "Kalimat: Liebe Oma, herzlichen Glückwunsch! Deine Dina", "Aktivitas: buat & tulis kartu ulang tahun", "Target: anak bisa menulis kartu ucapan dengan format benar"]],
  [80, "Review + roleplay toko", ["Kata: ulang Geld, Essen, Orte in der Stadt", "Kalimat: Ich möchte zwei Brezeln. Was kostet das?", "Aktivitas: roleplay Bäckerei lengkap dengan uang mainan", "Target: anak bisa berbelanja dari awal sampai akhir"]],
]);

const a1_3 = toSessions([
  [81, "Sahabatku (sifat)", ["Kata: nett, lustig, freundlich, klug, sportlich, schüchtern", "Kalimat: Meine Freundin ist lustig und sehr nett.", "Aktivitas: poster \"Mein bester Freund\"", "Target: anak bisa mendeskripsikan sifat teman"]],
  [82, "Cita-citaku", ["Kata: der Beruf, die Tierärztin, der Pilot, der Astronaut, werden", "Kalimat: Ich will Tierärztin werden.", "Aktivitas: gambar diri di masa depan + presentasi singkat", "Target: anak bisa menyebut cita-cita & alasannya"]],
  [83, "Kemarin aku… (Perfekt dengan haben)", ["Kata: gestern, gespielt, gemacht, gekauft, gegessen", "Kalimat: Gestern habe ich Fußball gespielt.", "Aktivitas: kartu kegiatan kemarin + tebak-tebakan", "Target: anak bisa bercerita kemarin dengan haben + Partizip"]],
  [84, "Liburanku (Perfekt dengan sein)", ["Kata: der Urlaub, gefahren, geflogen, geschwommen, gewesen", "Kalimat: In den Ferien bin ich nach Bali gefahren.", "Aktivitas: cerita foto liburan di layar", "Target: anak bisa memilih haben atau sein"]],
  [85, "Membandingkan (lebih…)", ["Kata: größer, kleiner, schneller, älter, als", "Kalimat: Der Elefant ist größer als das Pferd.", "Aktivitas: duel kartu hewan ala permainan Quartett", "Target: anak bisa membandingkan dengan als"]],
  [86, "Musik & lagu", ["Kata: das Lied, die Musik, singen, hören, laut, leise", "Kalimat: Ich höre gern Musik. Das Lied finde ich toll.", "Aktivitas: dengar \"Hänschen klein\" + isi lirik rumpang", "Target: anak bisa membaca lirik & berpendapat soal lagu"]],
  [87, "Kartun & film favorit", ["Kata: der Film, der Zeichentrickfilm, der Held, lustig, spannend", "Kalimat: Mein Lieblingsfilm ist… Er ist spannend.", "Aktivitas: kenalan \"Die Sendung mit der Maus\" + ceritakan kartun", "Target: anak bisa menceritakan film favorit"]],
  [88, "Jaga lingkungan", ["Kata: der Müll, die Umwelt, trennen, sparen, der Baum", "Kalimat: Wir trennen den Müll. (den = Akkusativ)", "Aktivitas: sortir sampah ala Jerman: gelbe, blaue & Biotonne", "Target: anak bisa menyebut cara menjaga lingkungan"]],
  [89, "Negara & bendera", ["Kata: Deutschland, Österreich, die Schweiz, die Flagge, das Land", "Kalimat: Die Flagge von Deutschland ist schwarz-rot-gold.", "Aktivitas: mewarnai bendera negara berbahasa Jerman", "Target: anak bisa menyebut 3 negara berbahasa Jerman"]],
  [90, "Festival di Jerman", ["Kata: der Laternenumzug, Sankt Martin, das Oktoberfest, der Karneval", "Kalimat: Am 11. November feiern wir Sankt Martin.", "Aktivitas: video Laternenumzug + buat lampion kertas", "Target: anak bisa menceritakan 2 festival Jerman"]],
  [91, "Makanan khas Jerman", ["Kata: die Brezel, die Bratwurst, die Kartoffel, der Apfelstrudel", "Kalimat: Ich möchte eine Brezel probieren. (eine = Akk.)", "Aktivitas: gambar & tulis menu kafe Jerman", "Target: anak bisa menyebut makanan khas Jerman"]],
  [92, "Permainan tradisional", ["Kata: der Würfel, das Spielfeld, würfeln, gewinnen, verlieren", "Kalimat: Du bist dran! — Ich habe gewonnen!", "Aktivitas: main \"Mensch ärgere Dich nicht\" di papan digital", "Target: anak bisa memakai bahasa saat bermain"]],
  [93, "Membuat pertanyaan", ["Kata: wer, was, wo, wann, warum, wie", "Kalimat: Wo wohnst du? Warum lernst du Deutsch?", "Aktivitas: wawancara pengajar dengan 10 W-Fragen", "Target: anak bisa membuat pertanyaan W & Ja/Nein"]],
  [94, "Gadget & aman di internet", ["Kata: das Handy, das Tablet, das Passwort, das Internet, sicher", "Kalimat: Mein Passwort sage ich niemandem. (Dativ)", "Aktivitas: kuis aturan aman internet richtig/falsch", "Target: anak bisa menyebut 3 aturan aman internet"]],
  [95, "Proyek poster \"Negaraku\"", ["Kata: die Hauptstadt, die Insel, die Sprache, das Essen", "Kalimat: Indonesien hat viele Inseln. Die Hauptstadt ist Jakarta.", "Aktivitas: buat poster \"Mein Land Indonesien\" + presentasi", "Target: anak bisa mempresentasikan Indonesia dalam bahasa Jerman"]],
  [96, "Review A1 + e-sertifikat A1", ["Kata: ulang Perfekt, Vergleich, W-Fragen", "Kalimat: Gestern habe ich… Ich bin größer als…", "Aktivitas: kuis akhir A1 ala Fit in Deutsch 1 + e-sertifikat", "Target: anak bisa lulus kuis A1 & siap Fit in Deutsch 1"]],
]);

// ============================================================================
// A2 — Young Explorer (9–12 tahun, 45 menit) — cerita, proyek, ujian
// ============================================================================

const a2_1 = toSessions([
  [97, "Rencana akhir pekan (akan)", ["Kata: morgen, das Wochenende, werden, vorhaben, das Schwimmbad", "Kalimat: Am Samstag werde ich ins Schwimmbad gehen.", "Aktivitas: susun agenda akhir pekan & bandingkan dengan pengajar", "Target: anak bisa menyampaikan rencana dengan werden"]],
  [98, "Prakiraan cuaca", ["Kata: die Wettervorhersage, das Gewitter, der Nebel, bewölkt", "Kalimat: Morgen wird es sonnig und 25 Grad.", "Aktivitas: jadi presenter cuaca dengan peta Jerman di layar", "Target: anak bisa membacakan prakiraan cuaca"]],
  [99, "Membantu di rumah", ["Kata: aufräumen, abwaschen, staubsaugen, den Tisch decken", "Kalimat: Ich helfe meiner Mutter. (meiner = Dativ)", "Aktivitas: buat tabel tugas rumah mingguan", "Target: anak bisa menyebut tugas rumah yang ia lakukan"]],
  [100, "Aturan rumah & sekolah (harus/tidak boleh)", ["Kata: müssen, dürfen, die Regel, leise, pünktlich", "Kalimat: In der Schule darf man nicht rennen.", "Aktivitas: buat poster aturan kelas", "Target: anak bisa memakai müssen & dürfen"]],
  [101, "Kebiasaan sehat", ["Kata: gesund, das Obst, das Gemüse, Sport treiben, schlafen", "Kalimat: Man soll viel Wasser trinken.", "Aktivitas: piramida makanan + jurnal sehat 3 hari", "Target: anak bisa memberi tips hidup sehat"]],
  [102, "Resep sederhana (instruksi)", ["Kata: das Mehl, der Zucker, die Schüssel, mischen, backen", "Kalimat: Zuerst mischt man Mehl, Milch und Eier.", "Aktivitas: masak Pfannkuchen bareng di depan kamera", "Target: anak bisa membaca & memberi instruksi resep"]],
  [103, "Belanja baju (ukuran, mencoba)", ["Kata: die Größe, anprobieren, passen, zu groß, zu klein", "Kalimat: Kann ich die Jacke anprobieren? — Sie passt!", "Aktivitas: roleplay toko baju dengan katalog di layar", "Target: anak bisa bertanya ukuran & mencoba baju"]],
  [104, "Waktu aku kecil", ["Kata: als Kind, früher, war, hatte, das Baby", "Kalimat: Als Kind hatte ich einen Teddy. Er war braun.", "Aktivitas: tebak foto masa kecil + cerita war/hatte", "Target: anak bisa bercerita masa kecil dengan war & hatte"]],
  [105, "Hewan langka", ["Kata: der Luchs, der Orang-Utan, das Nashorn, gefährdet, schützen", "Kalimat: Der Orang-Utan lebt nur auf Borneo und Sumatra.", "Aktivitas: kartu fakta hewan langka Indonesia & Jerman", "Target: anak bisa menjelaskan kenapa hewan harus dilindungi"]],
  [106, "Membaca peta", ["Kata: der Norden, der Süden, der Osten, der Westen, der Fluss", "Kalimat: Hamburg liegt im Norden von Deutschland.", "Aktivitas: cari kota & sungai di peta Jerman via berbagi layar", "Target: anak bisa membaca peta & arah mata angin"]],
  [107, "Pesan/email ke teman", ["Kata: die E-Mail, schreiben, antworten, Viele Grüße", "Kalimat: Liebe Lena, wie geht es dir? Ich…", "Aktivitas: tulis email 40–50 kata ke teman pena", "Target: anak bisa menulis email pendek yang lengkap"]],
  [108, "Perasaan & alasan (karena)", ["Kata: glücklich, wütend, aufgeregt, Angst haben, weil", "Kalimat: Ich bin froh, weil heute keine Schule ist.", "Aktivitas: kartu emosi + lengkapi kalimat weil (verba di akhir)", "Target: anak bisa memberi alasan dengan weil"]],
  [109, "Cerita bergambar panjang", ["Kata: dann, danach, plötzlich, zum Schluss, die Bildgeschichte", "Kalimat: Plötzlich ist der Hund weggelaufen!", "Aktivitas: ceritakan Bildgeschichte 6 gambar", "Target: anak bisa bercerita runtut dari gambar"]],
  [110, "Libur sekolah", ["Kata: die Sommerferien, das Zeugnis, verreisen, das Zelt, zelten", "Kalimat: In den Sommerferien fahren wir ans Meer.", "Aktivitas: bandingkan libur musim panas Jerman (±6 minggu) & Indonesia", "Target: anak bisa menceritakan rencana liburan"]],
  [111, "Lomba & olahraga", ["Kata: der Wettbewerb, die Mannschaft, das Tor, gewinnen, verlieren", "Kalimat: Unsere Mannschaft hat 2:1 gewonnen!", "Aktivitas: jadi komentator pertandingan sepak bola mini", "Target: anak bisa melaporkan hasil lomba"]],
  [112, "Review + presentasi \"Hari Terbaikku\"", ["Kata: ulang Perfekt, weil, müssen, dürfen", "Kalimat: Mein schönster Tag war…, weil…", "Aktivitas: presentasi \"Mein schönster Tag\" 2 menit", "Target: anak bisa bercerita lampau dengan alasan"]],
]);

const a2_2 = toSessions([
  [113, "Negara & benua", ["Kata: der Kontinent, Europa, Asien, Afrika, Amerika, Australien", "Kalimat: Deutschland liegt in Europa, Indonesien in Asien.", "Aktivitas: puzzle peta benua di layar", "Target: anak bisa menyebut letak negara & benua"]],
  [114, "Kota besar berbahasa Jerman", ["Kata: Berlin, Hamburg, München, Köln, Wien, Zürich", "Kalimat: Berlin ist die Hauptstadt von Deutschland.", "Aktivitas: tur virtual Brandenburger Tor & Kölner Dom", "Target: anak bisa menyebut kota besar & ciri khasnya"]],
  [115, "Perjalanan: bandara & kereta", ["Kata: der Flughafen, der Bahnhof, das Gleis, die Fahrkarte, abfahren", "Kalimat: Der Zug fährt um 9 Uhr von Gleis 3 ab.", "Aktivitas: baca jadwal kereta tiruan + beli tiket", "Target: anak bisa membaca jadwal & membeli tiket"]],
  [116, "Menginap di hotel", ["Kata: das Zimmer, der Schlüssel, die Rezeption, buchen, die Nacht", "Kalimat: Ich möchte ein Zimmer für zwei Nächte.", "Aktivitas: roleplay check-in hotel", "Target: anak bisa memesan kamar & bertanya fasilitas"]],
  [117, "Siap-siap bepergian", ["Kata: packen, der Koffer, der Reisepass, die Zahnbürste, mitnehmen", "Kalimat: Ich packe meinen Koffer und nehme… mit.", "Aktivitas: game memori \"Ich packe meinen Koffer\"", "Target: anak bisa menyebut barang bawaan (Akkusativ)"]],
  [118, "Tokoh terkenal", ["Kata: berühmt, geboren, der Komponist, der Forscher, die Brüder Grimm", "Kalimat: Beethoven wurde 1770 in Bonn geboren.", "Aktivitas: kartu tokoh + kuis \"Wer ist das?\" (Einstein, Grimm)", "Target: anak bisa memperkenalkan 1 tokoh terkenal"]],
  [119, "Penemuan & teknologi", ["Kata: die Erfindung, erfinden, der Buchdruck, das Auto, der Computer", "Kalimat: Carl Benz hat 1886 das Auto erfunden.", "Aktivitas: garis waktu penemuan (Gutenberg, Benz) di layar", "Target: anak bisa menceritakan 1 penemuan"]],
  [120, "Luar angkasa", ["Kata: das Weltall, der Planet, die Erde, der Mars, die Rakete", "Kalimat: Die Erde ist der dritte Planet von der Sonne.", "Aktivitas: model tata surya dari kertas", "Target: anak bisa menyebut planet & fakta sederhana"]],
  [121, "Dinosaurus", ["Kata: der Dinosaurier, riesig, der Pflanzenfresser, der Fleischfresser", "Kalimat: Der T-Rex war ein Fleischfresser.", "Aktivitas: kartu Dino + fakta Archaeopteryx dari Bayern", "Target: anak bisa mendeskripsikan dinosaurus (war/hatte)"]],
  [122, "Laut & ekosistem", ["Kata: das Korallenriff, die Qualle, der Delfin, das Plastik, schützen", "Kalimat: Plastik ist gefährlich für Meerestiere.", "Aktivitas: poster \"Rettet das Meer!\" + fakta Wattenmeer", "Target: anak bisa menjelaskan cara menjaga laut"]],
  [123, "Cuaca ekstrem & tetap aman", ["Kata: das Gewitter, der Sturm, der Blitz, die Überschwemmung", "Kalimat: Bei Gewitter bleibe ich im Haus.", "Aktivitas: buat kartu keselamatan \"Was tun bei…?\"", "Target: anak bisa memberi tips aman saat cuaca ekstrem"]],
  [124, "Paling… (superlatif)", ["Kata: am größten, am schnellsten, der höchste, der längste", "Kalimat: Die Zugspitze ist der höchste Berg Deutschlands.", "Aktivitas: kuis rekor dunia hewan & alam", "Target: anak bisa memakai bentuk superlatif"]],
  [125, "Membaca artikel anak", ["Kata: der Artikel, die Überschrift, die Information, wichtig", "Kalimat: Im Text steht, dass…", "Aktivitas: baca artikel anak + tandai info kunci (gaya Lesen FiD)", "Target: anak bisa menemukan informasi penting di teks"]],
  [126, "Diari perjalanan", ["Kata: das Tagebuch, besichtigen, erleben, der Ausflug", "Kalimat: Liebes Tagebuch, heute habe ich den Zoo besichtigt.", "Aktivitas: tulis diari perjalanan khayalan ke Berlin", "Target: anak bisa menulis diari 60–80 kata"]],
  [127, "Kuis dunia", ["Kata: die Frage, die Antwort, richtig, falsch, raten", "Kalimat: Ich glaube, die Antwort ist B.", "Aktivitas: kuis dunia ala acara TV + papan skor", "Target: anak bisa menebak & memberi alasan"]],
  [128, "Review + presentasi negara", ["Kata: ulang Länder, Städte, Reisen, Superlativ", "Kalimat: Österreich liegt neben Deutschland. Die Hauptstadt ist Wien.", "Aktivitas: presentasi negara pilihan dengan slide", "Target: anak bisa presentasi 2–3 menit tentang negara"]],
]);

const a2_3 = toSessions([
  [129, "Menggambar & kerajinan", ["Kata: der Pinsel, der Kleber, die Schere, basteln, malen, schneiden", "Kalimat: Zuerst schneide ich das Papier, dann klebe ich es.", "Aktivitas: basteln Fensterbild kertas + jelaskan langkahnya", "Target: anak bisa menjelaskan langkah kerajinan"]],
  [130, "Alat musik", ["Kata: die Gitarre, das Klavier, die Geige, die Trommel, die Flöte", "Kalimat: Ich spiele seit zwei Jahren Klavier.", "Aktivitas: tebak suara alat musik + kenalan Bach & Mozart", "Target: anak bisa bercerita tentang alat musik"]],
  [131, "Ulasan film sederhana", ["Kata: die Hauptfigur, die Handlung, spannend, langweilig, der Stern", "Kalimat: Der Film war super. Ich gebe ihm fünf Sterne.", "Aktivitas: tulis ulasan film 5 kalimat", "Target: anak bisa menulis ulasan & memberi nilai"]],
  [132, "Buku favorit", ["Kata: das Buch, der Autor, das Kapitel, die Seite, spannend", "Kalimat: Mein Lieblingsbuch heißt… Es geht um…", "Aktivitas: rekomendasi buku + intip \"Max und Moritz\" (W. Busch)", "Target: anak bisa merekomendasikan buku"]],
  [133, "Membuat komik", ["Kata: die Sprechblase, das Bild, die Figur, rufen, denken", "Kalimat: „Hilfe!“, ruft Max.", "Aktivitas: buat komik 6 panel dengan balon kata", "Target: anak bisa menulis dialog komik"]],
  [134, "Lelucon & tebak-tebakan", ["Kata: der Witz, das Rätsel, der Zungenbrecher, lachen", "Kalimat: Fischers Fritz fischt frische Fische.", "Aktivitas: tukar Witze + lomba Zungenbrecher", "Target: anak bisa menceritakan 1 lelucon"]],
  [135, "Pesta & perayaan", ["Kata: die Feier, Silvester, der Fasching, das Kostüm, das Feuerwerk", "Kalimat: An Silvester gibt es ein großes Feuerwerk.", "Aktivitas: rencanakan pesta kostum Fasching", "Target: anak bisa menceritakan perayaan"]],
  [136, "Mengundang & menolak dengan sopan", ["Kata: Lust haben, leider, schade, keine Zeit, vielleicht", "Kalimat: Hast du Lust, ins Kino zu gehen? — Leider nicht.", "Aktivitas: roleplay ajakan & penolakan sopan via chat", "Target: anak bisa menerima/menolak ajakan dengan sopan"]],
  [137, "Memberi saran", ["Kata: der Tipp, sollen, besser, vielleicht", "Kalimat: Du solltest früher schlafen gehen.", "Aktivitas: kolom \"Dr. Tipp\": beri saran untuk masalah teman", "Target: anak bisa memberi saran dengan solltest"]],
  [138, "Menurutku… (pendapat)", ["Kata: finden, meinen, denken, dass, die Meinung", "Kalimat: Ich finde, dass Hausaufgaben wichtig sind.", "Aktivitas: kartu opini: setuju/tidak setuju + alasan", "Target: anak bisa menyampaikan pendapat dengan dass"]],
  [139, "Teka-teki & logika", ["Kata: das Rätsel, die Lösung, der Hinweis, logisch, raten", "Kalimat: Ich habe die Lösung! Es ist…", "Aktivitas: escape room mini di layar (teka-teki logika)", "Target: anak bisa memecahkan teka-teki berbahasa Jerman"]],
  [140, "Menulis naskah drama pendek", ["Kata: die Rolle, der Dialog, die Szene, die Bühne", "Kalimat: Szene 1: Hänsel und Gretel im Wald.", "Aktivitas: tulis naskah pendek dari Märchen Grimm", "Target: anak bisa menulis dialog drama sederhana"]],
  [141, "Latihan drama", ["Kata: üben, die Stimme, laut, deutlich, die Betonung", "Kalimat: Sprich bitte lauter und deutlicher!", "Aktivitas: latihan dialog dengan kostum & properti sederhana", "Target: anak bisa membaca peran dengan ekspresi"]],
  [142, "Pentas drama", ["Kata: das Publikum, der Applaus, aufführen, das Theater", "Kalimat: Vorhang auf! Viel Spaß!", "Aktivitas: pentas drama via Zoom untuk orang tua (direkam)", "Target: anak bisa tampil pentas berbahasa Jerman"]],
  [143, "Puisi pendek", ["Kata: das Gedicht, der Reim, die Strophe, reimen", "Kalimat: Haus – Maus, Bein – klein (kata berima)", "Aktivitas: tulis puisi Elfchen (11 kata, khas sekolah Jerman)", "Target: anak bisa menulis puisi pendek"]],
  [144, "Review", ["Kata: ulang sollen, finden, dass, weil", "Kalimat: Ich finde das Buch toll, weil es lustig ist.", "Aktivitas: galeri karya: komik, puisi, ulasan", "Target: anak bisa mempresentasikan karyanya"]],
]);

const a2_4 = toSessions([
  [145, "Daur ulang", ["Kata: das Glas, das Papier, die Flasche, das Pfand, wiederverwenden", "Kalimat: Die Flasche bringe ich zurück — es gibt Pfand!", "Aktivitas: kerajinan daur ulang + fakta Pfand botol 25 Cent", "Target: anak bisa menjelaskan cara daur ulang"]],
  [146, "Gaya hidup sehat", ["Kata: die Bewegung, der Zucker, ungesund, regelmäßig, genug", "Kalimat: Ich trinke weniger Limo und bewege mich mehr.", "Aktivitas: rencana sehat 1 minggu + cek hasilnya", "Target: anak bisa membuat & menjelaskan rencana sehat"]],
  [147, "Uang saku & menabung", ["Kata: das Taschengeld, sparen, ausgeben, das Sparschwein", "Kalimat: Ich spare mein Taschengeld für ein Fahrrad.", "Aktivitas: anggaran uang saku dalam Euro", "Target: anak bisa bercerita cara menabung"]],
  [148, "Bijak di internet", ["Kata: die Nachricht, posten, privat, fremd, das Foto", "Kalimat: Ich schicke keine Fotos an Fremde.", "Aktivitas: diskusi skenario \"Was machst du, wenn…?\"", "Target: anak bisa menjelaskan sikap aman online"]],
  [149, "Wawancara cita-cita", ["Kata: das Interview, der Traumberuf, später, warum", "Kalimat: Was möchtest du später werden und warum?", "Aktivitas: wawancara anggota keluarga & lapor ke pengajar", "Target: anak bisa melakukan & melaporkan wawancara"]],
  [150, "Sekolah di Jerman", ["Kata: die Grundschule, die Schultüte, die Note, das Zeugnis", "Kalimat: Am ersten Schultag bekommen Kinder eine Schultüte.", "Aktivitas: buat Schultüte kertas + nilai 1–6 (1 = terbaik)", "Target: anak bisa membandingkan sekolah Jerman & Indonesia"]],
  [151, "Video call dengan teman", ["Kata: anrufen, die Kamera, das Mikrofon, verstehen, wiederholen", "Kalimat: Ich kann dich nicht hören. Kannst du das wiederholen?", "Aktivitas: simulasi video call dengan \"teman dari Jerman\"", "Target: anak bisa mengatasi kendala saat video call"]],
  [152, "Berita anak", ["Kata: die Nachrichten, die Meldung, passieren, berichten", "Kalimat: Heute ist in Hamburg etwas Tolles passiert.", "Aktivitas: tonton cuplikan \"logo!\" (berita anak ZDF) + jadi penyiar", "Target: anak bisa melaporkan berita singkat"]],
  [153, "Bercerita urut (pertama, lalu, akhirnya)", ["Kata: zuerst, dann, danach, später, am Ende", "Kalimat: Zuerst…, dann…, und am Ende…", "Aktivitas: urutkan kartu cerita acak lalu ceritakan", "Target: anak bisa bercerita runtut dengan penanda urutan"]],
  [154, "Menulis cerita pendek", ["Kata: die Figur, der Ort, das Problem, die Lösung", "Kalimat: Es war einmal ein Igel, der fliegen wollte.", "Aktivitas: tulis cerita 80–100 kata dengan peta cerita", "Target: anak bisa menulis cerita dengan awal, masalah, akhir"]],
  [155, "Debat mini", ["Kata: dafür, dagegen, das Argument, einerseits, andererseits", "Kalimat: Ich bin dafür, weil… / Ich bin dagegen, weil…", "Aktivitas: debat mini \"Handy in der Schule?\"", "Target: anak bisa membela pendapat dengan 2 alasan"]],
  [156, "Latihan Fit in Deutsch 2 (Lesen & Hören)", ["Kata: der Teil, ankreuzen, richtig, falsch, die Aufgabe", "Kalimat: Kreuze an: richtig oder falsch?", "Aktivitas: simulasi Fit in Deutsch 2 bagian Lesen & Hören", "Target: anak bisa mengerjakan soal Lesen & Hören sesuai format"]],
  [157, "Latihan Fit in Deutsch 2 (Schreiben & Sprechen)", ["Kata: die Nachricht, sich vorstellen, fragen, antworten", "Kalimat: Ich heiße… Meine Hobbys sind… Und du?", "Aktivitas: simulasi Schreiben & Sprechen, pengajar jadi penguji", "Target: anak bisa menulis pesan & bicara sesuai format FiD 2"]],
  [158, "Proyek akhir: persiapan", ["Kata: das Projekt, das Plakat, die Folie, recherchieren", "Kalimat: Mein Thema ist… Ich zeige euch…", "Aktivitas: pilih topik, riset, susun slide/poster", "Target: anak bisa merencanakan presentasi sendiri"]],
  [159, "Presentasi proyek akhir", ["Kata: der Vortrag, präsentieren, zusammenfassen, die Frage", "Kalimat: Zum Schluss möchte ich sagen…", "Aktivitas: presentasi 3–5 menit + tanya jawab", "Target: anak bisa presentasi & menjawab pertanyaan"]],
  [160, "Wisuda Young Explorer + rekomendasi lanjut", ["Kata: das Zertifikat, stolz, weiterlernen, Herzlichen Glückwunsch", "Kalimat: Ich bin stolz! Ich lerne weiter Deutsch.", "Aktivitas: wisuda + rekomendasi jalur dewasa A2 → B1", "Target: anak bisa lanjut ke kelas dewasa / ujian FiD 2"]],
]);

const kids: KidsCurriculum = {
  slug: "german",
  overview:
    "Kelas Bahasa Jerman anak usia 5–12 tahun: mulai dari lagu, gerak, dan Kinderlieder, lalu baca-tulis, cerita, dan proyek. Artikel der/die/das diajarkan lewat warna agar mudah diingat, hingga siap ujian Goethe Fit in Deutsch.",
  exams: "Goethe: Fit in Deutsch 1 (A1) → Fit in Deutsch 2 (A2)",
  scriptNote:
    "Aksara Latin; trik warna artikel der (biru) / die (merah) / das (hijau) mulai Pre-A1.2, alfabet + Umlaut ä ö ü & ß di A1.1.",
  levels: [
    {
      code: "Pre-A1",
      tier: "Little Learner",
      age: "5–8 tahun",
      duration: "30 menit/sesi",
      name: "Little Learner",
      description:
        "Anak mengenal bahasa Jerman lewat Kinderlieder, gerak, flashcard, dan permainan, nyaris tanpa baca-tulis. Fokusnya berani bicara dan terbiasa dengan bunyi serta warna artikel der/die/das.",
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
        "Anak mulai membaca dan menulis kalimat lengkap, mengeja dengan Umlaut, bercerita lampau (Perfekt), dan mengenal budaya Jerman. Akhir A1 setara Goethe Fit in Deutsch 1.",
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
        "Anak bercerita, menulis email dan cerita pendek, berpendapat, pentas drama, serta presentasi proyek. Ditutup dengan latihan format Goethe Fit in Deutsch 2.",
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
