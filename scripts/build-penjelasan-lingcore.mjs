// [lingfluencer-lingcore-v1] Merakit public/panduan/penjelasan-lingcore.pdf (Bug Tracker 4d98c31a, Intan):
// apa itu Lingcore, USP, cara pakai fitur — bahan brief tim intern & influencer.
// Isi mengikuti aplikasi per 30 Des 2026; perbarui bagian "Yang perlu diketahui" kalau unit Inggris
// lain sudah bersuara. Jalankan: node scripts/build-penjelasan-lingcore.mjs (butuh Google Chrome).
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const logo = readFileSync(path.join(ROOT, "public/images/logo-linguo-white-full.png")).toString("base64");

const CSS = `
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; color: #12172B; font-size: 10.6pt; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .page { width: 210mm; height: 297mm; padding: 0 16mm; position: relative; page-break-after: always; overflow: hidden; }
  .page:last-child { page-break-after: auto; }
  header { background: #1A9E9E; margin: 0 -16mm; padding: 6mm 16mm; display: flex; align-items: center; justify-content: space-between; color: #fff; font-size: 9pt; font-weight: 600; }
  header img { height: 8mm; }
  h1 { font-size: 24pt; line-height: 1.15; margin: 9mm 0 3mm; }
  h2 { font-size: 15pt; margin: 8mm 0 2.5mm; }
  .lead { font-size: 12pt; color: #38425A; }
  p + p { margin-top: 2.5mm; }
  ol, ul { margin: 2mm 0 0 6mm; } li { margin: 1.6mm 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 3mm; }
  th { text-align: left; font-size: 9.4pt; color: #0F6E6E; border-bottom: .5mm solid #1A9E9E; padding: 2mm 3mm 2mm 0; }
  td { vertical-align: top; border-bottom: .3mm solid #E1E6EC; padding: 2.6mm 3mm 2.6mm 0; }
  td:first-child { font-weight: 700; width: 45mm; }
  footer { position: absolute; left: 16mm; right: 16mm; bottom: 7mm; display: flex; justify-content: space-between; font-size: 8.6pt; color: #6B7588; }`;

