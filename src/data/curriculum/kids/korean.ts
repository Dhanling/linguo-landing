// [silabus-kids-v1] Silabus Kelas Anak — Bahasa Korea (Hangul + romanisasi, register 해요체).
import type { SessionPreview } from "../types";
import type { KidsCurriculum } from "./types";

type Raw = [number, string, string[]];

const toSessions = (raw: Raw[]): SessionPreview[] =>
  raw.map(([number, title, topics]) => ({ number, title, topics }));

// ============================================================================
// Pre-A1 — Little Learner (5–8 tahun, 30 menit) · lisan, lagu & gerak
// ============================================================================

const pre1 = toSessions([
  [1, "Halo! Salam & nama", ["Kata: 안녕 (annyeong), 안녕하세요 (annyeonghaseyo), 이름 (ireum), 네 (ne)", "Kalimat: 저는 Dina예요. (jeoneun Dina-yeyo) – Aku Dina", "Aktivitas: lagu sapaan + lempar bola sebut nama", "Target: anak bisa menyapa & menyebut namanya"]],
  [2, "Apa kabar? Perasaan", ["Kata: 좋아요 (joayo), 슬퍼요 (seulpeoyo), 화나요 (hwanayo), 졸려요 (jollyeoyo)", "Kalimat: 기분이 어때요? 좋아요! (gibuni eottaeyo? joayo)", "Aktivitas: kartu wajah emosi + tiru ekspresi di kamera", "Target: anak bisa menyebut perasaannya hari ini"]],
  [3, "Warna", ["Kata: 빨간색 (ppalgansaek), 파란색 (paransaek), 노란색 (noransaek), 초록색 (choroksaek)", "Kalimat: 무슨 색이에요? 빨간색이에요. (museun saegieyo?)", "Aktivitas: cari benda berwarna di rumah & tunjukkan ke kamera", "Target: anak bisa menyebut 4–6 warna"]],
  [4, "Angka 1–5", ["Kata: 하나 (hana), 둘 (dul), 셋 (set), 넷 (net), 다섯 (daseot)", "Kalimat: 하나, 둘, 셋! (hana, dul, set)", "Aktivitas: hitung jari + lagu hitung buatan pengajar", "Target: anak bisa berhitung 1–5 dalam angka asli Korea"]],
  [5, "Angka 6–10", ["Kata: 여섯 (yeoseot), 일곱 (ilgop), 여덟 (yeodeol), 아홉 (ahop), 열 (yeol)", "Kalimat: 몇 개예요? 열 개예요. (myeot gaeyeyo? yeol gaeyeyo)", "Aktivitas: lompat di tempat sambil hitung 1–10", "Target: anak bisa berhitung 1–10"]],
  [6, "Bentuk", ["Kata: 동그라미 (donggeurami), 세모 (semo), 네모 (nemo), 별 (byeol), 하트 (hateu)", "Kalimat: 이건 동그라미예요. (igeon donggeurami-yeyo)", "Aktivitas: gambar bentuk di kertas + tebak bentuk tersembunyi", "Target: anak bisa menyebut 4–5 bentuk"]],
  [7, "Anggota tubuh (kepala, wajah)", ["Kata: 머리 (meori), 눈 (nun), 코 (ko), 입 (ip), 귀 (gwi)", "Kalimat: 코를 만져요! (koreul manjyeoyo) – sentuh hidung", "Aktivitas: permainan klasik 코코코 (kokoko) tunjuk wajah", "Target: anak bisa menunjuk & menyebut bagian wajah"]],
  [8, "Anggota tubuh (tangan, kaki)", ["Kata: 손 (son), 발 (bal), 팔 (pal), 다리 (dari), 어깨 (eokkae), 무릎 (mureup)", "Kalimat: 손을 흔들어요. (soneul heundeureoyo) – lambaikan tangan", "Aktivitas: lagu anak 머리 어깨 무릎 발 + gerak", "Target: anak bisa menyebut bagian tubuh sambil bergerak"]],
  [9, "Keluargaku", ["Kata: 엄마 (eomma), 아빠 (appa), 할머니 (halmeoni), 할아버지 (harabeoji)", "Kalimat: 우리 엄마예요. (uri eomma-yeyo) – ini ibuku", "Aktivitas: lagu anak 곰 세 마리 (Gom Se Mari) + foto keluarga", "Target: anak bisa memperkenalkan anggota keluarga"]],
  [10, "Hewan peliharaan", ["Kata: 강아지 (gangaji), 고양이 (goyangi), 토끼 (tokki), 물고기 (mulgogi)", "Kalimat: 강아지 있어요? 네, 있어요. (gangaji isseoyo?)", "Aktivitas: tiru suara hewan: 멍멍 (meongmeong), 야옹 (yaong)", "Target: anak bisa menyebut 4 hewan peliharaan"]],
  [11, "Mainanku", ["Kata: 인형 (inhyeong), 공 (gong), 자동차 (jadongcha), 블록 (beullok)", "Kalimat: 이건 제 공이에요. (igeon je gong-ieyo) – ini bolaku", "Aktivitas: tebak mainan yang disembunyikan di balik punggung", "Target: anak bisa menunjukkan & menyebut mainannya"]],
  [12, "Di kelas (pensil, buku, tas)", ["Kata: 연필 (yeonpil), 책 (chaek), 가방 (gabang), 지우개 (jiugae)", "Kalimat: 연필 있어요? 네, 있어요. (yeonpil isseoyo?)", "Aktivitas: lomba ambil benda sekolah dalam 10 hitungan", "Target: anak bisa menyebut 4 alat sekolah"]],
  [13, "Instruksi kelas (duduk, berdiri, dengar)", ["Kata: 앉아요 (anjayo), 일어나요 (ireonayo), 들어요 (deureoyo), 봐요 (bwayo)", "Kalimat: 일어나세요! 앉으세요! (ireonaseyo! anjeuseyo!)", "Aktivitas: game 'Kak Guru bilang…' (Simon Says) lewat kamera", "Target: anak bisa mengikuti 4–5 instruksi kelas"]],
  [14, "Buah", ["Kata: 사과 (sagwa), 바나나 (banana), 딸기 (ttalgi), 포도 (podo), 수박 (subak)", "Kalimat: 사과 좋아요! (sagwa joayo) – aku suka apel", "Aktivitas: lagu buah buatan pengajar + kartu buah", "Target: anak bisa menyebut 5 buah"]],
  [15, "Ulang tahun & umur", ["Kata: 생일 (saengil), 케이크 (keikeu), 선물 (seonmul), 살 (sal)", "Kalimat: 몇 살이에요? 여섯 살이에요. (myeot sarieyo?)", "Aktivitas: nyanyi 생일 축하합니다 + tiup lilin kertas", "Target: anak bisa menyebut umurnya"]],
  [16, "Review: Show & Tell", ["Kata: 안녕하세요 (annyeonghaseyo), 빨간색 (ppalgansaek), 엄마 (eomma), 공 (gong)", "Kalimat: 이건 제 ___예요. 좋아요! (igeon je ___-yeyo)", "Aktivitas: Show & Tell benda kesayangan + stiker bintang", "Target: anak bisa memperkenalkan diri & 1 benda kesayangan"]],
]);

