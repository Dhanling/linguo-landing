"use client";
// [holiday-program-v1] Kelas grup English anak selama libur sekolah.
// Angka & tanggal dari src/lib/holidayProgram.ts. Pendaftaran via WA CS
// (CS buat invoice manual) — tidak lewat batch Reguler karena format 4x/minggu.
import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Check, CalendarDays, Clock, Users, Video, Award, FileText, MessageCircle } from "lucide-react";
import TautanLegal from "@/components/TautanLegal";
import { HOLIDAY, holidayIsEarly, holidayPrice, rp } from "@/lib/holidayProgram";

const WA = "https://wa.me/6282116859493";
const waMsg = (msg: string) => `${WA}?text=${encodeURIComponent(msg)}`;
const daftarMsg = (kelas?: string) =>
  `Halo, saya mau daftar Holiday Program English Kids${kelas ? ` kelas ${kelas}` : ""} untuk anak saya.\nNama anak:\nUsia:\nJumlah anak yang ikut:`;

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

const INCLUDES = [
  { icon: Video, title: "12 sesi live", desc: `${HOLIDAY.durationMin} menit via Zoom, ${HOLIDAY.days} selama 3 minggu.` },
  { icon: Users, title: `Maks. ${HOLIDAY.maxKids} anak per kelas`, desc: "Kelas kecil, jadi setiap anak sering dapat giliran bicara." },
  { icon: MessageCircle, title: "Fokus speaking", desc: "Games, roleplay, show & tell, dan lagu agar anak berani ngomong English." },
  { icon: FileText, title: "Materi & catatan pengajar", desc: "Materi digital tiap sesi dan catatan perkembangan anak dari pengajar di akhir program." },
  { icon: Award, title: "Pengajar ramah anak", desc: "Pengajar Linguo yang terbiasa mengajar anak, sabar, dan bikin kelas hidup." },
  { icon: CalendarDays, title: "Pas libur sekolah", desc: `${HOLIDAY.startLabel} sampai ${HOLIDAY.endLabel}.` },
];

const WEEKS = [
  { w: "Minggu 1", t: "All About Me", d: "Perkenalan, keluarga, hobi, dan benda di sekitar rumah." },
  { w: "Minggu 2", t: "Holiday Fun", d: "Liburan, makanan favorit, cuaca, dan bercerita tentang hari ini." },
  { w: "Minggu 3", t: "Show Time", d: "Roleplay belanja & bertanya arah, lalu mini presentasi di sesi terakhir." },
];

