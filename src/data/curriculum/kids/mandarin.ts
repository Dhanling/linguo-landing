// [silabus-kids-v1] Silabus Kelas Anak — Mandarin (hanzi sederhana + pinyin bernada).
// Pre-A1 lisan (nada lewat lagu & gerak tangan) → A1 pinyin + hanzi bergambar → A2 cerita & YCT 3.
import type { SessionPreview } from "../types";
import type { KidsCurriculum } from "./types";

type Raw = [number, string, string[]];

const toSessions = (raw: Raw[]): SessionPreview[] =>
  raw.map(([number, title, topics]) => ({ number, title, topics }));

// ============================================================================
// Pre-A1 — Little Learner (5–8 tahun, 30 menit): lisan, lagu, gerak, nada
// ============================================================================

const pre1 = toSessions([
  [1, "Halo! Salam & nama", ["Kata: 你好 nǐ hǎo, 再见 zàijiàn, 名字 míngzi, 老师 lǎoshī", "Kalimat: 我叫 Dina。Wǒ jiào Dina. (Namaku Dina.)", "Aktivitas: lagu sapaan buatan pengajar + lempar bola sebut nama", "Target: anak bisa menyapa & menyebut namanya"]],
  [2, "Apa kabar? Perasaan", ["Kata: 好 hǎo, 开心 kāixīn, 难过 nánguò, 累 lèi, 生气 shēngqì", "Kalimat: 你好吗?我很开心。Nǐ hǎo ma? Wǒ hěn kāixīn.", "Aktivitas: kartu wajah emoji + tebak ekspresi di depan kamera", "Target: anak bisa menyebut perasaannya"]],
  [3, "Warna", ["Kata: 红色 hóngsè, 黄色 huángsè, 蓝色 lánsè, 绿色 lǜsè, 白色 báisè", "Kalimat: 这是红色。Zhè shì hóngsè. (Ini merah.)", "Aktivitas: berburu benda warna di rumah + gerak tangan nada", "Target: anak bisa menyebut 5 warna"]],
  [4, "Angka 1–5", ["Kata: 一 yī, 二 èr, 三 sān, 四 sì, 五 wǔ", "Kalimat: 几个?三个。Jǐ ge? Sān ge. (Berapa? Tiga.)", "Aktivitas: hitung jari ala Tiongkok (isyarat tangan) + lagu angka", "Target: anak bisa berhitung 1–5 dengan nada benar"]],
  [5, "Angka 6–10", ["Kata: 六 liù, 七 qī, 八 bā, 九 jiǔ, 十 shí", "Kalimat: 我有十个。Wǒ yǒu shí ge. (Aku punya sepuluh.)", "Aktivitas: lompat & hitung + isyarat jari 6–10", "Target: anak bisa berhitung 1–10"]],
  [6, "Bentuk", ["Kata: 圆形 yuánxíng, 方形 fāngxíng, 三角形 sānjiǎoxíng, 星星 xīngxing", "Kalimat: 这是圆形。Zhè shì yuánxíng.", "Aktivitas: gambar bentuk di kertas + tunjuk ke kamera", "Target: anak bisa menyebut 4 bentuk"]],
  [7, "Anggota tubuh (kepala, wajah)", ["Kata: 头 tóu, 眼睛 yǎnjing, 鼻子 bízi, 嘴巴 zuǐba, 耳朵 ěrduo", "Kalimat: 这是我的鼻子。Zhè shì wǒ de bízi.", "Aktivitas: lagu sentuh kepala-mata-hidung buatan pengajar", "Target: anak bisa menunjuk & menyebut bagian wajah"]],
  [8, "Anggota tubuh (tangan, kaki)", ["Kata: 手 shǒu, 脚 jiǎo, 肚子 dùzi, 肩膀 jiānbǎng, 腿 tuǐ", "Kalimat: 拍拍手!Pāipai shǒu! (Tepuk tangan!)", "Aktivitas: Simon Says versi 老师说 lǎoshī shuō", "Target: anak bisa menggerakkan bagian tubuh sesuai perintah"]],
  [9, "Keluargaku", ["Kata: 爸爸 bàba, 妈妈 māma, 哥哥 gēge, 姐姐 jiějie, 弟弟 dìdi, 妹妹 mèimei", "Kalimat: 这是我妈妈。Zhè shì wǒ māma.", "Aktivitas: tunjukkan foto keluarga + boneka jari keluarga", "Target: anak bisa memperkenalkan anggota keluarga"]],
  [10, "Hewan peliharaan", ["Kata: 猫 māo, 狗 gǒu, 鱼 yú, 鸟 niǎo, 兔子 tùzi", "Kalimat: 我有一只猫。Wǒ yǒu yì zhī māo.", "Aktivitas: tebak suara hewan + tirukan gerakannya", "Target: anak bisa menyebut hewan peliharaan"]],
  [11, "Mainanku", ["Kata: 球 qiú, 娃娃 wáwa, 汽车 qìchē, 积木 jīmù, 熊 xióng", "Kalimat: 我喜欢我的球。Wǒ xǐhuan wǒ de qiú.", "Aktivitas: show & tell mainan favorit di depan kamera", "Target: anak bisa menyebut mainan & bilang 喜欢"]],
  [12, "Di kelas (pensil, buku, tas)", ["Kata: 书 shū, 笔 bǐ, 书包 shūbāo, 桌子 zhuōzi, 椅子 yǐzi", "Kalimat: 这是什么?这是书。Zhè shì shénme? Zhè shì shū.", "Aktivitas: kotak misteri: ambil benda & sebut namanya", "Target: anak bisa menyebut benda sekolah"]],
  [13, "Instruksi kelas (duduk, berdiri, dengar)", ["Kata: 坐下 zuòxià, 站起来 zhàn qǐlái, 听 tīng, 看 kàn, 说 shuō", "Kalimat: 请坐下!Qǐng zuòxià! (Silakan duduk!)", "Aktivitas: permainan gerak cepat ikut perintah guru (TPR)", "Target: anak bisa merespons instruksi kelas"]],
  [14, "Buah", ["Kata: 苹果 píngguǒ, 香蕉 xiāngjiāo, 西瓜 xīguā, 橙子 chéngzi, 葡萄 pútao", "Kalimat: 我要苹果。Wǒ yào píngguǒ. (Aku mau apel.)", "Aktivitas: mewarnai buah + main pasar buah pura-pura", "Target: anak bisa menyebut & meminta buah"]],
  [15, "Ulang tahun & umur", ["Kata: 生日 shēngrì, 蛋糕 dàngāo, 岁 suì, 快乐 kuàilè", "Kalimat: 你几岁?我六岁。Nǐ jǐ suì? Wǒ liù suì.", "Aktivitas: nyanyi 祝你生日快乐 + tiup lilin kertas", "Target: anak bisa menyebut umurnya"]],
  [16, "Review: Show & Tell", ["Kata: ulang salam, warna, angka, keluarga, hewan, buah", "Kalimat: 我叫…,我…岁,我喜欢…。Wǒ jiào…, wǒ…suì, wǒ xǐhuan…", "Aktivitas: Show & Tell benda favorit + stiker bintang", "Target: anak bisa memperkenalkan diri dalam 3 kalimat"]],
]);

