// [silabus-kids-v1] Silabus Kelas Anak — English (Cambridge YLE: Starters → Movers → Flyers)
import type { SessionPreview } from "../types";
import type { KidsCurriculum } from "./types";

type Raw = [number, string, string[]];

const toSessions = (raw: Raw[]): SessionPreview[] =>
  raw.map(([number, title, topics]) => ({ number, title, topics }));

// ============================================================================
// Pre-A1 — Little Learner (5–8 tahun, 30 menit/sesi) — lisan, lagu & gerak
// ============================================================================

const pre1 = toSessions([
  [1, "Halo! Salam & nama", ["Kata: hello, hi, bye-bye, name", "Kalimat: Hello! I'm Dina. — What's your name?", "Aktivitas: lagu sapaan + lempar bola sebut nama", "Target: anak bisa menyapa & menyebut namanya"]],
  [2, "Apa kabar? Perasaan", ["Kata: happy, sad, angry, tired, fine", "Kalimat: How are you? — I'm happy!", "Aktivitas: lagu \"If You're Happy and You Know It\" + kartu wajah", "Target: anak bisa menjawab \"How are you?\" dengan perasaannya"]],
  [3, "Warna", ["Kata: red, blue, yellow, green, pink, orange", "Kalimat: What colour is it? — It's red!", "Aktivitas: game \"Touch something blue!\" di rumah", "Target: anak bisa menyebut 6 warna dasar"]],
  [4, "Angka 1–5", ["Kata: one, two, three, four, five", "Kalimat: How many? — Three!", "Aktivitas: lagu \"Five Little Ducks\" + hitung jari", "Target: anak bisa berhitung 1–5"]],
  [5, "Angka 6–10", ["Kata: six, seven, eight, nine, ten", "Kalimat: I have seven crayons.", "Aktivitas: lagu \"Ten Little Fingers\" + hitung mainan", "Target: anak bisa berhitung 1–10"]],
  [6, "Bentuk", ["Kata: circle, square, triangle, star, heart", "Kalimat: It's a circle. — A red star!", "Aktivitas: berburu bentuk di kamar + gambar di kertas", "Target: anak bisa menyebut 5 bentuk dasar"]],
  [7, "Anggota tubuh (kepala, wajah)", ["Kata: head, eyes, ears, nose, mouth, hair", "Kalimat: Touch your nose! — This is my mouth.", "Aktivitas: lagu \"Head, Shoulders, Knees and Toes\"", "Target: anak bisa menunjuk & menyebut bagian wajah"]],
  [8, "Anggota tubuh (tangan, kaki)", ["Kata: arms, hands, legs, feet, fingers, toes", "Kalimat: Clap your hands! Stamp your feet!", "Aktivitas: game \"Simon Says\" dengan gerakan tubuh", "Target: anak bisa mengikuti perintah gerak tubuh"]],
  [9, "Keluargaku", ["Kata: mum, dad, brother, sister, grandma, grandpa", "Kalimat: This is my mum. — Who's this?", "Aktivitas: lagu \"Finger Family\" + tunjuk foto keluarga", "Target: anak bisa mengenalkan anggota keluarganya"]],
  [10, "Hewan peliharaan", ["Kata: cat, dog, fish, bird, rabbit, hamster", "Kalimat: I have a cat. — It's a dog!", "Aktivitas: tebak suara hewan + tirukan gerakannya", "Target: anak bisa menyebut 6 hewan peliharaan"]],
  [11, "Mainanku", ["Kata: ball, doll, car, teddy bear, kite, robot", "Kalimat: My favourite toy is a ball.", "Aktivitas: show mainan favorit di depan kamera", "Target: anak bisa menyebut & menunjukkan mainannya"]],
  [12, "Di kelas (pensil, buku, tas)", ["Kata: pencil, book, bag, eraser, ruler, crayon", "Kalimat: What's this? — It's a pencil.", "Aktivitas: game \"Show me your…!\" ambil benda cepat", "Target: anak bisa menyebut 6 alat sekolah"]],
  [13, "Instruksi kelas (duduk, berdiri, dengar)", ["Kata: sit down, stand up, listen, look, be quiet", "Kalimat: Stand up, please! — Listen!", "Aktivitas: game \"Teacher Says\" bergantian jadi guru", "Target: anak bisa merespons instruksi kelas"]],
  [14, "Buah", ["Kata: apple, banana, orange, mango, grapes, watermelon", "Kalimat: I like bananas! — Yummy!", "Aktivitas: tebak buah dalam kantong misteri", "Target: anak bisa menyebut buah kesukaannya"]],
  [15, "Ulang tahun & umur", ["Kata: birthday, cake, candles, balloon, present", "Kalimat: How old are you? — I'm six.", "Aktivitas: lagu \"Happy Birthday\" + tiup lilin pura-pura", "Target: anak bisa menyebut umurnya"]],
  [16, "Review: Show & Tell", ["Kata: ulang kosakata sesi 1–15", "Kalimat: This is my… It's (colour). I like it!", "Aktivitas: Show & Tell benda favorit di depan kamera", "Target: anak bisa bicara 3 kalimat tentang bendanya"]],
]);

