// [silabus-kids-v1] Silabus Kelas Anak — Bahasa Spanyol (Kids).
// Pre-A1 Little Learner (5–8 th, 30 mnt) → A1 & A2 Young Explorer (9–12 th, 45 mnt).
import type { SessionPreview } from "../types";
import type { KidsCurriculum } from "./types";

type Raw = [number, string, string[]];

const toSessions = (raw: Raw[]): SessionPreview[] =>
  raw.map(([number, title, topics]) => ({ number, title, topics }));

// ============================================================================
// Pre-A1 — Little Learner (lisan, lagu & gerak)
// ============================================================================
const pre1 = toSessions([
  [1, "¡Hola! Salam & nama", ["Kata: hola, adiós, nombre, yo, tú", "Kalimat: Me llamo Dina. — ¿Cómo te llamas?", "Aktivitas: lagu sapaan buatan pengajar + lempar bola virtual sebut nama", "Target: anak bisa menyapa & menyebut namanya"]],
  [2, "¿Qué tal? Perasaan", ["Kata: bien, mal, feliz, triste, cansado", "Kalimat: ¿Qué tal? — Estoy bien. ¡Gracias!", "Aktivitas: kartu wajah emoji, anak menirukan ekspresi di kamera", "Target: anak bisa menjawab kabar dengan 1–2 kata perasaan"]],
  [3, "Warna", ["Kata: rojo, azul, amarillo, verde, blanco, negro", "Kalimat: ¿De qué color es? — Es rojo.", "Aktivitas: game 'cari benda warna rojo di rumah' lalu tunjukkan ke kamera", "Target: anak bisa menyebut 6 warna dasar"]],
  [4, "Angka 1–5", ["Kata: uno, dos, tres, cuatro, cinco", "Kalimat: ¿Cuántos hay? — Hay tres.", "Aktivitas: lagu hitung jari + hitung mainan di meja", "Target: anak bisa berhitung 1–5"]],
  [5, "Angka 6–10", ["Kata: seis, siete, ocho, nueve, diez", "Kalimat: Tengo diez dedos. — Aku punya 10 jari.", "Aktivitas: lagu 'Un elefante se balanceaba' sambil menghitung gajah", "Target: anak bisa berhitung 1–10"]],
  [6, "Bentuk", ["Kata: el círculo, el cuadrado, el triángulo, la estrella, el corazón", "Kalimat: Es un círculo azul.", "Aktivitas: gambar bentuk di kertas, tunjukkan & sebut warnanya", "Target: anak bisa menyebut 5 bentuk + warnanya"]],
  [7, "Anggota tubuh (kepala, wajah)", ["Kata: la cabeza, los ojos, la nariz, la boca, las orejas, el pelo", "Kalimat: Esta es mi nariz. — Ini hidungku.", "Aktivitas: game 'Simón dice: tócate la nariz'", "Target: anak bisa menunjuk & menyebut bagian wajah"]],
  [8, "Anggota tubuh (tangan, kaki)", ["Kata: los hombros, las rodillas, los pies, las manos, los brazos", "Kalimat: ¡Mueve las manos! ¡Toca los pies!", "Aktivitas: lagu 'Cabeza, hombros, rodillas y pies' + gerak cepat-lambat", "Target: anak bisa menyebut & menggerakkan anggota tubuh"]],
  [9, "Keluargaku", ["Kata: mamá, papá, el hermano, la hermana, el abuelo, la abuela", "Kalimat: Esta es mi mamá. — Ini mamaku.", "Aktivitas: lagu jari keluarga + tunjukkan foto keluarga di kamera", "Target: anak bisa memperkenalkan anggota keluarga"]],
  [10, "Hewan peliharaan", ["Kata: el perro, el gato, el pez, el pájaro, el conejo", "Kalimat: Tengo un gato. — ¿Tienes un perro?", "Aktivitas: tebak suara hewan (guau, miau) + lagu buatan pengajar", "Target: anak bisa menyebut 5 hewan peliharaan"]],
  [11, "Mainanku", ["Kata: la pelota, la muñeca, el coche, el oso, el globo", "Kalimat: Me gusta mi pelota.", "Aktivitas: show & tell mainan favorit di depan kamera", "Target: anak bisa menyebut & menunjukkan mainannya"]],
  [12, "Di kelas (pensil, buku, tas)", ["Kata: el lápiz, el libro, la mochila, la goma, las tijeras", "Kalimat: ¿Qué es esto? — Es un lápiz.", "Aktivitas: game 'tráeme…' — anak ambil benda di meja secepatnya", "Target: anak bisa menyebut 5 alat sekolah"]],
  [13, "Instruksi kelas (duduk, berdiri, dengar)", ["Kata: siéntate, levántate, escucha, mira, salta, silencio", "Kalimat: ¡Levántate! ¡Siéntate! ¡Escucha!", "Aktivitas: TPR 'Simón dice' versi instruksi kelas", "Target: anak bisa merespons 6 instruksi kelas dengan gerakan"]],
  [14, "Buah", ["Kata: la manzana, el plátano, la naranja, la fresa, la uva, la piña", "Kalimat: Me gusta la fresa. ¡Mmm, rica!", "Aktivitas: tebak buah dari gambar setengah tertutup", "Target: anak bisa menyebut 6 buah"]],
  [15, "Ulang tahun & umur", ["Kata: el cumpleaños, la tarta, las velas, el regalo, años", "Kalimat: ¿Cuántos años tienes? — Tengo seis años.", "Aktivitas: lagu 'Cumpleaños feliz' + tiup lilin pura-pura", "Target: anak bisa menyebut umurnya"]],
  [16, "Review: Show & Tell", ["Kata: review warna, angka 1–10, tubuh, keluarga, hewan", "Kalimat: Me llamo… Tengo… años. Me gusta…", "Aktivitas: show & tell 3 kalimat + stiker bintang digital", "Target: anak bisa memperkenalkan diri dalam 3 kalimat pendek"]],
]);