const pre2 = toSessions([
  [17, "Makanan favorit", ["Kata: 米饭 mǐfàn, 面条 miàntiáo, 饺子 jiǎozi, 鸡蛋 jīdàn, 面包 miànbāo", "Kalimat: 我喜欢吃饺子。Wǒ xǐhuan chī jiǎozi.", "Aktivitas: piring pura-pura + gerak makan pakai sumpit", "Target: anak bisa menyebut makanan favorit"]],
  [18, "Minuman, suka & tidak suka", ["Kata: 水 shuǐ, 牛奶 niúnǎi, 果汁 guǒzhī, 茶 chá, 喝 hē", "Kalimat: 我不喜欢喝茶。Wǒ bù xǐhuan hē chá.", "Aktivitas: jempol atas/bawah untuk suka & tidak suka", "Target: anak bisa bilang suka & tidak suka"]],
  [19, "Rumahku (ruangan)", ["Kata: 家 jiā, 卧室 wòshì, 厨房 chúfáng, 客厅 kètīng, 厕所 cèsuǒ", "Kalimat: 这是厨房。Zhè shì chúfáng.", "Aktivitas: tur rumah lewat kamera sambil menyebut ruangan", "Target: anak bisa menyebut ruangan di rumah"]],
  [20, "Di kamarku", ["Kata: 床 chuáng, 门 mén, 窗户 chuānghu, 灯 dēng, 柜子 guìzi", "Kalimat: 我的床很大。Wǒ de chuáng hěn dà.", "Aktivitas: tunjuk-dan-sebut benda di kamar sendiri", "Target: anak bisa menyebut benda di kamar"]],
  [21, "Pakaian", ["Kata: 衣服 yīfu, 裤子 kùzi, 裙子 qúnzi, 帽子 màozi, 鞋 xié", "Kalimat: 我穿红色的裙子。Wǒ chuān hóngsè de qúnzi.", "Aktivitas: dandan cepat: pakai topi & sebut warnanya", "Target: anak bisa menyebut pakaian & warnanya"]],
  [22, "Cuaca", ["Kata: 晴天 qíngtiān, 下雨 xià yǔ, 刮风 guā fēng, 热 rè, 冷 lěng", "Kalimat: 今天下雨。Jīntiān xià yǔ. (Hari ini hujan.)", "Aktivitas: lagu cuaca buatan pengajar + gerak hujan & angin", "Target: anak bisa menyebut cuaca hari ini"]],
  [23, "Hewan di kebun binatang", ["Kata: 熊猫 xióngmāo, 老虎 lǎohǔ, 大象 dàxiàng, 猴子 hóuzi, 狮子 shīzi", "Kalimat: 我喜欢熊猫!Wǒ xǐhuan xióngmāo!", "Aktivitas: tirukan gerak hewan, guru menebak", "Target: anak bisa menyebut 5 hewan kebun binatang"]],
  [24, "Hewan di peternakan & suaranya", ["Kata: 牛 niú, 羊 yáng, 猪 zhū, 鸡 jī, 马 mǎ, 鸭子 yāzi", "Kalimat: 小狗汪汪叫。Xiǎo gǒu wāngwāng jiào.", "Aktivitas: tebak suara hewan (哞 mōu, 咩 miē, 喔喔 wōwō)", "Target: anak bisa menyebut hewan ternak & suaranya"]],
  [25, "Angka 11–20", ["Kata: 十一 shíyī, 十二 shí'èr, 十五 shíwǔ, 十九 shíjiǔ, 二十 èrshí", "Kalimat: 我有十二支笔。Wǒ yǒu shí'èr zhī bǐ.", "Aktivitas: hitung lompatan sampai 20 + pola 十+angka", "Target: anak bisa berhitung 11–20"]],
  [26, "Besar-kecil, banyak-sedikit", ["Kata: 大 dà, 小 xiǎo, 多 duō, 少 shǎo, 长 cháng, 短 duǎn", "Kalimat: 大象很大,猫很小。Dàxiàng hěn dà, māo hěn xiǎo.", "Aktivitas: bandingkan benda di rumah + gerak tangan besar/kecil", "Target: anak bisa membandingkan ukuran & jumlah"]],
  [27, "Aku bisa lari, lompat, berenang", ["Kata: 跑 pǎo, 跳 tiào, 游泳 yóuyǒng, 走 zǒu, 飞 fēi", "Kalimat: 我会游泳。Wǒ huì yóuyǒng. (Aku bisa berenang.)", "Aktivitas: lagu aksi buatan pengajar: lari, lompat di tempat", "Target: anak bisa bilang kemampuan dengan 会"]],
  [28, "Kendaraan", ["Kata: 汽车 qìchē, 公共汽车 gōnggòng qìchē, 飞机 fēijī, 船 chuán, 火车 huǒchē", "Kalimat: 飞机飞得很快。Fēijī fēi de hěn kuài.", "Aktivitas: tebak bunyi kendaraan + kerajinan pesawat kertas", "Target: anak bisa menyebut 5 kendaraan"]],
  [29, "Di mana? (atas, bawah, dalam)", ["Kata: 上 shàng, 下 xià, 里 lǐ, 在 zài, 哪儿 nǎr", "Kalimat: 猫在桌子上。Māo zài zhuōzi shang.", "Aktivitas: sembunyikan boneka, anak tebak letaknya", "Target: anak bisa menyebut letak benda"]],
  [30, "Hari dalam seminggu", ["Kata: 星期一 xīngqīyī, 星期三 xīngqīsān, 星期六 xīngqīliù, 星期天 xīngqītiān", "Kalimat: 今天星期一。Jīntiān xīngqīyī.", "Aktivitas: lagu hari buatan pengajar + pola 星期+angka", "Target: anak bisa menyebut 7 hari"]],
  [31, "Rutinitas pagi & waktu makan", ["Kata: 起床 qǐchuáng, 刷牙 shuāyá, 洗脸 xǐliǎn, 吃早饭 chī zǎofàn", "Kalimat: 我起床,我刷牙。Wǒ qǐchuáng, wǒ shuāyá.", "Aktivitas: peragakan rutinitas pagi, guru menebak", "Target: anak bisa menyebut 4 kegiatan pagi"]],
  [32, "Review: cerita bergambar", ["Kata: ulang makanan, rumah, cuaca, hewan, kendaraan", "Kalimat: 这是…,他喜欢…。Zhè shì…, tā xǐhuan…", "Aktivitas: cerita bergambar di layar, anak menyebut gambar", "Target: anak bisa menceritakan gambar dengan kata kunci"]],
]);

const pre3 = toSessions([
  [33, "Taman bermain", ["Kata: 公园 gōngyuán, 滑梯 huátī, 秋千 qiūqiān, 玩 wán, 朋友 péngyou", "Kalimat: 我们去公园玩!Wǒmen qù gōngyuán wán!", "Aktivitas: gerak main ayunan & perosotan sambil sebut kata", "Target: anak bisa mengajak bermain"]],
  [34, "Sekolah & temanku", ["Kata: 学校 xuéxiào, 同学 tóngxué, 老师 lǎoshī, 好朋友 hǎo péngyou", "Kalimat: 他是我的好朋友。Tā shì wǒ de hǎo péngyou.", "Aktivitas: gambar sahabat + kenalkan ke guru", "Target: anak bisa mengenalkan teman"]],
  [35, "Pekerjaan (dokter, guru, polisi)", ["Kata: 医生 yīshēng, 老师 lǎoshī, 警察 jǐngchá, 厨师 chúshī, 司机 sījī", "Kalimat: 他是医生。Tā shì yīshēng.", "Aktivitas: tebak profesi dari peragaan", "Target: anak bisa menyebut 5 pekerjaan"]],
  [36, "Laut & hewan laut", ["Kata: 大海 dàhǎi, 鱼 yú, 鲨鱼 shāyú, 海龟 hǎiguī, 章鱼 zhāngyú", "Kalimat: 海里有很多鱼。Hǎi li yǒu hěn duō yú.", "Aktivitas: lagu ikan berenang buatan pengajar + gerak", "Target: anak bisa menyebut hewan laut"]],
  [37, "Alam: matahari, bulan, bintang", ["Kata: 太阳 tàiyáng, 月亮 yuèliang, 星星 xīngxing, 天 tiān, 云 yún", "Kalimat: 晚上有月亮。Wǎnshang yǒu yuèliang.", "Aktivitas: nyanyi 小星星 (Twinkle Twinkle, melodi tradisional)", "Target: anak bisa menyebut benda langit"]],
  [38, "Sayuran", ["Kata: 胡萝卜 húluóbo, 西红柿 xīhóngshì, 土豆 tǔdòu, 白菜 báicài, 玉米 yùmǐ", "Kalimat: 我吃胡萝卜。Wǒ chī húluóbo.", "Aktivitas: tebak sayur dari siluet + mewarnai", "Target: anak bisa menyebut 5 sayuran"]],
  [39, "Di toko: \"Mau ini, berapa?\"", ["Kata: 买 mǎi, 钱 qián, 块 kuài, 这个 zhège, 多少 duōshao", "Kalimat: 我要这个。多少钱?Wǒ yào zhège. Duōshao qián?", "Aktivitas: main toko-tokoan dengan uang mainan", "Target: anak bisa meminta barang & bertanya harga"]],
  [40, "Hobi", ["Kata: 画画 huà huà, 唱歌 chàng gē, 跳舞 tiàowǔ, 踢球 tī qiú, 看书 kàn shū", "Kalimat: 我喜欢画画。Wǒ xǐhuan huà huà.", "Aktivitas: peragakan hobi, guru menebak", "Target: anak bisa menyebut hobinya"]],
  [41, "Liburan & musim", ["Kata: 春天 chūntiān, 夏天 xiàtiān, 秋天 qiūtiān, 冬天 dōngtiān, 雪 xuě", "Kalimat: 冬天很冷。Dōngtiān hěn lěng.", "Aktivitas: roda 4 musim dari kertas + gerak tiap musim", "Target: anak bisa menyebut 4 musim di Tiongkok"]],
  [42, "Hari raya: Imlek (春节)", ["Kata: 春节 Chūnjié, 红包 hóngbāo, 饺子 jiǎozi, 灯笼 dēnglong, 鞭炮 biānpào", "Kalimat: 新年快乐!Xīnnián kuàilè! (Selamat Tahun Baru!)", "Aktivitas: lipat amplop angpau kertas merah", "Target: anak bisa mengucapkan salam Imlek"]],
  [43, "Berhitung puluhan (sampai 100)", ["Kata: 二十 èrshí, 三十 sānshí, 五十 wǔshí, 九十 jiǔshí, 一百 yìbǎi", "Kalimat: 十、二十、三十…一百!Shí, èrshí, sānshí… yìbǎi!", "Aktivitas: tepuk berhitung puluhan + pola angka×十", "Target: anak bisa berhitung puluhan sampai 100"]],
  [44, "Lapar, capek, sakit", ["Kata: 饿 è, 渴 kě, 累 lèi, 困 kùn, 疼 téng", "Kalimat: 我饿了。Wǒ è le. (Aku lapar.)", "Aktivitas: peragaan perasaan tubuh, guru menebak", "Target: anak bisa menyampaikan kondisi tubuhnya"]],
  [45, "Sopan santun (tolong, maaf, terima kasih)", ["Kata: 请 qǐng, 谢谢 xièxie, 不客气 bú kèqi, 对不起 duìbuqǐ, 没关系 méi guānxi", "Kalimat: 对不起!—没关系。Duìbuqǐ! — Méi guānxi.", "Aktivitas: main peran situasi sehari-hari dengan boneka", "Target: anak bisa memakai kata sopan"]],
  [46, "Dongeng pendek", ["Kata: 兔子 tùzi, 乌龟 wūguī, 快 kuài, 慢 màn, 赢 yíng", "Kalimat: 乌龟赢了!Wūguī yíng le! (Kura-kura menang!)", "Aktivitas: dongeng kelinci & kura-kura + wayang kertas", "Target: anak bisa menyebut tokoh & akhir cerita"]],
  [47, "Proyek buku \"Tentang Aku\"", ["Kata: 我 wǒ, 喜欢 xǐhuan, 家 jiā, 岁 suì, 颜色 yánsè", "Kalimat: 我叫…,我喜欢…色。Wǒ jiào…, wǒ xǐhuan…sè.", "Aktivitas: buat buku mini gambar diri, keluarga, favorit", "Target: anak bisa mempresentasikan buku dirinya"]],
  [48, "Review & wisuda Little Learner", ["Kata: ulang semua tema Pre-A1 (warna, angka, hewan, keluarga)", "Kalimat: 我叫…,我会说中文!Wǒ huì shuō Zhōngwén!", "Aktivitas: kuis bergambar + nyanyi lagu favorit + sertifikat", "Target: anak siap lanjut ke A1 (setara YCT 1)"]],
]);