const pre2 = toSessions([
  [17, "Makanan favorit", ["Kata: rice, bread, egg, chicken, noodles, pizza", "Kalimat: I like chicken. — Yummy!", "Aktivitas: piring kertas: gambar menu makan favorit", "Target: anak bisa menyebut makanan favoritnya"]],
  [18, "Minuman, suka & tidak suka", ["Kata: water, milk, juice, tea, I like, I don't like", "Kalimat: Do you like milk? — Yes! / No, I don't.", "Aktivitas: jempol atas/bawah untuk tiap kartu minuman", "Target: anak bisa bilang suka & tidak suka"]],
  [19, "Rumahku (ruangan)", ["Kata: house, bedroom, kitchen, bathroom, living room", "Kalimat: Where's mum? — In the kitchen.", "Aktivitas: tur rumah singkat lewat kamera", "Target: anak bisa menyebut ruangan di rumahnya"]],
  [20, "Di kamarku", ["Kata: bed, lamp, door, window, table, chair", "Kalimat: This is my bed.", "Aktivitas: game \"Touch the door!\" di kamar anak", "Target: anak bisa menyebut benda di kamarnya"]],
  [21, "Pakaian", ["Kata: T-shirt, skirt, trousers, shoes, hat, socks", "Kalimat: I'm wearing a red T-shirt.", "Aktivitas: dress-up kilat: pakai topi & kaus kaki", "Target: anak bisa menyebut pakaian yang dipakai"]],
  [22, "Cuaca", ["Kata: sunny, rainy, cloudy, windy, hot", "Kalimat: How's the weather? — It's sunny!", "Aktivitas: lagu \"Rain, Rain, Go Away\" + gerak cuaca", "Target: anak bisa menyebut cuaca hari ini"]],
  [23, "Hewan di kebun binatang", ["Kata: lion, elephant, monkey, giraffe, tiger, zebra", "Kalimat: Look! A big elephant!", "Aktivitas: tirukan gerak hewan, guru menebak", "Target: anak bisa menyebut 6 hewan kebun binatang"]],
  [24, "Hewan di peternakan & suaranya", ["Kata: cow, duck, chicken, sheep, horse, pig", "Kalimat: The cow says \"moo\".", "Aktivitas: lagu \"Old MacDonald Had a Farm\"", "Target: anak bisa mencocokkan hewan & suaranya"]],
  [25, "Angka 11–20", ["Kata: eleven, twelve, thirteen, fifteen, twenty", "Kalimat: Count with me: eleven, twelve…", "Aktivitas: lompat sambil berhitung 1–20", "Target: anak bisa berhitung sampai 20"]],
  [26, "Besar-kecil, banyak-sedikit", ["Kata: big, small, long, short, a lot, a little", "Kalimat: It's a big ball. — It's small!", "Aktivitas: cari benda besar & kecil di rumah", "Target: anak bisa membandingkan ukuran sederhana"]],
  [27, "Aku bisa lari, lompat, berenang", ["Kata: run, jump, swim, dance, climb, fly", "Kalimat: I can jump! — Can you swim?", "Aktivitas: game gerak \"Can you…?\" di depan kamera", "Target: anak bisa bilang apa yang bisa ia lakukan"]],
  [28, "Kendaraan", ["Kata: car, bus, bike, train, plane, boat", "Kalimat: I go to school by car.", "Aktivitas: lagu \"The Wheels on the Bus\"", "Target: anak bisa menyebut 6 kendaraan"]],
  [29, "Di mana? (atas, bawah, dalam)", ["Kata: in, on, under, box, table", "Kalimat: Where's the teddy? — It's under the table.", "Aktivitas: sembunyikan boneka, anak menebak tempatnya", "Target: anak bisa memakai in, on, under"]],
  [30, "Hari dalam seminggu", ["Kata: Monday, Tuesday, Wednesday, Friday, Sunday", "Kalimat: Today is Monday!", "Aktivitas: lagu hari dalam seminggu (lagu buatan pengajar)", "Target: anak bisa menyebut 7 hari berurutan"]],
  [31, "Rutinitas pagi & waktu makan", ["Kata: wake up, brush teeth, wash face, breakfast, lunch", "Kalimat: I brush my teeth.", "Aktivitas: lagu \"This Is the Way We Brush Our Teeth\"", "Target: anak bisa memperagakan rutinitas paginya"]],
  [32, "Review: cerita bergambar", ["Kata: ulang kosakata sesi 17–31", "Kalimat: Look! A cat. It's on the bed.", "Aktivitas: cerita bergambar, anak menunjuk & menyebut", "Target: anak bisa menceritakan gambar dengan kata kunci"]],
]);