const pre2 = toSessions([
  [17, "Makanan favorit", ["Kata: el pan, el arroz, el huevo, el pollo, la pizza, la sopa", "Kalimat: Me gusta el pollo. — Aku suka ayam.", "Aktivitas: 'piring ajaib': anak menggambar makanan favorit di piring kertas", "Target: anak bisa menyebut makanan favoritnya"]],
  [18, "Minuman, suka & tidak suka", ["Kata: el agua, la leche, el zumo/jugo, el chocolate, el té", "Kalimat: Me gusta la leche. No me gusta el té.", "Aktivitas: jempol atas/bawah untuk tiap minuman di layar", "Target: anak bisa mengatakan suka & tidak suka"]],
  [19, "Rumahku (ruangan)", ["Kata: la casa, la cocina, el baño, el salón, el dormitorio", "Kalimat: ¿Dónde estás? — Estoy en la cocina.", "Aktivitas: tur rumah lewat kamera, sebut tiap ruangan", "Target: anak bisa menyebut 5 ruangan di rumah"]],
  [20, "Di kamarku", ["Kata: la cama, la mesa, la silla, la lámpara, la ventana, la puerta", "Kalimat: En mi habitación hay una cama.", "Aktivitas: 'toca la cama' — anak lari & sentuh benda di kamarnya", "Target: anak bisa menyebut 6 benda di kamar"]],
  [21, "Pakaian", ["Kata: la camiseta, los pantalones, el vestido, los zapatos, el gorro", "Kalimat: Llevo una camiseta roja.", "Aktivitas: dress-up boneka kertas + sebut pakaian & warnanya", "Target: anak bisa menyebut 5 pakaian + warna"]],
  [22, "Cuaca", ["Kata: el sol, la lluvia, el viento, la nube, la nieve", "Kalimat: ¿Qué tiempo hace? — Hace sol. Llueve.", "Aktivitas: lagu cuaca buatan pengajar + gerakan hujan/angin", "Target: anak bisa menyebut cuaca hari ini"]],
  [23, "Hewan di kebun binatang", ["Kata: el león, el elefante, la jirafa, el mono, el tigre, el oso", "Kalimat: ¡Mira! Es un león grande.", "Aktivitas: tebak hewan dari gerakan (charades) di kamera", "Target: anak bisa menyebut 6 hewan kebun binatang"]],
  [24, "Hewan di peternakan & suaranya", ["Kata: la vaca, el cerdo, la gallina, el pollito, el caballo, la oveja", "Kalimat: La vaca dice 'mu'. Los pollitos dicen 'pío'.", "Aktivitas: lagu tradisional 'Los pollitos dicen' + tebak suara hewan", "Target: anak bisa mencocokkan hewan & suaranya"]],
  [25, "Angka 11–20", ["Kata: once, doce, trece, quince, dieciséis, veinte", "Kalimat: Cuento hasta veinte. — Aku hitung sampai 20.", "Aktivitas: lompat sambil berhitung 1–20 di depan kamera", "Target: anak bisa berhitung sampai 20"]],
  [26, "Besar-kecil, banyak-sedikit", ["Kata: grande, pequeño, mucho, poco, largo, corto", "Kalimat: El elefante es grande. El ratón es pequeño.", "Aktivitas: sortir mainan besar vs kecil di meja", "Target: anak bisa membandingkan besar-kecil"]],
  [27, "Aku bisa lari, lompat, berenang", ["Kata: correr, saltar, nadar, bailar, volar, cantar", "Kalimat: Yo puedo saltar. ¿Puedes nadar?", "Aktivitas: game gerak 'yo puedo…' — anak memperagakan", "Target: anak bisa mengatakan 'yo puedo' + 1 kata kerja"]],
  [28, "Kendaraan", ["Kata: el coche, el autobús, el tren, el avión, el barco, la bici", "Kalimat: ¡Pi, pi! Es un coche.", "Aktivitas: lagu 'Las ruedas del autobús' + bunyi kendaraan", "Target: anak bisa menyebut 6 kendaraan"]],
  [29, "Di mana? (atas, bawah, dalam)", ["Kata: en, encima de, debajo de, dentro de, al lado de", "Kalimat: ¿Dónde está el gato? — Debajo de la mesa.", "Aktivitas: sembunyikan boneka, anak tebak posisinya", "Target: anak bisa menyebut posisi benda"]],
  [30, "Hari dalam seminggu", ["Kata: lunes, martes, miércoles, jueves, viernes, sábado, domingo", "Kalimat: Hoy es lunes. — Hari ini Senin.", "Aktivitas: lagu hari buatan pengajar + tepuk tangan tiap hari", "Target: anak bisa menyebut 7 hari berurutan"]],
  [31, "Rutinitas pagi & waktu makan", ["Kata: despertarse, lavarse, desayunar, comer, cenar, dormir", "Kalimat: Me lavo los dientes. Desayuno pan.", "Aktivitas: peragakan rutinitas pagi sambil menyebut kata kerja", "Target: anak bisa menyebut 3 kegiatan pagi"]],
  [32, "Review: cerita bergambar", ["Kata: review rumah, hewan, cuaca, pakaian, kendaraan", "Kalimat: Hay un perro. Hace sol. El perro está en la casa.", "Aktivitas: ceritakan gambar besar bersama pengajar, kata per kata", "Target: anak bisa menyebut 5 hal dari gambar cerita"]],
]);

const pre3 = toSessions([
  [33, "Taman bermain", ["Kata: el parque, el columpio, el tobogán, la arena, el árbol", "Kalimat: ¡Vamos al parque! Me gusta el tobogán.", "Aktivitas: gambar taman impian + sebut isinya", "Target: anak bisa menyebut 5 benda di taman bermain"]],
  [34, "Sekolah & temanku", ["Kata: el colegio, el amigo, la amiga, el profesor, la profesora", "Kalimat: Mi amiga se llama Sofía.", "Aktivitas: boneka jari memperkenalkan teman", "Target: anak bisa memperkenalkan temannya"]],
  [35, "Pekerjaan (dokter, guru, polisi)", ["Kata: el médico, la profesora, el policía, el bombero, el cocinero", "Kalimat: Es un bombero. ¡Apaga el fuego!", "Aktivitas: tebak profesi dari topi/benda + bermain peran", "Target: anak bisa menyebut 5 pekerjaan"]],
  [36, "Laut & hewan laut", ["Kata: el mar, el pez, la ballena, el pulpo, el delfín, la tortuga", "Kalimat: El pulpo tiene ocho brazos.", "Aktivitas: gerak berenang ala hewan laut + hitung kaki gurita", "Target: anak bisa menyebut 6 hewan laut"]],
  [37, "Alam: matahari, bulan, bintang", ["Kata: el sol, la luna, las estrellas, el cielo, el día, la noche", "Kalimat: De noche hay luna y estrellas.", "Aktivitas: lagu 'Estrellita, ¿dónde estás?' + kerajinan bintang", "Target: anak bisa membedakan siang & malam"]],
  [38, "Sayuran", ["Kata: la zanahoria, el tomate, la patata/papa, el maíz, la lechuga", "Kalimat: La zanahoria es naranja.", "Aktivitas: tebak sayur dari warnanya + gambar sup sayur", "Target: anak bisa menyebut 5 sayuran"]],
  [39, "Di toko: \"Mau ini, berapa?\"", ["Kata: la tienda, quiero, esto, euros/pesos, gracias", "Kalimat: Quiero esto, por favor. ¿Cuánto cuesta?", "Aktivitas: main toko-tokoan dengan mainan & uang kertas", "Target: anak bisa meminta barang dengan sopan"]],
  [40, "Hobi", ["Kata: pintar, cantar, bailar, jugar al fútbol, leer", "Kalimat: Me gusta bailar. ¿Y a ti?", "Aktivitas: charades hobi — pengajar tebak gerakan anak", "Target: anak bisa menyebut hobinya"]],
  [41, "Liburan & musim", ["Kata: la playa, la montaña, el verano, el invierno, la primavera, el otoño", "Kalimat: En verano voy a la playa.", "Aktivitas: sortir gambar pakaian ke musim yang cocok", "Target: anak bisa menyebut 4 musim & 1 tempat liburan"]],
  [42, "Hari raya: Los Reyes & la piñata", ["Kata: los Reyes Magos, el regalo, la piñata, los caramelos, la fiesta", "Kalimat: ¡Dale, dale, dale! ¡Feliz Día de Reyes!", "Aktivitas: buat mini piñata kertas + nyanyian tradisional 'Dale, dale, dale'", "Target: anak bisa bercerita singkat tentang Día de Reyes & piñata"]],
  [43, "Berhitung puluhan (sampai 50/100)", ["Kata: diez, veinte, treinta, cuarenta, cincuenta, cien", "Kalimat: Diez, veinte, treinta… ¡cien!", "Aktivitas: lompat tiap puluhan + kumpulkan 10 kelompok sedotan", "Target: anak bisa menyebut puluhan sampai 100"]],
  [44, "Lapar, capek, sakit", ["Kata: hambre, sed, sueño, cansado, me duele", "Kalimat: Tengo hambre. Me duele la cabeza.", "Aktivitas: mimik & tebak perasaan tubuh", "Target: anak bisa mengatakan lapar, haus, mengantuk"]],
  [45, "Sopan santun (tolong, maaf, terima kasih)", ["Kata: por favor, gracias, de nada, perdón, lo siento", "Kalimat: ¿Me das el lápiz, por favor? — ¡Gracias!", "Aktivitas: lagu kata ajaib buatan pengajar + bermain peran boneka", "Target: anak bisa memakai 4 kata sopan santun"]],
  [46, "Dongeng pendek", ["Kata: el lobo, los tres cerditos, la casa, soplar", "Kalimat: Soplaré y soplaré… ¡y la casa derribaré!", "Aktivitas: dongeng 'Los tres cerditos' dengan boneka kertas", "Target: anak bisa menirukan kalimat kunci dongeng"]],
  [47, "Proyek buku \"Tentang Aku\"", ["Kata: yo, mi familia, mi color favorito, mi animal", "Kalimat: Me llamo… Mi color favorito es…", "Aktivitas: buat buku mini 4 halaman berisi gambar tentang diri", "Target: anak bisa menceritakan buku 'Sobre mí'"]],
  [48, "Review & wisuda Little Learner", ["Kata: review semua tema Little Learner", "Kalimat: ¡Hola! Me llamo… Tengo… años. Me gusta…", "Aktivitas: presentasi buku 'Sobre mí' + lagu favorit + sertifikat", "Target: anak bisa tampil percaya diri 1 menit dalam bahasa Spanyol"]],
]);

