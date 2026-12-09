// [panduan-produk-digital-v1] Merakit PDF panduan bergambar untuk produk digital:
//   public/panduan/panduan-ebook.pdf      (linguo.id/panduan/panduan-ebook.pdf)
//   public/panduan/panduan-elearning.pdf  (linguo.id/panduan/panduan-elearning.pdf)
//
// Dikirim OTOMATIS sebagai lampiran WA (nomor CS) begitu akses terbit:
//   - e-book     → edge fn ebook-access-notify (repo admin dashboard)
//   - e-learning → xendit-webhook/panduanElearning.ts (repo linguo-app)
// Keduanya menyalin PDF ini SEKALI ke bucket wa-media/panduan/ (bot WA hanya bisa mengirim
// berkas dari bucket itu). Habis merakit ulang, hapus salinannya supaya versi baru yang terkirim:
//   npx supabase storage rm --experimental --linked ss:///wa-media/panduan/panduan-ebook.pdf
//   npx supabase storage rm --experimental --linked ss:///wa-media/panduan/panduan-elearning.pdf
//
// Tangkapan layar: scripts/panduan-produk-digital-shots.mjs (tanpa akun, lewat pratinjau publik)
// + public/panduan/siswa/{login,pustaka}.jpg. Gambar yang belum ada dilewati.
//
// Jalankan: node scripts/build-panduan-produk-digital.mjs   (butuh Google Chrome terpasang)

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const b64 = (rel) => readFileSync(path.join(ROOT, rel)).toString("base64");
const logo = b64("public/images/logo-linguo-white-full.png");
const img = (rel, lebar = 100) => {
  const file = `public/panduan/${rel}.jpg`;
  if (!existsSync(path.join(ROOT, file))) return "";
  return `<img class="shot" style="width:${lebar}%" src="data:image/jpeg;base64,${b64(file)}">`;
};
const poin = (...xs) => `<ul>${xs.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const bagian = (no, judul, sub) => `<h2><span class="no">${no}</span>${judul}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}`;
const tanya = (q, a) => `<div class="qa"><b>${q}</b><p>${a}</p></div>`;

const CSS = `
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif; color: #12172B; font-size: 10.2pt; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .page { width: 210mm; height: 297mm; padding: 0 14mm; position: relative; page-break-after: always; overflow: hidden; }
  .page:last-child { page-break-after: auto; }
  header { background: #1A9E9E; margin: 0 -14mm; padding: 6mm 14mm; display: flex; align-items: center; justify-content: space-between; color: #fff; }
  header img { height: 8mm; }
  .hal { font-size: 9pt; font-weight: 600; opacity: .9; }
  h1 { font-size: 23pt; line-height: 1.15; letter-spacing: -.02em; margin: 7mm 0 2mm; }
  .lead { font-size: 10.8pt; color: #4A5468; }
  h2 { font-size: 13pt; margin: 5.5mm 0 1.5mm; display: flex; align-items: center; gap: 2.5mm; }
  .no { flex: none; width: 7mm; height: 7mm; border-radius: 50%; background: #1A9E9E; color: #fff; font-size: 9.5pt; font-weight: 800; display: flex; align-items: center; justify-content: center; }
  .sub { color: #4A5468; margin-bottom: 2mm; }
  .shot { margin: 2mm auto 0; border-radius: 3mm; border: .3mm solid #DDE3EA; box-shadow: 0 1.5mm 5mm rgba(18,23,43,.08); display: block; }
  .duo { display: flex; gap: 5mm; align-items: flex-start; }
  .duo > div { flex: 1; }
  ul { margin: 2.5mm 0 0 5mm; color: #2E3648; }
  li { margin: .8mm 0; }
  .catatan { margin-top: 3mm; background: #E8F6F6; border-radius: 3mm; padding: 3mm 4mm; font-size: 9.6pt; color: #0F5E5E; }
  .awas { margin-top: 3mm; background: #FFF6E5; border-radius: 3mm; padding: 3mm 4mm; font-size: 9.6pt; color: #7A4B00; }
  .qa { border-bottom: .3mm solid #E6EAEF; padding: 2.2mm 0; }
  .qa:last-child { border-bottom: 0; }
  .qa p { color: #4A5468; margin-top: .5mm; }
  footer { position: absolute; left: 14mm; right: 14mm; bottom: 7mm; display: flex; justify-content: space-between; font-size: 8.6pt; color: #7A8496; border-top: .3mm solid #E6EAEF; padding-top: 2.2mm; }
  a { color: #1A9E9E; text-decoration: none; font-weight: 700; }`;

function rakit({ judul, label, kakiKiri, halaman, keluar }) {
  const n = halaman.length;
  const isi = halaman.map((h, i) => `<section class="page">
  <header><img src="data:image/png;base64,${logo}" alt="Linguo.id"><div class="hal">${label} · ${i + 1}/${n}</div></header>
  ${h}
  <footer><span>${kakiKiri}</span><span>CS WhatsApp 0821-1685-9493</span></footer>
</section>`).join("\n");
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${judul}</title><style>${CSS}</style></head><body>${isi}</body></html>`;
  const tmp = path.join(tmpdir(), `panduan-${process.pid}-${path.basename(keluar)}.html`);
  writeFileSync(tmp, html);
  const out = path.join(ROOT, keluar);
  mkdirSync(path.dirname(out), { recursive: true });
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${out}`, `file://${tmp}`], { stdio: "ignore" });
  if (process.env.KEEP_HTML) console.log("HTML:", tmp); else rmSync(tmp);
  console.log("PDF dirakit →", keluar);
}

const bantuan = `<div class="catatan" style="margin-top:4mm"><b>Butuh bantuan?</b> Balas chat WhatsApp dari Linguo, atau hubungi CS di <a href="https://wa.me/6282116859493">0821-1685-9493</a>.</div>`;

// ---------------------------------------------------------------- E-BOOK
rakit({
  judul: "Panduan E-Book Linguo",
  label: "Panduan E-Book",
  kakiKiri: "linguo.id/akun → Perpustakaan",
  keluar: "public/panduan/panduan-ebook.pdf",
  halaman: [
    `<h1>Panduan E-Book Linguo</h1>
    <p class="lead">Terima kasih sudah memilih e-book Linguo! E-book dibaca langsung di <b>linguo.id</b> (HP maupun laptop), <b>tanpa perlu diunduh</b>. Aksesnya menempel ke <b>email yang kamu pakai saat membeli</b>.</p>
    ${bagian(1, "Masuk ke linguo.id/akun")}
    ${img("siswa/login", 64)}
    ${poin(
      "Ketuk link e-book dari WhatsApp/email Linguo, atau buka <b>linguo.id/akun</b>.",
      "Tekan <b>Masuk dengan Google</b> kalau emailmu Gmail. Email lain: isi email lalu tekan <b>Kirim link login</b>, buka email dari Linguo, dan klik link-nya.",
    )}
    <div class="catatan"><b>Penting:</b> masuk dengan email yang <b>sama persis</b> dengan email pembelian. Email lain = akun lain, dan e-book-mu tidak akan muncul di sana.</div>
    ${bagian(2, "Buka e-book dari Perpustakaan", "Link dari WhatsApp langsung membuka e-book-nya. Lain kali, buka lewat menu <b>Perpustakaan</b>.")}
    ${img("siswa/pustaka", 64)}
    ${poin("Menu <b>Perpustakaan</b> → ketuk sampul e-book → <b>Baca</b>. Masa aksesnya tertulis di bawah sampul.")}`,

    `${bagian(3, "Membaca &amp; berpindah halaman")}
    ${img("ebook/reader", 92)}
    ${poin(
      "Balik halaman dengan tombol <b>‹ ›</b> di bawah, tarik penggeser, atau ketuk nomor halaman lalu ketik halaman tujuan. Di HP cukup <b>geser layar</b>.",
      "Tombol di kanan atas: <b>satu/dua halaman</b>, <b>perkecil/perbesar</b> (angka persen bisa diketik), <b>paskan ke layar</b>, dan <b>layar penuh</b>.",
      "Halaman terakhir yang kamu baca tersimpan otomatis, jadi kamu bisa lanjut dari situ.",
    )}
    ${bagian(4, "Ketuk kata untuk dengar pelafalan + artinya")}
    ${img("ebook/kata", 74)}
    ${poin(
      "Ketuk kata mana pun di halaman: pelafalannya langsung terdengar, artinya muncul dalam bahasa Indonesia.",
      "Tekan <b>Putar kalimat</b> untuk mendengar satu kalimat utuh. Ikon 🔊 memutar ulang kata itu.",
    )}`,

    `${bagian(5, "Lompat lewat Daftar isi", "Tombol <b>Daftar isi</b> di kiri atas: semua unit beserta nomor halamannya, plus progres bacamu.")}
    ${img("ebook/daftar-isi", 86)}
    ${bagian(6, "Kerjakan latihan langsung di layar")}
    <div class="duo">
      <div>${img("ebook/latihan-halaman", 100)}</div>
      <div>${img("ebook/tur-latihan", 100)}</div>
    </div>
    ${poin(
      "Di halaman yang ada blok <b>LATIHAN</b>-nya, tombol <b>Kerjakan latihan</b> muncul di bilah bawah.",
      "Soal dikerjakan di layar dan <b>dinilai otomatis</b>; jawaban yang belum pas bisa diulang.",
      "<b>Kunci jawaban</b> di halaman modul ditutup tirai. Kerjakan dulu, baru ketuk <b>Lihat kunci jawaban</b> untuk mencocokkan.",
    )}
    ${img("ebook/kunci", 48)}`,

    `${bagian(7, "Dengarkan audio Listening")}
    ${img("ebook/tur-audio", 74)}
    ${poin("Di halaman naskah <b>Listening</b>, tombol <b>Putar audio</b> muncul di bilah bawah. Putar sambil membaca naskahnya.")}
    ${bagian(8, "Lupa caranya? Tekan tombol ?")}
    <div class="duo">
      <div>${img("ebook/tur-panduan", 100)}
      ${poin("Tombol <b>?</b> di kanan atas membuka lagi panduan singkat ini di dalam e-book, kapan saja.")}</div>
      <div style="flex:.45">${img("ebook/hp", 100)}<p class="sub" style="text-align:center;margin-top:1.5mm">Tampilan di HP</p></div>
    </div>
    <div class="awas">Fitur ketuk kata, latihan otomatis &amp; audio ada di e-book <b>edisi baru</b>. E-book edisi lama tetap bisa dibaca dan diperbesar seperti biasa.</div>`,

    `<h2>Tips belajar pakai e-book</h2>
    ${poin(
      "Ikuti urutan unit. Tiap unit dibuka dengan dialog, lalu kosakata, tata bahasa, dan latihan.",
      "Baca dialog sambil <b>mengetuk kata</b> yang belum kamu kenal, lalu tirukan pelafalannya dengan suara keras.",
      "Kerjakan <b>latihan</b> di akhir unit sebelum pindah ke unit berikutnya.",
      "Cukup 20–30 menit sehari, tapi rutin. Halaman terakhirmu tersimpan, jadi tinggal lanjut.",
    )}
    <h2>Pertanyaan yang sering muncul</h2>
    ${tanya("E-book cuma terbuka sampai Unit 1 / diminta beli lagi.", "Kamu kemungkinan masuk dengan email lain. Keluar, lalu masuk dengan email saat membeli. Kalau tetap terkunci, kabari CS beserta email pembeliannya.")}
    ${tanya("Bisa diunduh / dicetak?", "E-book dibaca online di linguo.id supaya audio, ketuk kata &amp; latihannya jalan. Cukup buka dari browser HP atau laptop.")}
    ${tanya("Suaranya tidak keluar.", "Naikkan volume dan matikan mode senyap HP. Ketukan pertama kadang butuh beberapa detik.")}
    ${bantuan}`,
  ],
});

// ---------------------------------------------------------------- E-LEARNING
rakit({
  judul: "Panduan E-Learning Linguo",
  label: "Panduan E-Learning",
  kakiKiri: "linguo.id/akun → Perpustakaan → E-Learning",
  keluar: "public/panduan/panduan-elearning.pdf",
  halaman: [
    `<h1>Panduan E-Learning Linguo</h1>
    <p class="lead">E-Learning Linguo berisi <b>rekaman kelas Basic A1.1</b> bersama pengajar Linguo, tersusun dalam satu playlist video. Tonton kapan saja, di HP, laptop, atau TV, selama masa aksesmu.</p>
    ${bagian(1, "Buka playlist-nya", "Dua cara, pilih yang paling mudah:")}
    ${poin(
      "<b>Langsung:</b> ketuk link playlist di WhatsApp / email dari Linguo.",
      "<b>Lewat akun:</b> buka <b>linguo.id/akun</b>, masuk dengan <b>email pembelian</b>, pilih menu <b>Perpustakaan</b> → tab <b>E-Learning</b> → ketuk kartunya.",
    )}
    ${img("siswa/pustaka", 72)}
    ${bagian(2, "Tonton berurutan dari video pertama")}
    ${img("elearning/playlist", 50)}
    ${poin(
      "Tekan <b>Putar semua</b> (<i>Play all</i>) supaya video berlanjut otomatis sesuai urutan pertemuan.",
      "Simpan playlist-nya (ikon <b>Simpan</b>) di akun YouTube-mu supaya gampang dibuka lagi.",
    )}`,

    `${bagian(3, "Atur pemutar supaya nyaman")}
    ${poin(
      "<b>Kecepatan:</b> ikon ⚙️ → Kecepatan pemutaran. Pelankan ke 0,75× saat bagian pelafalan, percepat saat mengulang.",
      "<b>Kualitas:</b> turunkan ke 480p kalau sinyal lemah supaya tidak tersendat.",
      "<b>Layar TV:</b> tekan ikon cast di YouTube untuk menonton di TV.",
    )}
    ${bagian(4, "Cara belajar yang efektif")}
    ${poin(
      "Satu video = satu pertemuan. Targetkan <b>2–3 video per minggu</b>, jangan maraton sekaligus.",
      "Siapkan buku catatan: tulis kosakata &amp; kalimat baru, lalu <b>tirukan dengan suara keras</b>.",
      "Pause saat pengajar memberi latihan, jawab dulu, baru lanjutkan video.",
      "Ulangi video yang terasa sulit; di akhir pekan tonton ulang bagian yang kamu catat.",
    )}
    <div class="catatan"><b>Mau lanjut ke A1.2 atau latihan bicara langsung?</b> E-Learning mencakup A1.1. Untuk lanjut ke level berikutnya dengan pengajar, tanyakan kelas Private ke CS Linguo.</div>
    <h2>Pertanyaan yang sering muncul</h2>
    ${tanya("Link playlist tidak bisa dibuka.", "Buka lewat aplikasi YouTube atau browser terbaru. Kalau tetap gagal, kirim tangkapan layarnya ke CS.")}
    ${tanya("Berapa lama aksesnya?", "Sesuai paket yang kamu beli (mis. 6 bulan atau 1 tahun), terhitung sejak pembayaran.")}
    ${tanya("Boleh dibagikan ke teman?", "Mohon jangan ya, link ini khusus untuk pembeli. Teman yang tertarik bisa membeli sendiri di linguo.id.")}
    ${bantuan}`,
  ],
});