const pre2 = toSessions([
  [17, "Makanan favorit", ["Kata: 밥 (bap), 김밥 (gimbap), 빵 (ppang), 라면 (ramyeon), 떡 (tteok)", "Kalimat: 김밥 좋아해요. (gimbap joahaeyo) – aku suka gimbap", "Aktivitas: piring kertas: tempel gambar makanan favorit", "Target: anak bisa menyebut makanan favoritnya"]],
  [18, "Minuman, suka & tidak suka", ["Kata: 물 (mul), 우유 (uyu), 주스 (juseu), 차 (cha)", "Kalimat: 우유 좋아요! / 싫어요! (uyu joayo / sireoyo)", "Aktivitas: jempol atas/bawah untuk kartu minuman", "Target: anak bisa bilang suka & tidak suka"]],
  [19, "Rumahku (ruangan)", ["Kata: 집 (jip), 방 (bang), 부엌 (bueok), 거실 (geosil), 화장실 (hwajangsil)", "Kalimat: 여기는 부엌이에요. (yeogineun bueogieyo)", "Aktivitas: tur rumah lewat kamera bersama orang tua", "Target: anak bisa menyebut 4 ruangan di rumah"]],
  [20, "Di kamarku", ["Kata: 침대 (chimdae), 책상 (chaeksang), 의자 (uija), 창문 (changmun)", "Kalimat: 침대가 있어요. (chimdaega isseoyo) – ada tempat tidur", "Aktivitas: gambar kamar impian & sebut bendanya", "Target: anak bisa menyebut benda di kamarnya"]],
  [21, "Pakaian", ["Kata: 옷 (ot), 모자 (moja), 양말 (yangmal), 신발 (sinbal), 바지 (baji)", "Kalimat: 모자를 써요. (mojareul sseoyo) – pakai topi", "Aktivitas: game dandan cepat: pakai topi & kaus kaki di kamera", "Target: anak bisa menyebut 5 pakaian"]],
  [22, "Cuaca", ["Kata: 해 (hae), 비 (bi), 눈 (nun), 바람 (baram), 구름 (gureum)", "Kalimat: 비가 와요. (biga wayo) – hujan turun", "Aktivitas: gerak cuaca + lagu cuaca buatan pengajar", "Target: anak bisa menyebut cuaca hari ini"]],
  [23, "Hewan di kebun binatang", ["Kata: 사자 (saja), 코끼리 (kokkiri), 원숭이 (wonsungi), 호랑이 (horangi)", "Kalimat: 코끼리는 커요! (kokkirineun keoyo) – gajah besar", "Aktivitas: tebak hewan dari gerakan (charades)", "Target: anak bisa menyebut 4–5 hewan kebun binatang"]],
  [24, "Hewan di peternakan & suaranya", ["Kata: 소 (so), 돼지 (dwaeji), 닭 (dak), 오리 (ori), 말 (mal)", "Kalimat: 돼지는 꿀꿀! 닭은 꼬끼오! (kkulkkul, kkokkio)", "Aktivitas: tebak suara hewan ternak versi Korea", "Target: anak bisa menyebut hewan ternak & suaranya"]],
  [25, "Angka 11–20", ["Kata: 열하나 (yeolhana), 열둘 (yeoldul), 열다섯 (yeoldaseot), 스물 (seumul)", "Kalimat: 열다섯 개 있어요. (yeoldaseot gae isseoyo)", "Aktivitas: hitung kancing/kelereng di depan kamera", "Target: anak bisa berhitung 11–20"]],
  [26, "Besar-kecil, banyak-sedikit", ["Kata: 커요 (keoyo), 작아요 (jagayo), 많아요 (manayo), 적어요 (jeogeoyo)", "Kalimat: 공이 커요! 개미는 작아요. (gaemineun jagayo)", "Aktivitas: bandingkan 2 benda rumah di depan kamera", "Target: anak bisa membedakan besar-kecil & banyak-sedikit"]],
  [27, "Aku bisa lari, lompat, berenang", ["Kata: 뛰어요 (ttwieoyo), 점프해요 (jeompeuhaeyo), 수영해요 (suyeonghaeyo)", "Kalimat: 저는 수영할 수 있어요! (suyeonghal su isseoyo)", "Aktivitas: game gerak '뛰어요! 멈춰요!' (lari! berhenti!)", "Target: anak bisa menyebut 3–4 kemampuan geraknya"]],
  [28, "Kendaraan", ["Kata: 버스 (beoseu), 기차 (gicha), 비행기 (bihaenggi), 배 (bae), 자전거 (jajeongeo)", "Kalimat: 기차를 타요. 칙칙폭폭! (gichareul tayo. chikchikpokpok)", "Aktivitas: kereta-keretaan keliling kamar + bunyi kendaraan", "Target: anak bisa menyebut 5 kendaraan"]],
  [29, "Di mana? (atas, bawah, dalam)", ["Kata: 위 (wi), 아래 (arae), 안 (an), 옆 (yeop)", "Kalimat: 고양이가 상자 안에 있어요. (sangja ane isseoyo)", "Aktivitas: sembunyikan boneka, anak tebak di mana", "Target: anak bisa menyebut posisi benda"]],
  [30, "Hari dalam seminggu", ["Kata: 월요일 (woryoil), 수요일 (suyoil), 토요일 (toyoil), 일요일 (iryoil)", "Kalimat: 오늘은 월요일이에요. (oneureun woryoirieyo)", "Aktivitas: lagu 7 hari buatan pengajar + kalender gambar", "Target: anak bisa menyebut hari dalam seminggu"]],
  [31, "Rutinitas pagi & waktu makan", ["Kata: 일어나요 (ireonayo), 세수해요 (sesuhaeyo), 이 닦아요 (i dakkayo), 아침 (achim)", "Kalimat: 잘 먹겠습니다! (jal meokgetseumnida) – sebelum makan", "Aktivitas: peragakan rutinitas pagi berurutan", "Target: anak bisa menceritakan rutinitas pagi & salam makan"]],
  [32, "Review: cerita bergambar", ["Kata: 집 (jip), 옷 (ot), 동물 (dongmul), 날씨 (nalssi)", "Kalimat: 이건 뭐예요? ___예요. (igeon mwoyeyo?)", "Aktivitas: ceritakan 4 gambar seri bersama pengajar", "Target: anak bisa menyebut benda di gambar dengan kalimat pendek"]],
]);