// ============================================================================
// A1 — Young Explorer (9–12 tahun, 45 menit): pinyin, hanzi bertahap, kalimat
// ============================================================================

const a1_1 = toSessions([
  [49, "Perkenalan lengkap (nama, umur, asal)", ["Kata: 名字 míngzi, 岁 suì, 国 guó, 印尼人 Yìnnírén, 哪 nǎ", "Kalimat: 我是印尼人,我十岁。Wǒ shì Yìnnírén, wǒ shí suì.", "Aktivitas: kartu identitas diri + wawancara bergantian", "Target: anak bisa memperkenalkan nama, umur & asal"]],
  [50, "Pinyin & 4 nada", ["Kata: mā 妈, má 麻, mǎ 马, mà 骂, nada ringan ma 吗", "Kalimat: 妈妈骑马。Māma qí mǎ. (Ibu naik kuda.)", "Aktivitas: gerak tangan 4 nada + tebak nada dari suara guru", "Target: anak bisa membaca pinyin & membedakan 4 nada"]],
  [51, "Angka 1–100", ["Kata: 一 yī, 十 shí, 二十五 èrshíwǔ, 九十九 jiǔshíjiǔ, 一百 yìbǎi", "Kalimat: 你的电话号码是多少?Nǐ de diànhuà hàomǎ shì duōshao?", "Aktivitas: bingo angka + tulis hanzi 一二三十", "Target: anak bisa membaca & menulis angka 1–100"]],
  [52, "Keluarga & ciri fisik", ["Kata: 高 gāo, 矮 ǎi, 头发 tóufa, 长 cháng, 眼睛 yǎnjing", "Kalimat: 我爸爸很高。Wǒ bàba hěn gāo.", "Aktivitas: tebak anggota keluarga dari deskripsi", "Target: anak bisa mendeskripsikan anggota keluarga"]],
  [53, "Hewan: punya apa, bisa apa", ["Kata: 尾巴 wěiba, 翅膀 chìbǎng, 飞 fēi, 跑 pǎo, 鸟 niǎo", "Kalimat: 鸟有翅膀,会飞。Niǎo yǒu chìbǎng, huì fēi.", "Aktivitas: kartu tebak hewan + hanzi bergambar 人 口 鸟", "Target: anak bisa memakai 有 dan 会 untuk hewan"]],
  [54, "Mata pelajaran", ["Kata: 中文 Zhōngwén, 数学 shùxué, 英语 Yīngyǔ, 美术 měishù, 体育 tǐyù", "Kalimat: 我最喜欢数学。Wǒ zuì xǐhuan shùxué.", "Aktivitas: survei pelajaran favorit + grafik sederhana", "Target: anak bisa menyebut mata pelajaran"]],
  [55, "Jadwal sekolah & hari", ["Kata: 星期 xīngqī, 今天 jīntiān, 明天 míngtiān, 上课 shàngkè, 课 kè", "Kalimat: 星期一有中文课。Xīngqīyī yǒu Zhōngwén kè.", "Aktivitas: isi jadwal pelajaran mingguan dalam pinyin", "Target: anak bisa membaca jadwal sekolah"]],
  [56, "Jam berapa?", ["Kata: 点 diǎn, 半 bàn, 分 fēn, 现在 xiànzài, 几 jǐ", "Kalimat: 现在几点?八点半。Xiànzài jǐ diǎn? Bā diǎn bàn.", "Aktivitas: jam kertas dengan jarum putar + tebak waktu", "Target: anak bisa menanyakan & menyebut jam"]],
  [57, "Rutinitas harian", ["Kata: 起床 qǐchuáng, 上学 shàngxué, 回家 huí jiā, 睡觉 shuìjiào", "Kalimat: 我七点上学。Wǒ qī diǎn shàngxué.", "Aktivitas: komik 4 panel hariku + keterangan waktu", "Target: anak bisa menceritakan rutinitas dengan jam"]],
  [58, "Sarapan & makan siang", ["Kata: 早饭 zǎofàn, 午饭 wǔfàn, 包子 bāozi, 粥 zhōu, 筷子 kuàizi", "Kalimat: 我早饭吃包子。Wǒ zǎofàn chī bāozi.", "Aktivitas: menu sarapan Tiongkok vs Indonesia", "Target: anak bisa menyebut apa yang dimakan"]],
  [59, "Suka & tidak suka (kalimat lengkap)", ["Kata: 喜欢 xǐhuan, 不 bù, 也 yě, 都 dōu, 非常 fēicháng", "Kalimat: 我喜欢猫,也喜欢狗。Wǒ xǐhuan māo, yě xǐhuan gǒu.", "Aktivitas: survei suka/tidak suka + hanzi 口 日 月", "Target: anak bisa membuat kalimat suka/tidak suka"]],
  [60, "Di rumahku ada…", ["Kata: 有 yǒu, 没有 méiyǒu, 沙发 shāfā, 电视 diànshì, 冰箱 bīngxiāng", "Kalimat: 我家有一个大电视。Wǒ jiā yǒu yí ge dà diànshì.", "Aktivitas: gambar denah rumah + labeli dengan pinyin", "Target: anak bisa menyebut isi rumah dengan 有"]],
  [61, "Kata depan tempat", ["Kata: 上面 shàngmiàn, 下面 xiàmiàn, 里面 lǐmiàn, 旁边 pángbiān, 前面 qiánmiàn", "Kalimat: 书在桌子上面。Shū zài zhuōzi shàngmiàn.", "Aktivitas: cari benda di gambar + hanzi 上 下 中", "Target: anak bisa menjelaskan posisi benda"]],
  [62, "Pakaian & warna", ["Kata: 穿 chuān, 件 jiàn, 条 tiáo, 衬衫 chènshān, 裤子 kùzi", "Kalimat: 他穿一件蓝色的衬衫。Tā chuān yí jiàn lánsè de chènshān.", "Aktivitas: peragaan busana + deskripsi pakaian teman", "Target: anak bisa mendeskripsikan pakaian"]],
  [63, "Cuaca & musim", ["Kata: 天气 tiānqì, 热 rè, 冷 lěng, 下雪 xià xuě, 雨 yǔ", "Kalimat: 北京冬天下雪。Běijīng dōngtiān xià xuě.", "Aktivitas: laporan cuaca ala TV + hanzi 日 月 山 水 雨", "Target: anak bisa membandingkan cuaca Indonesia & Tiongkok"]],
  [64, "Review + presentasi \"Keluargaku\"", ["Kata: ulang keluarga, ciri fisik, jam, rutinitas, hanzi dasar", "Kalimat: 我家有四口人。Wǒ jiā yǒu sì kǒu rén.", "Aktivitas: presentasi foto keluarga 1 menit", "Target: anak bisa presentasi keluarga dalam 5 kalimat"]],
]);