const pre3 = toSessions([
  [33, "Taman bermain", ["Kata: slide, swing, seesaw, sandpit, park", "Kalimat: Let's play on the swing!", "Aktivitas: gerak pura-pura main ayunan & perosotan", "Target: anak bisa mengajak bermain dengan kalimat pendek"]],
  [34, "Sekolah & temanku", ["Kata: school, teacher, friend, classroom, play", "Kalimat: This is my friend, Rafi.", "Aktivitas: gambar teman, kenalkan ke guru", "Target: anak bisa mengenalkan teman & gurunya"]],
  [35, "Pekerjaan (dokter, guru, polisi)", ["Kata: doctor, teacher, police officer, farmer, chef", "Kalimat: She's a doctor. — I want to be a chef!", "Aktivitas: tebak profesi dari gerakan & topi kertas", "Target: anak bisa menyebut 5 pekerjaan"]],
  [36, "Laut & hewan laut", ["Kata: sea, fish, shark, turtle, crab, octopus", "Kalimat: I can see a turtle!", "Aktivitas: lagu hewan laut buatan pengajar + gerak berenang", "Target: anak bisa menyebut hewan laut"]],
  [37, "Alam: matahari, bulan, bintang", ["Kata: sun, moon, star, sky, cloud, tree", "Kalimat: The moon is in the sky.", "Aktivitas: lagu \"Twinkle, Twinkle, Little Star\"", "Target: anak bisa menyebut benda di langit"]],
  [38, "Sayuran", ["Kata: carrot, tomato, potato, corn, peas", "Kalimat: Carrots are orange. — I don't like peas.", "Aktivitas: mewarnai sayuran sambil sebut warnanya", "Target: anak bisa menyebut 5 sayuran"]],
  [39, "Di toko: \"Mau ini, berapa?\"", ["Kata: shop, buy, money, please, here you are", "Kalimat: Can I have an apple, please? — Here you are.", "Aktivitas: main toko-tokoan dengan mainan di rumah", "Target: anak bisa meminta barang dengan sopan"]],
  [40, "Hobi", ["Kata: draw, sing, read, play football, ride a bike", "Kalimat: I like drawing!", "Aktivitas: tebak hobi dari gerakan (charades)", "Target: anak bisa menyebut hobinya"]],
  [41, "Liburan & musim", ["Kata: holiday, beach, summer, winter, snow", "Kalimat: I go to the beach on holiday.", "Aktivitas: gambar tempat liburan impian", "Target: anak bisa menyebut tempat liburan"]],
  [42, "Hari raya di negara bahasa itu", ["Kata: Christmas, Halloween, pumpkin, present, tree", "Kalimat: Happy Halloween! — Merry Christmas!", "Aktivitas: kerajinan labu kertas & lagu \"Jingle Bells\"", "Target: anak kenal 2 perayaan di negara berbahasa Inggris"]],
  [43, "Berhitung puluhan (sampai 50/100)", ["Kata: ten, twenty, thirty, forty, fifty, hundred", "Kalimat: Ten, twenty, thirty… one hundred!", "Aktivitas: tepuk & hitung puluhan bersama", "Target: anak bisa berhitung puluhan sampai 100"]],
  [44, "Lapar, capek, sakit", ["Kata: hungry, thirsty, tired, sick, sleepy", "Kalimat: I'm hungry! — I'm sleepy.", "Aktivitas: peragakan perasaan, guru menebak", "Target: anak bisa bilang kondisi tubuhnya"]],
  [45, "Sopan santun (tolong, maaf, terima kasih)", ["Kata: please, thank you, sorry, excuse me, you're welcome", "Kalimat: Thank you! — You're welcome.", "Aktivitas: role-play boneka meminjam mainan", "Target: anak bisa memakai kata sopan yang tepat"]],
  [46, "Dongeng pendek", ["Kata: big, bad, wolf, pig, house, blow", "Kalimat: \"Little pig, let me come in!\"", "Aktivitas: dongeng \"The Three Little Pigs\" + boneka jari", "Target: anak bisa ikut menirukan kalimat kunci dongeng"]],
  [47, "Proyek buku \"Tentang Aku\"", ["Kata: my name, my age, my family, my favourite", "Kalimat: My name is… I'm seven. I like…", "Aktivitas: buat buku mini 4 halaman bergambar", "Target: anak bisa membuat buku sederhana tentang dirinya"]],
  [48, "Review & wisuda Little Learner", ["Kata: ulang kosakata Pre-A1 (format Cambridge Starters)", "Kalimat: Hello! I'm… I can… I like…", "Aktivitas: mini-presentasi + kuis gambar + sertifikat", "Target: anak siap naik ke Young Explorer A1"]],
]);

// ============================================================================
// A1 — Young Explorer (9–12 tahun, 45 menit/sesi) — mulai baca-tulis
// ============================================================================

const a1_1 = toSessions([
  [49, "Perkenalan lengkap (nama, umur, asal)", ["Kata: name, age, from, live, Indonesia, city", "Kalimat: I'm Raka. I'm ten. I'm from Bandung.", "Aktivitas: isi kartu identitas lalu wawancara guru", "Target: anak bisa memperkenalkan diri 3–4 kalimat"]],
  [50, "Huruf & mengeja nama", ["Kata: alphabet A–Z, letter, spell, capital", "Kalimat: How do you spell your name? — R-A-K-A.", "Aktivitas: lagu \"ABC\" + phonics bunyi huruf (a = apple)", "Target: anak bisa mengeja nama & kata pendek"]],
  [51, "Angka 1–100", ["Kata: twenty-one, thirty-five, sixty, ninety-nine", "Kalimat: What's your phone number? — It's…", "Aktivitas: bingo angka 1–100 di layar", "Target: anak bisa membaca & menulis angka 1–100"]],
  [52, "Keluarga & ciri fisik", ["Kata: tall, short, curly, straight, glasses, beard", "Kalimat: My dad is tall. He has short hair.", "Aktivitas: game \"Guess Who?\" dengan kartu wajah", "Target: anak bisa mendeskripsikan anggota keluarga"]],
  [53, "Hewan: punya apa, bisa apa", ["Kata: tail, wings, fur, legs, fly, swim", "Kalimat: A bird has wings. It can fly.", "Aktivitas: tebak hewan dari 3 petunjuk tertulis", "Target: anak bisa mendeskripsikan hewan dengan has/can"]],
  [54, "Mata pelajaran", ["Kata: maths, science, art, music, English, PE", "Kalimat: My favourite subject is art.", "Aktivitas: survei pelajaran favorit + grafik sederhana", "Target: anak bisa menyebut & menulis nama pelajaran"]],
  [55, "Jadwal sekolah & hari", ["Kata: Monday–Sunday, timetable, first, then", "Kalimat: On Monday, I have maths and art.", "Aktivitas: tulis jadwal sekolah sendiri dalam English", "Target: anak bisa menjelaskan jadwal mingguannya"]],
  [56, "Jam berapa?", ["Kata: o'clock, half past, quarter past, clock", "Kalimat: What time is it? — It's half past seven.", "Aktivitas: jam kertas: putar jarum & tebak waktu", "Target: anak bisa menyebut jam (o'clock, half past)"]],
  [57, "Rutinitas harian", ["Kata: get up, go to school, have lunch, go to bed", "Kalimat: I get up at six o'clock.", "Aktivitas: susun kartu rutinitas lalu ceritakan", "Target: anak bisa menceritakan rutinitas dengan present simple"]],
  [58, "Sarapan & makan siang", ["Kata: cereal, toast, sandwich, soup, fried rice", "Kalimat: I have toast for breakfast.", "Aktivitas: menu sarapan: gambar & beri label", "Target: anak bisa menyebut menu makannya"]],
  [59, "Suka & tidak suka (kalimat lengkap)", ["Kata: love, like, don't like, hate, because", "Kalimat: I love swimming but I don't like running.", "Aktivitas: tabel suka/tidak suka + tanya jawab", "Target: anak bisa membuat kalimat suka/tidak suka lengkap"]],
  [60, "Di rumahku ada…", ["Kata: sofa, fridge, TV, garden, stairs, mirror", "Kalimat: There is a sofa. There are two beds.", "Aktivitas: gambar denah rumah + beri label", "Target: anak bisa memakai there is / there are"]],
  [61, "Kata depan tempat", ["Kata: in, on, under, next to, behind, between", "Kalimat: The cat is behind the sofa.", "Aktivitas: game \"Find the cat\" di gambar ruangan", "Target: anak bisa menjelaskan letak benda"]],
  [62, "Pakaian & warna", ["Kata: jacket, dress, jeans, sweater, boots, cap", "Kalimat: She's wearing a blue dress.", "Aktivitas: dandani boneka kertas + deskripsi", "Target: anak bisa mendeskripsikan pakaian orang"]],
  [63, "Cuaca & musim", ["Kata: spring, summer, autumn, winter, rainy season", "Kalimat: In winter, it's cold and snowy.", "Aktivitas: bandingkan musim Inggris vs Indonesia", "Target: anak bisa menyebut 4 musim & cuacanya"]],
  [64, "Review + presentasi \"Keluargaku\"", ["Kata: ulang kosakata A1.1", "Kalimat: This is my family. My mum is… She likes…", "Aktivitas: presentasi foto keluarga 1 menit", "Target: anak bisa presentasi singkat tentang keluarganya"]],
]);