const pre3 = toSessions([
  [33, "Taman bermain", ["Kata: 미끄럼틀 (mikkeureomteul), 그네 (geune), 시소 (siso), 모래 (morae)", "Kalimat: 그네 타요! (geune tayo) – main ayunan", "Aktivitas: gerak main ayunan + kartu huruf pertama ㄱ (giyeok)", "Target: anak bisa menyebut permainan di taman"]],
  [34, "Sekolah & temanku", ["Kata: 친구 (chingu), 선생님 (seonsaengnim), 학교 (hakgyo), 놀이 (nori)", "Kalimat: 제 친구예요. 같이 놀아요! (gachi norayo)", "Aktivitas: lagu teman buatan pengajar + kartu huruf ㄴ ㄷ", "Target: anak bisa memperkenalkan temannya"]],
  [35, "Pekerjaan (dokter, guru, polisi)", ["Kata: 의사 (uisa), 선생님 (seonsaengnim), 경찰관 (gyeongchalgwan), 요리사 (yorisa)", "Kalimat: 아빠는 의사예요. (appaneun uisayeyo)", "Aktivitas: tebak profesi dari kostum & gerakan", "Target: anak bisa menyebut 4 pekerjaan"]],
  [36, "Laut & hewan laut", ["Kata: 바다 (bada), 고래 (gorae), 문어 (muneo), 거북이 (geobugi)", "Kalimat: 고래가 헤엄쳐요. (goraega heeomchyeoyo)", "Aktivitas: mewarnai hewan laut + kartu vokal ㅏ ㅗ", "Target: anak bisa menyebut 4 hewan laut"]],
  [37, "Alam: matahari, bulan, bintang", ["Kata: 해 (hae), 달 (dal), 별 (byeol), 하늘 (haneul)", "Kalimat: 별이 반짝반짝! (byeori banjjakbanjjak)", "Aktivitas: lagu 반짝반짝 작은 별 (Twinkle Twinkle versi Korea)", "Target: anak bisa menyebut benda di langit"]],
  [38, "Sayuran", ["Kata: 당근 (danggeun), 오이 (oi), 감자 (gamja), 배추 (baechu)", "Kalimat: 당근은 주황색이에요. (danggeuneun juhwangsaegieyo)", "Aktivitas: kartu sayur + cerita: kimchi dibuat dari 배추", "Target: anak bisa menyebut 4 sayuran"]],
  [39, "Di toko: 'Mau ini, berapa?'", ["Kata: 이거 (igeo), 주세요 (juseyo), 얼마 (eolma), 원 (won)", "Kalimat: 이거 주세요. 얼마예요? (igeo juseyo. eolmayeyo?)", "Aktivitas: main toko-tokoan dengan uang mainan 원", "Target: anak bisa meminta barang & menanyakan harga"]],
  [40, "Hobi", ["Kata: 그림 (geurim), 노래 (norae), 축구 (chukgu), 춤 (chum)", "Kalimat: 그림 좋아해요! (geurim joahaeyo)", "Aktivitas: tebak hobi lewat gerak + kartu Hangul hobi", "Target: anak bisa menyebut hobinya"]],
  [41, "Liburan & musim", ["Kata: 봄 (bom), 여름 (yeoreum), 가을 (gaeul), 겨울 (gyeoul)", "Kalimat: 한국은 겨울에 눈이 와요. (gyeoure nuni wayo)", "Aktivitas: gambar 4 musim Korea vs 2 musim Indonesia", "Target: anak bisa menyebut 4 musim di Korea"]],
  [42, "Hari raya Korea: Seollal & Chuseok", ["Kata: 설날 (seollal), 추석 (chuseok), 한복 (hanbok), 세배 (sebae)", "Kalimat: 새해 복 많이 받으세요! (saehae bok mani badeuseyo)", "Aktivitas: praktik 세배 (salam hormat Tahun Baru) + mewarnai 한복", "Target: anak bisa mengucapkan salam Seollal"]],
  [43, "Berhitung puluhan (sampai 50)", ["Kata: 열 (yeol), 스물 (seumul), 서른 (seoreun), 마흔 (maheun), 쉰 (swin)", "Kalimat: 열, 스물, 서른, 마흔, 쉰! (10–50)", "Aktivitas: lompat sambil hitung puluhan + kartu angka", "Target: anak bisa berhitung puluhan sampai 50"]],
  [44, "Lapar, capek, sakit", ["Kata: 배고파요 (baegopayo), 피곤해요 (pigonhaeyo), 아파요 (apayo), 목말라요 (mongmallayo)", "Kalimat: 배가 아파요. (baega apayo) – perutku sakit", "Aktivitas: dokter-dokteran dengan boneka", "Target: anak bisa menyampaikan kondisi tubuhnya"]],
  [45, "Sopan santun (tolong, maaf, terima kasih)", ["Kata: 감사합니다 (gamsahamnida), 미안해요 (mianhaeyo), 괜찮아요 (gwaenchanayo)", "Kalimat: 주세요 (juseyo) – tolong berikan; 괜찮아요 – tidak apa-apa", "Aktivitas: roleplay sopan santun + membungkuk (인사) ala Korea", "Target: anak bisa berterima kasih, minta maaf & meminta dengan sopan"]],
  [46, "Dongeng pendek", ["Kata: 호랑이 (horangi), 떡 (tteok), 해 (hae), 달 (dal)", "Kalimat: 떡 하나 주면 안 잡아먹지! (dongeng 해님 달님)", "Aktivitas: dongeng 해님 달님 (Matahari & Bulan) dengan wayang kertas", "Target: anak bisa mengulang kalimat kunci dongeng"]],
  [47, "Proyek buku 'Tentang Aku'", ["Kata: 이름 (ireum), 나이 (nai), 가족 (gajok), 좋아요 (joayo)", "Kalimat: 제 이름은 ___예요. 일곱 살이에요. (ilgop sarieyo)", "Aktivitas: buku lipat 4 halaman + tulis nama dalam Hangul (dibantu)", "Target: anak bisa menceritakan dirinya dengan 3 kalimat"]],
  [48, "Review & wisuda Little Learner", ["Kata: 인사 (insa), 숫자 (sutja), 동물 (dongmul), 음식 (eumsik)", "Kalimat: 안녕하세요! 저는 ___예요. 감사합니다!", "Aktivitas: pentas mini: lagu + Show & Tell buku 'Tentang Aku'", "Target: anak lulus Little Learner & menerima sertifikat"]],
]);

// ============================================================================
// A1 — Young Explorer (9–12 tahun, 45 menit) · baca-tulis Hangul mulai di sini
// ============================================================================

const a1_1 = toSessions([
  [49, "Perkenalan lengkap (nama, umur, asal)", ["Kata: 이름 (ireum), 나이 (nai), 인도네시아 (indonesia), 사람 (saram)", "Kalimat: 저는 인도네시아 사람이에요. 열 살이에요.", "Aktivitas: kartu profil diri + wawancara bolak-balik", "Target: anak bisa menyebut nama, umur & asal"]],
  [50, "Hangul: vokal & konsonan", ["Kata: 아 (a), 오 (o), 우 (u), 이 (i), 가 (ga), 나 (na)", "Kalimat: 가 = ㄱ + ㅏ · 제 이름은 김민지예요.", "Aktivitas: susun blok huruf di papan tulis Zoom + eja nama", "Target: anak bisa membaca suku kata dasar & menulis namanya"]],
  [51, "Angka 1–100", ["Kata: 일 (il), 이 (i), 삼 (sam), 십 (sip), 오십 (osip), 백 (baek)", "Kalimat: 이십삼 (isipsam) = 23 · 백 (baek) = 100", "Aktivitas: bingo angka Sino-Korea + baca angka dalam Hangul", "Target: anak bisa menyebut angka 1–100 (angka Sino-Korea)"]],
  [52, "Keluarga & ciri fisik", ["Kata: 키 (ki), 머리 (meori), 안경 (angyeong), 형 (hyeong), 언니 (eonni)", "Kalimat: 우리 아빠는 키가 커요. (kiga keoyo) – ayah tinggi", "Aktivitas: baca kartu Hangul anggota keluarga + tebak siapa", "Target: anak bisa mendeskripsikan ciri fisik keluarganya"]],
  [53, "Hewan: punya apa, bisa apa", ["Kata: 꼬리 (kkori), 날개 (nalgae), 다리 (dari), 날아요 (narayo)", "Kalimat: 새는 날개가 있어요. 날 수 있어요.", "Aktivitas: teka-teki hewan tertulis dalam Hangul", "Target: anak bisa menyebut ciri & kemampuan hewan"]],
  [54, "Mata pelajaran", ["Kata: 국어 (gugeo), 수학 (suhak), 과학 (gwahak), 영어 (yeongeo), 체육 (cheyuk)", "Kalimat: 저는 수학을 좋아해요. (suhageul joahaeyo)", "Aktivitas: baca daftar pelajaran ber-Hangul + pilih favorit", "Target: anak bisa menyebut mata pelajaran & favoritnya"]],
  [55, "Jadwal sekolah & hari", ["Kata: 시간표 (siganpyo), 오늘 (oneul), 내일 (naeil), 금요일 (geumyoil)", "Kalimat: 월요일에 체육이 있어요. (woryoire cheyugi isseoyo)", "Aktivitas: isi tabel jadwal sekolah sendiri dalam Hangul", "Target: anak bisa membaca & menceritakan jadwalnya"]],
  [56, "Jam berapa?", ["Kata: 시 (si), 분 (bun), 반 (ban), 지금 (jigeum)", "Kalimat: 지금 몇 시예요? 세 시 반이에요.", "Aktivitas: jam kertas: putar jarum, anak sebut jamnya", "Target: anak bisa menyebut jam (jam = angka asli Korea)"]],
  [57, "Rutinitas harian", ["Kata: 일어나요 (ireonayo), 학교에 가요 (hakgyoe gayo), 숙제해요 (sukjehaeyo), 자요 (jayo)", "Kalimat: 일곱 시에 일어나요. (ilgop sie ireonayo)", "Aktivitas: komik 4 panel 'Hariku' + tulis jam", "Target: anak bisa menceritakan rutinitas hariannya"]],
  [58, "Sarapan & makan siang", ["Kata: 아침 (achim), 점심 (jeomsim), 국 (guk), 김치 (gimchi), 계란 (gyeran)", "Kalimat: 아침에 빵을 먹어요. (achime ppangeul meogeoyo)", "Aktivitas: susun nampan makan siang sekolah Korea (밥, 국, 반찬)", "Target: anak bisa menyebut menu sarapan & makan siangnya"]],
  [59, "Suka & tidak suka (kalimat lengkap)", ["Kata: 좋아해요 (joahaeyo), 싫어해요 (sireohaeyo), 정말 (jeongmal), 별로 (byeollo)", "Kalimat: 당근을 별로 안 좋아해요. – kurang suka wortel", "Aktivitas: survei suka/tidak suka keluarga + tabel", "Target: anak bisa mengungkapkan suka & tidak suka dengan kalimat"]],
  [60, "Di rumahku ada…", ["Kata: 있어요 (isseoyo), 없어요 (eopseoyo), 냉장고 (naengjanggo), 소파 (sopa)", "Kalimat: 거실에 소파가 있어요. (geosire sopaga isseoyo)", "Aktivitas: gambar denah rumah + label Hangul", "Target: anak bisa menyebut ada/tidak ada di rumahnya"]],
  [61, "Kata depan tempat", ["Kata: 위 (wi), 아래 (arae), 앞 (ap), 뒤 (dwi), 옆 (yeop), 사이 (sai)", "Kalimat: 책이 책상 위에 있어요. (chaeksang wie isseoyo)", "Aktivitas: game 'Di mana bonekaku?' lewat kamera", "Target: anak bisa menjelaskan letak benda"]],
  [62, "Pakaian & warna", ["Kata: 치마 (chima), 티셔츠 (tisyeocheu), 운동화 (undonghwa), 입어요 (ibeoyo)", "Kalimat: 파란 티셔츠를 입어요. (paran tisyeocheureul ibeoyo)", "Aktivitas: desain baju di kertas + deskripsikan warnanya", "Target: anak bisa mendeskripsikan pakaian & warnanya"]],
  [63, "Cuaca & musim", ["Kata: 더워요 (deowoyo), 추워요 (chuwoyo), 따뜻해요 (ttatteuthaeyo), 시원해요 (siwonhaeyo)", "Kalimat: 한국 겨울은 추워요. (hanguk gyeoureun chuwoyo)", "Aktivitas: laporan cuaca mini ala penyiar TV", "Target: anak bisa menyebut cuaca & suhu musim"]],
  [64, "Review + presentasi 'Keluargaku'", ["Kata: 가족 (gajok), 소개 (sogae), 사진 (sajin), 우리 (uri)", "Kalimat: 우리 가족을 소개할게요. (uri gajogeul sogaehalgeyo)", "Aktivitas: presentasi foto keluarga 1 menit + kuis baca Hangul", "Target: anak bisa mempresentasikan keluarganya"]],
]);