const a1_2 = toSessions([
  [65, "Hobi & olahraga", ["Kata: 打篮球 dǎ lánqiú, 踢足球 tī zúqiú, 游泳 yóuyǒng, 跑步 pǎobù", "Kalimat: 我周末打篮球。Wǒ zhōumò dǎ lánqiú.", "Aktivitas: tebak olahraga dari gerak + hanzi 木 火 土", "Target: anak bisa membicarakan hobi & olahraga"]],
  [66, "Bisa & tidak bisa", ["Kata: 会 huì, 不会 bú huì, 弹钢琴 tán gāngqín, 骑自行车 qí zìxíngchē", "Kalimat: 我会骑车,不会弹琴。Wǒ huì qí chē, bú huì tán qín.", "Aktivitas: tantangan \"Kamu bisa?\" + tabel centang", "Target: anak bisa bilang bisa & tidak bisa dengan 会"]],
  [67, "Akhir pekan", ["Kata: 周末 zhōumò, 看电视 kàn diànshì, 去 qù, 公园 gōngyuán", "Kalimat: 周末我去公园玩。Zhōumò wǒ qù gōngyuán wán.", "Aktivitas: jadwal akhir pekan bergambar + ceritakan", "Target: anak bisa menceritakan kegiatan akhir pekan"]],
  [68, "Tempat-tempat di kota", ["Kata: 医院 yīyuàn, 超市 chāoshì, 银行 yínháng, 图书馆 túshūguǎn, 饭馆 fànguǎn", "Kalimat: 超市在哪儿?Chāoshì zài nǎr?", "Aktivitas: bangun kota mini dari kertas & label pinyin", "Target: anak bisa menyebut tempat di kota"]],
  [69, "Arah sederhana", ["Kata: 左 zuǒ, 右 yòu, 往前走 wǎng qián zǒu, 拐 guǎi, 到 dào", "Kalimat: 往前走,然后往左拐。Wǎng qián zǒu, ránhòu wǎng zuǒ guǎi.", "Aktivitas: pandu robot (guru) di peta layar", "Target: anak bisa memberi arah sederhana"]],
  [70, "Ke sekolah naik apa?", ["Kata: 坐 zuò, 骑 qí, 走路 zǒulù, 地铁 dìtiě, 出租车 chūzūchē", "Kalimat: 我坐公共汽车上学。Wǒ zuò gōnggòng qìchē shàngxué.", "Aktivitas: survei transportasi keluarga + grafik", "Target: anak bisa menyebut cara ke sekolah"]],
  [71, "Belanja: harga & uang", ["Kata: 块 kuài, 毛 máo, 元 yuán, 贵 guì, 便宜 piányi", "Kalimat: 这个多少钱?十五块。Zhège duōshao qián? Shíwǔ kuài.", "Aktivitas: toko online pura-pura dengan uang yuan mainan", "Target: anak bisa bertanya & menyebut harga"]],
  [72, "Memesan di kantin/restoran", ["Kata: 菜单 càidān, 点菜 diǎn cài, 炒饭 chǎofàn, 一碗 yì wǎn, 服务员 fúwùyuán", "Kalimat: 我要一碗面条。Wǒ yào yì wǎn miàntiáo.", "Aktivitas: roleplay restoran dengan menu bergambar", "Target: anak bisa memesan makanan"]],
  [73, "Sakit & ke dokter", ["Kata: 生病 shēngbìng, 发烧 fāshāo, 头疼 tóuténg, 药 yào, 休息 xiūxi", "Kalimat: 我头疼,我要去医院。Wǒ tóuténg, wǒ yào qù yīyuàn.", "Aktivitas: roleplay dokter–pasien dengan boneka", "Target: anak bisa menyebut keluhan sakit"]],
  [74, "Sedang apa sekarang?", ["Kata: 在 zài, 正在 zhèngzài, 做作业 zuò zuòyè, 吃饭 chīfàn", "Kalimat: 你在做什么?我在做作业。Nǐ zài zuò shénme? Wǒ zài zuò zuòyè.", "Aktivitas: tebak kegiatan dari foto + peragaan", "Target: anak bisa memakai 在 untuk kegiatan sekarang"]],
  [75, "Bulan & ulang tahun", ["Kata: 月 yuè, 号 hào, 一月 yīyuè, 十二月 shí'èryuè, 生日 shēngrì", "Kalimat: 我的生日是五月十号。Wǒ de shēngrì shì wǔ yuè shí hào.", "Aktivitas: kalender ulang tahun keluarga dalam hanzi", "Target: anak bisa menyebut tanggal ulang tahun"]],
  [76, "Undangan pesta", ["Kata: 请 qǐng, 参加 cānjiā, 派对 pàiduì, 时间 shíjiān, 地点 dìdiǎn", "Kalimat: 请你来我的生日派对!Qǐng nǐ lái wǒ de shēngrì pàiduì!", "Aktivitas: buat kartu undangan pesta + isi waktu & tempat", "Target: anak bisa mengundang teman ke pesta"]],
  [77, "Hewan liar & habitatnya", ["Kata: 森林 sēnlín, 河 hé, 山 shān, 熊猫 xióngmāo, 竹子 zhúzi", "Kalimat: 熊猫住在山里,吃竹子。Xióngmāo zhù zài shān li, chī zhúzi.", "Aktivitas: cocokkan hewan & habitat + hanzi 山 水 木 林", "Target: anak bisa menjelaskan tempat tinggal hewan"]],
  [78, "Membaca cerita pendek", ["Kata: 故事 gùshi, 小 xiǎo, 大 dà, 天 tiān, 人 rén", "Kalimat: 从前有一只小猫…Cóngqián yǒu yì zhī xiǎo māo…", "Aktivitas: baca cerita pinyin+hanzi bergambar bersama", "Target: anak bisa membaca cerita pendek berpinyin"]],
  [79, "Menulis kartu ucapan", ["Kata: 祝 zhù, 快乐 kuàilè, 爱 ài, 谢谢 xièxie, 朋友 péngyou", "Kalimat: 祝你生日快乐!Zhù nǐ shēngrì kuàilè!", "Aktivitas: tulis kartu ucapan dengan hanzi 大 人 天 口", "Target: anak bisa menulis kartu ucapan singkat"]],
  [80, "Review + roleplay toko", ["Kata: ulang harga, tempat, arah, transportasi, makanan", "Kalimat: 我要两个苹果,一共多少钱?Yígòng duōshao qián?", "Aktivitas: roleplay toko & restoran lengkap", "Target: anak bisa bertransaksi sederhana dalam Mandarin"]],
]);

