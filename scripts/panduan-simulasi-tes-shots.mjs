// [panduan-simulasi-tes-v2] Memotret alur Simulasi Tes (sudut pandang siswa yang SUDAH beli)
// untuk build-panduan-simulasi-tes.mjs → public/panduan/simulasi/*.jpg
//
//   EXAM_JSON=<berkas {sims,secs,qs,covers}> PLAYWRIGHT_FROM=<folder berisi node_modules/playwright-core> \
//     node scripts/panduan-simulasi-tes-shots.mjs
//
// TANPA akun & tanpa menulis apa pun: halaman asli linguo.id dibuka di Chrome lokal, semua
// panggilan Supabase dijawab skrip ini dengan data contoh, dan cookie tidak pernah dikirim
// ke server. Soal pertama diganti soal contoh supaya PDF tak membocorkan isi tes berbayar.
// EXAM_JSON = baris test_simulations/_sections/_questions satu paket (jangan di-commit).
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
const require = createRequire((process.env.PLAYWRIGHT_FROM || process.env.HOME + "/linguo-video/stickman-vs-claude") + "/");
const { chromium } = require("playwright-core");
const OUT = process.env.SHOTS_OUT || new URL("../public/panduan/simulasi/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || "https://linguo.id"; // BASE=http://localhost:3217 untuk memotret versi lokal
const exam = JSON.parse(readFileSync(process.env.EXAM_JSON, "utf8"));
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Data contoh ─────────────────────────────────────────────────────────────
const CONTOH = [
  ["Where will the students meet on Monday?", ["At the library", "At the main gate", "In the cafeteria"], 0, "Pembicara menyebut \"let's meet at the library\" untuk hari Senin."],
  ["What does the woman need to bring?", ["A laptop", "Her student card", "A notebook"], 1, "Ia diminta membawa kartu mahasiswa untuk masuk gedung."],
  ["What time does the tour start?", ["9.00", "9.30", "10.00"], 2, "Jadwal awal pukul 9.30 diubah menjadi pukul 10.00."],
];
const s0 = exam.secs[0];
s0.title = "Listening Section 1 (contoh)"; s0.passage = null; s0.audio_url = s0.audio_url || null;
s0.instructions = "Dengarkan percakapan, lalu pilih jawaban yang benar.";
exam.qs.filter((q) => q.section_id === s0.id).forEach((q, i) => {
  const c = CONTOH[i % CONTOH.length];
  Object.assign(q, { type: "multiple_choice", prompt: c[0], options: c[1], answer: c[2], explanation: c[3], image_url: null });
});
const USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "siswa.contoh@linguo.id", app_metadata: {}, user_metadata: { full_name: "Siswa Contoh" }, created_at: "2026-01-01T00:00:00Z" };
const exp = Math.floor(Date.now() / 1000) + 86400;
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const SESI = { access_token: `${b64u({ alg: "none" })}.${b64u({ sub: USER.id, exp })}.contoh`, refresh_token: "contoh", token_type: "bearer", expires_in: 86400, expires_at: exp, user: USER };
const secOf = Object.fromEntries(exam.secs.map((s) => [s.id, s]));
// Porsi benar per pengerjaan → skor naik dari percobaan 1 ke 2.
const PENGERJAAN = [
  { id: "00000000-0000-4000-8000-0000000000a2", tgl: "2026-12-20T08:30:00Z", benar: 0.72, ai: 68 },
  { id: "00000000-0000-4000-8000-0000000000a1", tgl: "2026-12-06T08:30:00Z", benar: 0.58, ai: 57 },
];
const jawaban = (p) => exam.qs.map((q, i) => {
  const ai = ["essay", "speaking_task"].includes(q.type);
  const benar = ai ? null : q.section_id === s0.id ? i !== exam.qs.findIndex((x) => x.section_id === s0.id) + 1 : ((i * 37) % 100) / 100 < p.benar;
  return { attempt_id: p.id, question_id: q.id, section_skill: secOf[q.section_id].skill, response_text: q.type === "multiple_choice" ? null : "contoh jawaban", audio_url: null,
    selected_index: q.type === "multiple_choice" ? (benar ? q.answer : (Number(q.answer) + 1) % (q.options?.length || 3)) : null,
    is_correct: benar, points_earned: ai ? (q.points * p.ai) / 100 : benar ? q.points : 0, ai_score: ai ? p.ai : null, ai_feedback: ai ? "Ide sudah jelas dan runtut." : null };
});
const ANS = PENGERJAAN.flatMap(jawaban);
const ATT = PENGERJAAN.map((p) => ({ id: p.id, simulation_id: exam.sims[0].id, user_id: USER.id, student_name: "Siswa Contoh", status: "graded", score: ANS.filter((a) => a.attempt_id === p.id).reduce((n, a) => n + a.points_earned, 0), max_score: exam.qs.reduce((n, q) => n + q.points, 0), started_at: p.tgl, submitted_at: p.tgl }));

