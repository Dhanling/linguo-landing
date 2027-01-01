"use client";

// simulasi-paywall-v1 — halaman pilih paket Simulasi Tes (TOEFL / IELTS / PTE /
// HSK / JLPT / TOPIK / Goethe / TOCFL / DELF / DELE @ 79k).
// Checkout via /api/create-invoice (productKey simulasi-<test_type>) →
// Xendit invoice. Setelah PAID, webhook grant simulation_entitlements (by email).
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Sparkles, Check, Loader2, Tag, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase-client";
import { PAKET, PRICE, PROMO, FEATURES, SKILL_META, TEST_GROUPS, formatRp, getFreePromo, paketsFor, defaultVariantFor, applyLive, testTypeLive, type Variant } from "@/lib/simulasiPakets";
import { useSimTersedia } from "@/lib/useSimTersedia";
import { PromoMerdekaRibbon, usePromoMerdeka } from "@/components/PromoMerdeka";
import { fetchMyEntitlements, getSimAttemptStatus, type TestType } from "@/lib/simulations";

const TEAL = "#1A9E9E";
const TEAL_DEEP = "#0F6E56";

export default function SimulasiPaketPage() {
  const [open, setOpen] = useState(false);
  const [paket, setPaket] = useState<(typeof PAKET)[number] | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [wa, setWa] = useState("");
  const [code, setCode] = useState(""); // kode promo / afiliator
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // [simulasi-2-kartu-tab-v1] varian yang sedang dibuka per jenis tes.
  // [sim-ujian-bahasa-v1] "Segera" otomatis dari daftar paket terbit (null = cadangan statis).
  const live = useSimTersedia();
  const [varian, setVarian] = useState<Record<string, Variant>>({});
  const variantOf = (testType: string) => varian[testType] ?? defaultVariantFor(testType, live);
  // Jenis tes yang semua levelnya belum terbit tidak dipajang sama sekali.
  const groups = TEST_GROUPS.filter((g) => testTypeLive(g.testType, live));

  const freePromo = getFreePromo(code, paket?.testType); // kode gratis (mis. GRATISIELTS) → klaim tanpa bayar; kode terkunci jenis tes lain = dianggap kode afiliator biasa

  // ── promo-merdeka-v1 ──────────────────────────────────────────────────────
  // Tanpa kode promo: harga turun otomatis selama jendela waktunya buka. Nominal
  // yang MENGIKAT tetap dihitung ulang di server (api/create-invoice) — angka di
  // sini murni tampilan.
  const { active: promoOn } = usePromoMerdeka();
  const onPromo = (p: { productKey: string }) =>
    promoOn && PROMO.productKeys.includes(p.productKey);
  const priceOf = (p: { productKey: string }) => (onPromo(p) ? PROMO.price : PRICE);
  // Paket yang SUDAH dimiliki user login — tombolnya diganti "Kerjakan di Dashboard".
  // Tanpa ini siswa yang habis bayar balik ke halaman ini dan mengira harus beli lagi.
  const [owned, setOwned] = useState<TestType[]>([]);

  // Prefill dari user yang sudah login → kurangi salah email (entitlement match by email).
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) setEmail(user.email);
      const fn = (user?.user_metadata?.full_name as string) || "";
      if (fn) setName(fn);
      try {
        // [simulasi-batas-3x-v1] Jatah 3x habis → boleh beli lagi, jadi tak dianggap "sudah dimiliki".
        const milik = await fetchMyEntitlements();
        const jatah = await Promise.all(milik.map(getSimAttemptStatus));
        setOwned(milik.filter((_, i) => !jatah[i]?.blocked));
      } catch { /* gagal cek ≠ belum punya — biarkan tombol Beli */ }
    })();
  }, []);

  const openCheckout = (p: (typeof PAKET)[number]) => {
    setPaket(p);
    setError("");
    setCode("");
    setOpen(true);
  };

  // Klaim kode promo GRATIS (mis. LINGUOHEMAT) → grant akses via endpoint, tanpa Xendit.
  const claimFree = async () => {
    setLoading(true); setError("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) throw new Error("Login dulu di /akun untuk pakai kode gratis ini.");
      const res = await fetch("/api/simulasi/redeem-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code: code.trim(), test_type: paket!.testType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memakai kode promo");
      window.location.href = "/akun?menu=simulasi";
    } catch (e: any) { setError(e.message); setLoading(false); }
  };

  const checkout = async () => {
    if (!name.trim() || !email.trim() || !wa.trim()) { setError("Lengkapi semua field"); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(), email: email.trim(), wa_number: wa.trim(),
          program: "simulasi", level: paket!.testType, productKey: paket!.productKey,
          variant: paket!.variant,
          // kode afiliator (non-gratis) → atribusi komisi di server
          ref_code: code.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat invoice");
      window.location.href = data.invoice_url;
    } catch (e: any) { setError(e.message); setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Top bar */}
      <header className="sticky top-[var(--promo-bar-h,0px)] z-40 border-b border-slate-100 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 h-16">
          <div className="flex items-center gap-3">
            <Link href="/simulasi" className="flex items-center gap-2 font-bold text-slate-800 hover:text-teal-600">
              <ArrowLeft className="h-4 w-4" /> Simulasi
            </Link>
            <span className="text-slate-300">/</span>
            <Link href="/" className="text-sm font-medium text-slate-500 hover:text-teal-600">Beranda</Link>
          </div>
          <a href="https://wa.me/6282116859493" target="_blank" className="text-sm font-medium text-teal-600">Butuh bantuan?</a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${TEAL_DEEP}, ${TEAL})` }}>
        <div className="mx-auto max-w-5xl px-5 py-14 text-center text-white sm:py-20">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold backdrop-blur">
            <Sparkles className="h-4 w-4" /> Feedback Lengkap
          </span>
          <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">Pilih Paket Simulasi</h1>
          <p className="mx-auto mt-3 max-w-xl text-white/85">
            Latihan tes lengkap 4 skill dengan penilaian instan + feedback. Pilih jenis tes yang ingin kamu kuasai.
          </p>
          <div className="mt-5">
            <PromoMerdekaRibbon tone="dark" />
          </div>
        </div>
      </section>

      {/* [simulasi-2-kartu-tab-v1] Satu kartu per JENIS tes; varian (ITP/iBT,
          Academic/General) dipilih lewat tab di dalam kartu. Dulu 4 kartu
          sejajar — dua di antaranya "Segera Hadir", jadi halaman terasa penuh
          barang yang tak bisa dibeli.
          `relative z-10` wajib: section Hero di atas pakai position:relative,
          jadi tanpa ini kartu (yang ditarik naik -mt-10) ketutupan hero. */}
      <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-5 pb-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => {
            const varian = applyLive(paketsFor(g.testType), live);
            const p = varian.find((v) => v.variant === variantOf(g.testType)) ?? varian[0];
            const punya = owned.includes(g.testType as TestType);
            return (
            <div key={g.testType} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
              {/* Tab varian */}
              <div className="flex flex-wrap gap-1 rounded-2xl bg-slate-100 p-1">
                {varian.map((v) => {
                  const aktif = v.variant === p.variant;
                  return (
                    <button
                      key={v.variant}
                      type="button"
                      onClick={() => setVarian((m) => ({ ...m, [g.testType]: v.variant }))}
                      className={`flex min-w-[3.25rem] flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition ${aktif ? "bg-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                      style={aktif ? { color: v.accent } : undefined}
                    >
                      {v.tabLabel}
                      {v.soon && (varian.length > 3
                        ? <span className="h-1.5 w-1.5 rounded-full bg-amber-400" title="Segera" />
                        : <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">Segera</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: p.accent }}>
                  {p.tag}
                </span>
                {p.soon && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                    Segera
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-xl font-bold text-slate-900">{p.title}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {p.skills.map((key) => {
                  const sk = SKILL_META[key];
                  const Icon = sk.icon;
                  return (
                    <span key={key} className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
                      <Icon className="h-3.5 w-3.5" style={{ color: p.accent }} /> {p.skillLabel?.[key] ?? sk.label}
                    </span>
                  );
                })}
              </div>
              <ul className="mt-5 space-y-2">
                <li className="flex items-start gap-2 text-sm text-slate-600">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: p.accent }} /> {p.skills.length} bagian sesuai format tes asli
                </li>
                {FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: p.accent }} /> {f}
                  </li>
                ))}
              </ul>
              {/* promo-merdeka-v1: harga normal jadi coret selama promo buka */}
              {onPromo(p) && (
                <span className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                  🇮🇩 {PROMO.badge} · {PROMO.periodLabel}
                </span>
              )}
              <div className={`flex items-baseline gap-2 ${onPromo(p) ? "mt-2" : "mt-6"}`}>
                {onPromo(p) && (
                  <span className="text-lg font-semibold text-slate-400 line-through">{formatRp(PRICE)}</span>
                )}
                <span className="text-3xl font-extrabold text-slate-900">{formatRp(priceOf(p))}</span>
                <span className="text-sm text-slate-400">/ sekali bayar</span>
              </div>
              <p className="mt-1.5 text-xs font-medium" style={{ color: p.accent }}>{p.covers}</p>
              {/* Tombol menyusul di bawah kartu (mt-auto) supaya dua kartu tetap
                  sejajar walau daftar skill-nya beda panjang. */}
              <div className="mt-auto pt-4">
                {punya ? (
                  <Link href="/akun?menu=simulasi"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white transition active:scale-95"
                    style={{ background: "#059669" }}>
                    <CheckCircle2 className="h-4 w-4" /> Sudah Dimiliki — Kerjakan
                  </Link>
                ) : p.soon ? (
                  <>
                    <button disabled
                      className="w-full cursor-not-allowed rounded-2xl bg-slate-200 py-3.5 text-sm font-bold text-slate-500">
                      Segera Hadir
                    </button>
                    {/* Varian lain di jenis tes yang sama sudah bisa dibeli, dan
                        sekali bayar mencakup dua-duanya — jangan biarkan tab
                        "Segera" terlihat seperti jalan buntu. */}
                    {varian.some((v) => !v.soon) && (
                      <button
                        type="button"
                        onClick={() => setVarian((m) => ({ ...m, [g.testType]: defaultVariantFor(g.testType, live) }))}
                        className="mt-2 w-full text-xs font-semibold text-slate-500 underline-offset-2 hover:underline">
                        Beli {varian.find((v) => !v.soon)!.short} dulu — level {g.label} lainnya ikut terbuka begitu terbit
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    onClick={() => openCheckout(p)}
                    className="w-full rounded-2xl py-3.5 text-sm font-bold text-white transition active:scale-95"
                    style={{ background: p.accent }}>
                    Beli {p.short}
                  </button>
                )}
              </div>
            </div>
            );
          })}
        </div>
        <p className="mx-auto mt-8 max-w-xl text-center text-xs text-slate-400">
          Setelah pembayaran, akses simulasi otomatis terbuka di dashboard. Gunakan email yang sama
          saat login agar aksesnya cocok. Butuh bimbingan intensif?{" "}
          <Link href="/jadwal-kelas-reguler?tab=etp" className="font-semibold text-teal-600">Lihat kelas IELTS/TOEFL</Link>{" "}
          atau <Link href="/persiapan-tes" className="font-semibold text-teal-600">persiapan HSK/JLPT/TOPIK/Goethe</Link>.
        </p>
      </section>

      {/* Checkout modal */}
      <AnimatePresence>
        {open && paket && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 backdrop-blur-sm md:items-center"
            onClick={() => !loading && setOpen(false)}>
            <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
              <div className="px-6 py-5 text-white" style={{ background: `linear-gradient(135deg, ${TEAL_DEEP}, ${TEAL})` }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/70">Checkout</p>
                    <h3 className="text-lg font-bold">{paket.title}</h3>
                  </div>
                  <button onClick={() => !loading && setOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">✕</button>
                </div>
                <p className="mt-2 flex items-baseline gap-2 text-2xl font-extrabold">
                  {onPromo(paket) && (
                    <span className="text-base font-semibold text-white/60 line-through">{formatRp(PRICE)}</span>
                  )}
                  {formatRp(priceOf(paket))}
                </p>
              </div>
              <div className="space-y-4 p-6">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-500">Nama Lengkap</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama" disabled={loading}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-500">Email <span className="font-normal text-slate-400">(dipakai untuk akses)</span></label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" disabled={loading}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-500">WhatsApp</label>
                  <input type="tel" value={wa} onChange={(e) => setWa(e.target.value)} placeholder="0821..." disabled={loading}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50" />
                </div>
                {/* Kode promo / afiliator */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-500">
                    Kode Promo / Afiliator <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <div className="relative">
                    <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Masukkan kode" disabled={loading}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm uppercase placeholder:normal-case focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50" />
                  </div>
                  {freePromo && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                      <Sparkles className="h-3.5 w-3.5" /> Kode {freePromo.code}: {freePromo.label} — gratis, tanpa bayar!
                    </p>
                  )}
                </div>
                {error && <p className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-500">{error}</p>}
                {freePromo ? (
                  <button onClick={claimFree} disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg disabled:opacity-60"
                    style={{ background: "#059669" }}>
                    {loading ? (<><Loader2 className="h-4 w-4 animate-spin" /> Mengaktifkan...</>) : (<><Sparkles className="h-4 w-4" /> Klaim Akses Gratis</>)}
                  </button>
                ) : (
                  <button onClick={checkout} disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg disabled:opacity-60"
                    style={{ background: TEAL }}>
                    {loading ? (<><Loader2 className="h-4 w-4 animate-spin" /> Memproses...</>) : `Bayar ${formatRp(priceOf(paket))}`}
                  </button>
                )}
                <p className="text-center text-[11px] text-slate-400">
                  {freePromo ? "Akses gratis dibatasi sesuai ketentuan kode promo." : "Pembayaran aman via Xendit: QRIS, GoPay, OVO, Dana, ShopeePay, Transfer Bank"}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