const a1_3 = toSessions([
  [81, "Sahabatku (sifat)", ["Kata: 好 hǎo, 聪明 cōngming, 可爱 kě'ài, 友好 yǒuhǎo, 有意思 yǒu yìsi", "Kalimat: 我的好朋友很聪明。Wǒ de hǎo péngyou hěn cōngming.", "Aktivitas: poster sahabat + 3 sifatnya", "Target: anak bisa mendeskripsikan sifat teman"]],
  [82, "Cita-citaku", ["Kata: 想 xiǎng, 当 dāng, 科学家 kēxuéjiā, 画家 huàjiā, 宇航员 yǔhángyuán", "Kalimat: 我想当医生。Wǒ xiǎng dāng yīshēng.", "Aktivitas: gambar diri di masa depan + presentasi", "Target: anak bisa menyebut cita-cita dengan 想当"]],
  [83, "Kemarin aku… (lampau 1)", ["Kata: 昨天 zuótiān, 了 le, 看 kàn, 吃 chī, 去 qù", "Kalimat: 昨天我去了超市。Zuótiān wǒ qù le chāoshì.", "Aktivitas: tebak kegiatan kemarin dari 3 petunjuk", "Target: anak bisa menceritakan kegiatan kemarin dengan 了"]],
  [84, "Liburanku (lampau 2)", ["Kata: 去过 qùguo, 海边 hǎibiān, 爬山 pá shān, 拍照 pāizhào", "Kalimat: 我去过巴厘岛。Wǒ qùguo Bālí Dǎo.", "Aktivitas: ceritakan foto liburan + hanzi 去 过", "Target: anak bisa memakai 过 untuk pengalaman"]],
  [85, "Membandingkan (lebih…)", ["Kata: 比 bǐ, 更 gèng, 高 gāo, 快 kuài, 大 dà", "Kalimat: 哥哥比我高。Gēge bǐ wǒ gāo.", "Aktivitas: bandingkan hewan & benda dalam kartu", "Target: anak bisa membandingkan dengan 比"]],
  [86, "Musik & lagu", ["Kata: 音乐 yīnyuè, 唱 chàng, 听 tīng, 歌 gē, 好听 hǎotīng", "Kalimat: 这首歌很好听。Zhè shǒu gē hěn hǎotīng.", "Aktivitas: nyanyi lagu rakyat 茉莉花 Mòlìhuā", "Target: anak bisa membicarakan musik favorit"]],
  [87, "Kartun & film favorit", ["Kata: 电影 diànyǐng, 动画片 dònghuàpiàn, 好看 hǎokàn, 有趣 yǒuqù", "Kalimat: 我最喜欢的动画片是…Wǒ zuì xǐhuan de dònghuàpiàn shì…", "Aktivitas: kartu rekomendasi kartun favorit", "Target: anak bisa menyebut & menilai film favorit"]],
  [88, "Jaga lingkungan", ["Kata: 环境 huánjìng, 垃圾 lājī, 树 shù, 干净 gānjìng, 保护 bǎohù", "Kalimat: 我们要保护环境。Wǒmen yào bǎohù huánjìng.", "Aktivitas: poster aturan hijau + hanzi 木 林 森", "Target: anak bisa menyebut cara menjaga lingkungan"]],
  [89, "Negara & bendera", ["Kata: 中国 Zhōngguó, 印度尼西亚 Yìndùníxīyà, 美国 Měiguó, 日本 Rìběn", "Kalimat: 中国国旗是红色的。Zhōngguó guóqí shì hóngsè de.", "Aktivitas: mewarnai bendera + kuis bendera dunia", "Target: anak bisa menyebut negara & warna benderanya"]],
  [90, "Festival: Pertengahan Musim Gugur", ["Kata: 中秋节 Zhōngqiūjié, 月饼 yuèbing, 月亮 yuèliang, 嫦娥 Cháng'é", "Kalimat: 中秋节我们吃月饼。Zhōngqiūjié wǒmen chī yuèbing.", "Aktivitas: dongeng Chang'e + buat lampion kertas", "Target: anak bisa menjelaskan tradisi kue bulan"]],
  [91, "Makanan khas Tiongkok", ["Kata: 饺子 jiǎozi, 包子 bāozi, 北京烤鸭 Běijīng kǎoyā, 汤圆 tāngyuán", "Kalimat: 北京烤鸭很有名。Běijīng kǎoyā hěn yǒumíng.", "Aktivitas: latihan pegang sumpit + ambil kacang", "Target: anak bisa menyebut makanan khas Tiongkok"]],
  [92, "Permainan tradisional", ["Kata: 踢毽子 tī jiànzi, 跳绳 tiàoshéng, 风筝 fēngzheng, 七巧板 qīqiǎobǎn", "Kalimat: 我们一起玩七巧板吧!Wǒmen yìqǐ wán qīqiǎobǎn ba!", "Aktivitas: main tangram (七巧板) dari kertas", "Target: anak bisa mengajak & menjelaskan permainan"]],
  [93, "Membuat pertanyaan", ["Kata: 谁 shéi, 什么 shénme, 哪儿 nǎr, 什么时候 shénme shíhou, 为什么 wèishénme", "Kalimat: 你为什么喜欢熊猫?Nǐ wèishénme xǐhuan xióngmāo?", "Aktivitas: wawancara guru dengan 5 kata tanya", "Target: anak bisa membuat 5 jenis pertanyaan"]],
  [94, "Gadget & aman di internet", ["Kata: 手机 shǒujī, 电脑 diànnǎo, 上网 shàngwǎng, 密码 mìmǎ, 安全 ānquán", "Kalimat: 不要告诉别人你的密码。Búyào gàosu biérén nǐ de mìmǎ.", "Aktivitas: kuis benar/salah aturan aman online", "Target: anak bisa menyebut aturan aman di internet"]],
  [95, "Proyek poster \"Negaraku\"", ["Kata: 首都 shǒudū, 人 rén, 有名 yǒumíng, 好吃 hǎochī, 雅加达 Yǎjiādá", "Kalimat: 印尼的首都是雅加达。Yìnní de shǒudū shì Yǎjiādá.", "Aktivitas: buat poster Indonesia berlabel hanzi & pinyin", "Target: anak bisa mempresentasikan negaranya"]],
  [96, "Review A1 + e-sertifikat A1", ["Kata: ulang A1 + hanzi dasar (人 口 日 月 山 水 dst.)", "Kalimat: 我学了中文一年。Wǒ xué le Zhōngwén yì nián.", "Aktivitas: latihan format YCT 2 + e-sertifikat A1", "Target: anak siap YCT 2 & lanjut ke A2"]],
]);

// ============================================================================
// A2 — Young Explorer (9–12 tahun, 45 menit): cerita, proyek, presentasi, YCT 3
// ============================================================================