function tabel(nama, url) {
  const eq = (k) => (url.searchParams.get(k) || "").replace(/^eq\./, "");
  if (nama === "test_simulations") return exam.sims;
  if (nama === "test_simulation_sections") return exam.secs;
  if (nama === "test_simulation_questions") return exam.qs;
  if (nama === "simulation_entitlements") return [{ test_type: "ielts", status: "active", source_external_id: "contoh" }];
  if (nama === "simulation_attempts") return eq("id") ? ATT.filter((a) => a.id === eq("id")) : ATT;
  if (nama === "simulation_answers") return eq("attempt_id") ? ANS.filter((a) => a.attempt_id === eq("attempt_id")) : ANS;
  if (nama === "profiles") return [{ id: USER.id, full_name: "Siswa Contoh", nickname: "Siswa", whatsapp: "6281200000000", email: USER.email, onboarding_completed: true }];
  // Baris siswa contoh: tanpa ini /akun menampilkan wizard "Mulai Setup".
  if (nama === "students") return [{ id: "00000000-0000-4000-8000-0000000000b1", name: "Siswa Contoh", email: USER.email, whatsapp: "6281200000000", avatar_url: null, created_at: "2026-01-01T00:00:00Z" }];
  return [];
}

const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", args: ["--lang=id-ID"] });
async function halaman({ w = 1280, h = 800, hp = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: hp ? 2 : 1.5, locale: "id-ID", timezoneId: "Asia/Jakarta", isMobile: hp, hasTouch: hp });
  await ctx.addInitScript((sesi) => {
    const v = "base64-" + btoa(unescape(encodeURIComponent(JSON.stringify(sesi)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    document.cookie = `sb-jbtgciepdmqxxcjflrxz-auth-token=${v}; path=/; max-age=86400`;
    localStorage.setItem(`linguo_onboarded_${sesi.user.id}`, "true");
    Element.prototype.requestFullscreen = () => Promise.resolve();
  }, SESI);
  await ctx.route("**/*", async (route) => {
    const req = route.request(), url = new URL(req.url());
    const json = (body, status = 200) => route.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "content-range": "0-0/*" }, body: JSON.stringify(body) });
    if (url.hostname.endsWith(".supabase.co")) {
      if (req.method() === "OPTIONS") return json({});
      if (url.pathname.startsWith("/auth/v1/")) return json(url.pathname.endsWith("/user") ? USER : SESI);
      if (url.pathname.startsWith("/rest/v1/rpc/")) return json(url.pathname.endsWith("get_simulation_covers") ? exam.covers : url.pathname.endsWith("my_sim_jatah") ? { used: 2, limit: 3, remaining: 1, blocked: false, promo: false } : null);
      if (url.pathname.startsWith("/rest/v1/")) {
        const satu = (req.headers().accept || "").includes("pgrst.object");
        let isi = tabel(url.pathname.split("/").pop(), url);
        if (req.method() === "POST") isi = [{ id: "00000000-0000-4000-8000-0000000000a3" }];
        else if (req.method() !== "GET" && req.method() !== "HEAD") isi = [];
        if (satu) return isi.length ? json(isi[0]) : json({ code: "PGRST116", message: "0 rows" }, 406);
        return json(isi);
      }
      if (url.pathname.includes("/storage/v1/object/public/")) return route.continue();
      return json({});
    }
    if (url.hostname === "linguo.id" || url.hostname === "www.linguo.id" || url.hostname === "localhost") {
      if (url.pathname.startsWith("/api/")) return json({}); // jangan sentuh API produksi
      const headers = { ...req.headers() }; delete headers.cookie;
      return route.continue({ headers });
    }
    if (["image", "font", "stylesheet"].includes(req.resourceType())) return route.continue();
    return route.abort(); // analitik dsb.
  });
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  return page;
}
const buka = async (page, jalur, tunggu) => { await page.goto(BASE + jalur, { waitUntil: "domcontentloaded", timeout: 45000 }); await page.getByText(tunggu).first().waitFor({ timeout: 25000 }); await tidur(1500); };
const tutup = async (page) => { for (let i = 0; i < 4; i++) { const b = page.getByRole("button", { name: /^(Nanti saja|Tutup|Lewati|Oke|Mengerti|Nanti)$/i }).first(); if (!(await b.isVisible().catch(() => false))) break; await b.click().catch(() => {}); await tidur(600); } };
const potret = async (page, nama, clip) => { await page.screenshot({ path: `${OUT}/${nama}.jpg`, type: "jpeg", quality: 84, ...(clip ? { clip } : {}) }); console.log("✓", nama); };
const klik = async (page, nama) => { await page.getByRole("button", { name: nama }).first().click(); await tidur(900); };