const a1_2 = toSessions([
  [65, "Hobi & olahraga", ["Kata: 축구 (chukgu), 농구 (nonggu), 태권도 (taegwondo), 수영 (suyeong)", "Kalimat: 태권도를 해요. 축구를 좋아해요.", "Aktivitas: peragakan gerakan 태권도 sambil hitung 하나, 둘, 셋", "Target: anak bisa menceritakan hobi & olahraganya"]],
  [66, "Bisa & tidak bisa", ["Kata: 타요 (tayo), 쳐요 (chyeoyo), 못 (mot), 잘 (jal)", "Kalimat: 자전거를 탈 수 있어요. 피아노를 못 쳐요.", "Aktivitas: tantangan 'Bisa nggak?' (lompat satu kaki, dll.)", "Target: anak bisa menyebut hal yang bisa & tidak bisa dilakukan"]],
  [67, "Akhir pekan", ["Kata: 주말 (jumal), 공원 (gongwon), 영화 (yeonghwa), 놀아요 (norayo)", "Kalimat: 주말에 공원에 가요. (jumare gongwone gayo)", "Aktivitas: tulis 3 kalimat kegiatan akhir pekan", "Target: anak bisa menceritakan kegiatan akhir pekan"]],
  [68, "Tempat-tempat di kota", ["Kata: 병원 (byeongwon), 도서관 (doseogwan), 시장 (sijang), 편의점 (pyeonuijeom)", "Kalimat: 도서관에서 책을 읽어요. (doseogwaneseo chaegeul ilgeoyo)", "Aktivitas: gambar peta kota mini + label Hangul", "Target: anak bisa menyebut tempat di kota & fungsinya"]],
  [69, "Arah sederhana", ["Kata: 왼쪽 (oenjjok), 오른쪽 (oreunjjok), 똑바로 (ttokbaro), 가세요 (gaseyo)", "Kalimat: 오른쪽으로 가세요. (oreunjjogeuro gaseyo)", "Aktivitas: pandu boneka di peta kota buatan sesi lalu", "Target: anak bisa memberi & mengikuti arah sederhana"]],
  [70, "Ke sekolah naik apa?", ["Kata: 버스 (beoseu), 지하철 (jihacheol), 차 (cha), 걸어서 (georeoseo)", "Kalimat: 버스로 학교에 가요. (beoseuro hakgyoe gayo)", "Aktivitas: survei transportasi keluarga + grafik sederhana", "Target: anak bisa menyebut cara pergi ke sekolah"]],
  [71, "Belanja: harga & uang", ["Kata: 원 (won), 천 원 (cheon won), 비싸요 (bissayo), 싸요 (ssayo)", "Kalimat: 이 연필은 천 원이에요. (cheon wonieyo)", "Aktivitas: toko alat tulis dengan uang mainan & label harga", "Target: anak bisa menyebut & menanyakan harga"]],
  [72, "Memesan di kantin/restoran", ["Kata: 떡볶이 (tteokbokki), 비빔밥 (bibimbap), 메뉴 (menyu), 물 (mul)", "Kalimat: 비빔밥 하나 주세요. (bibimbap hana juseyo)", "Aktivitas: roleplay restoran dengan menu ber-Hangul", "Target: anak bisa memesan makanan dengan sopan"]],
  [73, "Sakit & ke dokter", ["Kata: 열 (yeol), 감기 (gamgi), 약 (yak), 병원 (byeongwon)", "Kalimat: 머리가 아파요. 감기에 걸렸어요.", "Aktivitas: roleplay dokter–pasien", "Target: anak bisa menyampaikan keluhan sakit"]],
  [74, "Sedang apa sekarang?", ["Kata: 읽다 (ikda), 쓰다 (sseuda), 먹다 (meokda), 보다 (boda)", "Kalimat: 지금 책을 읽고 있어요. (ilkko isseoyo) – sedang membaca", "Aktivitas: charades 'Sedang apa?' + tebak dalam kalimat", "Target: anak bisa memakai pola -고 있어요"]],
  [75, "Bulan & ulang tahun", ["Kata: 일월 (irwol), 유월 (yuwol), 시월 (siwol), 생일 (saengil)", "Kalimat: 생일이 언제예요? 오월 오일이에요.", "Aktivitas: kalender ultah keluarga + fakta sup ultah 미역국", "Target: anak bisa menyebut tanggal ulang tahun"]],
  [76, "Undangan pesta", ["Kata: 파티 (pati), 초대 (chodae), 언제 (eonje), 어디 (eodi)", "Kalimat: 제 생일 파티에 오세요! (je saengil patie oseyo)", "Aktivitas: buat kartu undangan pesta dalam Hangul", "Target: anak bisa menulis undangan sederhana"]],
  [77, "Hewan liar & habitatnya", ["Kata: 숲 (sup), 사막 (samak), 곰 (gom), 낙타 (nakta)", "Kalimat: 낙타는 사막에 살아요. (naktaneun samage sarayo)", "Aktivitas: cocokkan hewan & habitat di papan Zoom", "Target: anak bisa menyebut tempat tinggal hewan liar"]],
  [78, "Membaca cerita pendek", ["Kata: 토끼 (tokki), 거북이 (geobugi), 빨라요 (ppallayo), 느려요 (neuryeoyo)", "Kalimat: 거북이가 이겼어요! (geobugiga igyeosseoyo)", "Aktivitas: baca 토끼와 거북이 bergantian + jawab 3 pertanyaan", "Target: anak bisa membaca & memahami cerita pendek"]],
  [79, "Menulis kartu ucapan", ["Kata: 축하해요 (chukahaeyo), 사랑해요 (saranghaeyo), 고마워요 (gomawoyo), 카드 (kadeu)", "Kalimat: 엄마, 사랑해요! / 생일 축하해요!", "Aktivitas: tulis kartu ucapan Hangul untuk keluarga", "Target: anak bisa menulis kartu ucapan pendek"]],
  [80, "Review + roleplay toko", ["Kata: 주세요 (juseyo), 얼마예요 (eolmayeyo), 개 (gae), 여기 있어요 (yeogi isseoyo)", "Kalimat: 사과 두 개 주세요. – 여기 있어요.", "Aktivitas: roleplay pasar dengan daftar belanja tertulis", "Target: anak bisa berbelanja dari awal sampai bayar"]],
]);

