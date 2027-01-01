// [panduan-simulasi-tes-v1] Merakit PDF "Panduan Simulasi Tes TOEFL & IELTS" bergambar
// → public/panduan/panduan-simulasi-tes.pdf (linguo.id/panduan/panduan-simulasi-tes.pdf)
//
// Dikirim OTOMATIS lewat WA + email begitu pembelian Simulasi Tes lunas
// (linguo-app xendit-webhook/panduanSimulasi.ts), atau begitu siswa mengaktifkan akses
// dari link WA (src/lib/panduanSimulasiWa.ts). [v2] 5 halaman, aturan 3x pengerjaan. PDF-nya dirakit SEKALI lalu dipakai
// ulang untuk semua pembeli: webhook menyalinnya ke bucket wa-media
// (panduan/panduan-simulasi-tes.pdf) saat pertama dipakai. Habis merakit ulang, hapus
// salinan di wa-media supaya webhook mengambil versi baru:
//   npx supabase storage rm --experimental --linked ss:///wa-media/panduan/panduan-simulasi-tes.pdf
//
// Tangkapan layar: public/panduan/siswa/{login,simulasi}.jpg (akun dummy siswa.contoh@linguo.id,
// lihat tutorial-dashboard-siswa-shots.mjs) + public/panduan/simulasi/*.jpg dari
// scripts/panduan-simulasi-tes-shots.mjs. Gambar yang belum ada dilewati (langkahnya tetap
// tertulis), jadi PDF bisa dirakit ulang begitu tangkapan layarnya lengkap.
//
// Jalankan: node scripts/build-panduan-simulasi-tes.mjs   (butuh Google Chrome terpasang)

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KELUAR = path.join(ROOT, "public/panduan/panduan-simulasi-tes.pdf");
const CHROME = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const HAL = 5;

const b64 = (rel) => readFileSync(path.join(ROOT, rel)).toString("base64");
const logo = b64("public/images/logo-linguo-white-full.png");
const img = (rel, lebar = 100) => {
  const file = `public/panduan/${rel}.jpg`;
  if (!existsSync(path.join(ROOT, file))) return "";
  return `<img class="shot" style="width:${lebar}%" src="data:image/jpeg;base64,${b64(file)}">`;
};

const kepala = (hal) => `
  <header>
    <img src="data:image/png;base64,${logo}" alt="Linguo.id">
    <div class="hal">Panduan Simulasi Tes · ${hal}/${HAL}</div>
  </header>`;
const kaki = `
  <footer>
    <span>linguo.id/akun → Simulasi Tes</span>
    <span>CS WhatsApp 0821-1685-9493</span>
  </footer>`;
