"use client";

import { useEffect, useState } from "react";
import { CreditCard, Mail, Sparkles, X } from "lucide-react";
import InfoIsiElearning from "@/components/InfoIsiElearning";
import { normalisasiWa } from "@/lib/waPembeli";
import {
  DISKON_AFILIATOR_EBOOK,
  HARGA_PROMO_AFILIATOR_ELEARNING,
  hargaDiskonEbookAfiliator,
  promoAfiliatorElearningAktif,
  tierPromoAfiliator,
} from "@/lib/elearningPromoAfiliator";

interface PricingTier {
  id: string;
  price: number;
  duration_days: number | null;
  display_label: string;
}

/* [ebook-paket-lengkap-v1] Paket Lengkap A1–B2 (lihat lib/bundelEbook.ts). */
export interface PaketLengkapTawaran {
  items: { level: string; productId: string; pricingId: string; price: number }[];
  normal: number;
  total: number;
}

interface Props {
  paketLengkap?: PaketLengkapTawaran | null;
  product: {
    id: string;
    title: string;
    type: "ebook" | "elearning";
  };
  pricingTiers: PricingTier[];
  /** [elearning-bukan-ebook-v1] e-book A1 bahasa yang sama (khusus E-Learning). */
  ebookSlug?: string | null;
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID").format(n);
}