const a1_2 = toSessions([
  [65, "Hobi & olahraga", ["Kata: football, badminton, swimming, play, go", "Kalimat: I play badminton. I go swimming.", "Aktivitas: kartu olahraga: pasangkan play/go", "Target: anak bisa membicarakan hobi & olahraga"]],
  [66, "Bisa & tidak bisa", ["Kata: can, can't, ride, skate, cook, whistle", "Kalimat: I can ride a bike, but I can't skate.", "Aktivitas: tantangan \"Can you…?\" langsung di depan kamera", "Target: anak bisa memakai can & can't"]],
  [67, "Akhir pekan", ["Kata: Saturday, Sunday, visit, watch TV, sleep late", "Kalimat: On Saturday, I visit my grandma.", "Aktivitas: tulis 3 kalimat tentang akhir pekan", "Target: anak bisa menceritakan kegiatan akhir pekan"]],
  [68, "Tempat-tempat di kota", ["Kata: park, library, hospital, market, cinema, zoo", "Kalimat: There's a library in my town.", "Aktivitas: gambar peta kota mini + label", "Target: anak bisa menyebut tempat-tempat di kota"]],
  [69, "Arah sederhana", ["Kata: go straight, turn left, turn right, near", "Kalimat: Go straight and turn left.", "Aktivitas: game arah di peta: pandu guru ke tujuan", "Target: anak bisa memberi arah sederhana"]],
  [70, "Ke sekolah naik apa?", ["Kata: walk, by bus, by car, by motorbike, on foot", "Kalimat: How do you go to school? — I go by bus.", "Aktivitas: survei transportasi keluarga", "Target: anak bisa menjelaskan cara ke sekolah"]],
  [71, "Belanja: harga & uang", ["Kata: price, cheap, expensive, pound, rupiah", "Kalimat: How much is it? — It's two pounds.", "Aktivitas: toko daring pura-pura dengan label harga", "Target: anak bisa bertanya & menyebut harga"]],
  [72, "Memesan di kantin/restoran", ["Kata: menu, order, chips, burger, lemonade", "Kalimat: I'd like a burger, please.", "Aktivitas: role-play pelayan & pembeli dengan menu", "Target: anak bisa memesan makanan dengan sopan"]],
  [73, "Sakit & ke dokter", ["Kata: headache, stomach ache, cold, cough, medicine", "Kalimat: What's the matter? — I have a headache.", "Aktivitas: role-play dokter & pasien", "Target: anak bisa menyebut keluhan sakit"]],
  [74, "Sedang apa sekarang?", ["Kata: reading, eating, playing, sleeping, cooking", "Kalimat: What are you doing? — I'm reading.", "Aktivitas: tebak aksi dari gambar (present continuous)", "Target: anak bisa memakai present continuous"]],
  [75, "Bulan & ulang tahun", ["Kata: January–December, first, second, date", "Kalimat: When's your birthday? — It's in May.", "Aktivitas: kalender ulang tahun keluarga", "Target: anak bisa menyebut bulan & tanggal ulang tahun"]],
  [76, "Undangan pesta", ["Kata: party, invite, come, time, place", "Kalimat: Can you come to my party on Saturday?", "Aktivitas: tulis kartu undangan pesta sendiri", "Target: anak bisa menulis undangan sederhana"]],
  [77, "Hewan liar & habitatnya", ["Kata: jungle, desert, ocean, forest, orangutan, camel", "Kalimat: Orangutans live in the jungle.", "Aktivitas: cocokkan hewan dengan habitatnya", "Target: anak bisa menyebut hewan & tempat tinggalnya"]],
  [78, "Membaca cerita pendek", ["Kata: once upon a time, then, suddenly, the end", "Kalimat: Once upon a time, there was a little fox.", "Aktivitas: baca cerita bergambar 1 halaman bergantian", "Target: anak bisa membaca & memahami cerita pendek"]],
  [79, "Menulis kartu ucapan", ["Kata: Dear, Love from, Happy, Get well soon", "Kalimat: Dear Grandma, Happy birthday! Love from…", "Aktivitas: buat kartu ucapan untuk keluarga", "Target: anak bisa menulis kartu ucapan singkat"]],
  [80, "Review + roleplay toko", ["Kata: ulang kosakata A1.2", "Kalimat: Can I help you? — How much is…?", "Aktivitas: roleplay toko lengkap: sapa, tanya, bayar", "Target: anak bisa melakukan transaksi belanja sederhana"]],
]);