const halaman = (hal, isi) => `<section class="page">${kepala(hal)}${isi}${kaki}</section>`;
const poin = (...xs) => `<ul>${xs.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const bagian = (no, judul, sub) => `<h2><span class="no">${no}</span>${judul}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}`;
const tanya = (q, a) => `<div class="qa"><b>${q}</b><p>${a}</p></div>`;

const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<title>Panduan Simulasi Tes Linguo</title>
<style>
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
  h2 { font-size: 13pt; margin: 6mm 0 1.5mm; display: flex; align-items: center; gap: 2.5mm; }
  .no { flex: none; width: 7mm; height: 7mm; border-radius: 50%; background: #1A9E9E; color: #fff; font-size: 9.5pt; font-weight: 800; display: flex; align-items: center; justify-content: center; }
  .sub { color: #4A5468; margin-bottom: 2.5mm; }
  .shot { margin: 2mm auto 0; border-radius: 3mm; border: .3mm solid #DDE3EA; box-shadow: 0 1.5mm 5mm rgba(18,23,43,.08); display: block; }
  .dua { display: flex; gap: 4mm; align-items: flex-start; } .dua .shot { flex: 1; min-width: 0; }
  ul { margin: 2.5mm 0 0 5mm; color: #2E3648; }
  li { margin: .8mm 0; }
  .catatan { margin-top: 3mm; background: #E8F6F6; border-radius: 3mm; padding: 3mm 4mm; font-size: 9.6pt; color: #0F5E5E; }
  .awas { margin-top: 3mm; background: #FFF6E5; border-radius: 3mm; padding: 3mm 4mm; font-size: 9.6pt; color: #7A4B00; }
  .qa { border-bottom: .3mm solid #E6EAEF; padding: 2.4mm 0; }
  .qa:last-child { border-bottom: 0; }
  .qa p { color: #4A5468; margin-top: .5mm; }
  footer { position: absolute; left: 14mm; right: 14mm; bottom: 7mm; display: flex; justify-content: space-between; font-size: 8.6pt; color: #7A8496; border-top: .3mm solid #E6EAEF; padding-top: 2.2mm; }
  a { color: #1A9E9E; text-decoration: none; font-weight: 700; }
</style></head><body>

${halaman(1, `
  <h1>Panduan Simulasi Tes</h1>
  <p class="lead">Terima kasih sudah membeli Simulasi Tes Linguo! Simulasinya bisa dikerjakan <b>kapan saja</b>, sampai <b>3 kali</b>, lewat akun dengan <b>email yang kamu pakai saat membeli atau mengaktifkan akses</b>.</p>
  ${bagian(1, "Masuk ke linguo.id/akun")}
  ${img("siswa/login", 74)}
  ${poin(
    "Tekan <b>Masuk dengan Google</b> kalau emailmu Gmail, atau isi email + password.",
    "Belum punya / lupa password? Isi email, tekan <b>Kirim link login</b>, lalu buka link yang masuk ke email itu.",
  )}
  <div class="catatan"><b>Penting:</b> pakai email yang <b>sama persis</b>. Akses simulasi menempel ke email, bukan ke nomor WhatsApp.</div>
  ${bagian(2, "Buka menu Simulasi Tes", "Pilih <b>Belajar → Simulasi Tes</b>, lalu tekan <b>Mulai</b> pada kartu tes yang kamu beli. Ketuk kartunya untuk melihat rincian tes.")}
  ${img("simulasi/katalog", 74)}
`)}

${halaman(2, `
  ${bagian(3, "Baca ikhtisar &amp; petunjuk", "Ada tiga layar pembuka: Ikhtisar, Petunjuk, dan Rincian. Tekan <b>Lanjut</b> untuk berpindah.")}
  <div class="dua">${img("simulasi/ikhtisar")}${img("simulasi/rincian")}</div>
  ${img("simulasi/petunjuk", 66)}
  ${poin(
    "Ada bagian Speaking? Tekan <b>Tes mikrofon</b> di bawah petunjuk dan izinkan akses mikrofon.",
    "Centang <b>Saya sudah membaca dan menyetujui aturan</b> di layar Petunjuk supaya tombol Lanjut aktif.",
    "Di layar Rincian, tekan <b>Saya Mengerti, Mulai Simulasi</b>.",
  )}
  <div class="catatan"><b>Apakah ini sudah terhitung tes?</b> Belum. Membuka halaman dan membaca petunjuk tidak mengurangi kesempatanmu, dan waktunya belum berjalan.</div>
`)}

${halaman(3, `
  ${bagian(4, "Mulai subtes pertama", "Tiap subtes tampil sebagai satu kartu; tekan panah untuk melihat kartu berikutnya. Waktu berjalan begitu kamu menekan <b>Mulai</b> di sebuah subtes, dan <b>tidak bisa dijeda</b>.")}
  ${img("simulasi/subtes", 44)}
  ${bagian(5, "Kerjakan soalnya")}
  ${img("simulasi/soal", 72)}
  ${poin(
    "Sisa waktu ada di kanan atas. Klik nomor soal untuk berpindah; <b>Lanjut</b> membuka bagian berikutnya.",
    "<b>Selesaikan Subtes</b> terbuka setelah 30 menit, atau begitu semua soal terjawab. Subtes yang selesai tidak bisa dibuka lagi.",
    "Jawaban tersimpan otomatis. Koneksi putus? Buka lagi simulasinya lalu tekan <b>Lanjutkan</b>.",
  )}
  <div class="awas"><b>Jangan pindah tab</b> atau keluar dari layar penuh. Kamu punya 25 detik untuk kembali; 3 pelanggaran membuat jawaban otomatis dikumpulkan.</div>