const atas = async (page) => { await page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll("*").forEach((e) => { if (e.scrollTop) e.scrollTop = 0; }); }); await tidur(500); };

const ID = exam.sims[0].id;
const tugas = {
  async katalog() { const p = await halaman(); await buka(p, "/akun?menu=simulasi", "Riwayat Skor"); await tutup(p); await potret(p, "katalog");
    await p.locator("section", { hasText: "Riwayat Skor" }).last().screenshot({ path: `${OUT}/riwayat.jpg`, type: "jpeg", quality: 84 }); console.log("✓ riwayat"); },
  async ujian() {
    const p = await halaman(); await buka(p, `/akun/simulasi/${ID}`, "Total Soal"); await potret(p, "ikhtisar", { x: 260, y: 0, width: 760, height: 450 });
    await klik(p, /^Lanjut$/); await potret(p, "petunjuk", { x: 260, y: 0, width: 760, height: 800 });
    // Daftar Listening memuat cuplikan soal asli → dilipat dulu.
    await p.getByRole("checkbox").first().check(); // [simulasi-persetujuan-v1]
    await klik(p, /^Lanjut$/); await klik(p, /^Listening/); await atas(p); await potret(p, "rincian", { x: 260, y: 0, width: 760, height: 480 });
    await klik(p, /Saya Mengerti/); await tidur(1200); await atas(p); await potret(p, "subtes", { x: 260, y: 0, width: 760, height: 800 });
    await klik(p, /^Mulai$/); await tidur(1200);
    if (await p.getByRole("button", { name: /Mulai bagian ini/ }).isVisible().catch(() => false)) await klik(p, /Mulai bagian ini/);
    await p.getByText("At the library").first().click().catch(() => {}); await tidur(600); await potret(p, "soal");
  },
  async hasil() {
    const p = await halaman({ h: 860 }); await buka(p, `/akun/simulasi/hasil/${PENGERJAAN[0].id}`, "Pembahasan jawaban"); await potret(p, "hasil", { x: 260, y: 0, width: 760, height: 860 });
    await p.getByText("Pembahasan jawaban").first().evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 20)); await tidur(900); await potret(p, "pembahasan", { x: 260, y: 0, width: 760, height: 640 });
  },
};
// Empat alur berjalan bersamaan, masing-masing konteks browser sendiri.
const pilih = process.argv.slice(2);
const hasil = await Promise.allSettled(Object.entries(tugas).filter(([n]) => !pilih.length || pilih.includes(n)).map(async ([n, f]) => { try { await f(); } catch (e) { throw new Error(`${n}: ${e.message.slice(0, 400)}`); } }));
await browser.close();
const gagal = hasil.filter((h) => h.status === "rejected");
gagal.forEach((g) => console.error("✗", g.reason.message));
process.exit(gagal.length ? 1 : 0);