const a1_3 = toSessions([
  [81, "Sahabatku (sifat)", ["Kata: 착해요 (chakaeyo), 재미있어요 (jaemiisseoyo), 친절해요 (chinjeolhaeyo)", "Kalimat: 제 친구는 착하고 재미있어요. (chakago)", "Aktivitas: poster sahabat + kenalan 반말: '안녕! 나는 민지야.'", "Target: anak bisa mendeskripsikan sifat teman & mengenal 반말"]],
  [82, "Cita-citaku", ["Kata: 꿈 (kkum), 과학자 (gwahakja), 가수 (gasu), 화가 (hwaga)", "Kalimat: 제 꿈은 과학자예요. (je kkumeun gwahakjayeyo)", "Aktivitas: gambar diri di masa depan + presentasi singkat", "Target: anak bisa menyebut cita-cita & alasannya"]],
  [83, "Kemarin aku… (lampau 1)", ["Kata: 어제 (eoje), 갔어요 (gasseoyo), 먹었어요 (meogeosseoyo), 했어요 (haesseoyo)", "Kalimat: 어제 친구 집에 갔어요. (chingu jibe gasseoyo)", "Aktivitas: lempar dadu kegiatan → buat kalimat lampau", "Target: anak bisa memakai bentuk lampau -았/었어요"]],
  [84, "Liburanku (lampau 2)", ["Kata: 방학 (banghak), 바다 (bada), 여행 (yeohaeng), 재미있었어요 (jaemiisseosseoyo)", "Kalimat: 방학에 바다에 갔어요. 재미있었어요.", "Aktivitas: tunjukkan foto liburan + ceritakan 3 kalimat lampau", "Target: anak bisa menceritakan liburannya"]],
  [85, "Membandingkan (lebih…)", ["Kata: 더 (deo), 보다 (boda), 빨라요 (ppallayo), 커요 (keoyo)", "Kalimat: 기린이 코끼리보다 더 커요?", "Aktivitas: duel kartu hewan: siapa lebih besar/cepat", "Target: anak bisa membandingkan dengan -보다 더"]],
  [86, "Musik & lagu", ["Kata: 노래 (norae), 불러요 (bulleoyo), 악기 (akgi), 장구 (janggu)", "Kalimat: 같이 노래를 불러요! (gachi noraereul bulleoyo)", "Aktivitas: nyanyi lagu rakyat 아리랑 (Arirang) + ketuk ritme 장구", "Target: anak bisa menyanyikan bait Arirang & bercerita soal musik"]],
  [87, "Kartun & film favorit", ["Kata: 만화 (manhwa), 영화 (yeonghwa), 주인공 (juingong), 웃겨요 (utgyeoyo)", "Kalimat: 제가 좋아하는 만화는 ___예요.", "Aktivitas: ceritakan kartun favorit + gambar tokohnya", "Target: anak bisa menceritakan kartun favoritnya"]],
  [88, "Jaga lingkungan", ["Kata: 쓰레기 (sseuregi), 분리수거 (bullisugeo), 나무 (namu), 아껴요 (akkyeoyo)", "Kalimat: 쓰레기를 버리지 마세요. – jangan buang sampah", "Aktivitas: sortir sampah ala 분리수거 (pemilahan) Korea", "Target: anak bisa membuat ajakan menjaga lingkungan"]],
  [89, "Negara & bendera", ["Kata: 한국 (hanguk), 일본 (ilbon), 미국 (miguk), 국기 (gukgi)", "Kalimat: 한국 국기는 태극기예요. (taegeukgi-yeyo)", "Aktivitas: gambar 태극기 + kenali lingkaran merah-biru & 4 trigram", "Target: anak bisa menyebut negara & benderanya"]],
  [90, "Festival Korea: Chuseok", ["Kata: 추석 (chuseok), 송편 (songpyeon), 보름달 (boreumdal), 한복 (hanbok)", "Kalimat: 추석에 송편을 만들어요. (songpyeoneul mandeureoyo)", "Aktivitas: bikin 송편 dari plastisin + tari lingkaran 강강술래", "Target: anak bisa menceritakan tradisi Chuseok"]],
  [91, "Makanan khas Korea", ["Kata: 김치 (gimchi), 불고기 (bulgogi), 비빔밥 (bibimbap), 젓가락 (jeotgarak)", "Kalimat: 김치는 매워요. 불고기는 달아요.", "Aktivitas: latihan sumpit (젓가락) & sendok (숟가락) ambil benda kecil", "Target: anak bisa menyebut & mendeskripsikan makanan Korea"]],
  [92, "Permainan tradisional", ["Kata: 윷놀이 (yunnori), 제기차기 (jegichagi), 딱지치기 (ttakjichigi), 공기 (gonggi)", "Kalimat: 윷놀이 하자! (yunnori haja) – 반말 ke teman", "Aktivitas: buat 제기 dari kertas & main + lipat 딱지", "Target: anak bisa menjelaskan & mengajak main permainan Korea"]],
  [93, "Membuat pertanyaan", ["Kata: 누구 (nugu), 뭐 (mwo), 어디 (eodi), 언제 (eonje), 왜 (wae)", "Kalimat: 어디에 살아요? 왜 좋아해요?", "Aktivitas: anak mewawancarai pengajar dengan 10 pertanyaan", "Target: anak bisa membuat pertanyaan dengan kata tanya"]],
  [94, "Gadget & aman di internet", ["Kata: 휴대폰 (hyudaepon), 게임 (geim), 비밀번호 (bimilbeonho), 조심 (josim)", "Kalimat: 비밀번호를 말하지 마세요. – jangan sebut kata sandi", "Aktivitas: kuis aman/bahaya di internet", "Target: anak bisa menyebut 3 aturan aman berinternet"]],
  [95, "Proyek poster 'Negaraku'", ["Kata: 수도 (sudo), 섬 (seom), 유명해요 (yumyeonghaeyo), 많아요 (manayo)", "Kalimat: 인도네시아는 섬이 많아요. (seomi manayo)", "Aktivitas: buat poster Indonesia berlabel Hangul", "Target: anak bisa memperkenalkan Indonesia dalam bahasa Korea"]],
  [96, "Review A1 + e-sertifikat A1", ["Kata: 어제 (eoje), 더 (deo), 왜 (wae), 친구 (chingu)", "Kalimat: 어제 ___했어요. 한국어가 재미있어요!", "Aktivitas: presentasi poster + kuis lisan & baca A1", "Target: anak lulus A1 & menerima e-sertifikat A1"]],
]);

// ============================================================================
// A2 — Young Explorer (9–12 tahun, 45 menit) · cerita, proyek, presentasi, ujian
// ============================================================================

