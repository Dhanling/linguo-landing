"use client";

// [simulasi-beli-modal-v1] Popup pilih paket + checkout langsung dari katalog
// /akun/simulasi. Daftar paket disinkron dari lib/simulasiPakets (sama dgn
// halaman /simulasi/paket). Alur: pilih paket → isi data → bayar via Xendit.
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, Loader2, Mail, Tag, Sparkles } from "lucide-react";
import { getStudentInfo } from "@/lib/simulations";
import { supabase } from "@/lib/supabase-client";
import { PAKET, PRICE, PROMO, FEATURES, SKILL_META, formatRp, getFreePromo, applyLive, type Paket } from "@/lib/simulasiPakets";
import { useSimTersedia } from "@/lib/useSimTersedia";
import { usePromoMerdeka } from "@/components/PromoMerdeka";
import { useT } from "@/lib/uiLang"; // [ui-lang-switcher-v1]
import { KODE_WA_WAJIB, normalisasiWa } from "@/lib/waPembeli";
import { bacaWaTersimpan } from "@/components/akun/KolomWaPembeli";

const TEAL = "#1A9E9E";
const TEAL_DEEP = "#0F6E56";

export default function SimulasiBeliModal({
  open,
  onClose,
  testType,
  onGranted,
}: {
  open: boolean;
  onClose: () => void;
  testType?: string; // batasi paket ke satu jenis tes (mis. "toefl"); kosong = semua
  onGranted?: () => void; // dipanggil setelah kode promo gratis berhasil diklaim
}) {
  // [sim-ujian-bahasa-v1] "Segera" dihitung dari paket terbit (cadangan: flag statis).
  const live = useSimTersedia();
  const list = applyLive(testType ? PAKET.filter((p) => p.testType === testType) : PAKET, live);

  const t = useT(); // [ui-lang-switcher-v1]
  const [paket, setPaket] = useState<Paket | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [wa, setWa] = useState("");
  const [code, setCode] = useState(""); // kode promo / afiliator
  const [loggedIn, setLoggedIn] = useState(false);
  const [mintaWa, setMintaWa] = useState(false); // [wa-wajib-digital-v1] user login tanpa nomor tersimpan
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const freePromo = getFreePromo(code, paket?.testType); // kode gratis (mis. GRATISIELTS) → klaim tanpa bayar; kode terkunci jenis tes lain = dianggap kode afiliator biasa

  // promo-merdeka-v1 — harga harus sama persis dgn /simulasi/paket & server.
  const { active: promoOn } = usePromoMerdeka();
  const onPromo = (p: Paket) => promoOn && PROMO.productKeys.includes(p.productKey);
  const priceOf = (p: Paket) => (onPromo(p) ? PROMO.price : PRICE);

  // Prefill dari user yang login → email harus cocok saat grant entitlement.
  // Kalau sudah login, data (nama/email/WA) diambil dari profil → tak perlu
  // isi form lagi, langsung ke tombol Bayar.
  useEffect(() => {
    (async () => {
      const info = await getStudentInfo();
      if (!info?.user_id) return;
      setLoggedIn(true);
      if (info.name) setName(info.name);
      if (info.email) setEmail(info.email);
      // [wa-wajib-digital-v1] nomor dicari di profiles LALU students; kosong
      // dua-duanya → kolom WA dimunculkan walau sudah login.
      const waAda = info.whatsapp || (await bacaWaTersimpan(supabase));
      if (waAda) setWa(waAda); else setMintaWa(true);
    })();
  }, []);

  // Reset pilihan tiap kali modal dibuka.
  // [simulasi-2-kartu-tab-v1] Kalau jenis tes ini cuma punya SATU varian yang
  // sudah terbit (mis. IELTS: Academic terbit, General masih "Segera"), langkah
  // "pilih paket" cuma berisi satu tombol yang bisa diklik — jadi langsung
  // lompat ke form checkout.
  useEffect(() => {
    if (!open) return;
    setError(""); setCode("");
    const siapJual = list.filter((p) => !p.soon);
    setPaket(siapJual.length === 1 ? siapJual[0] : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, testType, live]);

  // Klaim kode promo GRATIS (mis. LINGUOHEMAT) → grant akses via endpoint, tanpa Xendit.
  const claimFree = async () => {
    setLoading(true); setError("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) throw new Error(t("Kamu perlu login dulu untuk pakai kode promo."));
      const res = await fetch("/api/simulasi/redeem-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code: code.trim(), test_type: paket!.testType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memakai kode promo");
      onGranted?.();
      onClose();
    } catch (e: any) { setError(e.message); setLoading(false); }
  };

  const checkout = async () => {
    // [wa-wajib-digital-v1] WA WAJIB untuk semua — dulu user login boleh kosong
    // dan lead simulasinya lahir cuma dengan email. Nomor yang sudah tersimpan
    // di profil siswa (tapi tak terbaca di sini) tetap dikenali server; kalau
    // memang belum ada, server menjawab KODE_WA_WAJIB dan kolomnya dimunculkan.
    if (!name.trim() || !email.trim() || (!loggedIn && !wa.trim())) {
      setError("Lengkapi semua field"); return;
    }
    if ((!loggedIn || mintaWa) && !normalisasiWa(wa)) {
      setError("Nomor WhatsApp aktif wajib diisi (contoh: 0812 3456 7890)"); return;
    }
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
      if (data?.code === KODE_WA_WAJIB) setMintaWa(true);
      if (!res.ok) throw new Error(data.error || "Gagal membuat invoice");
      window.location.href = data.invoice_url;
    } catch (e: any) { setError(e.message); setLoading(false); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 backdrop-blur-sm md:items-center"
          onClick={() => !loading && onClose()}>
          <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">

            {/* Header */}
            <div className="px-6 py-5 text-white" style={{ background: `linear-gradient(135deg, ${TEAL_DEEP}, ${TEAL})` }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {paket && (
                    <button onClick={() => !loading && setPaket(null)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                  )}
                  <div>
                    <p className="text-xs text-white/70">{paket ? t("Checkout") : t("Pilih Paket")}</p>
                    <h3 className="text-lg font-bold">{paket ? paket.title : t("Simulasi Tes")}</h3>
                  </div>
                </div>
                <button onClick={() => !loading && onClose()} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">✕</button>
              </div>
              {paket && (
                <p className="mt-2 flex items-baseline gap-2 text-2xl font-extrabold">
                  {onPromo(paket) && (
                    <span className="text-base font-semibold text-white/60 line-through">{formatRp(PRICE)}</span>
                  )}
                  {formatRp(priceOf(paket))}
                </p>
              )}
            </div>

            {/* Body */}
            {!paket ? (
              /* Langkah 1 — pilih paket (sinkron dgn halaman /simulasi/paket) */
              <div className="space-y-3 overflow-y-auto p-5">
                {list.map((p) => (
                  <button
                    key={p.variant}
                    onClick={() => { if (!p.soon) { setPaket(p); setError(""); } }}
                    disabled={p.soon}
                    className={`w-full rounded-2xl bg-slate-50 p-4 text-left transition ${p.soon ? "cursor-not-allowed opacity-70" : "hover:border-gray-200 hover:shadow-md active:scale-[0.99]"}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: p.accent }}>
                          {p.tag}
                        </span>
                        {p.soon && (
                          <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-700">{t("Segera")}</span>
                        )}
                      </div>
                      <span className="flex items-baseline gap-1.5 text-lg font-extrabold text-slate-900">
                        {onPromo(p) && (
                          <span className="text-sm font-semibold text-slate-400 line-through">{formatRp(PRICE)}</span>
                        )}
                        {p.soon ? "" : formatRp(priceOf(p))}
                      </span>
                    </div>
                    <h4 className="mt-2 font-bold text-slate-900">{p.title}</h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {p.skills.map((key) => {
                        const s = SKILL_META[key];
                        const Icon = s.icon;
                        return (
                          <span key={key} className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            <Icon className="h-3 w-3" style={{ color: p.accent }} /> {p.skillLabel?.[key] ?? s.label}
                          </span>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[11px] font-medium" style={{ color: p.accent }}>
                      {p.soon ? t("Masih dalam pengembangan — segera hadir.") : p.covers}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              /* Langkah 2 — data pembeli + bayar */
              <div className="space-y-4 overflow-y-auto p-6">
                <ul className="space-y-1.5">
                  <li className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: paket.accent }} /> {paket.skills.length} {t("bagian sesuai format tes asli")}
                  </li>
                  {FEATURES.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: paket.accent }} /> {t(f)}
                    </li>
                  ))}
                </ul>
                {loggedIn ? (
                  /* Sudah login → tak perlu isi ulang. Tampilkan akun tujuan akses. */
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white" style={{ background: TEAL }}>
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{name || email}</p>
                      <p className="truncate text-xs text-slate-500">{t("Akses terbuka di")} {email}</p>
                    </div>
                  </div>
                ) : null}
                {loggedIn && mintaWa && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-500">{t("Nomor WhatsApp aktif")} *</label>
                    <input type="tel" inputMode="tel" value={wa} onChange={(e) => setWa(e.target.value)} placeholder="0812 3456 7890" disabled={loading}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-300 disabled:opacity-50" />
                  </div>
                )}
                {loggedIn ? null : (
                  <>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-500">{t("Nama Lengkap")}</label>
                      <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Nama")} disabled={loading}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-300 disabled:opacity-50" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-500">{t("Email")} <span className="font-normal text-slate-400">({t("dipakai untuk akses")})</span></label>
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" disabled={loading}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-300 disabled:opacity-50" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-500">WhatsApp</label>
                      <input type="tel" value={wa} onChange={(e) => setWa(e.target.value)} placeholder="0821..." disabled={loading}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-300 disabled:opacity-50" />
                    </div>
                  </>
                )}
                {/* Kode promo / afiliator */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-500">
                    {t("Kode Promo / Afiliator")} <span className="font-normal text-slate-400">({t("opsional")})</span>
                  </label>
                  <div className="relative">
                    <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("Masukkan kode")} disabled={loading}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm uppercase placeholder:normal-case outline-none focus:border-slate-300 disabled:opacity-50" />
                  </div>
                  {freePromo && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                      <Sparkles className="h-3.5 w-3.5" /> {t("Kode")} {freePromo.code}: {freePromo.label} — {t("gratis, tanpa bayar!")}
                    </p>
                  )}
                </div>
                {error && <p className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-500">{error}</p>}
                {freePromo ? (
                  <button onClick={claimFree} disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg disabled:opacity-60"
                    style={{ background: "#059669" }}>
                    {loading ? (<><Loader2 className="h-4 w-4 animate-spin" /> {t("Mengaktifkan...")}</>) : (<><Sparkles className="h-4 w-4" /> {t("Klaim Akses Gratis")}</>)}
                  </button>
                ) : (
                  <button onClick={checkout} disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg disabled:opacity-60"
                    style={{ background: TEAL }}>
                    {loading ? (<><Loader2 className="h-4 w-4 animate-spin" /> {t("Memproses...")}</>) : `${t("Bayar")} ${formatRp(priceOf(paket))}`}
                  </button>
                )}
                <p className="text-center text-[11px] text-slate-400">
                  {freePromo ? t("Akses gratis dibatasi sesuai ketentuan kode promo.") : t("Pembayaran aman via Xendit: QRIS, GoPay, OVO, Dana, ShopeePay, Transfer Bank")}
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