`)}

${halaman(4, `
  ${bagian(6, "Lihat nilai", "Begitu subtes terakhir selesai, jawaban dikumpulkan dan dinilai otomatis. Writing &amp; Speaking dinilai AI.")}
  ${img("simulasi/hasil", 48)}
  ${poin(
    "Skor besar di atas = <b>perkiraan skor</b> total, dan di bawahnya nilai tiap subtes. Ini perkiraan, bukan skor resmi lembaga tes.",
    "Tersedia juga <b>Laporan Skor</b> dan <b>Sertifikat hasil simulasi</b> dalam bentuk PDF.",
  )}
  ${bagian(7, "Baca pembahasan jawaban", "Gulir ke bawah di halaman hasil. Pilih subtes, atau tekan <b>Hanya yang salah</b>.")}
  ${img("simulasi/pembahasan", 54)}
`)}

${halaman(5, `
  ${bagian(8, "Buka lagi nilai lama", "Semua hasil tersimpan di <b>Riwayat Skor</b>, di bagian atas menu Simulasi Tes. Klik salah satunya untuk melihat skor &amp; pembahasannya lagi.")}
  ${img("simulasi/riwayat", 92)}
  <h2>Aturan 3 kali pengerjaan</h2>
  ${poin(
    "Setiap jenis tes yang dibeli bisa dikerjakan <b>sampai 3 kali</b>.",
    "Satu kesempatan terpakai saat jawaban <b>dikumpulkan</b>, baik olehmu maupun otomatis.",
    "Keluar sebelum dikumpulkan? Kamu bisa <b>Lanjutkan</b> atau <b>Mulai ulang dari awal</b>, dan jatahmu tidak berkurang.",
    "Nilai dan pembahasan lama tetap bisa dibuka kapan saja.",
    "Kesempatan habis? Beli lagi untuk menambah 3 kesempatan.",
  )}
  <h2>Supaya hasilnya akurat</h2>
  ${poin(
    "Kerjakan di <b>laptop</b> dengan koneksi stabil, dan sisihkan 2–3 jam tanpa gangguan.",
    "Pakai <b>headset</b> untuk Listening &amp; Speaking, di ruangan yang tenang.",
  )}
  <h2>Pertanyaan yang sering muncul</h2>
  ${tanya("Kartunya bergembok / diminta Beli Paket lagi.", "Kemungkinan kamu masuk dengan email lain. Ketuk kartunya dan lihat keterangan &ldquo;kamu login sebagai …&rdquo;, lalu masuk lagi dengan email pembelian. Kalau tetap terkunci, kabari CS.")}
  ${tanya("Waktu habis saat saya keluar di tengah tes.", "Buka lagi simulasinya. Selama belum dikumpulkan, kamu boleh mulai ulang dari awal.")}
  ${tanya("Mikrofon tidak terdeteksi.", "Izinkan mikrofon untuk linguo.id di pengaturan browser, lalu tekan Tes mikrofon lagi.")}
  <p class="sub" style="margin-top:3mm">Skor dan soal pada gambar di panduan ini hanya contoh.</p>
  <div class="catatan"><b>Butuh bantuan?</b> Hubungi CS Linguo lewat WhatsApp <a href="https://wa.me/6282116859493">0821-1685-9493</a>.</div>
`)}
</body></html>`;

const tmp = path.join(tmpdir(), `panduan-simulasi-tes-${process.pid}.html`);
writeFileSync(tmp, html);
mkdirSync(path.dirname(KELUAR), { recursive: true });
execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${KELUAR}`, `file://${tmp}`], { stdio: "ignore" });
if (process.env.KEEP_HTML) console.log("HTML:", tmp); else rmSync(tmp);
console.log("PDF dirakit →", path.relative(ROOT, KELUAR));