const a1_3 = toSessions([
  [81, "Sahabatku (sifat)", ["Kata: kind, funny, friendly, clever, shy", "Kalimat: My best friend is funny and kind.", "Aktivitas: tulis \"poster sahabat\" + 3 sifat", "Target: anak bisa mendeskripsikan sifat sahabat"]],
  [82, "Cita-citaku", ["Kata: astronaut, vet, pilot, scientist, footballer", "Kalimat: I want to be a vet because I love animals.", "Aktivitas: gambar diri di masa depan + presentasi", "Target: anak bisa menyebut cita-cita & alasannya"]],
  [83, "Kemarin aku… (lampau 1)", ["Kata: was, were, played, watched, yesterday", "Kalimat: Yesterday I played football.", "Aktivitas: game kartu kata kerja -ed", "Target: anak bisa memakai past simple beraturan"]],
  [84, "Liburanku (lampau 2)", ["Kata: went, saw, ate, had, swam", "Kalimat: I went to Bali. I saw a big turtle.", "Aktivitas: ceritakan foto liburan dengan kata kerja tak beraturan", "Target: anak bisa bercerita liburan dengan past simple"]],
  [85, "Membandingkan (lebih…)", ["Kata: bigger, smaller, faster, taller, than", "Kalimat: An elephant is bigger than a cat.", "Aktivitas: duel kartu hewan: bandingkan ukuran", "Target: anak bisa memakai bentuk -er + than"]],
  [86, "Musik & lagu", ["Kata: song, sing, loud, quiet, singer, band", "Kalimat: I like this song. It's happy.", "Aktivitas: nyanyi \"Row, Row, Row Your Boat\" secara kanon", "Target: anak bisa membicarakan lagu & musik"]],
  [87, "Kartun & film favorit", ["Kata: cartoon, film, character, exciting, scary", "Kalimat: My favourite cartoon is… It's exciting.", "Aktivitas: deskripsikan karakter, guru menebak", "Target: anak bisa membicarakan tontonan favoritnya"]],
  [88, "Jaga lingkungan", ["Kata: rubbish, bin, plastic, clean, save, water", "Kalimat: Put the rubbish in the bin!", "Aktivitas: poster aturan \"Save Our Earth\"", "Target: anak bisa memberi ajakan menjaga lingkungan"]],
  [89, "Negara & bendera", ["Kata: England, the USA, Australia, flag, country", "Kalimat: Where is he from? — He's from Australia.", "Aktivitas: cocokkan bendera dengan negara di peta", "Target: anak bisa menyebut negara berbahasa Inggris"]],
  [90, "Festival di negara bahasa itu", ["Kata: Bonfire Night, Thanksgiving, fireworks, turkey", "Kalimat: People eat turkey on Thanksgiving.", "Aktivitas: kartu fakta festival UK & USA", "Target: anak bisa menceritakan 1 festival dalam English"]],
  [91, "Makanan khas negara bahasa itu", ["Kata: fish and chips, pancakes, scones, pie", "Kalimat: Fish and chips is from England.", "Aktivitas: bandingkan makanan khas UK vs Indonesia", "Target: anak bisa menyebut makanan khas UK/USA"]],
  [92, "Permainan tradisional", ["Kata: hopscotch, tag, hide-and-seek, rules, turn", "Kalimat: It's your turn! — You're it!", "Aktivitas: jelaskan aturan petak umpet dalam English", "Target: anak bisa menjelaskan aturan permainan"]],
  [93, "Membuat pertanyaan", ["Kata: what, where, when, who, why, how", "Kalimat: Where do you live? — Why do you like it?", "Aktivitas: wawancara guru dengan 6 kata tanya", "Target: anak bisa membuat pertanyaan wh-"]],
  [94, "Gadget & aman di internet", ["Kata: tablet, phone, game, password, online", "Kalimat: Don't share your password!", "Aktivitas: kuis aman/tidak aman di internet", "Target: anak bisa menyebut aturan aman online"]],
  [95, "Proyek poster \"Negaraku\"", ["Kata: capital, island, famous, food, language", "Kalimat: Indonesia has many islands.", "Aktivitas: buat poster Indonesia lalu presentasi", "Target: anak bisa mempresentasikan negaranya"]],
  [96, "Review A1 + e-sertifikat A1", ["Kata: ulang kosakata A1 (format Cambridge Movers)", "Kalimat: tanya-jawab campuran present & past", "Aktivitas: mini-tes gaya Movers + e-sertifikat", "Target: anak siap naik ke level A2"]],
]);

// ============================================================================
// A2 — Young Explorer (9–12 tahun, 45 menit/sesi) — cerita, proyek, ujian
// ============================================================================

