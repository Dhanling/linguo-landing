// [silabus-kids-v1] Silabus Kelas Anak — Bahasa Prancis (slug: french).
// Pre-A1 (Little Learner, 5–8 th) → A1 → A2 (Young Explorer, 9–12 th). 10 sublevel × 16 sesi.
import type { SessionPreview } from "../types";
import type { KidsCurriculum } from "./types";

type Raw = [number, string, string[]];

const toSessions = (raw: Raw[]): SessionPreview[] =>
  raw.map(([number, title, topics]) => ({ number, title, topics }));

// ============================================================================
// Pre-A1 — Little Learner (5–8 tahun, 30 menit/sesi) — lisan, lagu & gerak
// ============================================================================

const pre1 = toSessions([
  [1, "Halo! Salam & nama", ["Kata: bonjour, salut, au revoir, le prénom", "Kalimat: Je m'appelle Dina. — Comment tu t'appelles ?", "Aktivitas: lagu sapaan + lempar bola sebut nama", "Target: anak bisa menyapa & menyebut namanya"]],
  [2, "Apa kabar? Perasaan", ["Kata: ça va, content, triste, fatigué, en colère, super", "Kalimat: Ça va ? — Ça va bien ! / Je suis content.", "Aktivitas: kartu wajah emoji + tebak perasaan dari ekspresi", "Target: anak bisa menjawab « Ça va ? » sesuai perasaannya"]],
  [3, "Warna", ["Kata: rouge, bleu, jaune, vert, orange, rose, noir, blanc", "Kalimat: C'est rouge ! — De quelle couleur ?", "Aktivitas: berburu benda berwarna di rumah, tunjuk ke kamera", "Target: anak bisa menyebut 8 warna"]],
  [4, "Angka 1–5", ["Kata: un, deux, trois, quatre, cinq, les doigts", "Kalimat: J'ai cinq doigts ! — Combien ?", "Aktivitas: lagu « Un, deux, trois, nous irons au bois » + hitung jari", "Target: anak bisa berhitung 1–5"]],
  [5, "Angka 6–10", ["Kata: six, sept, huit, neuf, dix", "Kalimat: Combien de crayons ? — Dix !", "Aktivitas: lanjut lagu « Un, deux, trois… » sampai dix + lompat hitung", "Target: anak bisa berhitung 1–10"]],
  [6, "Bentuk", ["Kata: un rond, un carré, un triangle, une étoile, un cœur", "Kalimat: C'est un carré ! — C'est une étoile.", "Aktivitas: menggambar bentuk di kertas lalu tunjuk ke kamera", "Target: anak bisa menyebut 5 bentuk"]],
  [7, "Anggota tubuh (kepala, wajah)", ["Kata: la tête, les yeux, le nez, la bouche, les oreilles, les cheveux", "Kalimat: Touche ton nez ! — Voilà mon nez.", "Aktivitas: game « Jacques a dit » (Simon says) pakai wajah", "Target: anak bisa menunjuk & menyebut bagian wajah"]],
  [8, "Anggota tubuh (tangan, kaki)", ["Kata: la main, le bras, la jambe, le pied, le doigt, le ventre", "Kalimat: Lève la main ! Tape du pied !", "Aktivitas: lagu « Tête, épaules, genoux et pieds » sambil bergerak", "Target: anak bisa menyebut 6 anggota tubuh"]],
  [9, "Keluargaku", ["Kata: le papa, la maman, le frère, la sœur, le bébé, papi, mamie", "Kalimat: C'est ma maman. — C'est mon frère.", "Aktivitas: tunjuk foto keluarga ke kamera + lagu jari buatan pengajar", "Target: anak bisa mengenalkan anggota keluarganya"]],
  [10, "Hewan peliharaan", ["Kata: un chat, un chien, un lapin, un poisson, un oiseau, une souris", "Kalimat: J'ai un chat. Miaou ! — Ouaf ouaf !", "Aktivitas: lagu « Une souris verte » + tebak suara hewan", "Target: anak bisa menyebut 6 hewan peliharaan"]],
  [11, "Mainanku", ["Kata: une balle, une poupée, une voiture, un nounours, un robot", "Kalimat: J'ai une poupée. — Voici mon nounours !", "Aktivitas: tebak mainan dalam kotak misteri + pamer mainan", "Target: anak bisa menyebut mainan miliknya"]],
  [12, "Di kelas (pensil, buku, tas)", ["Kata: un crayon, un livre, un sac, une gomme, une règle, les ciseaux", "Kalimat: Qu'est-ce que c'est ? — C'est un crayon.", "Aktivitas: « Montre-moi ! » — ambil benda dari meja secepatnya", "Target: anak bisa menyebut 6 alat sekolah"]],
  [13, "Instruksi kelas (duduk, berdiri, dengar)", ["Kata: assieds-toi, lève-toi, écoute, regarde, chut, saute", "Kalimat: Lève-toi ! Assieds-toi ! Écoute !", "Aktivitas: « Jacques a dit » versi instruksi kelas di depan kamera", "Target: anak bisa mengikuti 6 instruksi kelas"]],
  [14, "Buah", ["Kata: une pomme, une banane, une fraise, une poire, une mangue", "Kalimat: J'aime les fraises ! — Miam !", "Aktivitas: lagu « Pomme de reinette et pomme d'api » + tepuk tangan", "Target: anak bisa menyebut 5 buah"]],
  [15, "Ulang tahun & umur", ["Kata: un gâteau, une bougie, un cadeau, l'anniversaire, ans", "Kalimat: Quel âge as-tu ? — J'ai six ans.", "Aktivitas: lagu « Joyeux anniversaire » + tiup lilin kertas", "Target: anak bisa menyebut umurnya"]],
  [16, "Review: Show & Tell", ["Kata: ulang salam, warna, angka, hewan, mainan", "Kalimat: Voici mon chat. Il est noir.", "Aktivitas: Show & Tell benda favorit di depan kamera", "Target: anak bisa bercerita 2 kalimat tentang bendanya"]],
]);