// ============================================================================
// A1 — Young Explorer (mulai baca-tulis)
// ============================================================================
const a1_1 = toSessions([
  [49, "Perkenalan lengkap (nama, umur, asal)", ["Kata: llamarse, tener, ser de, vivir en, Indonesia", "Kalimat: Me llamo Rafi, tengo 10 años y soy de Indonesia.", "Aktivitas: tulis kartu profil 3 kalimat lalu bacakan", "Target: anak bisa memperkenalkan diri lengkap lisan & tulis"]],
  [50, "El abecedario: mengeja nama (ñ, ll, rr)", ["Kata: el abecedario, la letra, la ñ, la ll, la rr, la ch", "Kalimat: ¿Cómo se escribe? — Se escribe R-A-F-I.", "Aktivitas: lagu alfabet + tebak kata dengan ñ (niño, España, mañana)", "Target: anak bisa mengeja namanya & melafalkan ñ, ll, rr"]],
  [51, "Angka 1–100", ["Kata: veintiuno, treinta y dos, cuarenta y cinco, noventa, cien", "Kalimat: Mi número de teléfono es… — ¿Cuántos son?", "Aktivitas: bingo angka 1–100 di papan virtual", "Target: anak bisa membaca & menulis angka 1–100"]],
  [52, "Keluarga & ciri fisik", ["Kata: alto, bajo, rubio, moreno, el pelo largo, las gafas", "Kalimat: Mi hermano es alto y tiene el pelo corto.", "Aktivitas: game 'Adivina quién' dengan kartu wajah", "Target: anak bisa mendeskripsikan anggota keluarga"]],
  [53, "Hewan: punya apa, bisa apa", ["Kata: la cola, las alas, las patas, volar, nadar, trepar", "Kalimat: El pájaro tiene alas y puede volar.", "Aktivitas: buat kartu teka-teki hewan, pengajar menebak", "Target: anak bisa menulis 2 kalimat tentang hewan"]],
  [54, "Mata pelajaran", ["Kata: las matemáticas, el inglés, la música, el arte, la educación física", "Kalimat: Mi asignatura favorita es la música.", "Aktivitas: survei pelajaran favorit keluarga, isi tabel", "Target: anak bisa menyebut pelajaran favorit & alasannya"]],
  [55, "Jadwal sekolah & hari", ["Kata: el horario, el lunes, el recreo, la clase, por la mañana", "Kalimat: Los lunes tengo matemáticas.", "Aktivitas: tulis jadwal sekolah sendiri dalam bahasa Spanyol", "Target: anak bisa membaca & menjelaskan jadwalnya"]],
  [56, "Jam berapa?", ["Kata: la hora, en punto, y media, y cuarto, menos cuarto", "Kalimat: ¿Qué hora es? — Son las tres y media.", "Aktivitas: jam kertas buatan sendiri, putar & tebak jam", "Target: anak bisa menyebut jam penuh, setengah, seperempat"]],
  [57, "Rutinitas harian", ["Kata: me levanto, me ducho, voy al colegio, hago los deberes", "Kalimat: Me levanto a las seis y media.", "Aktivitas: susun kartu rutinitas berurutan + tulis caption", "Target: anak bisa menceritakan rutinitas dengan jam"]],
  [58, "Sarapan & makan siang", ["Kata: el desayuno, la comida, los cereales, el bocadillo, la fruta", "Kalimat: Para desayunar como pan con leche.", "Aktivitas: rancang menu sehat sehari & tulis daftarnya", "Target: anak bisa menyebut menu makan sehari"]],
  [59, "Suka & tidak suka (kalimat lengkap)", ["Kata: me gusta, me gustan, me encanta, odio, porque", "Kalimat: Me encantan los gatos, pero no me gusta el queso.", "Aktivitas: survei 'me gusta / no me gusta' dengan pengajar", "Target: anak bisa membedakan gusta/gustan dalam kalimat"]],
  [60, "Di rumahku ada…", ["Kata: hay, el jardín, la escalera, el sofá, la nevera", "Kalimat: En mi casa hay tres dormitorios.", "Aktivitas: gambar denah rumah + beri label bahasa Spanyol", "Target: anak bisa mendeskripsikan rumahnya dengan 'hay'"]],
  [61, "Kata depan tempat", ["Kata: encima de, debajo de, delante de, detrás de, entre", "Kalimat: El gato está detrás del sofá.", "Aktivitas: 'busca el tesoro' — petunjuk posisi benda di kamar", "Target: anak bisa memakai estar + kata depan tempat"]],
  [62, "Pakaian & warna", ["Kata: la falda, la chaqueta, los calcetines, el uniforme, rosa, gris", "Kalimat: Hoy llevo una camiseta azul y unos vaqueros.", "Aktivitas: peragaan busana mini di depan kamera", "Target: anak bisa mendeskripsikan pakaiannya (sesuai gender kata)"]],
  [63, "Cuaca & musim", ["Kata: hace frío, hace calor, está nublado, la estación", "Kalimat: En invierno hace frío. ¡En Indonesia hace calor!", "Aktivitas: bandingkan musim Spanyol vs musim di Indonesia", "Target: anak bisa menjelaskan cuaca & musim"]],
  [64, "Review + presentasi \"Keluargaku\"", ["Kata: review A1.1: keluarga, rumah, jam, rutinitas", "Kalimat: Esta es mi familia. Mi madre es… y es muy simpática.", "Aktivitas: presentasi 'Mi familia' dengan foto + 6 kalimat", "Target: anak bisa presentasi 1–2 menit tentang keluarganya"]],
]);

