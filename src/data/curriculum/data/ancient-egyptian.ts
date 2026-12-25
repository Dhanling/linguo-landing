// [silabus-mesir-kuno-v1] SALINAN dari dashboard src/data/silabus/ancient-egyptian.ts (hasil scripts/mesir-kuno/buat.py). Ubah di sana, lalu salin ke sini.
import type { LanguageCurriculum, LanguageMeta } from "../types";

// Tidak didaftarkan di ../languages (katalog publik /silabus): cukup alias di lib/languageSlug,
// supaya /akun siswa bisa memuat teach.linguo.id/dek-siswa/ancient-egyptian-*.json.
const meta: LanguageMeta = { slug: "ancient-egyptian", name: "Mesir Kuno", nativeName: "Ancient Egyptian", flag: "🇪🇬", region: "other", available: false };

const curriculum: LanguageCurriculum = {
  meta,
  "overview": "Mesir Kuno (bahasa Mesir Tengah, bentuk klasik hieroglif) dipelajari untuk membaca, bukan percakapan. Siswa mulai dari tanda satu konsonan, lalu frasa dan kalimat dasar, sampai membaca stela, prasasti raja, dan cuplikan karya sastra.",
  "levels": [
    {
      "code": "A1",
      "name": "Pemula — Membaca Hieroglif",
      "description": "Dari tanda pertama sampai membaca kartus, stela, dan kalimat sederhana.",
      "sublevels": [
        {
          "code": "A1.1",
          "name": "Dasar Hieroglif & Mesir Tengah",
          "preview": true,
          "sessions": [
            {
              "number": 1,
              "title": "Selamat Datang di Dunia Hieroglif",
              "topics": [
                "apa itu hieroglif & bahasa Mesir Tengah",
                "tiga jenis tanda: bunyi, kata, penanda makna",
                "transliterasi & cara baca kelas",
                "empat kata pertama"
              ]
            },
            {
              "number": 2,
              "title": "Uniliteral I — Dua Belas Tanda Pertama",
              "topics": [
                "tanda satu konsonan",
                "ꜣ i y ꜥ w b p f m n r h",
                "membedakan ꜣ dan ꜥ",
                "membaca kata pendek"
              ]
            },
            {
              "number": 3,
              "title": "Uniliteral II — Melengkapi \"Alfabet\"",
              "topics": [
                "ḥ ḫ ẖ s š q k g t ṯ d ḏ",
                "empat bunyi 'h'",
                "dua tanda untuk s",
                "membaca kata sehari-hari"
              ]
            },
            {
              "number": 4,
              "title": "Arah Baca & Menulis Nama Sendiri",
              "topics": [
                "arah baca lewat wajah tanda",
                "blok susun (kuadrat)",
                "aturan menulis nama asing",
                "penanda laki-laki & perempuan"
              ]
            },
            {
              "number": 5,
              "title": "Tanda Dua Konsonan (Biliteral)",
              "topics": [
                "satu tanda = dua konsonan",
                "pr, mn, ms, nb, ꜥꜣ, wr, mr, sꜣ",
                "pelengkap bunyi",
                "tanda yang mirip"
              ]
            },
            {
              "number": 6,
              "title": "Tanda Tiga Konsonan & Pelengkap Bunyi",
              "topics": [
                "nfr, ꜥnḫ, ḥtp, nṯr, ḫpr",
                "bentuk lengkap & bentuk singkat",
                "kata di benda museum",
                "ꜥnḫ wḏꜣ snb"
              ]
            },
            {
              "number": 7,
              "title": "Determinatif — Penanda Makna",
              "topics": [
                "tanda bisu di akhir kata",
                "orang, gerak, waktu, tempat",
                "kata yang bunyinya sama",
                "memotong kalimat jadi kata"
              ]
            },
            {
              "number": 8,
              "title": "Gender, Jamak & Angka",
              "topics": [
                "feminin berakhiran -t",
                "jamak -w dan -wt",
                "tiga garis jamak",
                "angka 1 sampai 1.000.000"
              ]
            },
            {
              "number": 9,
              "title": "Keluarga & Kata Ganti Akhiran",
              "topics": [
                "ayah, ibu, istri, anak",
                "-ku, -mu, -nya",
                "=i =k =ṯ =f =s",
                "=n =ṯn =sn"
              ]
            },
            {
              "number": 10,
              "title": "Kata Sifat — Bagus, Besar, Semua",
              "topics": [
                "kata sifat di belakang benda",
                "persesuaian gender",
                "nb 'semua'",
                "nfr pr 'rumah itu bagus'"
              ]
            },
            {
              "number": 11,
              "title": "Milik Siapa? Genitif",
              "topics": [
                "genitif langsung",
                "genitif dengan n, nt, nw",
                "gelar & jabatan",
                "penghormatan dewa & raja"
              ]
            },
            {
              "number": 12,
              "title": "Kalimat Nominal — \"Saya Juru Tulis\"",
              "topics": [
                "ink, ntk, ntf",
                "A pw 'itu A'",
                "kata ganti mandiri",
                "memperkenalkan diri"
              ]
            },
            {
              "number": 13,
              "title": "Di Mana? Kalimat dengan iw + Preposisi",
              "topics": [
                "m, r, n, ḥr, ḥnꜥ",
                "iw + subjek + tempat",
                "iw=i, iw=k, iw=f",
                "tempat di Mesir"
              ]
            },
            {
              "number": 14,
              "title": "Kata Kerja — sḏm=f & sḏm.n=f",
              "topics": [
                "kata kerja di depan",
                "sḏm=f",
                "sḏm.n=f untuk lampau",
                "urutan P-S-O"
              ]
            },
            {
              "number": 15,
              "title": "Kartus & Gelar Firaun",
              "topics": [
                "bentuk & fungsi kartus",
                "lima nama raja",
                "Khufu, Thutmose, Tutankhamun",
                "nsw-bity & sꜣ rꜥ"
              ]
            },
            {
              "number": 16,
              "title": "Formula Persembahan — Membaca Stela",
              "topics": [
                "ḥtp-di-nsw",
                "Osiris, tuan Abydos",
                "prt-ḫrw",
                "ulasan akhir A1.1"
              ]
            }
          ]
        },
        {
          "code": "A1.2",
          "name": "Kalimat & Kehidupan Sehari-hari",
          "preview": true,
          "sessions": [
            {
              "number": 1,
              "title": "Ulasan A1.1 & Salam",
              "topics": [
                "empat pola kalimat A1.1",
                "akhiran orang",
                "salam m ḥtp dan inḏ ḥr=k",
                "menyebut nama"
              ]
            },
            {
              "number": 2,
              "title": "Kata Ganti Objek — wi, tw, sw, sy",
              "topics": [
                "wi, tw, ṯn, sw, sy, st",
                "posisi sesudah pelaku",
                "posisi sebelum pelaku kata benda",
                "mk 'lihatlah'"
              ]
            },
            {
              "number": 3,
              "title": "Ini & Itu — pn, tn, nn dan pꜣ, tꜣ, nꜣ",
              "topics": [
                "pn, tn di belakang benda",
                "nn n untuk jamak",
                "pf, tf 'itu'",
                "pꜣ, tꜣ, nꜣ di depan benda"
              ]
            },
            {
              "number": 4,
              "title": "Sedang Berlangsung — iw=f ḥr sḏm",
              "topics": [
                "ḥr + infinitif = sedang",
                "pelaku akhiran atau kata benda",
                "objek sesudah infinitif",
                "beda dengan sḏm.n=f"
              ]
            },
            {
              "number": 5,
              "title": "Akan Terjadi — iw=f r sḏm",
              "topics": [
                "r + infinitif = akan",
                "ḥr dan r dibandingkan",
                "akan tidak: nn sḏm=f",
                "kutipan dari Pelaut Terdampar"
              ]
            },
            {
              "number": 6,
              "title": "Infinitif — Bentuk Dasar Kata Kerja",
              "topics": [
                "infinitif tanpa akhiran",
                "infinitif berakhiran -t",
                "m + infinitif untuk gerak",
                "r + infinitif 'untuk'"
              ]
            },
            {
              "number": 7,
              "title": "Negasi — n dan nn",
              "topics": [
                "n sḏm=f 'tidak (dulu)'",
                "n sḏm.n=f 'tidak bisa'",
                "nn sḏm=f 'tidak akan'",
                "nn + tempat & nn + infinitif"
              ]
            },
            {
              "number": 8,
              "title": "Ada & Punya — wn, nn wn",
              "topics": [
                "iw wn 'ada'",
                "nn wn 'tidak ada'",
                "punya: wn + n",
                "m-ꜥ 'ada pada'"
              ]
            },
            {
              "number": 9,
              "title": "Perintah & Larangan",
              "topics": [
                "imperatif: kata kerja polos",
                "berikan! dan datanglah!",
                "larangan dengan m",
                "nasihat Ptahhotep"
              ]
            },
            {
              "number": 10,
              "title": "Kata Tanya — Siapa, Apa, Di Mana",
              "topics": [
                "in iw 'apakah'",
                "ptr dan m 'siapa, apa'",
                "išst 'apa'",
                "ṯny 'di mana'"
              ]
            },
            {
              "number": 11,
              "title": "Makanan & Pasar",
              "topics": [
                "roti, bir, daging, ikan, madu",
                "jumlah di belakang benda",
                "meminta & memberi",
                "barter tanpa uang logam"
              ]
            },
            {
              "number": 12,
              "title": "Pekerjaan & Alat",
              "topics": [
                "petani, perajin, gembala, tabib",
                "imy-r 'pengawas'",
                "alat di dalam tanda",
                "menceritakan pekerjaan"
              ]
            },
            {
              "number": 13,
              "title": "Rumah & Perabot",
              "topics": [
                "pr, ꜥt, sbꜣ",
                "di dalam, di bawah, di samping",
                "perabot & barang",
                "menggambarkan rumah"
              ]
            },
            {
              "number": 14,
              "title": "Sungai Nil & Perahu",
              "topics": [
                "itrw & ḥꜥpy",
                "ke utara & ke selatan",
                "dpt & wiꜣ",
                "angin utara"
              ]
            },
            {
              "number": 15,
              "title": "Musim, Bulan & Tanggal",
              "topics": [
                "tiga musim",
                "12 bulan × 30 hari + 5",
                "ḥꜣt-sp: tahun pemerintahan",
                "membaca tanggal lengkap"
              ]
            },
            {
              "number": 16,
              "title": "Membaca Adegan Makam & Ulasan A1.2",
              "topics": [
                "keterangan gambar memakai infinitif",
                "in 'oleh' + nama",
                "membaca satu adegan pertanian",
                "ulasan A1.2"
              ]
            }
          ]
        },
        {
          "code": "A1.3",
          "name": "Kata Kerja & Stela",
          "preview": true,
          "sessions": [
            {
              "number": 1,
              "title": "Ulasan A1.2 & Kelas Kata Kerja",
              "topics": [
                "ulasan iw=f ḥr sḏm dan iw=f r sḏm",
                "kata kerja kuat, lemah, dan kembar",
                "infinitif berakhiran -t",
                "awalan s- 'membuat jadi'"
              ]
            },
            {
              "number": 2,
              "title": "Statif I — Keadaan",
              "topics": [
                "statif: keadaan sebagai hasil",
                "akhiran .kw, .ti, .w",
                "iw=i snb.kw",
                "sehat, lelah, lapar, duduk"
              ]
            },
            {
              "number": 3,
              "title": "Statif II — Kata Kerja Gerak",
              "topics": [
                "iw=f pr.w 'dia sudah keluar'",
                "datang, pergi, masuk, turun, tiba",
                "statif lawan sḏm.n=f",
                "salam ii.ti m ḥtp"
              ]
            },
            {
              "number": 4,
              "title": "Harapan — Semoga Dia Mendengar",
              "topics": [
                "sḏm=f prospektif",
                "semoga kamu hidup, sejahtera, sehat",
                "bentuk khusus: iwt, int, di",
                "di=f + kata kerja 'semoga dia membuat …'"
              ]
            },
            {
              "number": 5,
              "title": "Lalu … — Narasi dengan ꜥḥꜥ.n",
              "topics": [
                "ꜥḥꜥ.n sebagai 'lalu'",
                "ꜥḥꜥ.n + sḏm.n=f",
                "ꜥḥꜥ.n=f + statif",
                "menyusun cerita pendek"
              ]
            },
            {
              "number": 6,
              "title": "Partisip Aktif — Yang Mendengar",
              "topics": [
                "partisip = 'yang me-'",
                "sḏm, sḏmt, sḏmw",
                "mrr dan ir: berulang & selesai",
                "partisip sebagai kata benda"
              ]
            },
            {
              "number": 7,
              "title": "Partisip Pasif — Yang Dicintai",
              "topics": [
                "partisip pasif = 'yang di-'",
                "mry dan mryt",
                "pelaku sesudah partisip",
                "nama: Meryt, Meritamun, Meryra"
              ]
            },
            {
              "number": 8,
              "title": "Nisba — Kata Sifat dari Kata Lain",
              "topics": [
                "akhiran -y 'yang berhubungan dengan'",
                "niwty, sḫty, imnty",
                "nisba dari preposisi: imy, ḥry, ḫnty",
                "Osiris, ḫnty imntyw"
              ]
            },
            {
              "number": 9,
              "title": "Dewa-Dewi Utama",
              "topics": [
                "mengenali dewa dari tandanya",
                "epitet: nb pt, nswt nṯrw",
                "Amun-Ra, Hathor, Maat, Sobek",
                "dewa dan kotanya"
              ]
            },
            {
              "number": 10,
              "title": "Kuil & Pendeta",
              "topics": [
                "ḥwt-nṯr, rumah dewa",
                "jenis pendeta",
                "memuja dan mempersembahkan",
                "kalimat statif dan 'sedang' di kuil"
              ]
            },
            {
              "number": 11,
              "title": "Gelar Pejabat",
              "topics": [
                "imy-r 'pengawas'",
                "wazir, bupati, bendahara",
                "deretan gelar kehormatan",
                "membaca kartu nama di makam"
              ]
            },
            {
              "number": 12,
              "title": "Bilangan Urut & Ukuran",
              "topics": [
                "pertama: tpy",
                "kedua sampai kesembilan: angka + nw",
                "hasta, telapak, jari",
                "takaran gandum dan bir"
              ]
            },
            {
              "number": 13,
              "title": "Daftar Persembahan",
              "topics": [
                "roti, bir, sapi, unggas, pualam, kain",
                "ḫꜣ m … 'seribu …'",
                "ḫt nbt nfrt wꜥbt",
                "di=f dan di=sn"
              ]
            },
            {
              "number": 14,
              "title": "Epitet di Stela",
              "topics": [
                "imꜣḫy ḫr nṯr ꜥꜣ",
                "mꜣꜥ-ḫrw & wḥm ꜥnḫ",
                "mry it=f, ḥsy n mwt=f",
                "rdi.n=i t n ḥqr"
              ]
            },
            {
              "number": 15,
              "title": "Membaca Satu Stela Lengkap",
              "topics": [
                "tata letak stela",
                "formula, penerima, keluarga",
                "membaca baris demi baris",
                "memeriksa terjemahan"
              ]
            },
            {
              "number": 16,
              "title": "Proyek Stela & Ulasan A1.3",
              "topics": [
                "merancang stela sendiri",
                "ulasan statif, harapan, narasi",
                "ulasan partisip & nisba",
                "kuis akhir A1.3"
              ]
            }
          ]
        }
      ]
    },
    {
      "code": "A2",
      "name": "Dasar — Membaca Teks Mesir Tengah",
      "description": "Klausa, narasi, prasasti, sastra, surat, dan teks keagamaan dalam cuplikan pendek berpandu.",
      "sublevels": [
        {
          "code": "A2.1",
          "name": "Klausa & Teks Terhubung",
          "preview": true,
          "sessions": [
            {
              "number": 1,
              "title": "Ulasan A1 & Peta Kalimat",
              "topics": [
                "ulasan jenis kalimat A1",
                "kalimat utama & anak kalimat",
                "kata ganti objek dalam kalimat",
                "peta materi A2.1"
              ]
            },
            {
              "number": 2,
              "title": "Klausa Relatif dengan nty",
              "topics": [
                "nty = yang",
                "nty, ntt, ntyw",
                "nty ḥr sḏm 'yang sedang mendengar'",
                "ntt sebagai 'apa yang ada'"
              ]
            },
            {
              "number": 3,
              "title": "Bentuk Relatif I — Yang Dia Cintai",
              "topics": [
                "mry=f, mrt=f",
                "bentuk rangkap mrrw=f, mrrt=f",
                "-t sebagai 'apa yang'",
                "rumus di stela"
              ]
            },
            {
              "number": 4,
              "title": "Bentuk Relatif II — Yang Sudah Dia Lakukan",
              "topics": [
                "bentuk relatif dengan .n",
                "pr ir.n=f 'rumah yang dia buat'",
                "ḏdt.n=f 'apa yang dia katakan'",
                "memilih nty, partisip, atau relatif"
              ]
            },
            {
              "number": 5,
              "title": "Klausa Keterangan — Sambil & Ketika",
              "topics": [
                "klausa tanpa kata sambung",
                "iw=f sebagai 'sambil dia'",
                "statif & sḏm=f sebagai keterangan",
                "badai di laut"
              ]
            },
            {
              "number": 6,
              "title": "Setelah & Sebelum — Preposisi + Kata Kerja",
              "topics": [
                "m-ḫt 'setelah', tp-ꜥ 'sebelum'",
                "ḏr, ḫft, mi",
                "r sḏmt=f 'sampai dia mendengar'",
                "menyusun urutan waktu"
              ]
            },
            {
              "number": 7,
              "title": "Jika … — Pengandaian dengan ir",
              "topics": [
                "ir + sḏm=f",
                "bagian 'maka'",
                "tm 'tidak' di dalam pengandaian",
                "nasihat Ptahhotep & teks medis"
              ]
            },
            {
              "number": 8,
              "title": "Supaya … — Klausa Tujuan",
              "topics": [
                "r + infinitif 'untuk'",
                "sḏm=f sebagai 'supaya'",
                "rdi + sḏm=f 'membuat … agar'",
                "n-mrwt 'supaya'"
              ]
            },
            {
              "number": 9,
              "title": "Pasif dengan .tw",
              "topics": [
                "sḏm.tw=f 'dia didengar'",
                "pelaku dengan in 'oleh'",
                "ḏd.tw 'orang berkata'",
                "mengenali akhiran .tw"
              ]
            },
            {
              "number": 10,
              "title": "Pasif Tanpa Akhiran & Statif Pasif",
              "topics": [
                "iw ir pr 'rumah itu telah dibuat'",
                "statif sebagai 'telah di-'",
                "iw=f ms.w, iw=s ms.ti",
                "membandingkan tiga pasif"
              ]
            },
            {
              "number": 11,
              "title": "Ucapan Langsung — ḏd & r-ḏd",
              "topics": [
                "ḏd.n=f n=i + kutipan",
                "r-ḏd 'bunyinya'",
                "i.n=f 'katanya'",
                "ḏd-mdw in di dinding kuil"
              ]
            },
            {
              "number": 12,
              "title": "Memberi Tekanan — in dan Kalimat Belah",
              "topics": [
                "in + pelaku + yang",
                "ink, ntk, ntf sebagai '-lah yang'",
                "in-m 'siapa yang?'",
                "anak yang menghidupkan nama"
              ]
            },
            {
              "number": 13,
              "title": "Pengedepanan — Adapun …",
              "topics": [
                "ir + kata benda 'adapun'",
                "kata ganti pengulang",
                "topik tanpa penanda",
                "tafsir di Kitab Orang Mati 17"
              ]
            },
            {
              "number": 14,
              "title": "Partikel — isṯ, mk, ḥm",
              "topics": [
                "mk, mṯ, mṯn 'lihatlah'",
                "isṯ 'sementara itu'",
                "ḥm, swt, grt",
                "partikel depan & partikel sisipan"
              ]
            },
            {
              "number": 15,
              "title": "Membaca Paragraf Berpandu",
              "topics": [
                "rumus kisah hidup di makam",
                "ii.n=i m niwt=i",
                "berbuat maat",
                "memberi roti kepada orang lapar"
              ]
            },
            {
              "number": 16,
              "title": "Proyek Paragraf & Ulasan A2.1",
              "topics": [
                "ulasan penghubung klausa",
                "contoh paragraf lima kalimat",
                "menulis paragraf sendiri",
                "persiapan A2.2"
              ]
            }
          ]
        },
        {
          "code": "A2.2",
          "name": "Kisah & Sastra",
          "preview": true,
          "sessions": [
            {
              "number": 1,
              "title": "Dunia Sastra Kerajaan Tengah",
              "topics": [
                "jenis karya: kisah, ajaran, dan puisi",
                "papirus, hieratik & para penyalin",
                "frasa pembuka ajaran",
                "kolofon penyalin"
              ]
            },
            {
              "number": 2,
              "title": "Bahasa Narasi — wn.in, ꜥḥꜥ.n, sḏm.in=f",
              "topics": [
                "ꜥḥꜥ.n untuk 'lalu'",
                "sḏm.in=f & ḏd.in",
                "wn.in=f ḥr sḏm",
                "šmt pw ir.n=f"
              ]
            },
            {
              "number": 3,
              "title": "Pelaut Terdampar I — Berlayar",
              "topics": [
                "cerita di dalam cerita",
                "statif šm.kw & hꜣ.kw",
                "ukuran kapal dalam hasta",
                "awak kapal yang lebih berani dari singa"
              ]
            },
            {
              "number": 4,
              "title": "Pelaut Terdampar II — Badai & Pulau",
              "topics": [
                "badai datang",
                "tenggelam & terdampar",
                "hati sebagai teman",
                "nn ntt nn st: segalanya ada"
              ]
            },
            {
              "number": 5,
              "title": "Pelaut Terdampar III — Sang Ular",
              "topics": [
                "gm.n=i … pw: ternyata",
                "menggambarkan tubuh",
                "nm in tw: siapa yang membawamu",
                "m snḏ: jangan takut"
              ]
            },
            {
              "number": 6,
              "title": "Pelaut Terdampar IV — Pulang",
              "topics": [
                "ramalan sang ular dengan r + infinitif",
                "ršwy: betapa bahagia",
                "pesan perpisahan",
                "akhir cerita yang mengejutkan"
              ]
            },
            {
              "number": 7,
              "title": "Kisah Sinuhe I — Siapa Sinuhe",
              "topics": [
                "memperkenalkan diri dengan ink",
                "gelar & pengabdian",
                "tanggal wafatnya raja",
                "bahasa halus tentang kematian"
              ]
            },
            {
              "number": 8,
              "title": "Kisah Sinuhe II — Pelarian",
              "topics": [
                "mendengar berita rahasia",
                "rasa kematian",
                "negeri ke negeri",
                "mi sḫr nṯr: seperti rencana dewa"
              ]
            },
            {
              "number": 9,
              "title": "Kisah Sinuhe III — Rindu Kampung Halaman",
              "topics": [
                "sukses di negeri asing, tetapi rindu",
                "ptr wrt r …: apa yang lebih besar",
                "surat raja: pulanglah",
                "diterima kembali di istana"
              ]
            },
            {
              "number": 10,
              "title": "Petani yang Fasih — Meminta Keadilan",
              "topics": [
                "perampasan di jalan sempit",
                "pejabat sebagai ayah anak yatim",
                "mꜣꜥt: kebenaran & keadilan",
                "sembilan pidato"
              ]
            },
            {
              "number": 11,
              "title": "Ajaran Ptahhotep — Nasihat Bijak",
              "topics": [
                "wazir tua & anaknya",
                "m ꜥꜣ ib=k: jangan sombong",
                "kata indah lebih tersembunyi daripada permata",
                "wr mꜣꜥt"
              ]
            },
            {
              "number": 12,
              "title": "Ajaran & Peribahasa",
              "topics": [
                "ajaran untuk raja & untuk murid",
                "irv n irr: berbuatlah kepada yang berbuat",
                "perintah + janji",
                "bentuk ringkas peribahasa"
              ]
            },
            {
              "number": 13,
              "title": "Puisi Cinta Kerajaan Baru",
              "topics": [
                "sn & snt sebagai panggilan kekasih",
                "Mesir Akhir: apa bedanya",
                "menyederhanakan ke Mesir Tengah",
                "kiasan bintang"
              ]
            },
            {
              "number": 14,
              "title": "Gaya Bahasa — Paralelisme & Kiasan",
              "topics": [
                "paralelisme sepadan & berlawanan",
                "simile dengan mi",
                "metafora dengan pw",
                "hiperbola & permainan bunyi"
              ]
            },
            {
              "number": 15,
              "title": "Menerjemahkan dengan Baik",
              "topics": [
                "dari harfiah ke luwes",
                "tanda kurung penyunting",
                "kata yang sebunyi",
                "membandingkan terjemahan"
              ]
            },
            {
              "number": 16,
              "title": "Proyek Terjemahan & Ulasan A2.2",
              "topics": [
                "ringkasan cerita dalam Mesir Tengah",
                "memilih teks proyek",
                "ulasan bentuk naratif",
                "kolofon sendiri"
              ]
            }
          ]
        },
        {
          "code": "A2.3",
          "name": "Prasasti Raja & Kisah Hidup",
          "preview": true,
          "sessions": [
            {
              "number": 1,
              "title": "Jenis Prasasti & Cara Membacanya",
              "topics": [
                "prasasti raja & prasasti pribadi",
                "lima langkah membaca",
                "rumus baku sebagai peta",
                "mengenali jenis teks dari pembukanya"
              ]
            },
            {
              "number": 2,
              "title": "Lima Nama Raja",
              "topics": [
                "Horus, Dua Nyonya, Horus Emas",
                "nama takhta & nama lahir",
                "titulatur Senusret III",
                "memakai nama untuk mengenali raja"
              ]
            },
            {
              "number": 3,
              "title": "Penanggalan Pemerintahan",
              "topics": [
                "ḥꜣt-sp + angka",
                "tiga musim, dua belas bulan",
                "ẖr ḥm n + nama raja",
                "membaca tanggal asli"
              ]
            },
            {
              "number": 4,
              "title": "Adegan Persembahan di Dinding Kuil",
              "topics": [
                "raja memberi, dewa membalas",
                "infinitif sebagai keterangan gambar",
                "rdit, irt, ḥnk, dwꜣ",
                "ir=f di ꜥnḫ"
              ]
            },
            {
              "number": 5,
              "title": "Ucapan Dewa — ḏd-mdw in",
              "topics": [
                "rumus ḏd-mdw in",
                "di.n=i n=k",
                "ꜥnḫ, ḏd, wꜣs, snb, ꜣwt-ib",
                "=i yang tidak ditulis"
              ]
            },
            {
              "number": 6,
              "title": "Prasasti Kemenangan",
              "topics": [
                "tꜣš, ḫꜣst, pḏt 9",
                "stela Semna",
                "raja menghajar musuh",
                "membaca propaganda secara kritis"
              ]
            },
            {
              "number": 7,
              "title": "Ekspedisi & Negeri Asing",
              "topics": [
                "hꜣb.n wi ḥm=f",
                "Punt, Yam, Kush",
                "barang dari jauh",
                "Harkhuf & relief Punt"
              ]
            },
            {
              "number": 8,
              "title": "Raja sebagai Pembangun",
              "topics": [
                "ir.n=f m mnw=f",
                "n it=f + dewa",
                "bahan & jenis bangunan",
                "nama pembangun & nama pemugar"
              ]
            },
            {
              "number": 9,
              "title": "Ratu & Hatshepsut",
              "topics": [
                "gelar perempuan kerajaan",
                "ḥmt nsw wrt",
                "Hatshepsut sebagai raja",
                "bentuk feminin dalam titulatur"
              ]
            },
            {
              "number": 10,
              "title": "Kisah Hidup di Makam I — Memperkenalkan Diri",
              "topics": [
                "deretan gelar + nama",
                "imꜣḫy ḫr nṯr ꜥꜣ",
                "ir.n & ms.n: anak dari …",
                "ḏd=f: dia berkata"
              ]
            },
            {
              "number": 11,
              "title": "Kisah Hidup di Makam II — Karier & Penghargaan",
              "topics": [
                "rdi.n=f wi m …",
                "ḥs.n wi ḥm=f ḥr=s",
                "emas penghargaan",
                "Ahmose putra Abana"
              ]
            },
            {
              "number": 12,
              "title": "Kisah Hidup di Makam III — Kebajikan",
              "topics": [
                "rdi.n=i t n ḥqr",
                "ir.n=i mꜣꜥt",
                "menyangkal kejahatan: n + sḏm=f",
                "kalimat dengan tekanan"
              ]
            },
            {
              "number": 13,
              "title": "Seruan kepada yang Lewat",
              "topics": [
                "i ꜥnḫw tpyw tꜣ",
                "bentuk 'yang akan …': swꜣ.ty=sn",
                "mrr=ṯn … msḏ=ṯn",
                "seribu roti dan bir"
              ]
            },
            {
              "number": 14,
              "title": "Obelisk, Skarab & Benda Museum",
              "topics": [
                "teks pendek menurut jenis benda",
                "tḫn, ḫprr, twt",
                "skarab Amenhotep III",
                "membaca label museum"
              ]
            },
            {
              "number": 15,
              "title": "Membaca Prasasti Lengkap Berpandu",
              "topics": [
                "obelisk Senusret I di Heliopolis",
                "membagi teks menjadi potongan pendek",
                "mry bꜣw iwnw",
                "dari transliterasi ke terjemahan"
              ]
            },
            {
              "number": 16,
              "title": "Proyek Prasasti & Ulasan A2.3",
              "topics": [
                "ulasan rumus raja",
                "ulasan otobiografi makam",
                "menyusun prasasti sendiri",
                "persiapan A2.4"
              ]
            }
          ]
        },
        {
          "code": "A2.4",
          "name": "Agama, Surat & Jejak Terakhir",
          "preview": true,
          "sessions": [
            {
              "number": 1,
              "title": "Dunia Akhirat Mesir",
              "topics": [
                "Duat, Barat, dan pekuburan",
                "ka, ba, akh, nama, dan tubuh",
                "harapan dengan bentuk semoga",
                "alasan teks makam ditulis"
              ]
            },
            {
              "number": 2,
              "title": "Teks Piramida & Teks Peti",
              "topics": [
                "piramida Unas di Saqqara",
                "ḏd-mdw sebagai pembuka mantra",
                "kutipan Teks Piramida mantra 213",
                "Teks Peti untuk kalangan lebih luas"
              ]
            },
            {
              "number": 3,
              "title": "Kitab Orang Mati I — Pembuka",
              "topics": [
                "judul asli: keluar di siang hari",
                "papirus dan gambarnya",
                "ink + nama dewa",
                "ḏs=f, 'dirinya sendiri'"
              ]
            },
            {
              "number": 4,
              "title": "Kitab Orang Mati II — Timbangan Hati",
              "topics": [
                "aula dua Maat",
                "pengakuan: n + sḏm=f",
                "mantra 125 dan 30B",
                "larangan kepada hati sendiri"
              ]
            },
            {
              "number": 5,
              "title": "Himne untuk Matahari",
              "topics": [
                "terbit, tampil, terbenam",
                "judul himne dwꜣ rꜥ",
                "pembuka Himne Agung Aten",
                "tiga wujud matahari"
              ]
            },
            {
              "number": 6,
              "title": "Osiris, Isis & Horus",
              "topics": [
                "keluarga dewa & konflik takhta",
                "kalimat pw untuk hubungan keluarga",
                "narasi dengan iw sḏm.n=f",
                "Horus pembela ayahnya"
              ]
            },
            {
              "number": 7,
              "title": "Jimat, Ushabti & Mantra",
              "topics": [
                "Mata Horus, djed, tit, skarab",
                "rumus sꜣ … ḥꜣ=f",
                "mantra simpul Isis",
                "patung pelayan ushabti"
              ]
            },
            {
              "number": 8,
              "title": "Surat Sehari-hari",
              "topics": [
                "surat Heqanakht & Kahun",
                "bꜣk im: menyebut diri dengan rendah hati",
                "salam dan kabar",
                "memberi tahu & meminta"
              ]
            },
            {
              "number": 9,
              "title": "Surat kepada Orang Mati",
              "topics": [
                "surat di mangkuk dan stela",
                "mi iḫ: bertanya kabar",
                "mengeluh & meminta pertolongan",
                "janji persembahan"
              ]
            },
            {
              "number": 10,
              "title": "Kedokteran & Matematika",
              "topics": [
                "papirus Ebers, Edwin Smith & Rhind",
                "resep: bahan, cara, lama",
                "pecahan dengan r",
                "soal ꜥḥꜥ langkah demi langkah"
              ]
            },
            {
              "number": 11,
              "title": "Dari Hieroglif ke Hieratik & Demotik",
              "topics": [
                "satu bahasa, beberapa tulisan",
                "alat tulis juru tulis",
                "ciri hieratik dan demotik",
                "mengalihkan hieratik ke hieroglif"
              ]
            },
            {
              "number": 12,
              "title": "Batu Rosetta & Champollion",
              "topics": [
                "tiga tulisan di satu batu",
                "kartus Ptolemaios & Kleopatra",
                "Young dan Champollion",
                "mencocokkan tanda bersama"
              ]
            },
            {
              "number": 13,
              "title": "Koptik — Bunyi yang Tersisa",
              "topics": [
                "bahasa Mesir dengan huruf Yunani",
                "tujuh huruf tambahan",
                "pasangan kata Mesir dan Koptik",
                "yang diajarkan Koptik tentang vokal"
              ]
            },
            {
              "number": 14,
              "title": "Kamus, Tata Bahasa & Alat Peneliti",
              "topics": [
                "urutan abjad transliterasi",
                "daftar tanda Gardiner",
                "mencari akar kata",
                "tanda baca penyuntingan"
              ]
            },
            {
              "number": 15,
              "title": "Membaca Teks Campuran Berpandu",
              "topics": [
                "mengenali jenis teks dari pembukanya",
                "surat, resep, mantra, formula",
                "strategi lima langkah",
                "membaca tanpa bantuan kosakata"
              ]
            },
            {
              "number": 16,
              "title": "Proyek Akhir & Ulasan A2",
              "topics": [
                "lembar kerja proyek akhir",
                "ulasan bentuk kata kerja",
                "ulasan jenis teks",
                "melanjutkan belajar setelah A2"
              ]
            }
          ]
        }
      ]
    }
  ]
};

export default curriculum;