const a2_1 = toSessions([
  [97, "Rencana akhir pekan (akan)", ["Kata: 打算 dǎsuan, 要 yào, 下个周末 xià ge zhōumò, 一起 yìqǐ", "Kalimat: 我打算去动物园。Wǒ dǎsuan qù dòngwùyuán.", "Aktivitas: rencana akhir pekan bergambar + tanya teman", "Target: anak bisa menyebut rencana dengan 打算/要"]],
  [98, "Prakiraan cuaca", ["Kata: 天气预报 tiānqì yùbào, 度 dù, 阴天 yīntiān, 可能 kěnéng", "Kalimat: 明天可能会下雨。Míngtiān kěnéng huì xià yǔ.", "Aktivitas: jadi pembawa acara cuaca di depan kamera", "Target: anak bisa membacakan prakiraan cuaca"]],
  [99, "Membantu di rumah", ["Kata: 帮 bāng, 洗碗 xǐ wǎn, 打扫 dǎsǎo, 做饭 zuòfàn, 家务 jiāwù", "Kalimat: 我常常帮妈妈洗碗。Wǒ chángcháng bāng māma xǐ wǎn.", "Aktivitas: tabel tugas rumah seminggu", "Target: anak bisa menceritakan tugas rumahnya"]],
  [100, "Aturan rumah & sekolah (harus/tidak boleh)", ["Kata: 应该 yīnggāi, 不能 bù néng, 不可以 bù kěyǐ, 迟到 chídào", "Kalimat: 上课不能吃东西。Shàngkè bù néng chī dōngxi.", "Aktivitas: susun daftar aturan kelas ideal", "Target: anak bisa menyebut aturan dengan 应该/不能"]],
  [101, "Kebiasaan sehat", ["Kata: 健康 jiànkāng, 运动 yùndòng, 水果 shuǐguǒ, 早睡 zǎo shuì", "Kalimat: 每天运动对身体好。Měitiān yùndòng duì shēntǐ hǎo.", "Aktivitas: piramida makanan + jurnal sehat 3 hari", "Target: anak bisa memberi tips hidup sehat"]],
  [102, "Resep sederhana (instruksi)", ["Kata: 先 xiān, 再 zài, 然后 ránhòu, 放 fàng, 鸡蛋 jīdàn", "Kalimat: 先打鸡蛋,再放西红柿。Xiān dǎ jīdàn, zài fàng xīhóngshì.", "Aktivitas: demo resep tumis tomat-telur (西红柿炒鸡蛋)", "Target: anak bisa memberi instruksi berurutan"]],
  [103, "Belanja baju (ukuran, mencoba)", ["Kata: 大号 dà hào, 小号 xiǎo hào, 试 shì, 合适 héshì, 颜色 yánsè", "Kalimat: 我可以试试吗?Wǒ kěyǐ shìshi ma?", "Aktivitas: roleplay toko baju dengan katalog gambar", "Target: anak bisa membeli baju & menanyakan ukuran"]],
  [104, "Waktu aku kecil", ["Kata: 小时候 xiǎo shíhou, 以前 yǐqián, 现在 xiànzài, 常常 chángcháng", "Kalimat: 我小时候很怕狗。Wǒ xiǎo shíhou hěn pà gǒu.", "Aktivitas: foto bayi vs sekarang + bandingkan", "Target: anak bisa membandingkan dulu & sekarang"]],
  [105, "Hewan langka", ["Kata: 大熊猫 dà xióngmāo, 老虎 lǎohǔ, 保护 bǎohù, 少 shǎo, 只 zhī", "Kalimat: 大熊猫只生活在中国。Dà xióngmāo zhǐ shēnghuó zài Zhōngguó.", "Aktivitas: kartu fakta panda & komodo", "Target: anak bisa menjelaskan hewan langka"]],
  [106, "Membaca peta", ["Kata: 地图 dìtú, 东 dōng, 南 nán, 西 xī, 北 běi", "Kalimat: 北京在中国的北边。Běijīng zài Zhōngguó de běibian.", "Aktivitas: cari kota di peta Tiongkok + mata angin", "Target: anak bisa membaca arah di peta"]],
  [107, "Pesan/email ke teman", ["Kata: 信 xìn, 发 fā, 回复 huífù, 最近 zuìjìn, 你好吗 nǐ hǎo ma", "Kalimat: 你最近怎么样?Nǐ zuìjìn zěnmeyàng?", "Aktivitas: tulis pesan pendek 5 kalimat dalam hanzi", "Target: anak bisa menulis pesan ke teman"]],
  [108, "Perasaan & alasan (karena)", ["Kata: 因为 yīnwèi, 所以 suǒyǐ, 高兴 gāoxìng, 害怕 hàipà", "Kalimat: 因为下雨,所以我不高兴。Yīnwèi xià yǔ, suǒyǐ wǒ bù gāoxìng.", "Aktivitas: kartu situasi: sebut perasaan + alasan", "Target: anak bisa memberi alasan dengan 因为…所以"]],
  [109, "Cerita bergambar panjang", ["Kata: 从前 cóngqián, 有一天 yǒu yì tiān, 后来 hòulái, 最后 zuìhòu", "Kalimat: 有一天,小猴子去河边…Yǒu yì tiān, xiǎo hóuzi qù hébiān…", "Aktivitas: baca cerita 6 gambar + ceritakan ulang", "Target: anak bisa menceritakan ulang alur cerita"]],
  [110, "Libur sekolah", ["Kata: 放假 fàngjià, 暑假 shǔjià, 寒假 hánjià, 旅游 lǚyóu", "Kalimat: 暑假我去奶奶家了。Shǔjià wǒ qù nǎinai jiā le.", "Aktivitas: rencana liburan impian + anggaran", "Target: anak bisa membicarakan liburan sekolah"]],
  [111, "Lomba & olahraga", ["Kata: 比赛 bǐsài, 赢 yíng, 输 shū, 第一 dì yī, 加油 jiāyóu", "Kalimat: 加油!我们得了第一名!Jiāyóu! Wǒmen dé le dì yī míng!", "Aktivitas: lomba mini di depan kamera + komentator", "Target: anak bisa menceritakan lomba"]],
  [112, "Review + presentasi \"Hari Terbaikku\"", ["Kata: ulang 了, 因为…所以, 先…再…, 打算", "Kalimat: 那天是我最开心的一天。Nà tiān shì wǒ zuì kāixīn de yì tiān.", "Aktivitas: presentasi 2 menit dengan slide foto", "Target: anak bisa bercerita runtut tentang satu hari"]],
]);

const a2_2 = toSessions([
  [113, "Negara & benua", ["Kata: 亚洲 Yàzhōu, 欧洲 Ōuzhōu, 非洲 Fēizhōu, 美洲 Měizhōu, 世界 shìjiè", "Kalimat: 中国和印尼都在亚洲。Zhōngguó hé Yìnní dōu zài Yàzhōu.", "Aktivitas: puzzle peta dunia + label benua", "Target: anak bisa menyebut benua & negaranya"]],
  [114, "Kota besar di Tiongkok", ["Kata: 北京 Běijīng, 上海 Shànghǎi, 西安 Xī'ān, 广州 Guǎngzhōu, 长城 Chángchéng", "Kalimat: 北京是中国的首都。Běijīng shì Zhōngguó de shǒudū.", "Aktivitas: tur virtual foto kota + kuis singkat", "Target: anak bisa menyebut kota besar & ikonnya"]],
  [115, "Perjalanan: bandara & kereta", ["Kata: 机场 jīchǎng, 火车站 huǒchēzhàn, 票 piào, 护照 hùzhào, 高铁 gāotiě", "Kalimat: 我想买一张去上海的票。Wǒ xiǎng mǎi yì zhāng qù Shànghǎi de piào.", "Aktivitas: roleplay loket tiket kereta cepat", "Target: anak bisa membeli tiket perjalanan"]],
  [116, "Menginap di hotel", ["Kata: 酒店 jiǔdiàn, 房间 fángjiān, 钥匙 yàoshi, 住 zhù, 晚 wǎn", "Kalimat: 我们住两个晚上。Wǒmen zhù liǎng ge wǎnshang.", "Aktivitas: roleplay check-in hotel", "Target: anak bisa check-in & bertanya di hotel"]],
  [117, "Siap-siap bepergian", ["Kata: 行李箱 xínglixiāng, 带 dài, 准备 zhǔnbèi, 别忘了 bié wàng le", "Kalimat: 别忘了带护照!Bié wàng le dài hùzhào!", "Aktivitas: daftar barang bawaan + kemas koper di kamera", "Target: anak bisa membuat daftar persiapan"]],
  [118, "Tokoh terkenal", ["Kata: 有名 yǒumíng, 孔子 Kǒngzǐ, 老师 lǎoshī, 出生 chūshēng, 写 xiě", "Kalimat: 孔子是一位有名的老师。Kǒngzǐ shì yí wèi yǒumíng de lǎoshī.", "Aktivitas: kartu biografi tokoh (Konfusius, Zheng He)", "Target: anak bisa memperkenalkan tokoh terkenal"]],
  [119, "Penemuan & teknologi", ["Kata: 发明 fāmíng, 纸 zhǐ, 指南针 zhǐnánzhēn, 印刷 yìnshuā, 火药 huǒyào", "Kalimat: 纸是中国人发明的。Zhǐ shì Zhōngguórén fāmíng de.", "Aktivitas: buat kompas sederhana dengan jarum & magnet", "Target: anak bisa menyebut 4 penemuan besar Tiongkok"]],
  [120, "Luar angkasa", ["Kata: 太空 tàikōng, 地球 dìqiú, 火星 huǒxīng, 火箭 huǒjiàn, 宇航员 yǔhángyuán", "Kalimat: 地球是蓝色的。Dìqiú shì lánsè de.", "Aktivitas: model tata surya dari kertas + label hanzi", "Target: anak bisa menyebut planet & benda angkasa"]],
  [121, "Dinosaurus", ["Kata: 恐龙 kǒnglóng, 大 dà, 吃肉 chī ròu, 吃草 chī cǎo, 很久以前 hěn jiǔ yǐqián", "Kalimat: 很久以前有很多恐龙。Hěn jiǔ yǐqián yǒu hěn duō kǒnglóng.", "Aktivitas: kartu fakta dinosaurus + tebak jenisnya", "Target: anak bisa mendeskripsikan dinosaurus"]],
  [122, "Laut & ekosistem", ["Kata: 海洋 hǎiyáng, 珊瑚 shānhú, 鲸鱼 jīngyú, 塑料 sùliào, 污染 wūrǎn", "Kalimat: 塑料对海洋不好。Sùliào duì hǎiyáng bù hǎo.", "Aktivitas: rantai makanan laut dari kartu", "Target: anak bisa menjelaskan ekosistem laut sederhana"]],
  [123, "Cuaca ekstrem & tetap aman", ["Kata: 台风 táifēng, 地震 dìzhèn, 打雷 dǎléi, 危险 wēixiǎn, 安全 ānquán", "Kalimat: 地震时躲在桌子下。Dìzhèn shí duǒ zài zhuōzi xià.", "Aktivitas: simulasi langkah aman gempa di rumah", "Target: anak bisa menyebut langkah aman saat bencana"]],
  [124, "Paling… (superlatif)", ["Kata: 最 zuì, 最高 zuì gāo, 最长 zuì cháng, 最大 zuì dà, 长江 Chángjiāng", "Kalimat: 长江是中国最长的河。Chángjiāng shì Zhōngguó zuì cháng de hé.", "Aktivitas: kuis rekor dunia dengan 最", "Target: anak bisa memakai 最 untuk superlatif"]],
  [125, "Membaca artikel anak", ["Kata: 文章 wénzhāng, 题目 tímù, 意思 yìsi, 生词 shēngcí", "Kalimat: 这个词是什么意思?Zhège cí shì shénme yìsi?", "Aktivitas: baca artikel pendek + jawab 5 pertanyaan", "Target: anak bisa memahami artikel sederhana"]],
  [126, "Diari perjalanan", ["Kata: 日记 rìjì, 第一天 dì yī tiān, 参观 cānguān, 拍照 pāizhào", "Kalimat: 第一天我们参观了长城。Dì yī tiān wǒmen cānguān le Chángchéng.", "Aktivitas: tulis diari 3 hari perjalanan khayalan", "Target: anak bisa menulis diari perjalanan pendek"]],
  [127, "Kuis dunia", ["Kata: 问题 wèntí, 答案 dá'àn, 对 duì, 错 cuò, 分 fēn", "Kalimat: 你的答案对了!Nǐ de dá'àn duì le!", "Aktivitas: kuis cerdas cermat dunia dengan papan skor", "Target: anak bisa menjawab kuis pengetahuan umum"]],
  [128, "Review + presentasi negara", ["Kata: ulang benua, kota, perjalanan, 最, 比", "Kalimat: 我想介绍一下…Wǒ xiǎng jièshào yíxià…", "Aktivitas: presentasi negara pilihan 3 menit dengan slide", "Target: anak bisa mempresentasikan satu negara"]],
]);