const pre2 = toSessions([
  [17, "Makanan favorit", ["Kata: le pain, le riz, le poulet, le fromage, la pizza, les frites", "Kalimat: J'aime le riz ! — Et toi ?", "Aktivitas: gambar makanan favorit di piring kertas", "Target: anak bisa menyebut makanan kesukaannya"]],
  [18, "Minuman, suka & tidak suka", ["Kata: l'eau, le lait, le jus d'orange, le chocolat chaud", "Kalimat: J'aime le lait. — Je n'aime pas le café !", "Aktivitas: game jempol atas/bawah « J'aime / Je n'aime pas »", "Target: anak bisa bilang suka & tidak suka"]],
  [19, "Rumahku (ruangan)", ["Kata: la maison, la cuisine, la chambre, le salon, le jardin", "Kalimat: Je suis dans la cuisine !", "Aktivitas: tur rumah mini lewat kamera bersama orang tua", "Target: anak bisa menyebut 5 ruangan"]],
  [20, "Di kamarku", ["Kata: le lit, la lampe, la chaise, la table, l'armoire, la fenêtre", "Kalimat: Voici mon lit. — Où est la lampe ?", "Aktivitas: tur kamar + tunjuk benda yang disebut pengajar", "Target: anak bisa menyebut benda di kamarnya"]],
  [21, "Pakaian", ["Kata: un t-shirt, un pantalon, une robe, un chapeau, les chaussures", "Kalimat: Je porte un t-shirt bleu.", "Aktivitas: dress-up kilat — pakai topi/kaus yang disebut", "Target: anak bisa menyebut 5 pakaian"]],
  [22, "Cuaca", ["Kata: le soleil, la pluie, il fait beau, il pleut, chaud, froid", "Kalimat: Quel temps fait-il ? — Il pleut !", "Aktivitas: lagu « Il pleut, il mouille » + gerak hujan", "Target: anak bisa menyebut cuaca hari ini"]],
  [23, "Hewan di kebun binatang", ["Kata: un lion, un éléphant, une girafe, un singe, un tigre, un zèbre", "Kalimat: C'est un lion ! Il est grand.", "Aktivitas: tebak hewan dari gerak tubuh (charades)", "Target: anak bisa menyebut 6 hewan kebun binatang"]],
  [24, "Hewan di peternakan & suaranya", ["Kata: une vache, un cochon, un mouton, un canard, une poule, un coq", "Kalimat: La vache fait meuh ! Le coq fait cocorico !", "Aktivitas: lagu « Dans la ferme de Mathurin » + tiru suara", "Target: anak bisa menyebut hewan ternak & suaranya"]],
  [25, "Angka 11–20", ["Kata: onze, douze, treize, quatorze, quinze, seize, vingt", "Kalimat: Dix-sept, dix-huit, dix-neuf, vingt !", "Aktivitas: lompat hitung + bingo angka di layar", "Target: anak bisa berhitung 11–20"]],
  [26, "Besar-kecil, banyak-sedikit", ["Kata: grand, petit, beaucoup, un peu, long, court", "Kalimat: L'éléphant est grand. La souris est petite.", "Aktivitas: pilah mainan besar & kecil di depan kamera", "Target: anak bisa membandingkan besar & kecil"]],
  [27, "Aku bisa lari, lompat, berenang", ["Kata: courir, sauter, nager, danser, voler, marcher", "Kalimat: Je sais sauter ! — Je cours !", "Aktivitas: TPR — langsung bergerak saat kata disebut", "Target: anak bisa menyebut 6 kata kerja gerak"]],
  [28, "Kendaraan", ["Kata: une voiture, un bus, un train, un avion, un vélo, un bateau", "Kalimat: C'est un avion ! — Vroum vroum !", "Aktivitas: lagu « Les roues de l'autobus » + gerak tangan", "Target: anak bisa menyebut 6 kendaraan"]],
  [29, "Di mana? (atas, bawah, dalam)", ["Kata: sur, sous, dans, à côté de, la boîte", "Kalimat: Où est le chat ? — Sous la table !", "Aktivitas: petak umpet boneka — anak menebak posisinya", "Target: anak bisa menjawab « Où est… ? »"]],
  [30, "Hari dalam seminggu", ["Kata: lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche", "Kalimat: Aujourd'hui, c'est lundi !", "Aktivitas: lagu hari buatan pengajar + tepuk ritme", "Target: anak bisa menyebut 7 hari berurutan"]],
  [31, "Rutinitas pagi & waktu makan", ["Kata: le petit-déjeuner, le déjeuner, le dîner, je me lève", "Kalimat: Je me lève. Je mange le petit-déjeuner.", "Aktivitas: pantomim rutinitas pagi, pengajar menebak", "Target: anak bisa menyebut 3 waktu makan"]],
  [32, "Review: cerita bergambar", ["Kata: ulang rumah, hewan, cuaca, kendaraan, hari", "Kalimat: Le chat est dans la maison. Il pleut.", "Aktivitas: cerita bergambar buatan pengajar « Le chat de Léo »", "Target: anak bisa menunjuk & menyebut isi gambar"]],
]);