const a1_2 = toSessions([
  [65, "Hobi & olahraga", ["Kata: el fútbol, el baloncesto, la natación, jugar, hacer deporte", "Kalimat: Juego al fútbol los sábados.", "Aktivitas: kuis bintang sepak bola + gambar seragam tim", "Target: anak bisa menceritakan hobi & olahraganya"]],
  [66, "Bisa & tidak bisa", ["Kata: poder, puedo, no puedo, tocar la guitarra, montar en bici", "Kalimat: Puedo nadar, pero no puedo tocar el piano.", "Aktivitas: tantangan 'yo puedo…' (lompat 10x, sebut abjad cepat)", "Target: anak bisa menulis 3 hal yang bisa & tidak bisa"]],
  [67, "Akhir pekan", ["Kata: el fin de semana, visitar, ver la tele, ir al cine, descansar", "Kalimat: El sábado veo la tele y el domingo visito a mis abuelos.", "Aktivitas: isi kalender akhir pekan bergambar", "Target: anak bisa menceritakan kegiatan akhir pekan"]],
  [68, "Tempat-tempat di kota", ["Kata: el supermercado, el hospital, la biblioteca, el parque, la plaza", "Kalimat: En mi ciudad hay una biblioteca grande.", "Aktivitas: bangun kota dari kertas/balok, beri label", "Target: anak bisa menyebut 8 tempat di kota"]],
  [69, "Arah sederhana", ["Kata: a la derecha, a la izquierda, todo recto, la calle, cerca, lejos", "Kalimat: ¿Dónde está el parque? — Gira a la derecha.", "Aktivitas: navigasi peta kota di layar, anak beri arah", "Target: anak bisa memberi & mengikuti arah sederhana"]],
  [70, "Ke sekolah naik apa?", ["Kata: a pie, en coche, en autobús, en moto, en metro", "Kalimat: Voy al colegio en coche. ¿Y tú?", "Aktivitas: survei transportasi keluarga + grafik batang sederhana", "Target: anak bisa menyebut cara pergi ke sekolah"]],
  [71, "Belanja: harga & uang", ["Kata: el euro, el céntimo, el peso, caro, barato, cuesta", "Kalimat: ¿Cuánto cuesta el balón? — Cuesta diez euros.", "Aktivitas: toko online pura-pura, hitung total belanja", "Target: anak bisa bertanya & menjawab harga"]],
  [72, "Memesan di kantin/restoran", ["Kata: el menú, los churros, las tapas, la tortilla, el camarero", "Kalimat: Quiero churros con chocolate, por favor.", "Aktivitas: roleplay kafe Madrid: churros & tapas, bergantian peran", "Target: anak bisa memesan makanan dengan sopan"]],
  [73, "Sakit & ke dokter", ["Kata: me duele, la tripa, la garganta, la fiebre, el médico", "Kalimat: ¿Qué te pasa? — Me duele la garganta.", "Aktivitas: roleplay dokter-pasien dengan mainan dokter", "Target: anak bisa menjelaskan rasa sakit"]],
  [74, "Sedang apa sekarang?", ["Kata: estoy comiendo, estoy leyendo, está jugando, está durmiendo", "Kalimat: ¿Qué estás haciendo? — Estoy dibujando.", "Aktivitas: tebak kegiatan dari pantomim (estar + -ando/-iendo)", "Target: anak bisa memakai estar + gerundio sederhana"]],
  [75, "Bulan & ulang tahun", ["Kata: enero, febrero, marzo, abril, mayo, diciembre", "Kalimat: Mi cumpleaños es el doce de mayo.", "Aktivitas: buat kalender ulang tahun keluarga", "Target: anak bisa menyebut tanggal ulang tahunnya"]],
  [76, "Undangan pesta", ["Kata: la fiesta, la invitación, el sábado, a las cinco, ¿vienes?", "Kalimat: ¿Quieres venir a mi fiesta? — ¡Sí, claro!", "Aktivitas: desain & tulis kartu undangan pesta ulang tahun", "Target: anak bisa menulis undangan singkat"]],
  [77, "Hewan liar & habitatnya", ["Kata: la selva, el desierto, el bosque, el río, el loro, la serpiente", "Kalimat: El jaguar vive en la selva.", "Aktivitas: cocokkan hewan Amerika Latin ke habitatnya", "Target: anak bisa menulis 3 kalimat habitat hewan"]],
  [78, "Membaca cerita pendek", ["Kata: había una vez, el bosque, la niña, el lobo, al final", "Kalimat: Había una vez una niña llamada Caperucita Roja.", "Aktivitas: baca bersama 'Caperucita Roja' versi pendek + kuis", "Target: anak bisa membaca & menjawab 3 pertanyaan cerita"]],
  [79, "Menulis kartu ucapan", ["Kata: querido/querida, ¡felicidades!, un abrazo, besos, de", "Kalimat: Querida abuela: ¡Feliz cumpleaños! Un abrazo, Rafi.", "Aktivitas: buat kartu ucapan dengan hiasan, bacakan untuk keluarga", "Target: anak bisa menulis kartu ucapan 3–4 baris"]],
  [80, "Review + roleplay toko", ["Kata: review A1.2: kota, arah, harga, makanan", "Kalimat: Buenos días. ¿Tiene…? ¿Cuánto cuesta? Aquí tiene.", "Aktivitas: roleplay 'el mercado' lengkap: sapa, tanya, bayar", "Target: anak bisa berbelanja dalam dialog 6 giliran"]],
]);