export default function CheckoutSection({ product, pricingTiers, paketLengkap = null, ebookSlug = null }: Props) {
  const [selectedTier, setSelectedTier] = useState<PricingTier | null>(
    pricingTiers[0] ?? null
  );
  // [ebook-paket-lengkap-v1] true = yang dibeli Paket Lengkap, bukan tier modul ini
  const [pilihPaket, setPilihPaket] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  // referral-code-field-v1 — optional kode referral; default KOSONG (input manual).
  // Affiliate tetap ke-track lewat cookie linguo_ref / ?ref= saat submit (lihat bawah).
  const [refCode, setRefCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  // [elearning-promo-afiliator-v1] E-Learning 6 bulan + kode afiliator sah → Rp29.000.
  // Pratinjau saja; harga ditagih dihitung ulang server (/api/create-cart-invoice).
  const [cookieRef, setCookieRef] = useState("");
  const [promoOk, setPromoOk] = useState(false);
  // [ebook-diskon-afiliator-v1] Kode afiliator/Lingfluencer aktif (tanpa syarat tanggal) → e-book potong Rp10rb.
  const [kodeSah, setKodeSah] = useState(false);
  useEffect(() => {
    const mentah = ("; " + document.cookie).split("; linguo_ref=")[1]?.split(";")[0] ?? "";
    try { setCookieRef(decodeURIComponent(mentah)); } catch { setCookieRef(mentah); }
  }, []);
  const kodeAktif = refCode.trim() || cookieRef;
  useEffect(() => {
    const cek = product.type === "ebook" || (product.type === "elearning" && promoAfiliatorElearningAktif());
    if (!cek || kodeAktif.length < 3) {
      setPromoOk(false);
      setKodeSah(false);
      return;
    }
    let batal = false;
    const t = setTimeout(() => {
      fetch(`/api/elearning-promo?code=${encodeURIComponent(kodeAktif)}`)
        .then((r) => r.json())
        .then((j) => { if (!batal) { setPromoOk(product.type === "elearning" && !!j.ok); setKodeSah(!!(j.sah ?? j.ok)); } })
        .catch(() => { if (!batal) { setPromoOk(false); setKodeSah(false); } });
    }, 400);
    return () => { batal = true; clearTimeout(t); };
  }, [kodeAktif, product.type]);
  const hargaTier = (t: PricingTier) =>
    promoOk && tierPromoAfiliator(product.type, t.duration_days) && t.price > HARGA_PROMO_AFILIATOR_ELEARNING
      ? HARGA_PROMO_AFILIATOR_ELEARNING
      : hargaDiskonEbookAfiliator(product.type, kodeSah, t.price) ?? t.price;
  const diskonEbookOk = product.type === "ebook" && kodeSah;

  if (!selectedTier) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-700 text-sm">
        Produk ini belum tersedia untuk dibeli. Cek balik nanti ya!
      </div>
    );
  }

  const hargaDipilih = pilihPaket && paketLengkap ? paketLengkap.total : hargaTier(selectedTier);
  const labelDipilih = pilihPaket && paketLengkap ? "Selamanya · A1–B2" : selectedTier.display_label;

  const infoElearning = product.type === "elearning" ? (
    <InfoIsiElearning
      bahasa={/E-Learning Bahasa ([^—]+)/i.exec(product.title)?.[1].replace(/\s*Linguo\s*$/i, "").trim()}
      ebookSlug={ebookSlug}
    />
  ) : null;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.name || !form.email) {
      setError("Nama dan email wajib diisi");
      return;
    }
    // [wa-wajib-digital-v1] WA dulu "opsional" → pembelinya tak bisa di-follow-up.
    const waPembeli = normalisasiWa(form.phone);
    if (!waPembeli) {
      setError("Nomor WhatsApp aktif wajib diisi (contoh: 0812 3456 7890)");
      return;
    }

    if (!selectedTier) return;

    setSubmitting(true);

    const refKiriman = kodeAktif || null;

    // [ebook-paket-lengkap-v1] Paket = keranjang 4 modul lewat jalur tamu
    // /api/create-cart-invoice; server yang menerapkan harga paketnya (dan
    // membuang modul yang ternyata sudah dimiliki email ini).
    // [elearning-promo-afiliator-v1] E-Learning juga lewat keranjang: hanya route
    // itu yang menerapkan harga promo kode afiliator.
    const itemsKeranjang =
      pilihPaket && paketLengkap
        ? paketLengkap.items.map((x) => ({ productId: x.productId, pricingId: x.pricingId }))
        : product.type === "elearning" || diskonEbookOk
          ? [{ productId: product.id, pricingId: selectedTier.id }]
          : null;
    if (itemsKeranjang) {
      try {
        const res = await fetch("/api/create-cart-invoice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            buyer_email: form.email,
            buyer_name: form.name,
            buyer_phone: waPembeli,
            referral_code: refKiriman,
            items: itemsKeranjang,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.invoice_url) throw new Error(data.error ?? "Gagal bikin invoice");
        window.location.href = data.invoice_url;
      } catch (err: any) {
        setError(err.message ?? "Terjadi kesalahan");
        setSubmitting(false);
      }
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/xendit-create-digital-invoice`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            pricing_id: selectedTier.id,
            // referral-code-field-v1 — manual input menang; fallback ke linguo_ref cookie (affiliate-ref-capture-v1)
            referral_code: refKiriman,
            buyer_email: form.email,
            buyer_name: form.name,
            buyer_phone: waPembeli,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.invoice_url) {
        throw new Error(data.error ?? "Gagal bikin invoice");
      }

      // Redirect ke Xendit checkout
      window.location.href = data.invoice_url;
    } catch (err: any) {
      setError(err.message ?? "Terjadi kesalahan");
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Pricing tier selector */}
      {/* [toko-produk-compact-v1] Tinggi tiap blok di bawah dipangkas supaya
          harga + tombol beli + tombol cicip muat satu layar bersama sampulnya.
          Yang dikurangi cuma padding & ukuran huruf — tak satu pun keterangan
          dihilangkan. */}
      {pricingTiers.length > 1 && (
        <div className="mb-3 space-y-1.5">
          <label className="text-[13px] font-medium text-gray-700">Pilih Durasi Akses</label>
          <div className="grid grid-cols-3 gap-2">
            {pricingTiers.map((tier) => (
              <button
                key={tier.id}
                onClick={() => { setSelectedTier(tier); setPilihPaket(false); }}
                className={`rounded-xl border-2 px-2 py-2 text-center transition-all ${
                  !pilihPaket && selectedTier?.id === tier.id
                    ? "border-teal-500 bg-teal-50"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="text-[11px] text-gray-500">{tier.display_label}</div>
                <div className="text-[13px] font-semibold text-gray-900">
                  {hargaTier(tier) < tier.price && (
                    <span className="block text-[10px] font-normal text-gray-400 line-through">Rp {formatRupiah(tier.price)}</span>
                  )}
                  Rp {formatRupiah(hargaTier(tier))}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* [ebook-paket-lengkap-v1] Paket Lengkap A1–B2 — juga jangkar harga:
          di sebelahnya, Selamanya satu modul terbaca wajar. */}
      {paketLengkap && (
        <button
          type="button"
          onClick={() => setPilihPaket((v) => !v)}
          aria-pressed={pilihPaket}
          className={`mb-3 flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition-all ${
            pilihPaket ? "border-teal-500 bg-teal-50" : "border-dashed border-teal-300 bg-white hover:border-teal-400"
          }`}
        >
          <Sparkles className="h-5 w-5 shrink-0 text-teal-600" strokeWidth={2} aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-gray-900">Paket Lengkap A1–B2</span>
            <span className="block text-[11px] text-gray-500">
              4 modul ({paketLengkap.items.map((x) => x.level).join(", ")}) · akses Selamanya · hemat{" "}
              {Math.round((1 - paketLengkap.total / paketLengkap.normal) * 100)}%
            </span>
          </span>
          <span className="shrink-0 text-right leading-tight">
            <span className="block text-[11px] text-gray-400 line-through">Rp {formatRupiah(paketLengkap.normal)}</span>
            <span className="block text-[14px] font-bold text-teal-700">Rp {formatRupiah(paketLengkap.total)}</span>
          </span>
        </button>
      )}

      {infoElearning && <div className="mb-3">{infoElearning}</div>}

      {/* Selected price */}
      <div className="mb-3 flex items-baseline justify-between gap-3 rounded-2xl bg-teal-50 px-4 py-3">
        <div>
          <div className="text-[11px] font-medium text-gray-600">Total Bayar</div>
          <div className="text-[26px] font-bold leading-tight text-teal-600">
            Rp {formatRupiah(hargaDipilih)}
          </div>
        </div>
        <div className="text-[12px] font-semibold text-gray-600">{labelDipilih}</div>
      </div>

      <button
        /* [ebook-pratinjau-publik-v1] Dipanggil juga dari kaki popup pratinjau
           (PratinjauButton.keCheckout) — satu alur bayar, satu tempat
           memperbaikinya. Jangan ganti id-nya tanpa mengubah pemanggil itu. */
        id="tombol-beli-sekarang"
        onClick={() => setShowCheckoutModal(true)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 py-3.5 text-[17px] font-semibold text-white transition-colors hover:bg-teal-700"
      >
        <CreditCard className="h-5 w-5" strokeWidth={2} aria-hidden />
        Beli Sekarang
      </button>

      {/* Checkout modal */}
      {showCheckoutModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => !submitting && setShowCheckoutModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Detail Pembelian</h2>
              <button
                onClick={() => !submitting && setShowCheckoutModal(false)}
                className="text-gray-500 hover:text-gray-700"
                disabled={submitting}
                aria-label="Tutup"
              >
                <X className="h-5 w-5" strokeWidth={2} aria-hidden />
              </button>
            </div>

            <div className="bg-gray-50 rounded-xl p-3 mb-4 text-sm">
              <div className="font-semibold text-gray-900">
                {pilihPaket && paketLengkap ? "Paket Lengkap A1–B2 (4 modul)" : product.title}
              </div>
              <div className="text-gray-600">{labelDipilih} — Rp {formatRupiah(hargaDipilih)}</div>
              {pilihPaket && paketLengkap && (
                <div className="mt-1 text-xs text-gray-500">
                  Modul yang sudah kamu miliki otomatis tidak ditagih lagi.
                </div>
              )}
            </div>

            {infoElearning && <div className="mb-4">{infoElearning}</div>}

            <form onSubmit={handleCheckout} className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-teal-500 outline-none"
                  placeholder="Nama kamu"
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Email Aktif *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-teal-500 outline-none"
                  placeholder="email@kamu.com"
                  disabled={submitting}
                />
                <p className="text-xs text-gray-500 mt-1 inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                  Link akses dikirim ke email ini
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  No. WhatsApp Aktif *
                </label>
                <input
                  type="tel"
                  required
                  inputMode="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-teal-500 outline-none"
                  placeholder="08xxx"
                  disabled={submitting}
                />
              </div>

              {/* referral-code-field-v1 — optional, sama seperti funnel kelas */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Kode Referral (opsional)
                </label>
                <input
                  type="text"
                  value={refCode}
                  onChange={(e) => setRefCode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-teal-500 outline-none"
                  placeholder="Masukkan kode referral jika ada"
                  disabled={submitting}
                />
                <p className={`text-xs mt-1 ${promoOk || diskonEbookOk ? "text-teal-700 font-medium" : "text-gray-500"}`}>
                  {promoOk
                    ? `✓ Kode afiliator aktif — akses 6 bulan jadi Rp ${formatRupiah(HARGA_PROMO_AFILIATOR_ELEARNING)}`
                    : diskonEbookOk
                    ? `✓ Kode aktif — potongan Rp ${formatRupiah(DISKON_AFILIATOR_EBOOK)} untuk e-book ini`
                    : product.type === "ebook"
                    ? `Pakai kode afiliator/influencer: potongan Rp ${formatRupiah(DISKON_AFILIATOR_EBOOK)}`
                    : product.type === "elearning" && promoAfiliatorElearningAktif()
                      ? `Pakai kode afiliator/influencer: akses 6 bulan jadi Rp ${formatRupiah(HARGA_PROMO_AFILIATOR_ELEARNING)}`
                      : "Dapatkan dari teman atau afiliator Linguo"}
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-2xl transition-colors"
              >
                {submitting ? "Membuat Invoice..." : `Lanjut Bayar Rp ${formatRupiah(hargaDipilih)}`}
              </button>

              <p className="text-xs text-gray-500 text-center">
                Pembayaran aman via Xendit (QRIS, VA, e-wallet)
              </p>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