const a2_3 = toSessions([
  [129, "Menggambar & kerajinan", ["Kata: 剪纸 jiǎnzhǐ, 剪刀 jiǎndāo, 纸 zhǐ, 做 zuò, 漂亮 piàoliang", "Kalimat: 我用剪刀做剪纸。Wǒ yòng jiǎndāo zuò jiǎnzhǐ.", "Aktivitas: gunting kertas jiǎnzhǐ motif 福 fú", "Target: anak bisa menjelaskan cara membuat kerajinan"]],
  [130, "Alat musik", ["Kata: 二胡 èrhú, 古筝 gǔzhēng, 钢琴 gāngqín, 鼓 gǔ, 弹 tán", "Kalimat: 二胡是中国的传统乐器。Èrhú shì Zhōngguó de chuántǒng yuèqì.", "Aktivitas: dengarkan & tebak bunyi alat musik", "Target: anak bisa menyebut alat musik tradisional"]],
  [131, "Ulasan film sederhana", ["Kata: 故事 gùshi, 主角 zhǔjué, 结局 jiéjú, 推荐 tuījiàn, 星 xīng", "Kalimat: 我给这部电影五颗星。Wǒ gěi zhè bù diànyǐng wǔ kē xīng.", "Aktivitas: tulis ulasan film 5 kalimat + rating bintang", "Target: anak bisa memberi ulasan film"]],
  [132, "Buku favorit", ["Kata: 书 shū, 作者 zuòzhě, 本 běn, 看完 kànwán, 西游记 Xīyóujì", "Kalimat: 我最喜欢《西游记》。Wǒ zuì xǐhuan《Xīyóujì》.", "Aktivitas: kenalkan Sun Wukong (Kera Sakti) + book talk", "Target: anak bisa menceritakan buku favorit"]],
  [133, "Membuat komik", ["Kata: 漫画 mànhuà, 对话 duìhuà, 画 huà, 角色 juésè, 说 shuō", "Kalimat: 小猴子说:我饿了!Xiǎo hóuzi shuō: wǒ è le!", "Aktivitas: buat komik 4 panel dengan balon kata hanzi", "Target: anak bisa menulis dialog komik pendek"]],
  [134, "Lelucon & tebak-tebakan", ["Kata: 笑话 xiàohua, 谜语 míyǔ, 猜 cāi, 好笑 hǎoxiào", "Kalimat: 猜猜看,这是什么?Cāicai kàn, zhè shì shénme?", "Aktivitas: tebak hanzi (谜语) mis. 一口咬掉牛尾巴 = 告", "Target: anak bisa menebak & membuat teka-teki"]],
  [135, "Pesta & perayaan: Duanwu", ["Kata: 端午节 Duānwǔjié, 龙舟 lóngzhōu, 粽子 zòngzi, 屈原 Qū Yuán", "Kalimat: 端午节吃粽子。Duānwǔjié chī zòngzi.", "Aktivitas: lipat perahu naga kertas + kisah Qu Yuan", "Target: anak bisa menjelaskan tradisi Duanwu"]],
  [136, "Mengundang & menolak dengan sopan", ["Kata: 有空 yǒu kòng, 恐怕 kǒngpà, 下次 xià cì, 可惜 kěxī", "Kalimat: 我恐怕没空,下次吧。Wǒ kǒngpà méi kòng, xià cì ba.", "Aktivitas: roleplay undangan diterima & ditolak", "Target: anak bisa menolak undangan dengan sopan"]],
  [137, "Memberi saran", ["Kata: 应该 yīnggāi, 最好 zuìhǎo, 建议 jiànyì, 试试 shìshi", "Kalimat: 你最好早点儿睡觉。Nǐ zuìhǎo zǎo diǎnr shuìjiào.", "Aktivitas: kolom \"Tanya Kakak\": beri saran masalah teman", "Target: anak bisa memberi saran dengan 应该/最好"]],
  [138, "Menurutku… (pendapat)", ["Kata: 觉得 juéde, 认为 rènwéi, 同意 tóngyì, 不同意 bù tóngyì", "Kalimat: 我觉得猫比狗可爱。Wǒ juéde māo bǐ gǒu kě'ài.", "Aktivitas: \"Setuju/Tidak\" dengan kartu pernyataan", "Target: anak bisa menyatakan pendapat & alasan"]],
  [139, "Teka-teki & logika", ["Kata: 想一想 xiǎng yi xiǎng, 规律 guīlǜ, 下一个 xià yí ge, 为什么 wèishénme", "Kalimat: 下一个是什么?为什么?Xià yí ge shì shénme? Wèishénme?", "Aktivitas: teka-teki pola angka & tangram", "Target: anak bisa menjelaskan jalan pikirannya"]],
  [140, "Menulis naskah drama pendek", ["Kata: 剧本 jùběn, 角色 juésè, 场 chǎng, 台词 táicí", "Kalimat: 第一场:在森林里。Dì yī chǎng: zài sēnlín li.", "Aktivitas: tulis naskah fabel 2 tokoh bersama guru", "Target: anak bisa menulis naskah drama sederhana"]],
  [141, "Latihan drama", ["Kata: 表演 biǎoyǎn, 声音 shēngyīn, 大声 dàshēng, 表情 biǎoqíng", "Kalimat: 请大声一点儿!Qǐng dàshēng yìdiǎnr!", "Aktivitas: latihan dialog dengan ekspresi & nada tepat", "Target: anak bisa membawakan dialog dengan ekspresi"]],
  [142, "Pentas drama", ["Kata: 演出 yǎnchū, 观众 guānzhòng, 鼓掌 gǔzhǎng, 谢幕 xièmù", "Kalimat: 谢谢大家!Xièxie dàjiā!", "Aktivitas: pentas drama online + rekam untuk keluarga", "Target: anak bisa tampil drama pendek dalam Mandarin"]],
  [143, "Puisi pendek", ["Kata: 诗 shī, 床前 chuáng qián, 明月光 míng yuèguāng, 思 sī, 故乡 gùxiāng", "Kalimat: 床前明月光,疑是地上霜。Chuáng qián míng yuèguāng…", "Aktivitas: baca puisi Li Bai 静夜思 + gambar suasananya", "Target: anak bisa membaca & memahami puisi klasik pendek"]],
  [144, "Review", ["Kata: ulang 觉得, 应该, 最好, kosakata seni & perayaan", "Kalimat: 我觉得…,因为…。Wǒ juéde…, yīnwèi…", "Aktivitas: kuis papan permainan ular tangga tema A2.3", "Target: anak bisa berpendapat & bercerita kreatif"]],
]);