const a1_3 = toSessions([
  [81, "Sahabatku (sifat)", ["Kata: simpático, divertido, amable, tímido, valiente, inteligente", "Kalimat: Mi mejor amiga es divertida y muy amable.", "Aktivitas: buat poster 'Mi mejor amigo/a' + ser + sifat", "Target: anak bisa mendeskripsikan sifat dengan 'ser'"]],
  [82, "Cita-citaku", ["Kata: el veterinario, la científica, el futbolista, la astronauta", "Kalimat: De mayor quiero ser veterinaria.", "Aktivitas: gambar diri di masa depan + 2 kalimat alasan", "Target: anak bisa menyebut cita-cita & alasannya"]],
  [83, "Kemarin aku… (lampau 1)", ["Kata: ayer, comí, jugué, fui, vi, hablé", "Kalimat: Ayer jugué al fútbol y comí paella.", "Aktivitas: 'diario de ayer' — 3 kalimat + gambar", "Target: anak bisa memakai pretérito 1 kata kerja umum"]],
  [84, "Liburanku (lampau 2)", ["Kata: fui a, visité, nadé, el viaje, fue genial", "Kalimat: En vacaciones fui a Bali. ¡Fue genial!", "Aktivitas: ceritakan foto liburan di kamera, pengajar bertanya", "Target: anak bisa menceritakan liburan dalam 4 kalimat lampau"]],
  [85, "Membandingkan (lebih…)", ["Kata: más… que, menos… que, tan… como, mayor, menor", "Kalimat: El elefante es más grande que el perro.", "Aktivitas: duel kartu hewan: bandingkan ukuran & kecepatan", "Target: anak bisa membuat kalimat perbandingan"]],
  [86, "Musik & lagu", ["Kata: la canción, el cantante, el ritmo, la guitarra, el flamenco", "Kalimat: Me gusta esta canción porque es alegre.", "Aktivitas: tepuk ritme flamenco (palmas) + lagu 'De colores'", "Target: anak bisa memberi pendapat tentang lagu"]],
  [87, "Kartun & film favorit", ["Kata: los dibujos animados, la película, el personaje, gracioso", "Kalimat: Mi película favorita es… El personaje es gracioso.", "Aktivitas: kartu film favorit: judul, tokoh, pendapat", "Target: anak bisa menjelaskan film favoritnya"]],
  [88, "Jaga lingkungan", ["Kata: la basura, reciclar, el agua, la planta, cuidar, apagar", "Kalimat: Hay que apagar la luz. Reciclo el plástico.", "Aktivitas: buat 5 aturan hijau untuk rumah", "Target: anak bisa menyebut 3 cara menjaga lingkungan"]],
  [89, "Negara & bendera", ["Kata: España, México, Argentina, Colombia, Perú, la bandera", "Kalimat: La bandera de España es roja y amarilla.", "Aktivitas: tebak bendera negara berbahasa Spanyol + warnai", "Target: anak bisa menyebut 5 negara berbahasa Spanyol & benderanya"]],
  [90, "Festival: Día de Muertos & La Tomatina", ["Kata: el Día de Muertos, el altar, las flores, la calavera, el tomate", "Kalimat: En México recordamos a la familia con flores.", "Aktivitas: hias tengkorak gula kertas (calavera) warna-warni", "Target: anak bisa menyebut 2 festival & maknanya secara sederhana"]],
  [91, "Makanan khas: tapas, paella, tacos", ["Kata: la paella, las tapas, los tacos, la tortilla, los churros", "Kalimat: La paella es de España. Los tacos son de México.", "Aktivitas: peta makanan: tempel makanan ke negara asalnya", "Target: anak bisa menyebut makanan khas & negaranya"]],
  [92, "Permainan tradisional", ["Kata: la rayuela, el escondite, la comba, saltar, contar", "Kalimat: Jugamos al escondite. ¡Uno, dos, tres, voy!", "Aktivitas: main 'rayuela' (engklek) di lantai rumah", "Target: anak bisa menjelaskan aturan 1 permainan"]],
  [93, "Membuat pertanyaan", ["Kata: ¿qué?, ¿quién?, ¿dónde?, ¿cuándo?, ¿por qué?, ¿cómo?", "Kalimat: ¿Dónde vives? ¿Por qué te gusta el fútbol?", "Aktivitas: wawancara pengajar: 6 pertanyaan dengan ¿ … ?", "Target: anak bisa menulis pertanyaan dengan tanda ¿ ? benar"]],
  [94, "Gadget & aman di internet", ["Kata: la tableta, el móvil, la contraseña, el juego, seguro", "Kalimat: No comparto mi contraseña. Pregunto a mis padres.", "Aktivitas: kuis 'seguro o no seguro' situasi online", "Target: anak bisa menyebut 3 aturan aman internet"]],
  [95, "Proyek poster \"Negaraku\"", ["Kata: la capital, la comida típica, el idioma, la isla, famoso", "Kalimat: Indonesia tiene muchas islas. La capital es Yakarta.", "Aktivitas: buat poster 'Mi país: Indonesia' 6 kalimat", "Target: anak bisa menulis & membacakan poster negaranya"]],
  [96, "Review A1 + e-sertifikat A1", ["Kata: review A1.1–A1.3", "Kalimat: ¡Hola! Me llamo… Ayer… Me gusta… porque…", "Aktivitas: tes lisan & tulis ringan + presentasi poster + e-sertifikat", "Target: anak bisa menuntaskan tes A1 & siap latihan DELE escolar A1"]],
]);