const pre3 = toSessions([
  [33, "Taman bermain", ["Kata: le toboggan, la balançoire, le bac à sable, le parc", "Kalimat: On joue ? — Oui ! Je glisse !", "Aktivitas: gambar taman impian lalu sebut isinya", "Target: anak bisa menyebut permainan di taman"]],
  [34, "Sekolah & temanku", ["Kata: l'école, le copain, la copine, la maîtresse, la récré", "Kalimat: Salut, tu t'appelles comment ? — Bonjour, madame !", "Aktivitas: boneka tangan: sapa teman (tu) vs guru (vous)", "Target: anak tahu « tu » untuk teman, « vous » untuk guru"]],
  [35, "Pekerjaan (dokter, guru, polisi)", ["Kata: le médecin, le policier, le pompier, le boulanger, le cuisinier", "Kalimat: Il est pompier ! — Elle est médecin.", "Aktivitas: tebak profesi dari topi & alat di kamera", "Target: anak bisa menyebut 5 pekerjaan"]],
  [36, "Laut & hewan laut", ["Kata: la mer, un requin, une baleine, un crabe, une tortue, une étoile de mer", "Kalimat: Le requin nage dans la mer.", "Aktivitas: lagu « Bateau sur l'eau » + goyang perahu", "Target: anak bisa menyebut 5 hewan laut"]],
  [37, "Alam: matahari, bulan, bintang", ["Kata: le soleil, la lune, une étoile, le ciel, un nuage", "Kalimat: La nuit, je vois la lune.", "Aktivitas: lagu « Au clair de la lune » + gambar langit malam", "Target: anak bisa menyebut benda di langit"]],
  [38, "Sayuran", ["Kata: une carotte, une tomate, un chou, une pomme de terre, les petits pois", "Kalimat: J'aime les carottes ! — Beurk, le chou !", "Aktivitas: lagu « Savez-vous planter les choux ? » + gerak", "Target: anak bisa menyebut 5 sayuran"]],
  [39, "Di toko: \"Mau ini, berapa?\"", ["Kata: le magasin, un euro, acheter, voilà, merci", "Kalimat: Je voudrais une pomme, s'il vous plaît. — C'est combien ?", "Aktivitas: main toko-tokoan dengan uang mainan", "Target: anak bisa meminta barang dengan sopan"]],
  [40, "Hobi", ["Kata: dessiner, chanter, lire, danser, jouer au foot", "Kalimat: J'aime dessiner ! — Moi, j'aime danser.", "Aktivitas: charades hobi — peragakan, pengajar menebak", "Target: anak bisa menyebut hobinya"]],
  [41, "Liburan & musim", ["Kata: l'été, l'hiver, le printemps, l'automne, la plage, la neige", "Kalimat: En été, je vais à la plage !", "Aktivitas: 4 musim di Prancis — tempel gambar & pakaiannya", "Target: anak bisa menyebut 4 musim"]],
  [42, "Hari raya di Prancis", ["Kata: Noël, le Père Noël, la galette des rois, la fève, la couronne", "Kalimat: Joyeux Noël ! — C'est moi le roi !", "Aktivitas: bikin mahkota kertas; yang dapat fève jadi raja/ratu", "Target: anak kenal Noël & Galette des Rois (Épiphanie)"]],
  [43, "Berhitung puluhan (sampai 100)", ["Kata: dix, vingt, trente, quarante, cinquante, cent", "Kalimat: Trente, quarante, cinquante… cent !", "Aktivitas: hitung lompat per 10 dengan kancing/kelereng", "Target: anak bisa menyebut puluhan sampai 100"]],
  [44, "Lapar, capek, sakit", ["Kata: j'ai faim, j'ai soif, fatigué, j'ai mal, la tête, le ventre", "Kalimat: J'ai faim ! — J'ai mal au ventre.", "Aktivitas: dokter-dokteran dengan boneka yang sakit", "Target: anak bisa bilang lapar, haus, capek, sakit"]],
  [45, "Sopan santun (tolong, maaf, terima kasih)", ["Kata: s'il te plaît, s'il vous plaît, merci, de rien, pardon", "Kalimat: Merci ! — De rien. / Pardon, madame !", "Aktivitas: role-play boneka: minta & beri barang dengan sopan", "Target: anak bisa pakai s'il te plaît (teman) & s'il vous plaît"]],
  [46, "Dongeng pendek", ["Kata: un ours, la soupe, le lit, chaud, froid, petit, grand", "Kalimat: C'est trop chaud ! — C'est parfait !", "Aktivitas: dongeng « Boucle d'or et les trois ours » + wayang kertas", "Target: anak bisa ikut menirukan dialog dongeng"]],
  [47, "Proyek buku \"Tentang Aku\"", ["Kata: moi, mon nom, mon âge, ma famille, j'aime", "Kalimat: Je m'appelle Raka. J'ai sept ans. J'aime les chats.", "Aktivitas: gambar & tempel halaman buku « Tout sur moi »", "Target: anak bisa memperkenalkan diri 3 kalimat"]],
  [48, "Review & wisuda Little Learner", ["Kata: ulang semua tema Pre-A1", "Kalimat: Bravo ! Au revoir, à bientôt !", "Aktivitas: medley lagu favorit + baca buku « Tout sur moi »", "Target: anak tampil percaya diri & lulus Little Learner"]],
]);

// ============================================================================
// A1 — Young Explorer (9–12 tahun, 45 menit/sesi) — mulai baca-tulis
// ============================================================================

const a1_1 = toSessions([
  [49, "Perkenalan lengkap (nama, umur, asal)", ["Kata: s'appeler, avoir, habiter, l'Indonésie, indonésien(ne)", "Kalimat: J'ai dix ans. J'habite à Jakarta. Je suis indonésien.", "Aktivitas: menulis kartu identitas « Ma carte d'identité »", "Target: anak bisa memperkenalkan diri lisan & tulis"]],
  [50, "L'alphabet, aksen & bunyi sengau", ["Kata: l'alphabet, é (aigu), è (grave), ê (circonflexe), ç (cédille)", "Kalimat: Ça s'écrit comment ? — L-É-A. / Sengau: on, an, in", "Aktivitas: lagu alfabet + eja nama sendiri & nama hewan", "Target: anak bisa mengeja nama & kenal aksen serta bunyi sengau"]],
  [51, "Angka 1–100", ["Kata: soixante, soixante-dix, quatre-vingts, quatre-vingt-dix, cent", "Kalimat: Soixante-dix = 60 + 10 ! Quatre-vingts = 4 × 20 !", "Aktivitas: bingo 1–100 + dikte nomor telepon fiktif", "Target: anak bisa membaca & menulis angka 1–100"]],
  [52, "Keluarga & ciri fisik", ["Kata: les cheveux longs, courts, blonds, bruns, les yeux, les lunettes", "Kalimat: Ma sœur a les cheveux longs et les yeux marron.", "Aktivitas: tebak tokoh dari ciri fisik + gambar sesuai deskripsi", "Target: anak bisa mendeskripsikan anggota keluarga"]],
  [53, "Hewan: punya apa, bisa apa", ["Kata: une queue, les ailes, les pattes, voler, nager, grimper", "Kalimat: L'oiseau a des ailes. Il peut voler.", "Aktivitas: tebak hewan dari 3 petunjuk tertulis", "Target: anak bisa menulis 2 kalimat tentang hewan"]],
  [54, "Mata pelajaran", ["Kata: les maths, le français, l'anglais, le sport, la musique, les sciences", "Kalimat: Ma matière préférée, c'est le sport.", "Aktivitas: survei pelajaran favorit + grafik sederhana", "Target: anak bisa menyebut pelajaran favorit & alasannya"]],
  [55, "Jadwal sekolah & hari", ["Kata: l'emploi du temps, le matin, l'après-midi, la récré", "Kalimat: Le lundi, j'ai maths et français.", "Aktivitas: tulis jadwal sendiri; fakta: SD Prancis libur/setengah hari Rabu", "Target: anak bisa membaca & menulis jadwal sekolah"]],
  [56, "Jam berapa?", ["Kata: l'heure, et quart, et demie, moins le quart, midi, minuit", "Kalimat: Il est quelle heure ? — Il est trois heures et demie.", "Aktivitas: jam kertas — putar jarum sesuai instruksi", "Target: anak bisa bertanya & menyebut jam"]],
  [57, "Rutinitas harian", ["Kata: se réveiller, se brosser les dents, s'habiller, se coucher", "Kalimat: Je me réveille à six heures.", "Aktivitas: urutkan kartu rutinitas + tulis 3 kalimat", "Target: anak bisa menceritakan rutinitas dengan jam"]],
  [58, "Sarapan & makan siang", ["Kata: le croissant, la tartine, la confiture, le beurre, la cantine", "Kalimat: Au petit-déjeuner, je mange une tartine.", "Aktivitas: bandingkan sarapan anak Prancis & Indonesia", "Target: anak bisa menyebut menu sarapan & makan siangnya"]],
  [59, "Suka & tidak suka (kalimat lengkap)", ["Kata: adorer, aimer, ne pas aimer, détester, préférer", "Kalimat: J'adore le chocolat, mais je déteste les épinards.", "Aktivitas: survei « Tu aimes… ? » ke keluarga + tabel", "Target: anak bisa menulis 4 kalimat suka/tidak suka"]],
  [60, "Di rumahku ada…", ["Kata: il y a, l'escalier, le canapé, la télé, le frigo, le garage", "Kalimat: Dans ma maison, il y a trois chambres.", "Aktivitas: gambar denah rumah + beri label", "Target: anak bisa mendeskripsikan rumahnya dengan « il y a »"]],
  [61, "Kata depan tempat", ["Kata: sur, sous, dans, devant, derrière, entre, à côté de", "Kalimat: Le chat est derrière le canapé.", "Aktivitas: susun benda di meja sesuai instruksi lisan", "Target: anak bisa memakai 7 kata depan tempat"]],
  [62, "Pakaian & warna", ["Kata: une veste, un pull, les chaussettes, les baskets, une écharpe", "Kalimat: Je porte un pull rouge et des baskets blanches.", "Aktivitas: fashion show — deskripsikan baju sendiri", "Target: anak bisa mencocokkan warna dengan gender/jumlah"]],
  [63, "Cuaca & musim", ["Kata: il neige, il y a du vent, nuageux, au printemps, en hiver", "Kalimat: En hiver, il neige à Paris. À Jakarta, il fait chaud.", "Aktivitas: jadi presenter cuaca dengan peta Prancis", "Target: anak bisa membandingkan cuaca Prancis & Indonesia"]],
  [64, "Review + presentasi \"Ma famille\"", ["Kata: ulang keluarga, ciri fisik, rumah, rutinitas", "Kalimat: Voici mon père. Il s'appelle Budi. Il est grand.", "Aktivitas: presentasi keluarga dengan foto/gambar", "Target: anak bisa presentasi 5–6 kalimat tentang keluarga"]],
]);