const a2_1 = toSessions([
  [97, "Rencana akhir pekan (akan)", ["Kata: 이번 주말 (ibeon jumal), 캠핑 (kaemping), 계획 (gyehoek), 할머니 댁 (halmeoni daek)", "Kalimat: 이번 주말에 캠핑할 거예요. (-ㄹ 거예요 = akan)", "Aktivitas: tulis planner akhir pekan + ceritakan", "Target: anak bisa menyampaikan rencana dengan -ㄹ 거예요"]],
  [98, "Prakiraan cuaca", ["Kata: 맑아요 (malgayo), 흐려요 (heuryeoyo), 기온 (gion), 우산 (usan)", "Kalimat: 내일은 비가 올 거예요. 우산 챙기세요!", "Aktivitas: rekam video prakiraan cuaca ala penyiar", "Target: anak bisa membawakan prakiraan cuaca singkat"]],
  [99, "Membantu di rumah", ["Kata: 설거지 (seolgeoji), 청소 (cheongso), 빨래 (ppallae), 도와요 (dowayo)", "Kalimat: 엄마를 도와서 설거지를 해요.", "Aktivitas: tabel tugas rumah mingguan + laporan", "Target: anak bisa menceritakan tugas rumah yang dikerjakan"]],
  [100, "Aturan rumah & sekolah (harus/tidak boleh)", ["Kata: 규칙 (gyuchik), 숙제 (sukje), 복도 (bokdo), 조용히 (joyonghi)", "Kalimat: 숙제를 해야 해요. 복도에서 뛰면 안 돼요.", "Aktivitas: buat papan aturan kelas & rumah", "Target: anak bisa memakai -아/어야 해요 & -면 안 돼요"]],
  [101, "Kebiasaan sehat", ["Kata: 운동 (undong), 채소 (chaeso), 일찍 (iljjik), 매일 (maeil)", "Kalimat: 매일 운동하고 물을 많이 마셔요.", "Aktivitas: jurnal sehat 3 hari + stiker pencapaian", "Target: anak bisa menyebut kebiasaan sehatnya"]],
  [102, "Resep sederhana (instruksi)", ["Kata: 김 (gim), 단무지 (danmuji), 말아요 (marayo), 잘라요 (jallayo)", "Kalimat: 먼저 김 위에 밥을 놓으세요. (noeuseyo)", "Aktivitas: bikin 김밥 bersama di depan kamera (didampingi ortu)", "Target: anak bisa memberi instruksi resep berurutan"]],
  [103, "Belanja baju (ukuran, mencoba)", ["Kata: 사이즈 (saijeu), 커요 (keoyo), 작아요 (jagayo), 어울려요 (eoullyeoyo)", "Kalimat: 입어 봐도 돼요? 좀 커요. (ibeo bwado dwaeyo?)", "Aktivitas: roleplay toko baju dengan katalog gambar", "Target: anak bisa meminta mencoba & menyebut ukuran"]],
  [104, "Waktu aku kecil", ["Kata: 어렸을 때 (eoryeosseul ttae), 아기 (agi), 인형 (inhyeong), 울었어요 (ureosseoyo)", "Kalimat: 어렸을 때 곰 인형을 좋아했어요.", "Aktivitas: tunjukkan foto bayi + ceritakan masa kecil", "Target: anak bisa bercerita tentang masa kecilnya"]],
  [105, "Hewan langka", ["Kata: 반달가슴곰 (bandalgaseumgom), 오랑우탄 (orangutan), 보호 (boho)", "Kalimat: 오랑우탄을 보호해야 해요. (bohohaeya haeyo)", "Aktivitas: kartu fakta hewan langka Korea & Indonesia", "Target: anak bisa menjelaskan kenapa hewan langka dilindungi"]],
  [106, "Membaca peta", ["Kata: 지도 (jido), 동 (dong), 서 (seo), 남 (nam), 북 (buk)", "Kalimat: 제주도는 한국 남쪽에 있어요. (namjjoge isseoyo)", "Aktivitas: cari kota di peta Korea + rute harta karun", "Target: anak bisa membaca arah mata angin di peta"]],
  [107, "Pesan/email ke teman", ["Kata: 이메일 (imeil), 보내요 (bonaeyo), 답장 (dapjang), 보고 싶어 (bogo sipeo)", "Kalimat: 민수야, 잘 지내? 보고 싶어! (반말 ke teman)", "Aktivitas: tulis email pendek ke sahabat pena Korea", "Target: anak bisa menulis pesan santai ke teman sebaya"]],
  [108, "Perasaan & alasan (karena)", ["Kata: 기뻐요 (gippeoyo), 속상해요 (soksanghaeyo), 무서워요 (museowoyo)", "Kalimat: 시험을 잘 봐서 기뻐요. (-아서/어서 = karena)", "Aktivitas: roda emosi + ceritakan alasannya", "Target: anak bisa menyampaikan perasaan beserta alasan"]],
  [109, "Cerita bergambar panjang", ["Kata: 제비 (jebi), 박 (bak), 욕심 (yoksim), 보물 (bomul)", "Kalimat: 흥부는 제비 다리를 고쳐 줬어요.", "Aktivitas: baca 흥부와 놀부 bergambar + urutkan adegan", "Target: anak bisa menceritakan ulang dongeng panjang"]],
  [110, "Libur sekolah", ["Kata: 여름 방학 (yeoreum banghak), 겨울 방학 (gyeoul banghak), 캠프 (kaempeu)", "Kalimat: 한국 학교는 여름·겨울 방학이 있어요.", "Aktivitas: bandingkan kalender libur sekolah Korea & Indonesia", "Target: anak bisa menceritakan rencana & kegiatan libur"]],
  [111, "Lomba & olahraga", ["Kata: 운동회 (undonghoe), 달리기 (dalligi), 줄다리기 (juldarigi), 이겼어요 (igyeosseoyo)", "Kalimat: 청팀이 이겼어요! (cheongtimi igyeosseoyo)", "Aktivitas: 운동회 mini: tim biru vs putih (청팀/백팀) di rumah", "Target: anak bisa menceritakan hasil lomba"]],
  [112, "Review + presentasi 'Hari Terbaikku'", ["Kata: 제일 (jeil), 날 (nal), 기억 (gieok), 행복했어요 (haengbokhaesseoyo)", "Kalimat: 제일 좋은 날은 ___ 날이었어요.", "Aktivitas: presentasi 'Hari Terbaikku' 2 menit + foto", "Target: anak bisa bercerita runtut tentang pengalaman"]],
]);

const a2_2 = toSessions([
  [113, "Negara & benua", ["Kata: 아시아 (asia), 유럽 (yureop), 아프리카 (apeurika), 대륙 (daeryuk)", "Kalimat: 한국과 인도네시아는 아시아에 있어요.", "Aktivitas: puzzle benua di peta dunia digital", "Target: anak bisa menyebut benua & letak negara"]],
  [114, "Kota besar di Korea", ["Kata: 서울 (seoul), 부산 (busan), 제주도 (jejudo), 경주 (gyeongju)", "Kalimat: 부산은 바다가 유명해요. (badaga yumyeonghaeyo)", "Aktivitas: tur virtual kota Korea + pilih kota impian", "Target: anak bisa menyebut kota besar Korea & keunikannya"]],
  [115, "Perjalanan: bandara & kereta", ["Kata: 공항 (gonghang), 여권 (yeogwon), 표 (pyo), 기차역 (gichayeok)", "Kalimat: 서울역에서 KTX를 타요. (seoullyeogeseo)", "Aktivitas: roleplay check-in bandara dengan tiket kertas", "Target: anak bisa bertransaksi sederhana di bandara/stasiun"]],
  [116, "Menginap di hotel", ["Kata: 호텔 (hotel), 예약 (yeyak), 열쇠 (yeolsoe), 한옥 (hanok)", "Kalimat: 예약했어요. 방 열쇠 주세요.", "Aktivitas: roleplay resepsionis hotel & menginap di 한옥", "Target: anak bisa check-in hotel dengan sopan"]],
  [117, "Siap-siap bepergian", ["Kata: 짐 (jim), 캐리어 (kaerieo), 챙겨요 (chaenggyeoyo), 잊어버려요 (ijeobeoryeoyo)", "Kalimat: 여권을 꼭 챙겨야 해요.", "Aktivitas: checklist koper: kemas barang di depan kamera", "Target: anak bisa membuat daftar barang bawaan"]],
  [118, "Tokoh terkenal", ["Kata: 세종대왕 (sejongdaewang), 이순신 (isunsin), 한글 (hangeul), 거북선 (geobukseon)", "Kalimat: 세종대왕이 한글을 만들었어요.", "Aktivitas: kartu tokoh 세종대왕 & 이순신 + kuis fakta", "Target: anak bisa memperkenalkan tokoh terkenal Korea"]],
  [119, "Penemuan & teknologi", ["Kata: 발명 (balmyeong), 로봇 (robot), 측우기 (cheugugi), 기계 (gigye)", "Kalimat: 측우기는 비의 양을 재는 기계예요.", "Aktivitas: rancang penemuan impian + presentasi", "Target: anak bisa menjelaskan fungsi sebuah penemuan"]],
  [120, "Luar angkasa", ["Kata: 우주 (uju), 행성 (haengseong), 지구 (jigu), 로켓 (roket)", "Kalimat: 지구는 태양 주위를 돌아요.", "Aktivitas: model tata surya dari kertas + label Hangul", "Target: anak bisa menyebut planet & fakta luar angkasa"]],
  [121, "Dinosaurus", ["Kata: 공룡 (gongnyong), 화석 (hwaseok), 발자국 (baljaguk), 육식 (yuksik)", "Kalimat: 한국 고성에 공룡 발자국이 있어요.", "Aktivitas: kartu fakta dinosaurus + tebak-tebakan", "Target: anak bisa mendeskripsikan dinosaurus favoritnya"]],
  [122, "Laut & ekosistem", ["Kata: 산호 (sanho), 해녀 (haenyeo), 플라스틱 (peullaseutik), 지켜요 (jikyeoyo)", "Kalimat: 제주도 해녀는 바다에서 일해요.", "Aktivitas: rantai makanan laut + kisah penyelam 해녀 Jeju", "Target: anak bisa menjelaskan cara menjaga laut"]],
  [123, "Cuaca ekstrem & tetap aman", ["Kata: 태풍 (taepung), 지진 (jijin), 홍수 (hongsu), 황사 (hwangsa)", "Kalimat: 태풍이 오면 밖에 나가지 마세요.", "Aktivitas: poster tips aman saat bencana", "Target: anak bisa memberi tips aman saat cuaca ekstrem"]],
  [124, "Paling… (superlatif)", ["Kata: 제일 (jeil), 가장 (gajang), 높아요 (nopayo), 길어요 (gireoyo)", "Kalimat: 한라산은 남한에서 제일 높은 산이에요.", "Aktivitas: kuis 'Paling…' di dunia & di Korea", "Target: anak bisa memakai 제일/가장"]],
  [125, "Membaca artikel anak", ["Kata: 기사 (gisa), 제목 (jemok), 내용 (naeyong), 중요해요 (jungyohaeyo)", "Kalimat: 이 기사는 ___에 대한 이야기예요.", "Aktivitas: baca artikel anak pendek + cari ide pokok", "Target: anak bisa menemukan ide pokok artikel"]],
  [126, "Diari perjalanan", ["Kata: 일기 (ilgi), 구경했어요 (gugyeonghaesseoyo), 궁 (gung), 사진 (sajin)", "Kalimat: 오늘 경복궁을 구경했어요.", "Aktivitas: tulis diari perjalanan virtual ke Seoul", "Target: anak bisa menulis diari perjalanan 5–6 kalimat"]],
  [127, "Kuis dunia", ["Kata: 문제 (munje), 정답 (jeongdap), 맞아요 (majayo), 틀려요 (teullyeoyo)", "Kalimat: 정답은 ___예요! 맞아요? (majayo?)", "Aktivitas: cerdas cermat dunia dengan tombol buzzer", "Target: anak bisa menjawab & membuat soal kuis"]],
  [128, "Review + presentasi negara", ["Kata: 수도 (sudo), 인구 (ingu), 언어 (eoneo), 유명한 (yumyeonghan)", "Kalimat: 한국의 수도는 서울이에요.", "Aktivitas: presentasi negara pilihan 3 menit + slide", "Target: anak bisa mempresentasikan sebuah negara"]],
]);