const baris = (...xs) => xs.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("");
const halaman = [
  `<h1>Mengenal Lingcore</h1>
  <p class="lead">Lingcore adalah aplikasi belajar bahasa mandiri dari Linguo. Siswa belajar pola kalimat, lalu langsung menyusun dan mengucapkan kalimatnya sendiri.</p>
  <h2>Apa itu Lingcore</h2>
  <p>Lingcore dibuka lewat browser di HP atau laptop, tanpa memasang aplikasi. Pelajarannya disusun seperti perjalanan di peta kota: setiap unit adalah satu tempat, misalnya bandara di Tokyo untuk bahasa Jepang.</p>
  <p>Setiap pelajaran mengikuti urutan yang sama:</p>
  <ol>
    <li><b>Kenali.</b> Pola kalimat dan kata baru dijelaskan singkat dalam bahasa Indonesia.</li>
    <li><b>Coba sendiri.</b> Muncul pertanyaan “Gimana bilang …?”. Siswa menyusun jawabannya sebelum jawaban dibuka.</li>
    <li><b>Cek.</b> Jawaban dibuka per kata, lengkap dengan cara baca dan artinya.</li>
    <li><b>Pakai.</b> Di akhir unit, semua pola dipakai dalam satu percakapan.</li>
  </ol>
  <h2>Apa yang membedakan Lingcore</h2>
  <ul>
    <li><b>Berpikir dulu, bukan menghafal.</b> Jawaban selalu ditutup sampai siswa mencoba, jadi yang dilatih adalah membuat kalimat.</li>
    <li><b>Dijelaskan dalam bahasa Indonesia.</b> Pemula bisa mulai dari nol tanpa harus paham bahasa Inggris.</li>
    <li><b>Berlatih bicara.</b> Siswa mengucapkan kata lewat mikrofon dan langsung tahu apakah ucapannya terbaca.</li>
    <li><b>Ada pengulangan terjadwal.</b> Kata dan kalimat yang sudah dipelajari muncul lagi sesudah 1, 3, 7, 14, 30, lalu 60 hari.</li>
    <li><b>Mulai dari level yang pas.</b> Yang sudah punya dasar bisa ikut tes awal singkat.</li>
  </ul>`,
  `<h2 style="margin-top:10mm">Cara masuk</h2>
  <ol>
    <li>Buka <b>linguo.id/akun</b>, lalu masuk dengan Gmail yang didaftarkan.</li>
    <li>Di Beranda, ketuk <b>Buka Lingcore</b>.</li>
    <li>Ketuk ikon <b>bendera</b> di bagian atas untuk memilih bahasa.</li>
    <li>Pilih mulai dari dasar atau ikut tes awal, lalu ketuk satu tempat di peta.</li>
    <li>Izinkan <b>mikrofon</b> saat browser memintanya.</li>
  </ol>
  <h2>Cara memakai fiturnya</h2>
  <table><tr><th>Fitur</th><th>Cara pakai</th></tr>${baris(
    ["Kata baru", "Dengarkan contohnya, ketuk <b>Ucapkan sekarang</b>, lalu ucapkan katanya. Garis hijau bergerak kalau suara masuk ke mikrofon."],
    ["Susun, Pilih, Ucap", "Tiga cara menjawab “Gimana bilang …?”: menyusun keping kata, memilih jawaban, atau mengucapkannya."],
    ["Papan Pola", "Kumpulan rumus kalimat yang sudah terbuka, lengkap dengan contoh. Berguna untuk mengingat ulang."],
    ["Kosakata", "Semua kata yang sudah dipelajari. Bisa dicari, disaring per level, dan dilatih lagi."],
    ["Ulang Hari Ini", "Latihan harian berisi paling banyak 15 kata atau kalimat yang sudah waktunya diulang."],
    ["XP, bintang, stempel", "Catatan kemajuan setiap kali menyelesaikan pelajaran dan unit."],
    ["Pengatur suara", "Volume musik dan suara tokoh diatur terpisah lewat ikon speaker."],
    ["Kirim masukan", "Ikon pesan di bar atas pelajaran. Pilih jenis masalah, tulis satu kalimat, lalu kirim."],
  )}</table>`,
  `<h2 style="margin-top:10mm">Yang perlu diketahui sebelum membuat konten</h2>
  <p>Kondisi per 30 Desember 2026. Lingcore masih versi <b>beta</b>.</p>
  <table><tr><th>Hal</th><th>Keterangan</th></tr>${baris(
    ["Lingcore Jepang", "Pelajarannya bersuara, dari pengenalan huruf Hiragana sampai percakapan. Pilihan paling aman untuk konten yang menonjolkan audio."],
    ["Lingcore Inggris", "Yang sudah bersuara baru <b>Unit 1 level A1</b> (menyapa, berkenalan, menanya kabar). Unit berikutnya masih berupa teks, jadi rekam konten dari Unit 1."],
    ["Browser", "Pakai Google Chrome di laptop atau Android, dan Safari di iPhone. Latihan mengucapkan butuh internet dan mikrofon."],
    ["Mikrofon di laptop", "Kalau suara tidak terbaca, ikuti pesan yang muncul di layar. Biasanya izin mikrofon belum aktif atau Chrome memakai mikrofon yang salah."],
    ["Masa akses influencer", "1 bulan sejak email akses dikirim, untuk satu bahasa pilihan: Jepang atau Inggris."],
    ["Kewajiban konten", "Review jujur di media sosial dan Google Business Linguo, paling lambat 14 hari sesudah akses dikirim."],
  )}</table>
  <h2>Ide sudut konten</h2>
  <ul>
    <li>Coba tantangan “Gimana bilang …?” tanpa melihat jawaban.</li>
    <li>Rekam percobaan pertama mengucapkan kata baru, lalu bandingkan sesudah beberapa hari.</li>
    <li>Tunjukkan satu unit dari awal sampai percakapan akhirnya.</li>
    <li>Ceritakan kebiasaan belajar harian lewat Ulang Hari Ini.</li>
  </ul>
  <h2>Link</h2>
  <p>Form pendaftaran influencer: <b>linguo.id/lingfluencer/lingcore</b><br>Masuk ke Lingcore: <b>linguo.id/akun</b></p>`,
];
const isi = halaman.map((h, i) => `<section class="page"><header><img src="data:image/png;base64,${logo}" alt="Linguo.id"><span>Penjelasan Lingcore</span></header>${h}<footer><span>linguo.id</span><span>${i + 1} / ${halaman.length}</span></footer></section>`).join("");
const tmp = path.join(tmpdir(), `lingcore-${process.pid}.html`);
writeFileSync(tmp, `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Penjelasan Lingcore</title><style>${CSS}</style></head><body>${isi}</body></html>`);
const out = path.join(ROOT, "public/panduan/penjelasan-lingcore.pdf");
execFileSync("mkdir", ["-p", path.dirname(out)]);
execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${out}`, `file://${tmp}`], { stdio: "ignore", timeout: 50000 });
rmSync(tmp);
console.log("PDF dirakit →", out);