const a1_2 = toSessions([
  [65, "Hobi & olahraga", ["Kata: jouer au foot, jouer au basket, faire du vélo, faire du judo", "Kalimat: Je joue au foot et je fais de la natation.", "Aktivitas: kartu aksi + tulis hobi tiap anggota keluarga", "Target: anak bisa membedakan « jouer à » & « faire de »"]],
  [66, "Bisa & tidak bisa", ["Kata: savoir, pouvoir, nager, skier, faire du roller", "Kalimat: Je sais nager, mais je ne sais pas skier.", "Aktivitas: wawancara « Tu sais… ? » + tabel centang", "Target: anak bisa bilang bisa/tidak bisa dengan « ne… pas »"]],
  [67, "Akhir pekan", ["Kata: le week-end, aller au parc, rendre visite à, regarder la télé", "Kalimat: Le samedi, je vais au parc avec mon père.", "Aktivitas: tulis jadwal akhir pekan ideal", "Target: anak bisa menceritakan kegiatan akhir pekan"]],
  [68, "Tempat-tempat di kota", ["Kata: la boulangerie, la pharmacie, la poste, la bibliothèque, la piscine", "Kalimat: Il y a une boulangerie près de chez moi.", "Aktivitas: gambar peta kota mini + label tempat", "Target: anak bisa menyebut 6 tempat di kota"]],
  [69, "Arah sederhana", ["Kata: à gauche, à droite, tout droit, tourner, la rue", "Kalimat: Tourne à gauche, puis va tout droit.", "Aktivitas: pandu pengajar melewati labirin di layar", "Target: anak bisa memberi & mengikuti arah"]],
  [70, "Ke sekolah naik apa?", ["Kata: à pied, à vélo, en voiture, en bus, en métro, en train", "Kalimat: Je vais à l'école en voiture. — Moi, à pied !", "Aktivitas: survei transportasi keluarga + grafik batang", "Target: anak bisa memakai « à » & « en » untuk kendaraan"]],
  [71, "Belanja: harga & uang", ["Kata: l'euro, le centime, cher, pas cher, payer, la monnaie", "Kalimat: Ça coûte combien ? — Ça coûte trois euros.", "Aktivitas: toko-tokoan dengan label harga tulisan anak", "Target: anak bisa bertanya & menyebut harga"]],
  [72, "Memesan di kantin/restoran", ["Kata: une crêpe, un sandwich, une glace, la carte, l'addition", "Kalimat: Je voudrais une crêpe au chocolat, s'il vous plaît.", "Aktivitas: role-play crêperie dengan menu buatan sendiri", "Target: anak bisa memesan makanan memakai « vous »"]],
  [73, "Sakit & ke dokter", ["Kata: la fièvre, le rhume, la toux, la gorge, le médicament", "Kalimat: J'ai mal à la gorge, docteur. — Vous avez de la fièvre ?", "Aktivitas: role-play pasien & dokter dengan boneka", "Target: anak bisa menjelaskan keluhan sakit"]],
  [74, "Sedang apa sekarang?", ["Kata: lire, écrire, dormir, jouer, être en train de", "Kalimat: Qu'est-ce que tu fais ? — Je suis en train de lire.", "Aktivitas: tebak aksi dari pantomim di kamera", "Target: anak bisa bilang sedang melakukan apa"]],
  [75, "Bulan & ulang tahun", ["Kata: janvier, février, mars, avril, mai, juin… décembre", "Kalimat: Mon anniversaire, c'est le 5 mai.", "Aktivitas: kalender ulang tahun keluarga", "Target: anak bisa menyebut tanggal & bulan"]],
  [76, "Undangan pesta", ["Kata: une invitation, une fête, le goûter, venir, samedi", "Kalimat: Tu viens à ma fête samedi à 15 heures ?", "Aktivitas: menulis & menghias kartu undangan", "Target: anak bisa menulis undangan singkat"]],
  [77, "Hewan liar & habitatnya", ["Kata: la forêt, la savane, la jungle, un ours, un loup, un crocodile", "Kalimat: Le lion habite dans la savane.", "Aktivitas: cocokkan hewan & habitat di papan digital", "Target: anak bisa menulis di mana hewan tinggal"]],
  [78, "Membaca cerita pendek", ["Kata: le corbeau, le renard, le fromage, chanter, tomber", "Kalimat: Le corbeau chante et le fromage tombe !", "Aktivitas: baca fabel « Le Corbeau et le Renard » versi sederhana", "Target: anak bisa membaca & menjawab pertanyaan cerita"]],
  [79, "Menulis kartu ucapan", ["Kata: Bonne année !, Bonne fête !, Joyeux anniversaire !, Bisous", "Kalimat: Chère Mamie, joyeux anniversaire ! Gros bisous, Lina.", "Aktivitas: membuat kartu ucapan + menulis pesannya", "Target: anak bisa menulis kartu ucapan 2–3 kalimat"]],
  [80, "Review + roleplay toko", ["Kata: une baguette, un croissant, un pain au chocolat, payer", "Kalimat: Bonjour madame, une baguette, s'il vous plaît !", "Aktivitas: role-play belanja di boulangerie", "Target: anak bisa berbelanja dari salam sampai bayar"]],
]);