// ============================================================================
// A2 — Young Explorer (cerita, proyek, presentasi, latihan DELE escolar)
// ============================================================================
const a2_1 = toSessions([
  [97, "Rencana akhir pekan (akan)", ["Kata: voy a, vamos a, mañana, el próximo sábado, el plan", "Kalimat: El sábado voy a ir al cine con mi primo.", "Aktivitas: rencana akhir pekan impian dalam agenda mingguan", "Target: anak bisa memakai 'ir a + infinitivo'"]],
  [98, "Prakiraan cuaca", ["Kata: va a llover, la tormenta, grados, soleado, el pronóstico", "Kalimat: Mañana va a hacer sol y treinta grados.", "Aktivitas: rekam 'el tiempo' ala presenter TV dengan peta", "Target: anak bisa membawakan prakiraan cuaca 1 menit"]],
  [99, "Membantu di rumah", ["Kata: poner la mesa, hacer la cama, fregar los platos, barrer", "Kalimat: Yo hago la cama todos los días.", "Aktivitas: buat tabel tugas rumah mingguan keluarga", "Target: anak bisa menyebut tugas rumah & frekuensinya"]],
  [100, "Aturan rumah & sekolah (harus/tidak boleh)", ["Kata: tener que, hay que, no se puede, está prohibido", "Kalimat: Tengo que hacer los deberes. No se puede correr.", "Aktivitas: tulis aturan kelas lucu versi anak", "Target: anak bisa menyatakan kewajiban & larangan"]],
  [101, "Kebiasaan sehat", ["Kata: siempre, a menudo, a veces, nunca, dormir bien, beber agua", "Kalimat: Siempre bebo agua y nunca como mucho azúcar.", "Aktivitas: kuis kebiasaan sehat + skor pribadi", "Target: anak bisa memakai kata keterangan frekuensi"]],
  [102, "Resep sederhana (instruksi)", ["Kata: cortar, mezclar, añadir, el huevo, la harina, el azúcar", "Kalimat: Primero, mezcla la leche y el chocolate.", "Aktivitas: buat chocolate caliente / roti isi sambil memberi instruksi", "Target: anak bisa memberi instruksi resep 4 langkah"]],
  [103, "Belanja baju (ukuran, mencoba)", ["Kata: la talla, el probador, me queda grande, pequeño, otro color", "Kalimat: ¿Puedo probarme esta camiseta? — Me queda pequeña.", "Aktivitas: roleplay toko baju dengan pakaian sendiri", "Target: anak bisa membeli baju dalam dialog"]],
  [104, "Waktu aku kecil", ["Kata: cuando era pequeño, tenía, jugaba, vivía, me gustaba", "Kalimat: Cuando era pequeña, tenía un osito rosa.", "Aktivitas: bawa foto masa kecil, ceritakan pakai imperfecto", "Target: anak bisa memakai imperfecto sederhana"]],
  [105, "Hewan langka", ["Kata: en peligro, proteger, el lince ibérico, el oso panda, el orangután", "Kalimat: El lince ibérico vive en España y está en peligro.", "Aktivitas: kartu fakta hewan langka (lince ibérico vs orangutan)", "Target: anak bisa menulis 4 kalimat fakta hewan"]],
  [106, "Membaca peta", ["Kata: el norte, el sur, el este, el oeste, el mapa, la costa", "Kalimat: Madrid está en el centro de España.", "Aktivitas: berburu harta karun di peta Spanyol virtual", "Target: anak bisa membaca arah mata angin di peta"]],
  [107, "Pesan/email ke teman", ["Kata: hola, ¿qué tal?, te escribo para, hasta pronto, un saludo", "Kalimat: ¡Hola, Lucía! Te escribo para contarte mi semana.", "Aktivitas: tulis email ke sahabat pena imajiner (40–50 kata)", "Target: anak bisa menulis email singkat format DELE"]],
  [108, "Perasaan & alasan (karena)", ["Kata: contento, nervioso, enfadado, preocupado, porque", "Kalimat: Estoy nervioso porque mañana tengo un examen.", "Aktivitas: roda emosi + cerita situasi, anak beri alasan", "Target: anak bisa memakai estar + emosi + porque"]],
  [109, "Cerita bergambar panjang", ["Kata: un día, de repente, entonces, después, al final", "Kalimat: Un día, de repente, el perro encontró un mapa.", "Aktivitas: lanjutkan cerita 6 panel gambar secara lisan & tulis", "Target: anak bisa bercerita 6 kalimat berurutan"]],
  [110, "Libur sekolah", ["Kata: las vacaciones de verano, el campamento, la piscina, viajar", "Kalimat: En las vacaciones fui al campamento y nadé mucho.", "Aktivitas: buat scrapbook digital liburan sekolah", "Target: anak bisa menulis 5 kalimat lampau tentang liburan"]],
  [111, "Lomba & olahraga", ["Kata: ganar, perder, el partido, el equipo, el gol, la carrera", "Kalimat: Nuestro equipo ganó el partido dos a uno.", "Aktivitas: jadi komentator sepak bola 30 detik: ¡Gooool!", "Target: anak bisa melaporkan hasil pertandingan"]],
  [112, "Review + presentasi \"Hari Terbaikku\"", ["Kata: review A2.1: rencana, aturan, masa kecil, perasaan", "Kalimat: El mejor día de mi vida fue… porque…", "Aktivitas: presentasi 'El mejor día de mi vida' 2 menit", "Target: anak bisa presentasi dengan lampau & alasan"]],
]);

const a2_2 = toSessions([
  [113, "Negara & benua", ["Kata: Europa, América del Sur, Asia, África, Oceanía, el continente", "Kalimat: Argentina está en América del Sur.", "Aktivitas: puzzle peta dunia, tempel negara berbahasa Spanyol", "Target: anak bisa menyebut benua & letak negara"]],
  [114, "Kota besar: Madrid, Barcelona, Ciudad de México", ["Kata: el museo, el palacio, la Sagrada Familia, el metro, la capital", "Kalimat: En Barcelona está la Sagrada Familia.", "Aktivitas: tur virtual 3 kota + kartu pos digital", "Target: anak bisa menyebut 2 fakta tiap kota"]],
  [115, "Perjalanan: bandara & kereta", ["Kata: el aeropuerto, el billete, la maleta, el andén, la salida", "Kalimat: Un billete para Sevilla, por favor. ¿A qué hora sale?", "Aktivitas: roleplay loket kereta AVE + baca papan jadwal", "Target: anak bisa membeli tiket & membaca jadwal"]],
  [116, "Menginap di hotel", ["Kata: la habitación, la llave, la recepción, la reserva, el desayuno", "Kalimat: Tengo una reserva a nombre de Rafi.", "Aktivitas: roleplay resepsionis hotel bergantian", "Target: anak bisa check-in & bertanya fasilitas"]],
  [117, "Siap-siap bepergian", ["Kata: el pasaporte, el cepillo de dientes, la crema solar, necesitar", "Kalimat: Necesito el pasaporte y la crema solar.", "Aktivitas: packing list nyata — anak ambil barang di rumah", "Target: anak bisa menulis daftar barang bawaan"]],
  [118, "Tokoh terkenal", ["Kata: el pintor, la escritora, nació, pintó, escribió, famoso", "Kalimat: Frida Kahlo nació en México y pintó muchos cuadros.", "Aktivitas: kartu biografi singkat Picasso / Frida Kahlo", "Target: anak bisa menceritakan tokoh dalam 4 kalimat lampau"]],
  [119, "Penemuan & teknologi", ["Kata: inventar, el invento, el robot, el ordenador, útil", "Kalimat: El submarino fue un invento muy útil.", "Aktivitas: rancang penemuan sendiri & jelaskan fungsinya", "Target: anak bisa menjelaskan fungsi sebuah benda"]],
  [120, "Luar angkasa", ["Kata: el planeta, la Tierra, Marte, el cohete, el astronauta", "Kalimat: Marte es el planeta rojo.", "Aktivitas: susun tata surya + kartu fakta planet", "Target: anak bisa menyebut 8 planet & 1 fakta"]],
  [121, "Dinosaurus", ["Kata: el dinosaurio, carnívoro, herbívoro, el fósil, enorme", "Kalimat: El T-rex era carnívoro y muy grande.", "Aktivitas: lembar fakta dino favorit + tebak dino", "Target: anak bisa mendeskripsikan dino dengan imperfecto"]],
  [122, "Laut & ekosistem", ["Kata: el arrecife, el coral, el tiburón, el plástico, proteger", "Kalimat: El plástico es peligroso para las tortugas.", "Aktivitas: diagram rantai makanan laut + solusi plastik", "Target: anak bisa menjelaskan sebab-akibat sederhana"]],
  [123, "Cuaca ekstrem & tetap aman", ["Kata: el huracán, el terremoto, la inundación, la mochila de emergencia", "Kalimat: Si hay un terremoto, me pongo debajo de la mesa.", "Aktivitas: susun tas siaga darurat & latihan 'agáchate, cúbrete'", "Target: anak bisa menyebut langkah aman saat bencana"]],
  [124, "Paling… (superlatif)", ["Kata: el más alto, la más rápida, el mejor, el peor, del mundo", "Kalimat: El guepardo es el animal más rápido del mundo.", "Aktivitas: kuis rekor dunia 'el más… del mundo'", "Target: anak bisa membuat kalimat superlatif"]],
  [125, "Membaca artikel anak", ["Kata: el artículo, el título, la idea principal, según", "Kalimat: Según el artículo, los pingüinos no pueden volar.", "Aktivitas: baca artikel pendek + cari ide pokok & 3 detail", "Target: anak bisa menemukan ide pokok teks pendek"]],
  [126, "Diari perjalanan", ["Kata: el diario, querido diario, visitamos, probé, me sorprendió", "Kalimat: Querido diario: hoy visitamos el Parque del Retiro.", "Aktivitas: tulis diari 2 hari perjalanan imajiner ke Spanyol", "Target: anak bisa menulis diari 60 kata dengan lampau"]],
  [127, "Kuis dunia", ["Kata: la pregunta, la respuesta, correcto, incorrecto, el punto", "Kalimat: ¿Cuál es la capital de Perú? — Es Lima.", "Aktivitas: kuis ala acara TV: geografi dunia hispano", "Target: anak bisa bertanya & menjawab dengan '¿cuál…?'"]],
  [128, "Review + presentasi negara", ["Kata: review A2.2: perjalanan, tokoh, alam, superlatif", "Kalimat: Os presento México. Es un país grande y famoso por…", "Aktivitas: presentasi slide 1 negara berbahasa Spanyol 3 menit", "Target: anak bisa presentasi terstruktur tentang satu negara"]],
]);