const a2_3 = toSessions([
  [129, "Menggambar & kerajinan", ["Kata: 종이접기 (jongijeopgi), 가위 (gawi), 풀 (pul), 접어요 (jeobeoyo)", "Kalimat: 종이를 반으로 접으세요. (jeobeuseyo)", "Aktivitas: 종이접기 (origami) mengikuti instruksi Korea", "Target: anak bisa mengikuti & memberi instruksi kerajinan"]],
  [130, "Alat musik", ["Kata: 가야금 (gayageum), 장구 (janggu), 북 (buk), 바이올린 (baiollin)", "Kalimat: 가야금은 줄이 열두 개예요.", "Aktivitas: dengar & tebak bunyi alat musik tradisional", "Target: anak bisa mendeskripsikan alat musik"]],
  [131, "Ulasan film sederhana", ["Kata: 별점 (byeoljeom), 지루했어요 (jiruhaesseoyo), 추천해요 (chucheonhaeyo)", "Kalimat: 별 다섯 개! 이 영화를 추천해요.", "Aktivitas: tulis ulasan film 5 kalimat + beri bintang", "Target: anak bisa menulis ulasan film sederhana"]],
  [132, "Buku favorit", ["Kata: 동화책 (donghwachaek), 작가 (jakka), 이야기 (iyagi), 주인공 (juingong)", "Kalimat: 제가 제일 좋아하는 책은 ___예요.", "Aktivitas: book talk: tunjukkan buku + ceritakan isinya", "Target: anak bisa menceritakan buku favoritnya"]],
  [133, "Membuat komik", ["Kata: 웹툰 (webtun), 말풍선 (malpungseon), 칸 (kan), 대사 (daesa)", "Kalimat: 말풍선에 대사를 써요.", "Aktivitas: buat komik 4 칸 dengan balon kata Hangul", "Target: anak bisa membuat komik pendek berdialog"]],
  [134, "Lelucon & tebak-tebakan", ["Kata: 수수께끼 (susukkekki), 넌센스 퀴즈 (neonsenseu kwijeu), 힌트 (hinteu)", "Kalimat: 가장 뜨거운 과일은? 천도복숭아! (1000°)", "Aktivitas: saling tebak 넌센스 퀴즈 & teka-teki", "Target: anak bisa menyampaikan & menjawab tebak-tebakan"]],
  [135, "Pesta & perayaan", ["Kata: 돌잔치 (doljanchi), 돌잡이 (doljabi), 풍선 (pungseon), 축하 (chukha)", "Kalimat: 아기가 돌잡이에서 연필을 잡았어요.", "Aktivitas: main 돌잡이 (ultah pertama) + dekor pesta", "Target: anak bisa menceritakan perayaan khas Korea"]],
  [136, "Mengundang & menolak dengan sopan", ["Kata: 같이 (gachi), 미안하지만 (mianhajiman), 다음에 (daeume), 시간 (sigan)", "Kalimat: 미안하지만 다음에 같이 가요.", "Aktivitas: roleplay kartu undangan: terima atau tolak", "Target: anak bisa mengundang & menolak dengan sopan"]],
  [137, "Memberi saran", ["Kata: 조언 (joeon), 연습 (yeonseup), 쉬다 (swida), 걱정 (geokjeong)", "Kalimat: 좀 쉬는 게 어때요? (swineun ge eottaeyo?)", "Aktivitas: kolom 'Tanya Kak Linguo': beri saran masalah teman", "Target: anak bisa memberi saran dengan -는 게 어때요?"]],
  [138, "Menurutku… (pendapat)", ["Kata: 생각 (saenggak), 동의해요 (donguihaeyo), 이유 (iyu), 왜냐하면 (waenyahamyeon)", "Kalimat: 제 생각에는 강아지가 더 좋아요.", "Aktivitas: pilih kubu kucing vs anjing + alasan", "Target: anak bisa menyampaikan pendapat & alasan"]],
  [139, "Teka-teki & logika", ["Kata: 퍼즐 (peojeul), 힌트 (hinteu), 규칙 (gyuchik), 찾았어요 (chajasseoyo)", "Kalimat: 힌트 주세요! 아, 알겠어요!", "Aktivitas: escape room mini dengan petunjuk Hangul", "Target: anak bisa memecahkan teka-teki dalam bahasa Korea"]],
  [140, "Menulis naskah drama pendek", ["Kata: 대본 (daebon), 역할 (yeokhal), 대사 (daesa), 장면 (jangmyeon)", "Kalimat: 저는 호랑이 역할을 해요.", "Aktivitas: tulis naskah pendek 해님 달님 bersama pengajar", "Target: anak bisa menulis dialog naskah sederhana"]],
  [141, "Latihan drama", ["Kata: 연습 (yeonseup), 목소리 (moksori), 크게 (keuge), 표정 (pyojeong)", "Kalimat: 더 크게 말해 보세요! (deo keuge malhae boseyo)", "Aktivitas: latihan peran + ekspresi wajah di kamera", "Target: anak bisa membawakan dialog dengan ekspresi"]],
  [142, "Pentas drama", ["Kata: 무대 (mudae), 관객 (gwangaek), 공연 (gongyeon), 박수 (baksu)", "Kalimat: 지금부터 공연을 시작하겠습니다!", "Aktivitas: pentas drama online ditonton keluarga (direkam)", "Target: anak bisa mementaskan drama pendek"]],
  [143, "Puisi pendek", ["Kata: 시 (si), 마음 (maeum), 바람 (baram), 삼행시 (samhaengsi)", "Kalimat: 삼행시 = puisi 3 baris dari huruf awal sebuah kata", "Aktivitas: buat 삼행시 dari nama sendiri + bacakan", "Target: anak bisa membuat puisi pendek"]],
  [144, "Review", ["Kata: 공연 (gongyeon), 의견 (uigyeon), 조언 (joeon), 이야기 (iyagi)", "Kalimat: 제 생각에는… / ~는 게 어때요?", "Aktivitas: portofolio kreatif: komik, puisi, video drama", "Target: anak bisa menampilkan karya kreatifnya"]],
]);