const a1_3 = toSessions([
  [81, "Sahabatku (sifat)", ["Kata: gentil(le), drôle, sympa, timide, sportif/sportive", "Kalimat: Mon meilleur ami est drôle. Ma copine est gentille.", "Aktivitas: menulis profil « Mon meilleur ami »", "Target: anak bisa memakai sifat bentuk maskulin & feminin"]],
  [82, "Cita-citaku", ["Kata: vétérinaire, astronaute, footballeur, chanteuse, pilote", "Kalimat: Plus tard, je voudrais être vétérinaire.", "Aktivitas: gambar diri di masa depan + 2 kalimat", "Target: anak bisa menyebut cita-cita & alasannya"]],
  [83, "Kemarin aku… (lampau 1)", ["Kata: hier, j'ai mangé, j'ai joué, j'ai regardé, j'ai fini", "Kalimat: Hier, j'ai joué au foot avec mon frère.", "Aktivitas: diari « Hier » 3 kalimat (passé composé + avoir)", "Target: anak bisa bercerita lampau dengan « avoir »"]],
  [84, "Liburanku (lampau 2)", ["Kata: je suis allé(e), je suis parti(e), la plage, la montagne", "Kalimat: Pendant les vacances, je suis allée à Bali.", "Aktivitas: menulis kartu pos liburan (passé composé + être)", "Target: anak bisa bercerita liburan lampau"]],
  [85, "Membandingkan (lebih…)", ["Kata: plus… que, moins… que, aussi… que, rapide, lourd", "Kalimat: Le guépard est plus rapide que le lion.", "Aktivitas: kartu adu hewan — bandingkan angka & ukuran", "Target: anak bisa membandingkan dua hal"]],
  [86, "Musik & lagu", ["Kata: la chanson, la musique, chanter, écouter, le refrain", "Kalimat: J'écoute de la musique. Ma chanson préférée, c'est…", "Aktivitas: nyanyi « Alouette » + tunjuk bagian tubuh di lagu", "Target: anak bisa bercerita tentang musik favoritnya"]],
  [87, "Kartun & film favorit", ["Kata: un dessin animé, un film, un héros, drôle, effrayant", "Kalimat: Mon dessin animé préféré, c'est… parce que c'est drôle.", "Aktivitas: kenal komik Astérix (Prancis) & Tintin (Belgia)", "Target: anak bisa menyebut kartun favorit + alasan"]],
  [88, "Jaga lingkungan", ["Kata: la planète, recycler, la poubelle, l'eau, éteindre la lumière", "Kalimat: Il faut éteindre la lumière !", "Aktivitas: membuat poster « Les gestes verts »", "Target: anak bisa menulis 3 aksi peduli lingkungan"]],
  [89, "Negara & bendera", ["Kata: la France, la Belgique, la Suisse, le Canada, le Sénégal", "Kalimat: Au Canada, on parle français et anglais.", "Aktivitas: mewarnai bendera negara francophone", "Target: anak tahu bahasa Prancis dipakai di banyak negara"]],
  [90, "Festival di Prancis: 14 Juillet", ["Kata: la fête nationale, le feu d'artifice, le défilé, le bal", "Kalimat: Le 14 juillet, il y a un feu d'artifice !", "Aktivitas: gambar kembang api + bendera bleu-blanc-rouge", "Target: anak kenal Hari Nasional Prancis 14 Juli"]],
  [91, "Makanan khas Prancis", ["Kata: la crêpe, la baguette, le croissant, le fromage, la Chandeleur", "Kalimat: À la Chandeleur, le 2 février, on mange des crêpes !", "Aktivitas: tradisi balik crêpe sambil pegang koin + resep", "Target: anak bisa menyebut 5 makanan khas Prancis"]],
  [92, "Permainan tradisional", ["Kata: la pétanque, la boule, le cochonnet, la marelle, lancer", "Kalimat: Je lance la boule près du cochonnet !", "Aktivitas: pétanque mini dengan bola kaus kaki di rumah", "Target: anak bisa menjelaskan aturan pétanque sederhana"]],
  [93, "Membuat pertanyaan", ["Kata: qui, quoi, où, quand, comment, pourquoi, combien", "Kalimat: Où habites-tu ? — Est-ce que tu as un chien ?", "Aktivitas: wawancara pengajar dengan 10 pertanyaan", "Target: anak bisa membuat pertanyaan dengan kata tanya"]],
  [94, "Gadget & aman di internet", ["Kata: la tablette, l'ordinateur, l'écran, le mot de passe, en ligne", "Kalimat: Je ne donne pas mon mot de passe.", "Aktivitas: kuis benar/salah aman berinternet", "Target: anak bisa menyebut 3 aturan aman online"]],
  [95, "Proyek poster \"Negaraku\"", ["Kata: la capitale, une île, le drapeau, la langue, le plat", "Kalimat: L'Indonésie a plus de 17 000 îles.", "Aktivitas: membuat poster « Mon pays » + presentasi singkat", "Target: anak bisa mempresentasikan Indonesia 5 kalimat"]],
  [96, "Review A1 + e-sertifikat A1", ["Kata: ulang tema A1.1–A1.3", "Kalimat: J'ai fini le niveau A1 !", "Aktivitas: kuis A1 + contoh soal gaya DELF Prim A1", "Target: anak lulus A1 & menerima e-sertifikat"]],
]);

// ============================================================================
// A2 — Young Explorer (9–12 tahun, 45 menit/sesi) — cerita, proyek, DELF Prim
// ============================================================================