const a2_3 = toSessions([
  [129, "Menggambar & kerajinan", ["Kata: pintar, recortar, pegar, el pegamento, el papel de colores", "Kalimat: Primero recorto el papel y luego lo pego.", "Aktivitas: buat papel picado (kertas guntingan Meksiko) sambil berinstruksi", "Target: anak bisa menjelaskan langkah kerajinan"]],
  [130, "Alat musik", ["Kata: la guitarra, las castañuelas, el tambor, la flauta, las maracas", "Kalimat: Las castañuelas son típicas de España.", "Aktivitas: buat maracas dari botol + main ritme bersama", "Target: anak bisa menyebut alat musik & asalnya"]],
  [131, "Ulasan film sederhana", ["Kata: la película, el argumento, recomendar, aburrido, emocionante", "Kalimat: Recomiendo esta película porque es emocionante.", "Aktivitas: tulis ulasan film 5 kalimat + beri bintang", "Target: anak bisa menulis ulasan dengan rekomendasi"]],
  [132, "Buku favorit", ["Kata: el libro, el autor, el capítulo, el protagonista, la aventura", "Kalimat: El protagonista de mi libro favorito es…", "Aktivitas: 'book talk' 1 menit + sampul buku buatan sendiri", "Target: anak bisa menceritakan isi buku favorit"]],
  [133, "Membuat komik", ["Kata: la viñeta, el bocadillo, el personaje, ¡Pum!, ¡Ay!", "Kalimat: —¿Adónde vas? —¡Voy a salvar el mundo!", "Aktivitas: buat komik 4 panel dengan dialog bahasa Spanyol", "Target: anak bisa menulis dialog pendek di balon kata"]],
  [134, "Lelucon & tebak-tebakan", ["Kata: el chiste, la adivinanza, gracioso, adivinar, la pista", "Kalimat: Oro parece, plata no es… ¿Qué es? — ¡El plátano!", "Aktivitas: adivinanzas tradisional + buat 1 tebak-tebakan sendiri", "Target: anak bisa membacakan & menjawab adivinanza"]],
  [135, "Pesta & perayaan", ["Kata: la Navidad, las uvas, Nochevieja, la Feria, celebrar", "Kalimat: En Nochevieja, en España comen doce uvas.", "Aktivitas: tradisi 12 uvas: makan 12 butir anggur/permen ikut hitungan", "Target: anak bisa membandingkan perayaan Spanyol & Indonesia"]],
  [136, "Mengundang & menolak dengan sopan", ["Kata: ¿te apetece?, me encantaría, lo siento, no puedo, otro día", "Kalimat: Lo siento, no puedo porque tengo clase. ¿Otro día?", "Aktivitas: roleplay ajakan via chat, terima & tolak", "Target: anak bisa menolak ajakan dengan sopan + alasan"]],
  [137, "Memberi saran", ["Kata: deberías, ¿por qué no…?, es mejor, te recomiendo", "Kalimat: Si estás cansado, deberías dormir más.", "Aktivitas: 'kotak masalah': anak beri saran untuk tiap kartu", "Target: anak bisa memberi saran dengan 'deberías'"]],
  [138, "Menurutku… (pendapat)", ["Kata: creo que, pienso que, en mi opinión, estoy de acuerdo", "Kalimat: Creo que los perros son mejores que los gatos.", "Aktivitas: 'pulgar arriba/abajo' + alasan untuk 6 pernyataan", "Target: anak bisa menyatakan pendapat + alasan"]],
  [139, "Teka-teki & logika", ["Kata: el acertijo, la solución, pensar, primero, segundo, último", "Kalimat: Si Ana es más alta que Luis, ¿quién es más bajo?", "Aktivitas: teka-teki logika & sudoku gambar dalam bahasa Spanyol", "Target: anak bisa menjelaskan jawabannya dengan 'porque'"]],
  [140, "Menulis naskah drama pendek", ["Kata: el guion, la escena, el narrador, el diálogo, el final", "Kalimat: NARRADOR: Había una vez… LOBO: ¡Abre la puerta!", "Aktivitas: tulis naskah 1 adegan bersama pengajar", "Target: anak bisa menulis naskah dialog 8–10 baris"]],
  [141, "Latihan drama", ["Kata: ensayar, el papel, la voz, alto, despacio, con emoción", "Kalimat: Habla más alto, por favor. ¡Otra vez!", "Aktivitas: latihan peran dengan properti rumah & ekspresi", "Target: anak bisa membacakan dialog dengan intonasi"]],
  [142, "Pentas drama", ["Kata: el público, el escenario, el aplauso, actuar, ¡bravo!", "Kalimat: ¡Bienvenidos a nuestra obra!", "Aktivitas: pentas drama via Zoom, keluarga diundang menonton", "Target: anak bisa tampil drama pendek dengan percaya diri"]],
  [143, "Puisi pendek", ["Kata: el poema, el verso, la rima, el mar, la luna", "Kalimat: El mar es azul, la luna es de luz.", "Aktivitas: baca puisi anak + tulis puisi 4 baris berima", "Target: anak bisa menulis & membacakan puisi pendek"]],
  [144, "Review", ["Kata: review A2.3: pendapat, saran, drama, puisi", "Kalimat: En mi opinión… Te recomiendo… porque…", "Aktivitas: 'feria creativa': pamerkan komik, puisi & ulasan", "Target: anak bisa mempresentasikan karya kreatifnya"]],
]);

