// [panduan-produk-digital-v1] Memotret reader e-book & playlist E-Learning untuk
// build-panduan-produk-digital.mjs → public/panduan/ebook/*.jpg, public/panduan/elearning/*.jpg
//
//   PUPPETEER_FROM=<folder berisi node_modules/puppeteer-core> node scripts/panduan-produk-digital-shots.mjs
//
// TANPA akun: reader dipotret lewat pratinjau publik "Baca Gratis Unit 1" (toko/modul-belanda-101-id),
// reader yang SAMA dengan milik pembeli. Elemen khusus pratinjau (tombol "Pratinjau · Beli semua unit",
// bilah "Unit 2 … terbuka setelah pembelian / Beli Sekarang") disembunyikan supaya gambarnya sama
// dengan yang dilihat pembeli. Soal latihan & audio tidak dikirim ke pencicip, jadi kedua tombol itu
// diwakili kartu tur panduan bawaan reader.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire((process.env.PUPPETEER_FROM || process.env.HOME + "/linguo-ig-post") + "/");
const puppeteer = require("puppeteer-core");
const ROOT = new URL("../public/panduan/", import.meta.url).pathname;
const EB = ROOT + "ebook/", EL = ROOT + "elearning/";
mkdirSync(EB, { recursive: true }); mkdirSync(EL, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SLUG = process.env.EBOOK_SLUG || "modul-belanda-101-id";
const PLAYLIST = process.env.PLAYLIST_URL || "https://www.youtube.com/playlist?list=PLV6XlQ8y5wG4&hl=id&gl=ID";

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new", args: ["--lang=id-ID", "--autoplay-policy=no-user-gesture-required"],
});

async function bukaReader(vp) {
  const p = await browser.newPage();
  await p.setViewport(vp);
  await p.goto(`https://linguo.id/toko/${SLUG}`, { waitUntil: "networkidle2", timeout: 60000 });
  await p.evaluate(() => [...document.querySelectorAll("button,a")].find((e) => /Baca Gratis Unit 1/.test(e.innerText))?.click());
  await sleep(8000);
  return p;
}
// Sembunyikan elemen yang hanya ada di pratinjau. visibility (bukan display) supaya tata letak
// reader tidak bergeser — koordinat ketuk kata di bawah bergantung padanya.
const bersihkan = (p) => p.evaluate(() => {
  for (const b of document.querySelectorAll("button,a")) if (/^(Pratinjau|Beli)/.test((b.innerText || "").trim())) b.style.visibility = "hidden";
  for (const el of document.querySelectorAll("div,p,span")) {
    if (el.children.length <= 2 && /terbuka setelah pembelian/.test(el.innerText || "")) el.style.visibility = "hidden";
  }
});
const halKini = (p) => p.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).find((t) => /^\d+(–\d+)? \/ \d+$/.test(t)) || "");
// Maju sampai halaman kiri = `ke` (klik bisa tertelan saat reader masih sibuk).
const keHal = async (p, ke) => {
  for (let i = 0; i < 20; i++) {
    const kini = parseInt(await halKini(p), 10);
    if (kini >= ke) break;
    await p.click('[aria-label="Halaman berikutnya"]'); await sleep(1600);
  }
  await sleep(2500);
};
const shot = async (p, file, clip) => { await bersihkan(p); await sleep(400); await p.screenshot({ path: file, type: "jpeg", quality: 84, captureBeyondViewport: false, ...(clip ? { clip } : {}) }); console.log("→", file.replace(ROOT, "")); };