const a2_1 = toSessions([
  [97, "Rencana akhir pekan (akan)", ["Kata: demain, ce week-end, un pique-nique, aller + verbe", "Kalimat: Ce week-end, je vais faire un pique-nique.", "Aktivitas: isi kalender rencana akhir pekan (futur proche)", "Target: anak bisa bercerita rencana dengan « aller + verbe »"]],
  [98, "Prakiraan cuaca", ["Kata: la météo, l'orage, nuageux, ensoleillé, les degrés", "Kalimat: Demain, il va pleuvoir à Lyon. Il va faire 12 degrés.", "Aktivitas: rekam laporan cuaca ala presenter TV", "Target: anak bisa menyampaikan prakiraan cuaca"]],
  [99, "Membantu di rumah", ["Kata: faire la vaisselle, ranger, mettre la table, sortir la poubelle", "Kalimat: Je range ma chambre le samedi.", "Aktivitas: membuat tabel tugas rumah keluarga", "Target: anak bisa menyebut tugas rumah & frekuensinya"]],
  [100, "Aturan rumah & sekolah (harus/tidak boleh)", ["Kata: il faut, on doit, il est interdit de, le couloir", "Kalimat: À l'école, on ne doit pas courir dans le couloir.", "Aktivitas: menulis aturan kelas versi lucu", "Target: anak bisa menulis aturan dengan « il faut / on doit »"]],
  [101, "Kebiasaan sehat", ["Kata: dormir, boire de l'eau, les légumes, se laver les mains", "Kalimat: Pour être en forme, il faut bien dormir.", "Aktivitas: piramida makanan + 5 tips sehat", "Target: anak bisa memberi tips hidup sehat"]],
  [102, "Resep sederhana (instruksi)", ["Kata: couper, mélanger, verser, le sucre, le yaourt, un bol", "Kalimat: Coupe les fruits, puis mélange avec le yaourt.", "Aktivitas: demo « salade de fruits » di depan kamera", "Target: anak bisa memberi instruksi dengan imperatif"]],
  [103, "Belanja baju (ukuran, mencoba)", ["Kata: la taille, essayer, trop grand, trop petit, la cabine", "Kalimat: Je peux essayer ce pull, s'il vous plaît ?", "Aktivitas: role-play toko baju (vous ke penjual)", "Target: anak bisa meminta ukuran & mencoba baju"]],
  [104, "Waktu aku kecil", ["Kata: quand j'étais petit(e), j'avais, j'aimais, je jouais", "Kalimat: Quand j'étais petite, j'avais un nounours.", "Aktivitas: foto masa bayi + ceritakan 3 hal (imparfait)", "Target: anak bisa bercerita masa kecil dengan imparfait"]],
  [105, "Hewan langka", ["Kata: en danger, protéger, l'orang-outan, le rhinocéros, le panda", "Kalimat: L'orang-outan est en danger. Il faut le protéger.", "Aktivitas: kartu fakta hewan langka Indonesia", "Target: anak bisa menulis 3 fakta hewan langka"]],
  [106, "Membaca peta", ["Kata: le nord, le sud, l'est, l'ouest, la carte, la légende", "Kalimat: Marseille est au sud de la France.", "Aktivitas: berburu harta karun di peta Prancis (share screen)", "Target: anak bisa membaca arah mata angin di peta"]],
  [107, "Pesan/email ke teman", ["Kata: Salut !, Cher/Chère, un e-mail, À bientôt !, Bisous", "Kalimat: Salut Léa ! Comment ça va ? Moi, ça va bien.", "Aktivitas: menulis email 40 kata ke sahabat pena fiktif", "Target: anak bisa menulis email informal singkat"]],
  [108, "Perasaan & alasan (karena)", ["Kata: parce que, fier/fière, inquiet, déçu, surpris", "Kalimat: Je suis fier parce que j'ai gagné le match.", "Aktivitas: roda perasaan + cerita singkat tiap perasaan", "Target: anak bisa menjelaskan perasaan + alasan"]],
  [109, "Cerita bergambar panjang", ["Kata: le lièvre, la tortue, la course, lentement, vite, gagner", "Kalimat: La tortue marche lentement, mais elle gagne !", "Aktivitas: baca « Le Lièvre et la Tortue » + urutkan adegan", "Target: anak bisa menceritakan ulang fabel"]],
  [110, "Libur sekolah", ["Kata: les grandes vacances, la colonie de vacances, camper", "Kalimat: Pendant les grandes vacances, je vais camper.", "Aktivitas: fakta libur musim panas Prancis ±2 bulan + rencana", "Target: anak bisa membandingkan libur sekolah Prancis & RI"]],
  [111, "Lomba & olahraga", ["Kata: une course, une équipe, gagner, perdre, une médaille", "Kalimat: Notre équipe a gagné ! — Le Tour de France est en juillet.", "Aktivitas: jadi komentator olahraga mini", "Target: anak bisa melaporkan hasil lomba"]],
  [112, "Review + presentasi \"Hari Terbaikku\"", ["Kata: d'abord, ensuite, après, c'était génial", "Kalimat: Ma meilleure journée, c'était à la plage.", "Aktivitas: presentasi 2 menit dengan gambar", "Target: anak bisa bercerita lampau runtut 6–8 kalimat"]],
]);

const a2_2 = toSessions([
  [113, "Negara & benua", ["Kata: l'Europe, l'Asie, l'Afrique, l'Amérique, l'Océanie", "Kalimat: Le Sénégal est en Afrique. On y parle français.", "Aktivitas: tandai negara berbahasa Prancis di peta dunia", "Target: anak bisa menyebut benua & negara francophone"]],
  [114, "Kota besar di Prancis", ["Kata: Paris, Lyon, Marseille, Bordeaux, Nice, la tour Eiffel", "Kalimat: Paris est la capitale de la France.", "Aktivitas: tur virtual kota Prancis + tulis kartu pos", "Target: anak bisa menyebut 5 kota & 1 ciri khasnya"]],
  [115, "Perjalanan: bandara & kereta", ["Kata: l'aéroport, la gare, le billet, le TGV, le quai, le passeport", "Kalimat: Un billet pour Lyon, s'il vous plaît. — Quai 3.", "Aktivitas: role-play beli tiket TGV di loket", "Target: anak bisa membeli tiket & membaca papan jadwal"]],
  [116, "Menginap di hotel", ["Kata: une chambre, la clé, la réception, réserver, une nuit", "Kalimat: J'ai réservé une chambre pour deux nuits.", "Aktivitas: role-play resepsionis hotel (pakai vous)", "Target: anak bisa check-in hotel dengan sopan"]],
  [117, "Siap-siap bepergian", ["Kata: la valise, le sac à dos, la brosse à dents, le maillot de bain", "Kalimat: Dans ma valise, je mets un maillot de bain.", "Aktivitas: game memori berantai « Dans ma valise, il y a… »", "Target: anak bisa membuat daftar barang bawaan"]],
  [118, "Tokoh terkenal", ["Kata: une scientifique, un écrivain, un pilote, célèbre, né(e)", "Kalimat: Marie Curie a gagné deux prix Nobel.", "Aktivitas: kartu tokoh (Curie, Pasteur, Saint-Exupéry) + tebak", "Target: anak bisa mendeskripsikan tokoh terkenal"]],
  [119, "Penemuan & teknologi", ["Kata: inventer, une invention, le cinéma, l'alphabet braille", "Kalimat: Louis Braille a inventé une écriture pour les aveugles.", "Aktivitas: fakta Braille & Lumière + rancang penemuan sendiri", "Target: anak bisa menjelaskan penemuan & penemunya"]],
  [120, "Luar angkasa", ["Kata: la Terre, la Lune, une planète, une fusée, un astronaute", "Kalimat: La Terre tourne autour du Soleil.", "Aktivitas: model tata surya kertas; kenal astronaut Thomas Pesquet", "Target: anak bisa menyebut planet & fakta luar angkasa"]],
  [121, "Dinosaurus", ["Kata: un dinosaure, herbivore, carnivore, énorme, un fossile", "Kalimat: Le T-rex était carnivore. Il avait de grandes dents.", "Aktivitas: kartu dino + deskripsi dengan imparfait", "Target: anak bisa mendeskripsikan dinosaurus"]],
  [122, "Laut & ekosistem", ["Kata: l'océan, le corail, le plancton, le plastique, protéger", "Kalimat: Les petits poissons mangent le plancton.", "Aktivitas: rantai makanan laut + poster jaga laut", "Target: anak bisa menjelaskan rantai makanan sederhana"]],
  [123, "Cuaca ekstrem & tetap aman", ["Kata: la tempête, l'orage, l'inondation, le tremblement de terre", "Kalimat: Pendant un orage, je reste à la maison.", "Aktivitas: poster aturan keselamatan bencana", "Target: anak bisa menyebut tindakan aman saat bencana"]],
  [124, "Paling… (superlatif)", ["Kata: le plus grand, le plus haut, le plus long, le meilleur", "Kalimat: Le mont Blanc est la plus haute montagne de France.", "Aktivitas: kuis rekor dunia & Prancis", "Target: anak bisa memakai superlatif"]],
  [125, "Membaca artikel anak", ["Kata: un article, le titre, une information, vrai, faux", "Kalimat: Selon l'article, les abeilles sont importantes.", "Aktivitas: baca artikel pendek + soal benar/salah", "Target: anak bisa menemukan info utama dalam artikel"]],
  [126, "Diari perjalanan", ["Kata: le journal de voyage, visiter, j'ai vu, nous sommes allés", "Kalimat: Lundi, nous avons visité le musée du Louvre.", "Aktivitas: menulis diari 3 hari perjalanan fiktif ke Prancis", "Target: anak bisa menulis diari 60–80 kata"]],
  [127, "Kuis dunia", ["Kata: la capitale, le drapeau, la langue, la monnaie, le continent", "Kalimat: Quelle est la capitale du Canada ? — C'est Ottawa.", "Aktivitas: kuis cepat Francophonie dengan papan skor", "Target: anak bisa bertanya & menjawab fakta dunia"]],
  [128, "Review + presentasi negara", ["Kata: ulang negara, kota, perjalanan, superlatif", "Kalimat: Je vais vous présenter la Belgique.", "Aktivitas: presentasi 3 menit satu negara francophone + slide", "Target: anak bisa presentasi negara secara runtut"]],
]);