const a2_4 = toSessions([
  [145, "Daur ulang", ["Kata: reciclar, el contenedor, el vidrio, el papel, el plástico, reutilizar", "Kalimat: El plástico va al contenedor amarillo.", "Aktivitas: sortir sampah rumah + buat pot dari botol bekas", "Target: anak bisa menjelaskan cara daur ulang"]],
  [146, "Gaya hidup sehat", ["Kata: la dieta, las verduras, el ejercicio, el estrés, equilibrado", "Kalimat: Para estar sano, hay que comer fruta y hacer ejercicio.", "Aktivitas: poster 'decálogo de vida sana' 10 tips", "Target: anak bisa menulis tips sehat dengan 'hay que'"]],
  [147, "Uang saku & menabung", ["Kata: la paga, ahorrar, gastar, la hucha, el dinero", "Kalimat: Ahorro dos euros cada semana en mi hucha.", "Aktivitas: rencana tabungan untuk 1 barang impian", "Target: anak bisa menjelaskan rencana menabung"]],
  [148, "Bijak di internet", ["Kata: la red social, el vídeo, la noticia falsa, respetar, bloquear", "Kalimat: Antes de compartir, compruebo si es verdad.", "Aktivitas: cek berita benar/palsu + aturan 'netiqueta'", "Target: anak bisa menyebut 4 aturan bijak online"]],
  [149, "Wawancara cita-cita", ["Kata: la entrevista, el trabajo, estudiar, me gustaría, el futuro", "Kalimat: ¿Qué te gustaría ser? — Me gustaría ser ingeniera.", "Aktivitas: wawancara anggota keluarga tentang pekerjaannya", "Target: anak bisa melakukan wawancara 6 pertanyaan"]],
  [150, "Sekolah di negara berbahasa Spanyol", ["Kata: el instituto, el comedor, el recreo, las notas, la siesta", "Kalimat: En España, muchos niños comen en el comedor.", "Aktivitas: bandingkan sekolah Spanyol vs Indonesia (diagram Venn)", "Target: anak bisa membandingkan dua sistem sekolah"]],
  [151, "Video call dengan teman", ["Kata: ¿me oyes?, la cámara, se corta, conectarse, la videollamada", "Kalimat: ¿Me oyes bien? — Sí, pero no te veo.", "Aktivitas: simulasi video call dengan 'teman' dari Meksiko", "Target: anak bisa mengatur & memulai percakapan video"]],
  [152, "Berita anak", ["Kata: la noticia, el periodista, ocurrió, ayer, según", "Kalimat: Ayer en Madrid ocurrió algo increíble…", "Aktivitas: jadi reporter cilik, siarkan 1 berita 1 menit", "Target: anak bisa melaporkan berita dengan lampau"]],
  [153, "Bercerita urut (pertama, lalu, akhirnya)", ["Kata: primero, luego, después, más tarde, finalmente", "Kalimat: Primero me desperté, luego desayuné y finalmente salí.", "Aktivitas: susun kartu cerita acak lalu ceritakan berurutan", "Target: anak bisa memakai penghubung urutan"]],
  [154, "Menulis cerita pendek", ["Kata: el inicio, el nudo, el desenlace, el héroe, el problema", "Kalimat: Había una vez… pero un día… Al final…", "Aktivitas: tulis cerita 80–100 kata (inicio-nudo-desenlace)", "Target: anak bisa menulis cerita dengan alur lengkap"]],
  [155, "Debat mini", ["Kata: a favor, en contra, el argumento, sin embargo, además", "Kalimat: Estoy a favor de los deberes porque… Sin embargo…", "Aktivitas: debat 'perlukah PR?' 2 argumen tiap pihak", "Target: anak bisa memberi argumen & tanggapan"]],
  [156, "Latihan DELE escolar A2 (1): baca & dengar", ["Kata: la tarea, la opción, el texto, el audio, marcar", "Kalimat: Lee el texto y marca la opción correcta: a, b o c.", "Aktivitas: simulasi format DELE escolar A2: comprensión lectora & auditiva", "Target: anak bisa mengerjakan soal baca/dengar format DELE A2"]],
  [157, "Latihan DELE escolar A2 (2): tulis & bicara", ["Kata: el correo, la descripción, el monólogo, la conversación", "Kalimat: Describe la foto: En la foto hay… Parece que…", "Aktivitas: simulasi expresión escrita & oral DELE escolar A2", "Target: anak bisa menulis email & monolog sesuai format"]],
  [158, "Proyek akhir: persiapan", ["Kata: el proyecto, el tema, investigar, la diapositiva, preparar", "Kalimat: Mi proyecto es sobre… Voy a hablar de…", "Aktivitas: pilih topik (mis. dunia hispano), susun 5 slide", "Target: anak bisa menyusun kerangka presentasi"]],
  [159, "Presentasi proyek akhir", ["Kata: presentar, en primer lugar, para terminar, ¿alguna pregunta?", "Kalimat: Para terminar, quiero decir que… ¿Alguna pregunta?", "Aktivitas: presentasi 3–5 menit + sesi tanya jawab", "Target: anak bisa presentasi & menjawab pertanyaan"]],
  [160, "Wisuda Young Explorer + rekomendasi lanjut", ["Kata: la graduación, el diploma, el siguiente nivel, felicidades", "Kalimat: ¡Lo he conseguido! Ahora quiero aprender más.", "Aktivitas: wisuda online + sertifikat + rekomendasi DELE / jalur dewasa", "Target: anak bisa lanjut ke jalur dewasa A2 → B1 / DELE escolar"]],
]);

const kids: KidsCurriculum = {
  slug: "spanish",
  overview:
    "Kelas Bahasa Spanyol untuk anak 5–12 tahun: mulai dari lagu, gerak, dan permainan, lalu bertahap ke baca-tulis, cerita, dan presentasi. Anak juga mengenal budaya Spanyol & Amerika Latin, dan di akhir siap berlatih DELE para escolares.",
  exams: "DELE para escolares: A1 → A2/B1 (Instituto Cervantes, usia 11–17)",
  scriptNote:
    "Aksara Latin dengan ñ, ll, rr serta tanda tanya/seru terbalik (¿ ¡); abecedario diajarkan di A1.1 sesi 50.",
  levels: [
    {
      code: "Pre-A1",
      tier: "Little Learner",
      age: "5–8 tahun",
      duration: "30 menit/sesi",
      name: "Little Learner",
      description:
        "Anak mengenal bahasa Spanyol lewat lagu anak tradisional, gerak, flashcard, dan permainan. Fokus mendengar & berbicara, nyaris tanpa baca-tulis.",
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
        "Anak mulai membaca & menulis kalimat lengkap: abecedario, ser vs estar sederhana, rutinitas, dan cerita lampau pertama. Ditutup dengan e-sertifikat A1.",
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
        "Anak bercerita, membuat proyek, pentas drama, dan presentasi tentang dunia berbahasa Spanyol, lalu berlatih format DELE para escolares A2.",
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