export default function HolidayProgramPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const early = holidayIsEarly();
  const price = holidayPrice();
  const sibling = Math.round((price * (100 - HOLIDAY.siblingDiscountPct)) / 100);

  const FAQ = [
    { q: "Anak saya belum bisa English sama sekali, bisa ikut?", a: "Bisa. Kelas dimulai dari dasar, dan anak dikelompokkan sesuai usia supaya materinya pas." },
    { q: "Kalau peserta belum cukup, kelasnya tetap jalan?", a: `Kelas jalan minimal ${HOLIDAY.minKids} anak. Kalau sampai ${HOLIDAY.regCloseLabel} belum terpenuhi, orang tua bisa pindah ke Kelas Kids Semi-Private/Private (tambah selisih biaya) atau refund penuh.` },
    { q: "Kakak-adik ikut bareng, ada diskon?", a: `Ada. Diskon saudara ${HOLIDAY.siblingDiscountPct}% per anak, jadi ${rp(sibling)}/anak.` },
    { q: "Kalau anak berhalangan satu sesi?", a: "Karena kelas grup, sesi tetap berjalan. Materi dan ringkasan sesi tetap dikirim supaya anak bisa mengejar." },
    { q: "Perlu didampingi orang tua?", a: "Untuk usia 6–7 tahun sebaiknya didampingi di 1–2 sesi pertama untuk membantu teknis Zoom. Setelah itu biasanya anak bisa mandiri." },
    { q: "Bayarnya bagaimana?", a: "Daftar lewat WhatsApp, admin akan kirim link pembayaran (transfer bank, e-wallet, atau QRIS). Kursi terkunci setelah pembayaran." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <nav className="bg-[#1A9E9E] sticky top-[var(--promo-bar-h,0px)] z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image src="/images/logo-white.png" alt="Linguo" width={136} height={48} priority className="h-8 sm:h-12 w-auto object-contain" />
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/kelas-anak" className="text-white/80 hover:text-white text-sm font-medium hidden sm:block">Kelas Kids</Link>
            <a href={waMsg(daftarMsg())} target="_blank" rel="noopener"
              className="bg-[#fbbf24] hover:bg-[#f59e0b] text-slate-900 font-bold px-5 py-2.5 rounded-full text-sm transition-all active:scale-95">
              Daftar Sekarang
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FF8700] via-[#f97316] to-[#ea580c] text-white py-16 sm:py-24">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-5xl mx-auto px-6 grid md:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-block bg-white/20 text-sm font-semibold px-4 py-1.5 rounded-full mb-5 border border-white/30">
              Holiday Program · Anak 6–12 tahun
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">
              Liburan Seru,<br />Pulang Berani Ngomong English!
            </h1>
            <p className="text-lg text-white/90 mb-6 leading-relaxed">
              {HOLIDAY.sessions} sesi live via Zoom, {HOLIDAY.days} selama 3 minggu libur sekolah.
              Kelas kecil maksimal {HOLIDAY.maxKids} anak, fokus speaking.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/90 mb-8">
              <span className="flex items-center gap-1.5"><CalendarDays className="w-4 h-4" /> 21 Des – 7 Jan</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {HOLIDAY.durationMin} menit/sesi</span>
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {HOLIDAY.minKids}–{HOLIDAY.maxKids} anak/kelas</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href={waMsg(daftarMsg())} target="_blank" rel="noopener"
                className="bg-white hover:bg-orange-50 text-[#ea580c] font-bold px-8 py-4 rounded-full text-base text-center transition-all active:scale-95 shadow-lg">
                Daftar via WhatsApp →
              </a>
              <a href="#kelas" onClick={(e) => { e.preventDefault(); document.getElementById("kelas")?.scrollIntoView({ behavior: "smooth" }); }}
                className="border-2 border-white/50 hover:bg-white/10 text-white font-semibold px-8 py-4 rounded-full text-base text-center transition-all">
                Lihat Jadwal & Harga
              </a>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white rounded-3xl p-6 shadow-2xl">
            <Image src="/images/programs/brush/kids.webp" alt="Anak belajar English online via Zoom" width={480} height={360} className="w-full h-auto" />
          </motion.div>
        </div>
      </section>

      {/* Includes */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <p className="text-xs font-bold text-[#FF8700] uppercase tracking-widest mb-2">Yang didapat</p>
            <h2 className="text-3xl font-bold text-slate-900">Belajar serius, tetap terasa liburan</h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {INCLUDES.map((b) => (
              <div key={b.title} className="rounded-2xl border border-slate-200 p-5">
                <b.icon className="w-6 h-6 text-[#1A9E9E] mb-3" />
                <h3 className="font-bold text-slate-900 mb-1">{b.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kelas & harga */}
      <section id="kelas" className="py-16 bg-slate-50">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <p className="text-xs font-bold text-[#FF8700] uppercase tracking-widest mb-2">Jadwal & biaya</p>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Dua kelas, dikelompokkan per usia</h2>
            <p className="text-slate-500">{HOLIDAY.days} · {HOLIDAY.startLabel} – {HOLIDAY.endLabel}</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 gap-6">
            {HOLIDAY.classes.map((c) => (
              <div key={c.key} className="bg-white rounded-3xl border-2 border-orange-200 overflow-hidden">
                <div className="bg-gradient-to-r from-[#FF8700] to-[#f97316] text-white p-5">
                  <h3 className="text-2xl font-bold">English {c.name}</h3>
                  <p className="text-white/90 text-sm mt-1">Usia {c.age}</p>
                </div>
                <div className="p-5">
                  <ul className="space-y-2 text-sm text-slate-600 mb-5">
                    <li className="flex gap-2"><Check className="w-4 h-4 text-[#1A9E9E] mt-0.5 shrink-0" />{HOLIDAY.days}, {c.time}</li>
                    <li className="flex gap-2"><Check className="w-4 h-4 text-[#1A9E9E] mt-0.5 shrink-0" />{HOLIDAY.sessions} sesi × {HOLIDAY.durationMin} menit</li>
                    <li className="flex gap-2"><Check className="w-4 h-4 text-[#1A9E9E] mt-0.5 shrink-0" />{HOLIDAY.minKids}–{HOLIDAY.maxKids} anak per kelas</li>
                  </ul>
                  <div className="border-t border-slate-100 pt-4">
                    {early && <p className="text-xs text-slate-400 line-through">{rp(HOLIDAY.priceNormal)}</p>}
                    <div className="flex items-baseline gap-1 mb-1">
                      <span className="text-3xl font-bold text-[#ea580c]">{rp(price)}</span>
                      <span className="text-slate-400 text-sm">/anak · 12 sesi</span>
                    </div>
                    {early && <p className="text-xs font-semibold text-[#1A9E9E] mb-4">Early bird s.d. {HOLIDAY.earlyUntilLabel}</p>}
                    <a href={waMsg(daftarMsg(`${c.name} (${c.age})`))} target="_blank" rel="noopener"
                      className="mt-3 block w-full bg-[#1A9E9E] hover:bg-[#178888] text-white text-center font-bold py-3.5 rounded-full transition-all active:scale-95">
                      Daftar Kelas {c.name}
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-slate-500 mt-6">
            Kakak-adik ikut bareng: diskon {HOLIDAY.siblingDiscountPct}% per anak ({rp(sibling)}/anak).
            Pendaftaran ditutup {HOLIDAY.regCloseLabel} atau saat kelas penuh.
          </p>
        </div>
      </section>

      {/* Alur materi */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <p className="text-xs font-bold text-[#FF8700] uppercase tracking-widest mb-2">Alur 3 minggu</p>
            <h2 className="text-3xl font-bold text-slate-900">Dari kenalan sampai tampil</h2>
          </motion.div>
          <div className="grid sm:grid-cols-3 gap-5">
            {WEEKS.map((w) => (
              <div key={w.w} className="rounded-2xl bg-orange-50 border border-orange-100 p-5">
                <p className="text-xs font-bold text-[#ea580c] uppercase tracking-wider">{w.w}</p>
                <h3 className="font-bold text-slate-900 mt-1 mb-2">{w.t}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{w.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-8">Pertanyaan orang tua</h2>
          <div className="space-y-3">
            {FAQ.map((f, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50">
                  <span className="font-medium text-sm text-slate-800">{f.q}</span>
                  <span className={`text-[#1A9E9E] text-lg shrink-0 transition-transform ${openFaq === i ? "rotate-45" : ""}`}>+</span>
                </button>
                {openFaq === i && <p className="px-5 pb-4 text-sm text-slate-500 leading-relaxed">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-[#1A9E9E] to-[#168f8f] text-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-3">Kursi terbatas, maksimal {HOLIDAY.maxKids} anak per kelas</h2>
          <p className="text-white/80 mb-7">Amankan tempat anak sebelum libur sekolah dimulai.</p>
          <a href={waMsg(daftarMsg())} target="_blank" rel="noopener"
            className="inline-block bg-[#fbbf24] hover:bg-[#f59e0b] text-slate-900 font-bold px-8 py-4 rounded-full transition-all active:scale-95">
            Daftar via WhatsApp →
          </a>
          <p className="text-white/60 text-sm mt-5">Atau hubungi 0821-1685-9493</p>
        </div>
      </section>

      <footer className="py-8 bg-slate-900 text-center">
        <Link href="/">
          <Image src="/images/logo-white.png" alt="Linguo" width={90} height={32} className="h-8 w-auto mx-auto mb-3 opacity-60" />
        </Link>
        <TautanLegal className="mb-3 px-4 text-slate-400 text-xs" />
        <p className="text-slate-500 text-xs">© {new Date().getFullYear()} Linguo.id — All rights reserved.</p>
      </footer>
    </div>
  );
}