const a2_3 = toSessions([
  [129, "Menggambar & kerajinan", ["Kata: la peinture, le pinceau, la colle, découper, coller", "Kalimat: D'abord, je découpe ; ensuite, je colle.", "Aktivitas: kolase guntingan kertas ala Matisse + jelaskan langkah", "Target: anak bisa menjelaskan cara membuat karya"]],
  [130, "Alat musik", ["Kata: le piano, la guitare, le violon, la flûte, la batterie, l'accordéon", "Kalimat: Je joue du piano et de la guitare.", "Aktivitas: tebak alat musik dari bunyinya", "Target: anak bisa memakai « jouer du / de la »"]],
  [131, "Ulasan film sederhana", ["Kata: l'histoire, le personnage, génial, ennuyeux, recommander", "Kalimat: J'ai adoré ce film parce que l'histoire est drôle.", "Aktivitas: tulis ulasan film + beri bintang 1–5", "Target: anak bisa menulis ulasan 50 kata"]],
  [132, "Buku favorit", ["Kata: un livre, l'auteur, le renard, la rose, une planète", "Kalimat: Le Petit Prince habite sur une toute petite planète.", "Aktivitas: kenal buku « Le Petit Prince » (1943) + gambar planetnya", "Target: anak bisa bercerita tentang buku favoritnya"]],
  [133, "Membuat komik", ["Kata: une bande dessinée (BD), une bulle, une case, le héros", "Kalimat: Dans la case 1, le chat dit : « Bonjour ! »", "Aktivitas: membuat komik 4 panel (BD = tradisi kuat Prancis)", "Target: anak bisa menulis dialog dalam balon kata"]],
  [134, "Lelucon & tebak-tebakan", ["Kata: une blague, une devinette, rigolo, le poisson d'avril", "Kalimat: Poisson d'avril ! — Le 1er avril, on colle un poisson.", "Aktivitas: buat ikan kertas Poisson d'avril + devinettes", "Target: anak bisa menceritakan lelucon & tebak-tebakan"]],
  [135, "Pesta & perayaan", ["Kata: fêter, les invités, la galette des rois, la fève, la couronne", "Kalimat: Qui trouve la fève devient le roi !", "Aktivitas: rencanakan pesta Épiphanie: tamu, menu, permainan", "Target: anak bisa merencanakan pesta & jelaskan tradisinya"]],
  [136, "Mengundang & menolak dengan sopan", ["Kata: volontiers, désolé(e), je ne peux pas, une autre fois", "Kalimat: Tu veux venir ? — Désolé, je ne peux pas, j'ai judo.", "Aktivitas: role-play telepon: undang, terima, tolak", "Target: anak bisa menolak dengan sopan + alasan"]],
  [137, "Memberi saran", ["Kata: tu devrais, pourquoi pas, une bonne idée, essayer", "Kalimat: Tu devrais parler à la maîtresse.", "Aktivitas: rubrik « Courrier des lecteurs » — beri saran", "Target: anak bisa memberi saran dengan « tu devrais »"]],
  [138, "Menurutku… (pendapat)", ["Kata: je pense que, à mon avis, je trouve que, d'accord", "Kalimat: À mon avis, les chats sont plus mignons que les chiens.", "Aktivitas: kartu opini — setuju/tidak setuju + alasan", "Target: anak bisa menyatakan pendapat + alasan"]],
  [139, "Teka-teki & logika", ["Kata: une énigme, deviner, un indice, la solution", "Kalimat: Je pense que c'est le jardinier, parce que…", "Aktivitas: escape room digital mini di layar bersama", "Target: anak bisa menalar & menjelaskan jawaban"]],
  [140, "Menulis naskah drama pendek", ["Kata: une pièce de théâtre, une scène, un personnage, le dialogue", "Kalimat: Scène 1 : Le renard entre. Le renard : « Bonjour ! »", "Aktivitas: tulis naskah 1 halaman dari fabel La Fontaine", "Target: anak bisa menulis dialog drama sederhana"]],
  [141, "Latihan drama", ["Kata: répéter, la voix, fort, lentement, le costume", "Kalimat: Parle plus fort, s'il te plaît !", "Aktivitas: latihan dialog, intonasi & ekspresi", "Target: anak bisa membaca naskah dengan ekspresi"]],
  [142, "Pentas drama", ["Kata: le spectacle, le public, applaudir, saluer", "Kalimat: Le spectacle commence ! — Bravo !", "Aktivitas: pentas di Zoom untuk keluarga + direkam", "Target: anak bisa tampil membawakan perannya"]],
  [143, "Puisi pendek", ["Kata: un poème, la rime, le vers, la strophe", "Kalimat: Mon chat est gris, il mange du riz.", "Aktivitas: tulis puisi 4 baris berima tentang hewan", "Target: anak bisa menulis puisi pendek berima"]],
  [144, "Review", ["Kata: ulang seni, musik, buku, pendapat, drama", "Kalimat: Mon projet préféré, c'était la BD.", "Aktivitas: pameran portofolio karya A2.3 + kuis kreatif", "Target: anak bisa mempresentasikan karya terbaiknya"]],
]);