const a2_4 = toSessions([
  [145, "Daur ulang", ["Kata: 回收 huíshōu, 瓶子 píngzi, 纸盒 zhǐhé, 分类 fēnlèi, 垃圾桶 lājītǒng", "Kalimat: 瓶子可以回收。Píngzi kěyǐ huíshōu.", "Aktivitas: buat pot dari botol bekas + label hanzi", "Target: anak bisa menjelaskan cara memilah sampah"]],
  [146, "Gaya hidup sehat", ["Kata: 蔬菜 shūcài, 甜 tián, 少吃 shǎo chī, 多喝水 duō hē shuǐ, 习惯 xíguàn", "Kalimat: 应该少吃糖,多吃菜。Yīnggāi shǎo chī táng, duō chī cài.", "Aktivitas: buat menu sehat seminggu", "Target: anak bisa memberi saran gaya hidup sehat"]],
  [147, "Uang saku & menabung", ["Kata: 零花钱 línghuāqián, 存钱 cún qián, 花 huā, 存钱罐 cúnqiánguàn", "Kalimat: 我每个星期存十块钱。Wǒ měi ge xīngqī cún shí kuài qián.", "Aktivitas: rencana tabungan + hitung target", "Target: anak bisa membicarakan uang saku & menabung"]],
  [148, "Bijak di internet", ["Kata: 网上 wǎngshang, 陌生人 mòshēngrén, 小心 xiǎoxīn, 照片 zhàopiàn", "Kalimat: 不要和陌生人见面。Búyào hé mòshēngrén jiànmiàn.", "Aktivitas: analisis kasus: aman atau berbahaya?", "Target: anak bisa menjelaskan sikap bijak online"]],
  [149, "Wawancara cita-cita", ["Kata: 将来 jiānglái, 梦想 mèngxiǎng, 工作 gōngzuò, 帮助 bāngzhù", "Kalimat: 你将来想做什么工作?Nǐ jiānglái xiǎng zuò shénme gōngzuò?", "Aktivitas: wawancara anggota keluarga + laporan", "Target: anak bisa mewawancarai & melaporkan jawaban"]],
  [150, "Sekolah di Tiongkok", ["Kata: 小学 xiǎoxué, 红领巾 hóng lǐngjīn, 眼保健操 yǎn bǎojiàn cāo, 午休 wǔxiū", "Kalimat: 中国小学生有午休。Zhōngguó xiǎoxuéshēng yǒu wǔxiū.", "Aktivitas: bandingkan hari sekolah Tiongkok & Indonesia", "Target: anak bisa membandingkan kehidupan sekolah"]],
  [151, "Video call dengan teman", ["Kata: 视频 shìpín, 听得见 tīng de jiàn, 看不见 kàn bú jiàn, 信号 xìnhào", "Kalimat: 你听得见吗?Nǐ tīng de jiàn ma?", "Aktivitas: simulasi video call dengan \"teman Beijing\"", "Target: anak bisa melakukan percakapan video call"]],
  [152, "Berita anak", ["Kata: 新闻 xīnwén, 发生 fāshēng, 记者 jìzhě, 报道 bàodào", "Kalimat: 今天的新闻是…Jīntiān de xīnwén shì…", "Aktivitas: jadi reporter cilik membacakan berita sekolah", "Target: anak bisa menyampaikan berita singkat"]],
  [153, "Bercerita urut (pertama, lalu, akhirnya)", ["Kata: 首先 shǒuxiān, 接着 jiēzhe, 然后 ránhòu, 最后 zuìhòu", "Kalimat: 首先…,接着…,最后…。Shǒuxiān…, jiēzhe…, zuìhòu…", "Aktivitas: susun kartu cerita acak lalu ceritakan", "Target: anak bisa bercerita dengan urutan jelas"]],
  [154, "Menulis cerita pendek", ["Kata: 开头 kāitóu, 中间 zhōngjiān, 结尾 jiéwěi, 题目 tímù", "Kalimat: 我的故事叫《…》。Wǒ de gùshi jiào《…》.", "Aktivitas: tulis cerita 8–10 kalimat dalam hanzi", "Target: anak bisa menulis cerita pendek utuh"]],
  [155, "Debat mini", ["Kata: 觉得 juéde, 但是 dànshì, 理由 lǐyóu, 第一 dì yī, 第二 dì èr", "Kalimat: 我同意,因为…;但是…Wǒ tóngyì, yīnwèi…; dànshì…", "Aktivitas: debat mini \"HP untuk anak SD?\" vs guru", "Target: anak bisa berargumen dengan 2 alasan"]],
  [156, "Latihan ujian YCT 3 (1)", ["Kata: ulang kosakata inti YCT 3 (±300 kata) + hanzi kunci", "Kalimat: 听力:选图片。Tīnglì: xuǎn túpiàn. (pilih gambar)", "Aktivitas: simulasi bagian menyimak YCT 3 + bahas jawaban", "Target: anak paham format YCT 3 bagian menyimak"]],
  [157, "Latihan ujian YCT 3 (2)", ["Kata: ulang pola 比, 了, 过, 因为…所以, 会/能", "Kalimat: 阅读:选词填空。Yuèdú: xuǎn cí tián kòng.", "Aktivitas: simulasi bagian membaca YCT 3 berwaktu", "Target: anak paham format YCT 3 bagian membaca"]],
  [158, "Proyek akhir: persiapan", ["Kata: 题目 tímù, 资料 zīliào, 图片 túpiàn, 准备 zhǔnbèi", "Kalimat: 我的题目是…Wǒ de tímù shì…", "Aktivitas: pilih topik, kumpulkan bahan, susun slide", "Target: anak bisa merancang presentasi proyek"]],
  [159, "Presentasi proyek akhir", ["Kata: 介绍 jièshào, 大家好 dàjiā hǎo, 总结 zǒngjié, 问题 wèntí", "Kalimat: 大家好!今天我想介绍…Dàjiā hǎo! Jīntiān wǒ xiǎng jièshào…", "Aktivitas: presentasi 3–5 menit + sesi tanya jawab", "Target: anak bisa presentasi & menjawab pertanyaan"]],
  [160, "Wisuda Young Explorer + rekomendasi lanjut", ["Kata: 毕业 bìyè, 进步 jìnbù, 继续 jìxù, 加油 jiāyóu", "Kalimat: 我会继续学中文!Wǒ huì jìxù xué Zhōngwén!", "Aktivitas: refleksi perjalanan belajar + e-sertifikat", "Target: anak siap YCT 3 & lanjut jalur dewasa A2 → B1"]],
]);

const kids: KidsCurriculum = {
  slug: "mandarin",
  overview:
    "Kelas Mandarin Anak Linguo mengajak anak 5–12 tahun bermain dengan nada lewat lagu & gerak, lalu bertahap membaca pinyin dan menulis hanzi sampai siap ikut ujian YCT. Kelas 1-on-1 online, penuh permainan dan proyek.",
  exams: "YCT 1 (Pre-A1) → YCT 2 (A1) → YCT 3 (A2)",
  scriptNote:
    "Pre-A1 murni lisan dengan nada dilatih lewat gerak tangan; pinyin & 4 nada diajarkan di awal A1, lalu hanzi sederhana diperkenalkan bertahap mulai dari aksara bergambar (人 口 日 月 山 水).",
  levels: [
    {
      code: "Pre-A1",
      tier: "Little Learner",
      age: "5–8 tahun",
      duration: "30 menit/sesi",
      name: "Little Learner",
      description:
        "Anak mengenal Mandarin lewat lagu, gerak, flashcard, dan permainan; nada dilatih dengan gerak tangan tanpa beban baca-tulis.",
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
        "Anak membaca pinyin dengan nada tepat, mulai menulis hanzi dasar, dan berbicara dalam kalimat lengkap tentang diri & kesehariannya.",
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
        "Anak membaca cerita, menulis paragraf pendek dalam hanzi, mempresentasikan proyek, dan berlatih format ujian YCT 3.",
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