const a2_1 = toSessions([
  [97, "Rencana akhir pekan (akan)", ["Kata: going to, tomorrow, next weekend, plan", "Kalimat: I'm going to visit the zoo on Sunday.", "Aktivitas: isi agenda akhir pekan lalu ceritakan", "Target: anak bisa memakai going to untuk rencana"]],
  [98, "Prakiraan cuaca", ["Kata: storm, foggy, degrees, will, forecast", "Kalimat: Tomorrow it will be sunny and hot.", "Aktivitas: jadi presenter cuaca di depan kamera", "Target: anak bisa membuat prakiraan cuaca dengan will"]],
  [99, "Membantu di rumah", ["Kata: tidy, wash the dishes, sweep, feed the cat", "Kalimat: I help my mum. I wash the dishes.", "Aktivitas: tabel tugas rumah + seberapa sering", "Target: anak bisa menyebut tugas rumah & frekuensinya"]],
  [100, "Aturan rumah & sekolah (harus/tidak boleh)", ["Kata: must, mustn't, have to, rule, uniform", "Kalimat: You mustn't run in the classroom.", "Aktivitas: tulis 5 aturan kelas impian", "Target: anak bisa memakai must & mustn't"]],
  [101, "Kebiasaan sehat", ["Kata: always, usually, sometimes, never, healthy", "Kalimat: I always eat vegetables.", "Aktivitas: kuis \"Are you healthy?\"", "Target: anak bisa memakai adverb of frequency"]],
  [102, "Resep sederhana (instruksi)", ["Kata: cut, mix, pour, add, bowl, spoon", "Kalimat: First, cut the banana. Then add milk.", "Aktivitas: buat smoothie/roti isi sambil memberi instruksi", "Target: anak bisa memberi instruksi berurutan"]],
  [103, "Belanja baju (ukuran, mencoba)", ["Kata: size, small, medium, large, try on, fit", "Kalimat: Can I try it on? — It's too big.", "Aktivitas: role-play toko baju", "Target: anak bisa meminta ukuran & mencoba baju"]],
  [104, "Waktu aku kecil", ["Kata: baby, used to, when I was, could", "Kalimat: When I was five, I couldn't swim.", "Aktivitas: bandingkan foto bayi vs sekarang", "Target: anak bisa bercerita masa kecil dengan was/could"]],
  [105, "Hewan langka", ["Kata: endangered, Komodo dragon, rhino, panda, protect", "Kalimat: Komodo dragons live only in Indonesia.", "Aktivitas: kartu fakta hewan langka", "Target: anak bisa membuat fakta singkat hewan langka"]],
  [106, "Membaca peta", ["Kata: north, south, east, west, map, key", "Kalimat: The lake is north of the village.", "Aktivitas: berburu harta karun di peta", "Target: anak bisa membaca arah mata angin di peta"]],
  [107, "Pesan/email ke teman", ["Kata: Hi, How are you?, See you soon, Write back", "Kalimat: Hi Sam! Guess what? I've got a new puppy!", "Aktivitas: tulis email 40 kata ke teman pena", "Target: anak bisa menulis pesan singkat ke teman"]],
  [108, "Perasaan & alasan (karena)", ["Kata: worried, excited, bored, nervous, because", "Kalimat: I'm excited because it's my birthday.", "Aktivitas: roda perasaan: putar & beri alasan", "Target: anak bisa menyatakan perasaan dengan alasan"]],
  [109, "Cerita bergambar panjang", ["Kata: first, next, after that, finally, suddenly", "Kalimat: Suddenly, the dog ran away!", "Aktivitas: ceritakan 6 gambar berurutan (gaya Flyers)", "Target: anak bisa menceritakan rangkaian gambar"]],
  [110, "Libur sekolah", ["Kata: camp, trip, relatives, village, holiday", "Kalimat: Last holiday I went camping with my family.", "Aktivitas: tulis diari libur 5 kalimat", "Target: anak bisa menulis tentang liburan"]],
  [111, "Lomba & olahraga", ["Kata: race, win, lose, team, medal, champion", "Kalimat: Our team won the race!", "Aktivitas: komentator lomba pura-pura", "Target: anak bisa menceritakan lomba/pertandingan"]],
  [112, "Review + presentasi \"Hari Terbaikku\"", ["Kata: ulang kosakata A2.1", "Kalimat: The best day of my life was…", "Aktivitas: presentasi 2 menit dengan foto/gambar", "Target: anak bisa presentasi cerita lampau runtut"]],
]);

const a2_2 = toSessions([
  [113, "Negara & benua", ["Kata: Asia, Europe, Africa, continent, ocean", "Kalimat: Indonesia is in Asia.", "Aktivitas: puzzle peta dunia di layar", "Target: anak bisa menyebut benua & letak negara"]],
  [114, "Kota besar di negara bahasa itu", ["Kata: London, New York, Sydney, Big Ben, bridge", "Kalimat: Big Ben is in London.", "Aktivitas: tur virtual foto ikon kota", "Target: anak bisa menyebut kota besar & ikonnya"]],
  [115, "Perjalanan: bandara & kereta", ["Kata: airport, ticket, passport, platform, gate", "Kalimat: Where's gate five? — The train leaves at ten.", "Aktivitas: role-play check-in bandara", "Target: anak bisa berkomunikasi di bandara/stasiun"]],
  [116, "Menginap di hotel", ["Kata: room, key, reception, lift, breakfast", "Kalimat: I'd like a room for two nights, please.", "Aktivitas: role-play resepsionis & tamu", "Target: anak bisa memesan kamar sederhana"]],
  [117, "Siap-siap bepergian", ["Kata: suitcase, pack, toothbrush, sunglasses, map", "Kalimat: Don't forget your passport!", "Aktivitas: daftar barang bawaan + kemas tas", "Target: anak bisa membuat daftar persiapan perjalanan"]],
  [118, "Tokoh terkenal", ["Kata: famous, born, wrote, invented, life", "Kalimat: Kartini was born in 1879.", "Aktivitas: kartu biografi tokoh pilihan anak", "Target: anak bisa menceritakan tokoh terkenal"]],
  [119, "Penemuan & teknologi", ["Kata: invent, telephone, light bulb, computer, robot", "Kalimat: Who invented the telephone?", "Aktivitas: rancang penemuan sendiri + gambar", "Target: anak bisa menjelaskan sebuah penemuan"]],
  [120, "Luar angkasa", ["Kata: planet, Earth, Mars, rocket, astronaut", "Kalimat: Mars is a red planet.", "Aktivitas: buat roket kertas + hitung mundur", "Target: anak bisa menyebut planet & fakta singkat"]],
  [121, "Dinosaurus", ["Kata: dinosaur, huge, sharp teeth, ate, extinct", "Kalimat: T-Rex had sharp teeth.", "Aktivitas: kuis fakta dinosaurus", "Target: anak bisa mendeskripsikan dinosaurus (past)"]],
  [122, "Laut & ekosistem", ["Kata: coral reef, whale, dolphin, plastic, protect", "Kalimat: Coral reefs are home to many fish.", "Aktivitas: poster \"Save the Ocean\"", "Target: anak bisa menjelaskan ekosistem laut sederhana"]],
  [123, "Cuaca ekstrem & tetap aman", ["Kata: flood, earthquake, thunder, safe, shelter", "Kalimat: During an earthquake, get under a table.", "Aktivitas: latihan langkah aman gempa (role-play)", "Target: anak bisa memberi tips aman cuaca ekstrem"]],
  [124, "Paling… (superlatif)", ["Kata: the biggest, the tallest, the best, the most", "Kalimat: The blue whale is the biggest animal.", "Aktivitas: kuis rekor dunia", "Target: anak bisa memakai superlatif"]],
  [125, "Membaca artikel anak", ["Kata: article, title, fact, interesting, true/false", "Kalimat: The article is about… — It's true!", "Aktivitas: baca artikel 150 kata + soal benar/salah", "Target: anak bisa memahami teks informatif pendek"]],
  [126, "Diari perjalanan", ["Kata: Day 1, arrived, visited, felt, amazing", "Kalimat: Day 1: We arrived in London. It was rainy.", "Aktivitas: tulis diari 3 hari perjalanan impian", "Target: anak bisa menulis diari perjalanan"]],
  [127, "Kuis dunia", ["Kata: capital, flag, longest, highest, question", "Kalimat: What's the capital of Australia? — Canberra!", "Aktivitas: kuis cepat bergaya game show", "Target: anak bisa menjawab & membuat soal kuis"]],
  [128, "Review + presentasi negara", ["Kata: ulang kosakata A2.2", "Kalimat: Today I'm going to talk about…", "Aktivitas: presentasi 2–3 menit satu negara pilihan", "Target: anak bisa presentasi negara secara runtut"]],
]);