const a2_4 = toSessions([
  [145, "Daur ulang", ["Kata: 재활용 (jaehwaryong), 페트병 (peteubyeong), 캔 (kaen), 종이 (jongi)", "Kalimat: 페트병은 재활용할 수 있어요.", "Aktivitas: kerajinan dari botol bekas + label Hangul", "Target: anak bisa menjelaskan cara mendaur ulang"]],
  [146, "Gaya hidup sehat", ["Kata: 건강 (geongang), 간식 (gansik), 단 것 (dan geot), 줄여요 (juryeoyo)", "Kalimat: 단 것을 줄이고 과일을 먹어요.", "Aktivitas: rancang menu sehat 1 hari", "Target: anak bisa memberi tips hidup sehat"]],
  [147, "Uang saku & menabung", ["Kata: 용돈 (yongdon), 세뱃돈 (sebaetdon), 저금통 (jeogeumtong), 모아요 (moayo)", "Kalimat: 용돈을 모아서 책을 살 거예요.", "Aktivitas: rencana tabungan + celengan kertas", "Target: anak bisa menceritakan rencana menabung"]],
  [148, "Bijak di internet", ["Kata: 개인정보 (gaeinjeongbo), 댓글 (daetgeul), 친절하게 (chinjeolhage), 신고 (singo)", "Kalimat: 댓글은 친절하게 써요.", "Aktivitas: sortir komentar baik/buruk + tulis versi sopan", "Target: anak bisa menyebut aturan bijak bermedia sosial"]],
  [149, "Wawancara cita-cita", ["Kata: 인터뷰 (inteobyu), 직업 (jigeop), 되고 싶어요 (doego sipeoyo)", "Kalimat: 커서 뭐가 되고 싶어요? 의사가 되고 싶어요.", "Aktivitas: wawancara anggota keluarga tentang pekerjaannya", "Target: anak bisa melakukan wawancara singkat"]],
  [150, "Sekolah di Korea", ["Kata: 초등학교 (chodeunghakgyo), 급식 (geupsik), 교복 (gyobok), 실내화 (sillaehwa)", "Kalimat: 한국 학생들은 교실을 직접 청소해요.", "Aktivitas: diagram Venn sekolah Korea vs Indonesia", "Target: anak bisa membandingkan sekolah Korea & Indonesia"]],
  [151, "Video call dengan teman", ["Kata: 영상 통화 (yeongsang tonghwa), 화면 (hwamyeon), 들려 (deullyeo), 끊어 (kkeuneo)", "Kalimat: 잘 들려? 화면이 안 보여! (반말 ke teman)", "Aktivitas: simulasi video call dengan teman Korea (pengajar)", "Target: anak bisa ngobrol santai lewat video call"]],
  [152, "Berita anak", ["Kata: 뉴스 (nyuseu), 기자 (gija), 소식 (sosik), 오늘 (oneul)", "Kalimat: 오늘의 뉴스입니다. (oneurui nyuseu-imnida)", "Aktivitas: jadi penyiar berita kelas 1 menit", "Target: anak bisa menyampaikan berita singkat"]],
  [153, "Bercerita urut (pertama, lalu, akhirnya)", ["Kata: 먼저 (meonjeo), 그다음에 (geudaeume), 그래서 (geuraeseo), 마지막으로 (majimageuro)", "Kalimat: 먼저 일어나고, 그다음에 세수해요.", "Aktivitas: urutkan 6 gambar & ceritakan", "Target: anak bisa bercerita dengan kata penghubung urutan"]],
  [154, "Menulis cerita pendek", ["Kata: 옛날 옛날에 (yennal yennare), 주인공 (juingong), 문제 (munje), 끝 (kkeut)", "Kalimat: 옛날 옛날에 호랑이가 살았어요.", "Aktivitas: tulis cerita 8–10 kalimat + ilustrasi", "Target: anak bisa menulis cerita pendek berstruktur"]],
  [155, "Debat mini", ["Kata: 찬성 (chanseong), 반대 (bandae), 의견 (uigyeon), 이유 (iyu)", "Kalimat: 저는 찬성해요. 왜냐하면…", "Aktivitas: debat mini 'Sekolah tanpa PR?' dengan pengajar", "Target: anak bisa membela pendapat dengan alasan"]],
  [156, "Latihan ujian gaya TOPIK I (1): menyimak", ["Kata: 듣기 (deutgi), 문제 (munje), 그림 (geurim), 정답 (jeongdap)", "Kalimat: 잘 듣고 알맞은 그림을 고르세요.", "Aktivitas: latihan soal menyimak gaya TOPIK I versi anak", "Target: anak terbiasa format pilihan ganda menyimak"]],
  [157, "Latihan ujian gaya TOPIK I (2): membaca", ["Kata: 읽기 (ikgi), 빈칸 (binkan), 고르세요 (goreuseyo), 시간 (sigan)", "Kalimat: 빈칸에 들어갈 말을 고르세요.", "Aktivitas: latihan soal membaca gaya TOPIK I versi anak + atur waktu", "Target: anak terbiasa format soal membaca & mengatur waktu"]],
  [158, "Proyek akhir: persiapan", ["Kata: 주제 (juje), 자료 (jaryo), 발표 (balpyo), 준비 (junbi)", "Kalimat: 제 발표 주제는 ___예요.", "Aktivitas: pilih topik, kumpulkan foto, susun slide", "Target: anak bisa merencanakan presentasi proyek"]],
  [159, "Presentasi proyek akhir", ["Kata: 발표 (balpyo), 질문 (jilmun), 대답 (daedap), 끝 (kkeut)", "Kalimat: 들어 주셔서 감사합니다! (deureo jusyeoseo)", "Aktivitas: presentasi 3–5 menit + tanya jawab dengan keluarga", "Target: anak bisa presentasi & menjawab pertanyaan"]],
  [160, "Wisuda Young Explorer + rekomendasi lanjut", ["Kata: 졸업 (joreop), 수료증 (suryojeung), 축하해요 (chukahaeyo), 다음 (daeum)", "Kalimat: 졸업 축하해요! 다음 단계도 화이팅!", "Aktivitas: wisuda online + e-sertifikat + rapor rekomendasi", "Target: anak siap lanjut ke jalur dewasa A2 → B1"]],
]);

const kids: KidsCurriculum = {
  slug: "korean",
  overview:
    "Kelas Korea untuk anak dimulai dari lagu, gerak, dan permainan, lalu bertahap ke membaca-menulis Hangul dan bercerita. Anak belajar sopan santun 해요체 sejak awal sambil mengenal budaya Korea seperti Chuseok, Seollal, dan permainan tradisional.",
  exams: "Arah ke TOPIK I level 1 (≈A1) – level 2 (≈A2) saat remaja",
  scriptNote:
    "Hangul dikenalkan lewat lagu & kartu di Pre-A1.3, lalu dikuasai di A1.1 — semua kosakata ditulis Hangul + romanisasi.",
  levels: [
    {
      code: "Pre-A1",
      tier: "Little Learner",
      age: "5–8 tahun",
      duration: "30 menit/sesi",
      name: "Bermain dengan Bahasa Korea",
      description:
        "Anak mengenal bahasa Korea lewat lagu anak, gerak, dan permainan tanpa beban baca-tulis. Di akhir level anak mulai mengenal bentuk huruf Hangul lewat kartu.",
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
      name: "Membaca & Menulis Hangul",
      description:
        "Anak menguasai Hangul, membaca-menulis kalimat pendek, dan bercakap tentang diri, sekolah, serta kegiatan sehari-hari. Di A1.3 anak mulai bercerita masa lampau dan mengenal 반말 untuk teman sebaya.",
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
      name: "Bercerita & Berkreasi",
      description:
        "Anak membaca cerita, menulis diari dan cerita pendek, pentas drama, serta presentasi proyek dalam bahasa Korea. Level ditutup dengan latihan soal gaya TOPIK I versi anak.",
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