const a2_4 = toSessions([
  [145, "Daur ulang", ["Kata: le recyclage, le verre, le plastique, le carton, trier", "Kalimat: Je mets les emballages dans la poubelle jaune.", "Aktivitas: game memilah sampah + jelaskan alasannya", "Target: anak bisa menjelaskan cara memilah sampah"]],
  [146, "Gaya hidup sehat", ["Kata: sucré, salé, le sommeil, équilibré, l'exercice", "Kalimat: Il faut manger cinq fruits et légumes par jour.", "Aktivitas: jurnal sehat seminggu (slogan « 5 par jour »)", "Target: anak bisa menulis kebiasaan sehatnya"]],
  [147, "Uang saku & menabung", ["Kata: l'argent de poche, économiser, dépenser, la tirelire", "Kalimat: J'économise pour acheter un vélo.", "Aktivitas: rencana tabungan + hitung target dalam euro", "Target: anak bisa menjelaskan rencana menabung"]],
  [148, "Bijak di internet", ["Kata: partager, une photo, un inconnu, signaler, privé", "Kalimat: Je ne parle pas aux inconnus en ligne.", "Aktivitas: skenario aman/tidak aman + beri saran", "Target: anak bisa memberi 4 saran aman berinternet"]],
  [149, "Wawancara cita-cita", ["Kata: le métier, travailler, interviewer, rêver, plus tard", "Kalimat: Qu'est-ce que vous faites comme métier ?", "Aktivitas: wawancara orang tua tentang pekerjaannya (vous)", "Target: anak bisa mewawancarai orang dewasa dengan sopan"]],
  [150, "Sekolah di Prancis", ["Kata: l'école primaire, le CP, le CM2, le collège, le cartable", "Kalimat: En France, l'école primaire va du CP au CM2.", "Aktivitas: diagram Venn sekolah Prancis vs Indonesia", "Target: anak bisa membandingkan sistem sekolah"]],
  [151, "Video call dengan teman", ["Kata: la caméra, le micro, l'écran, la connexion", "Kalimat: Tu m'entends ? — Je ne te vois pas !", "Aktivitas: role-play video call dengan « teman Prancis »", "Target: anak bisa ngobrol santai 3 menit lewat video call"]],
  [152, "Berita anak", ["Kata: un journaliste, une nouvelle, aujourd'hui, à la une", "Kalimat: Bonjour ! Aujourd'hui, à Jakarta, il fait très chaud.", "Aktivitas: rekam berita 1 menit ala « journal télévisé »", "Target: anak bisa menyampaikan berita singkat"]],
  [153, "Bercerita urut (pertama, lalu, akhirnya)", ["Kata: d'abord, ensuite, puis, après, enfin", "Kalimat: D'abord, je me lève ; ensuite, je mange ; enfin, je pars.", "Aktivitas: susun ulang kartu cerita acak lalu ceritakan", "Target: anak bisa bercerita runtut dengan penghubung"]],
  [154, "Menulis cerita pendek", ["Kata: il était une fois, un jour, soudain, à la fin", "Kalimat: Il était une fois un petit dragon qui avait peur…", "Aktivitas: tulis cerita 80 kata dari 5 kartu gambar", "Target: anak bisa menulis cerita pendek utuh"]],
  [155, "Debat mini", ["Kata: je suis pour, je suis contre, par contre, en plus", "Kalimat: Je suis pour l'uniforme parce que c'est pratique.", "Aktivitas: debat 2 menit « Les devoirs, oui ou non ? »", "Target: anak bisa membela pendapat dengan 2 alasan"]],
  [156, "Latihan DELF Prim A2 (1)", ["Kata: la consigne, cocher, la bonne réponse, compréhension", "Kalimat: Écoute et coche la bonne réponse.", "Aktivitas: simulasi DELF Prim A2: menyimak & membaca", "Target: anak paham format & waktu bagian reseptif"]],
  [157, "Latihan DELF Prim A2 (2)", ["Kata: l'entretien, le monologue, le dialogue, écrire un message", "Kalimat: Présente-toi. — Décris ta journée.", "Aktivitas: simulasi DELF Prim A2: menulis pesan & lisan 3 bagian", "Target: anak siap menghadapi bagian produksi lisan & tulis"]],
  [158, "Proyek akhir: persiapan", ["Kata: le projet, le sujet, les diapositives, préparer", "Kalimat: Mon projet parle de la Francophonie.", "Aktivitas: pilih topik + susun kerangka & slide", "Target: anak punya kerangka presentasi akhir"]],
  [159, "Presentasi proyek akhir", ["Kata: présenter, la conclusion, des questions, merci", "Kalimat: Merci de m'avoir écouté. Vous avez des questions ?", "Aktivitas: presentasi 3–5 menit + tanya jawab", "Target: anak bisa presentasi & menjawab pertanyaan"]],
  [160, "Wisuda Young Explorer + rekomendasi lanjut", ["Kata: félicitations, le diplôme, la suite, continuer", "Kalimat: Félicitations ! J'ai fini le niveau A2 !", "Aktivitas: refleksi + e-sertifikat + rekomendasi jalur dewasa A2→B1", "Target: anak lulus Young Explorer & siap lanjut"]],
]);

const kids: KidsCurriculum = {
  slug: "french",
  overview:
    "Bahasa Prancis untuk anak lewat comptines, gerak, dan permainan, berlanjut ke baca-tulis, cerita, dan proyek. Anak juga mengenal budaya Prancis (Galette des Rois, crêpes, 14 Juillet) dan bisa disiapkan untuk DELF Prim.",
  exams: "DELF Prim: A1.1 → A1 → A2",
  scriptNote: "Alfabet Latin; aksen (é è ê ç) & bunyi sengau dikenalkan di A1.1 sesi 50.",
  levels: [
    {
      code: "Pre-A1",
      tier: "Little Learner",
      age: "5–8 tahun",
      duration: "30 menit/sesi",
      name: "Little Learner",
      description:
        "Anak mengenal bahasa Prancis secara lisan lewat lagu tradisional, gerak, dan permainan, hampir tanpa baca-tulis. Fokus pada kosakata sehari-hari dan rasa percaya diri berbicara.",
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
        "Anak mulai membaca dan menulis kalimat sederhana, mengeja dengan aksen, dan bercerita tentang diri, keluarga, serta kegiatan sehari-hari. Setara DELF Prim A1.1–A1.",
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
        "Anak membaca cerita, menulis email dan cerita pendek, presentasi, serta pentas drama. Diakhiri latihan format DELF Prim A2 dan proyek akhir.",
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