const a2_3 = toSessions([
  [129, "Menggambar & kerajinan", ["Kata: paint, glue, scissors, paper, colour in", "Kalimat: First, cut the paper. Then glue it.", "Aktivitas: buat origami/kartu pop-up sambil jelaskan", "Target: anak bisa menjelaskan cara membuat kerajinan"]],
  [130, "Alat musik", ["Kata: guitar, piano, drums, violin, angklung", "Kalimat: I'd like to learn the drums.", "Aktivitas: tebak bunyi alat musik", "Target: anak bisa menyebut & mendeskripsikan alat musik"]],
  [131, "Ulasan film sederhana", ["Kata: story, ending, actor, boring, brilliant", "Kalimat: I liked it because the ending was funny.", "Aktivitas: tulis ulasan film dengan bintang 1–5", "Target: anak bisa memberi ulasan film singkat"]],
  [132, "Buku favorit", ["Kata: author, chapter, main character, adventure", "Kalimat: My favourite book is about a brave girl.", "Aktivitas: \"book talk\" 1 menit", "Target: anak bisa menceritakan buku favoritnya"]],
  [133, "Membuat komik", ["Kata: speech bubble, panel, hero, villain", "Kalimat: \"Help! Where are you?\" said the hero.", "Aktivitas: buat komik 4 panel dengan dialog", "Target: anak bisa menulis dialog dalam komik"]],
  [134, "Lelucon & tebak-tebakan", ["Kata: joke, riddle, funny, answer, guess", "Kalimat: What has four legs but can't walk? — A table!", "Aktivitas: tukar lelucon & riddle dengan guru", "Target: anak bisa menyampaikan riddle sederhana"]],
  [135, "Pesta & perayaan", ["Kata: decorate, costume, celebrate, guest, music", "Kalimat: We decorated the room with balloons.", "Aktivitas: rencanakan pesta kelas impian", "Target: anak bisa menjelaskan persiapan pesta"]],
  [136, "Mengundang & menolak dengan sopan", ["Kata: Would you like to…?, I'd love to, I'm afraid", "Kalimat: Sorry, I can't. I'm visiting my aunt.", "Aktivitas: role-play telepon undangan", "Target: anak bisa menerima/menolak undangan dengan sopan"]],
  [137, "Memberi saran", ["Kata: should, shouldn't, advice, problem, try", "Kalimat: You should drink more water.", "Aktivitas: \"kotak masalah\": beri saran tiap kartu", "Target: anak bisa memberi saran dengan should"]],
  [138, "Menurutku… (pendapat)", ["Kata: I think, I don't think, agree, disagree", "Kalimat: I think cats are better than dogs.", "Aktivitas: \"Would you rather…?\" + alasan", "Target: anak bisa menyatakan pendapat dengan alasan"]],
  [139, "Teka-teki & logika", ["Kata: clue, puzzle, solve, because, so", "Kalimat: It can't be Tom because he was at home.", "Aktivitas: teka-teki detektif dengan petunjuk tertulis", "Target: anak bisa bernalar dengan because/so"]],
  [140, "Menulis naskah drama pendek", ["Kata: script, scene, character, narrator, line", "Kalimat: NARRATOR: One day, a fox met a crow.", "Aktivitas: tulis naskah fabel \"The Fox and the Crow\"", "Target: anak bisa menulis naskah drama pendek"]],
  [141, "Latihan drama", ["Kata: rehearse, loud, slowly, expression, act", "Kalimat: Say it again, louder please!", "Aktivitas: latihan intonasi & ekspresi tiap peran", "Target: anak bisa membaca dialog dengan ekspresi"]],
  [142, "Pentas drama", ["Kata: stage, audience, props, bow, applause", "Kalimat: Thank you for watching!", "Aktivitas: pentas online dengan properti rumah (ortu ikut nonton)", "Target: anak bisa memerankan drama pendek utuh"]],
  [143, "Puisi pendek", ["Kata: rhyme, poem, line, cat/hat, day/play", "Kalimat: I see a cat, it wears a hat.", "Aktivitas: tulis puisi berima 4 baris", "Target: anak bisa membuat puisi berima sederhana"]],
  [144, "Review", ["Kata: ulang kosakata A2.3", "Kalimat: should, I think, would you like…", "Aktivitas: \"talent show\": puisi, riddle atau komik", "Target: anak bisa memakai bahasa kreatif dengan percaya diri"]],
]);