// ---- Laptop ----
const p = await bukaReader({ width: 1366, height: 820, deviceScaleFactor: 2 });
await keHal(p, 8); // halaman 8–9: dialog Unit 1
await shot(p, EB + "reader.jpg");
// Kata "Goedemorgen" (baris 10 dialog) diukur relatif ke kanvas halaman kanan (hal. 9).
const kanan = await p.evaluate(() => {
  const cs = [...document.querySelectorAll(".ebook-buku canvas")].map((c) => c.getBoundingClientRect()).filter((r) => r.width > 100).sort((a, b) => a.left - b.left);
  const r = cs[cs.length - 1];
  return { x: r.left, y: r.top, w: r.width, h: r.height };
});
const kx = kanan.x + kanan.w * 0.398 - 70, ky = kanan.y + kanan.h * 0.161 - 17;
await p.mouse.click(kx, ky); await sleep(5000);
await shot(p, EB + "kata.jpg", { x: kx - 190, y: ky - 50, width: 560, height: 260 });
// Escape menutup reader — popup kata ditutup lewat area kosong halaman.
await p.mouse.click(1000, 560); await sleep(800);
await p.click('[aria-label="Daftar isi"]'); await sleep(2500);
await shot(p, EB + "daftar-isi.jpg");
await p.click('[aria-label="Daftar isi"]'); await sleep(1200);
await keHal(p, 12); // 12–13: blok LATIHAN
await shot(p, EB + "latihan-halaman.jpg");
await keHal(p, 14); // 14: tirai kunci jawaban
await shot(p, EB + "kunci.jpg", { x: 440, y: 60, width: 500, height: 150 });
await p.click('[aria-label="Halaman sebelumnya"]'); await sleep(3000);

// Kartu tur: buka lewat tombol "?" lalu maju sampai judul yang dicari.
async function kartuTur(judul, file) {
  await p.click('[aria-label="Panduan pemakaian"]'); await sleep(1500);
  for (let i = 0; i < 15; i++) {
    if (await p.evaluate((j) => document.body.innerText.includes(j), judul)) break;
    await p.keyboard.press("ArrowRight"); await sleep(700);
  }
  await sleep(800);
  // Potong di sekitar kartu + elemen yang disorot supaya terbaca di PDF.
  const r = await p.evaluate((j) => {
    const el = [...document.querySelectorAll("div")].filter((d) => d.innerText?.startsWith(j)).sort((a, b) => a.innerText.length - b.innerText.length)[0];
    const k = el?.closest("[class*=rounded]")?.getBoundingClientRect() || el?.getBoundingClientRect();
    return k ? { x: k.left, y: k.top, w: k.width, h: k.height } : null;
  }, judul);
  const W = 1366, H = 820;
  let clip;
  if (r) {
    const lebar = 760, tinggi = 330;
    const x = Math.max(0, Math.min(W - lebar, r.x + r.w / 2 - lebar / 2));
    const y = r.y > H / 2 ? H - tinggi : 0;
    clip = { x, y, width: lebar, height: tinggi };
  }
  await shot(p, file, clip);
  await p.keyboard.press("Escape"); await sleep(800);
}
await kartuTur("Kerjakan latihannya di layar", EB + "tur-latihan.jpg");
await kartuTur("Dengarkan audio Listening", EB + "tur-audio.jpg");
await kartuTur("Panduan ini selalu ada di sini", EB + "tur-panduan.jpg");
await p.close();

// ---- HP ----
const h = await bukaReader({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await keHal(h, 8);
await shot(h, EB + "hp.jpg");
await h.close();

// ---- E-Learning: playlist YouTube ----
const y = await browser.newPage();
await y.setViewport({ width: 1366, height: 820, deviceScaleFactor: 2 });
await y.goto(PLAYLIST, { waitUntil: "networkidle2", timeout: 60000 }); await sleep(4000);
await y.evaluate(() => [...document.querySelectorAll("button")].find((b) => /Tolak semua|Reject all|Terima semua|Accept all/.test(b.innerText))?.click());
await sleep(3000);
await y.screenshot({ path: EL + "playlist.jpg", type: "jpeg", quality: 84, clip: { x: 290, y: 50, width: 580, height: 560 } }); console.log("→ elearning/playlist.jpg");
await browser.close();

// Kecilkan (tangkapan 2x) supaya PDF yang dikirim lewat WA tetap ringan.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
for (const dir of [EB, EL]) for (const f of readdirSync(dir)) if (f.endsWith(".jpg")) {
  execFileSync("sips", ["-Z", "1500", "-s", "formatOptions", "72", dir + f], { stdio: "ignore" });
}