const a2_4 = toSessions([
  [145, "Daur ulang", ["Kata: recycle, reuse, reduce, bottle, cardboard", "Kalimat: We can reuse old bottles as pots.", "Aktivitas: buat kerajinan dari barang bekas", "Target: anak bisa menjelaskan cara daur ulang"]],
  [146, "Gaya hidup sehat", ["Kata: exercise, sleep, fruit, sugar, enough", "Kalimat: We should sleep for nine hours.", "Aktivitas: rancang menu & jadwal sehat seminggu", "Target: anak bisa memberi tips hidup sehat"]],
  [147, "Uang saku & menabung", ["Kata: pocket money, save, spend, piggy bank", "Kalimat: I save money to buy a new bike.", "Aktivitas: rencana tabungan sederhana", "Target: anak bisa membicarakan rencana menabung"]],
  [148, "Bijak di internet", ["Kata: stranger, fake, share, privacy, report", "Kalimat: If a stranger messages you, tell an adult.", "Aktivitas: skenario \"What would you do?\"", "Target: anak bisa menjelaskan sikap aman di internet"]],
  [149, "Wawancara cita-cita", ["Kata: interview, job, skills, why, future", "Kalimat: What do you want to be? Why?", "Aktivitas: wawancara anggota keluarga, lapor ke guru", "Target: anak bisa melakukan & melaporkan wawancara"]],
  [150, "Sekolah di negara bahasa itu", ["Kata: Year 5, term, uniform, packed lunch, assembly", "Kalimat: In the UK, children start school at four or five.", "Aktivitas: bandingkan sekolah UK vs Indonesia (tabel)", "Target: anak bisa membandingkan dua sistem sekolah"]],
  [151, "Video call dengan teman", ["Kata: Can you hear me?, mute, screen, call back", "Kalimat: Sorry, you're on mute!", "Aktivitas: simulasi video call dengan tokoh pura-pura", "Target: anak bisa bercakap lancar dalam video call"]],
  [152, "Berita anak", ["Kata: news, report, happened, reporter, today", "Kalimat: Today, a baby panda was born at the zoo.", "Aktivitas: jadi reporter berita 1 menit", "Target: anak bisa melaporkan berita singkat"]],
  [153, "Bercerita urut (pertama, lalu, akhirnya)", ["Kata: first, then, after that, in the end", "Kalimat: First, we packed. In the end, we got home.", "Aktivitas: susun kartu cerita acak lalu ceritakan", "Target: anak bisa bercerita urut dengan kata sambung"]],
  [154, "Menulis cerita pendek", ["Kata: beginning, middle, ending, title, character", "Kalimat: One sunny morning, Mia found a map…", "Aktivitas: tulis cerita 60–80 kata (gaya Flyers)", "Target: anak bisa menulis cerita pendek utuh"]],
  [155, "Debat mini", ["Kata: I think, because, but, on the other hand", "Kalimat: Homework is good because we practise.", "Aktivitas: debat seru \"Pets or no pets?\"", "Target: anak bisa berargumen dengan alasan sederhana"]],
  [156, "Latihan ujian anak 1", ["Kata: Listening, Reading & Writing, question, tick", "Kalimat: Look and read. Write yes or no.", "Aktivitas: latihan format Cambridge Flyers (L & RW)", "Target: anak paham format soal Flyers"]],
  [157, "Latihan ujian anak 2", ["Kata: Speaking, find the differences, tell the story", "Kalimat: In my picture, there are two birds.", "Aktivitas: simulasi Speaking Flyers dengan guru", "Target: anak percaya diri menghadapi ujian Flyers"]],
  [158, "Proyek akhir: persiapan", ["Kata: topic, research, slide, notes, practise", "Kalimat: My project is about…", "Aktivitas: pilih topik, kumpulkan fakta, buat slide", "Target: anak bisa menyiapkan presentasi proyek"]],
  [159, "Presentasi proyek akhir", ["Kata: introduce, explain, questions, thank you", "Kalimat: Does anyone have any questions?", "Aktivitas: presentasi 3–5 menit + tanya jawab (ortu ikut)", "Target: anak bisa presentasi & menjawab pertanyaan"]],
  [160, "Wisuda Young Explorer + rekomendasi lanjut", ["Kata: graduate, certificate, proud, next level", "Kalimat: I'm proud of myself!", "Aktivitas: wisuda online + e-sertifikat A2", "Target: anak siap lanjut ke jalur dewasa A2 → B1"]],
]);

const kids: KidsCurriculum = {
  slug: "english",
  overview:
    "Kelas English anak 1-on-1 via Zoom: mulai dari lagu, gerak dan permainan untuk si kecil, lalu naik ke membaca, menulis, cerita dan presentasi. Kurikulum selaras dengan Cambridge Young Learners (Starters, Movers, Flyers).",
  exams: "Cambridge YLE: Starters (Pre-A1) → Movers (A1) → Flyers (A2)",
  levels: [
    {
      code: "Pre-A1",
      tier: "Little Learner",
      age: "5–8 tahun",
      duration: "30 menit/sesi",
      name: "Little Learner",
      description:
        "English lewat lagu anak, gerak dan permainan; fokus mendengar dan berbicara, hampir tanpa baca-tulis. Setara Cambridge Starters.",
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
        "Mulai membaca dan menulis kalimat lengkap: phonics, present simple, can, there is/are hingga past simple. Setara Cambridge Movers.",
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
        "Bercerita, menulis cerita dan email, drama, presentasi proyek, serta latihan format ujian Cambridge Flyers.",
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
