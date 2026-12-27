"use client";
// =============================================================================
// [daftar-page-funnel-v1]
// Funnel pendaftaran versi HALAMAN, LANGKAH 3–5 (paket → data diri → bayar).
// Langkah 1 & 2 ada di StepLang.tsx / StepProgram.tsx: keduanya diindeks, jadi
// sengaja dipisah supaya bebas dari useSearchParams (yang membuat Next berhenti
// memprarender pohonnya). Menggantikan FunnelModal yang sudah dihapus.
//
// Bedanya dengan modal lama, selain tampilan: keadaan funnel hidup di URL, bukan
// di useState. Konsekuensinya yang harus dijaga saat mengubah file ini —
//  1. Pilihan yang mengubah HARGA (bahasa/program/level) ada di path; pilihan
//     lanjutan (pengajar, durasi, sesi, peserta, mode, kota) ikut sebagai query
//     saat pindah langkah. Refresh & tombol Back browser karenanya tidak
//     menghapus pilihan orang.
//  2. Data diri (nama/email/WA) TIDAK boleh masuk URL — disimpan di
//     sessionStorage `linguo_daftar_form`. Jangan pindahkan ke query "biar
//     gampang": itu PII yang ikut ke-log di analitik & Referer.
//  3. Formula harga di sini WAJIB identik dengan /api/create-funnel-invoice.
//     Angka di layar cuma tampilan — server menghitung ulang (anti-tamper).
// =============================================================================

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase-client";
import {
  getPrivateBase60,
  getSemiPrivatePrice,
  KIDS_LEVEL_KEY,
  computeKidsPerSession,
  NATIVE_MULTIPLIER,
  isNativeAvailable,
  applyNativeMultiplier,
  applyOfflineSurcharge,
  supportsOffline,
  OFFLINE_SURCHARGE_PER_SESSION,
  SEMI_PRIVATE_SIZES,
  SEMI_PRIVATE_MIN,
  SEMI_PRIVATE_MAX,
  offersTeacherTypeChoice,
  supportsAddon,
  ADDON_EBOOK_PRICE,
  ADDON_RECORDING_PRICE,
  KIDS_PRICE_LEVELS,
  computePrivateTrialPrice,
  computeKidsTrialPrice,
} from "@/lib/trial-pricing";
import { regulerLangName } from "@/lib/classLanguage";
import {
  buildFunnelPath,
  langNameId,
  levelsForProgram,
  type FunnelRoute,
} from "@/lib/funnelRouting";
import PadananUjianBadge from "@/components/PadananUjianBadge"; // [padanan-ujian-v1]
import { trackConversion } from "@/components/AnalyticsTracker";
import { getRegulerPrice, isRegulerEarlyBird, REGULER_MIN_PESERTA, REGULER_NORMAL_PRICE } from "@/lib/regulerPricing";
import { getEtpPrice, isEtpEarlyBird, ETP_MIN_PESERTA, ETP_NORMAL_PRICE } from "@/lib/etpPricing";
import {
  BackLink,
  Card,
  Chosen,
  Row,
  Stepper,
  fmtRp,
  levelDesc,
  levelLabel,
} from "./ui";

const SESSION_OPTS = [4, 8, 12, 16, 24];
const SESI_SUBLEVEL = 16;
// [etp-jan27-harga-v1] harga grup TOEFL/IELTS dari lib/etpPricing (EB → normal otomatis).
const IELTS_PRICE = getEtpPrice();
const IELTS_EB = isEtpEarlyBird();
// [reguler-jan27-harga-v1] harga Reguler dari lib/regulerPricing (EB → normal otomatis).
const REGULER_PRICE = getRegulerPrice();
const REGULER_EB = isRegulerEarlyBird();
const FORM_KEY = "linguo_daftar_form";

// [kids-cefr-level-v1] Keterangan singkat tiap level untuk orang tua — CEFR
// mentah ("A2") tidak berarti apa-apa buat mereka.
const KIDS_LEVEL_DESC: Record<string, string> = {
  A1: "Baru mulai",
  A2: "Sudah kenal kata dasar",
  B1: "Bisa ngobrol sederhana",
  B2: "Lancar & percaya diri",
};

type FormData = {
  name: string;
  email: string;
  wa: string;
  countryCode: string;
  refCode: string;
};

type Bagian = "pengajar" | "level" | "level-anak" | "peserta" | "sesi" | "mode" | "ringkasan";

const JUDUL_BAGIAN: Record<Bagian, string> = {
  pengajar: "Mau diajar siapa?",
  level: "Level kamu?",
  "level-anak": "Level bahasa anak?",
  peserta: "Berapa orang di grupmu?",
  sesi: "Berapa sesi?",
  mode: "Online atau offline?",
  ringkasan: "Ringkasan paket",
};

/** Kartu pilihan besar (pengajar, level, mode). */
function Pilihan({ aktif, onClick, judul, ket, harga }: {
  aktif: boolean;
  onClick: () => void;
  judul: React.ReactNode;
  ket?: React.ReactNode;
  harga?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={aktif}
      className={`rounded-2xl border-2 p-4 text-left transition-all sm:p-5 ${aktif ? "border-[#1A9E9E] bg-[#1A9E9E]/[0.05]" : "border-slate-200 hover:border-[#1A9E9E]/50"}`}
    >
      <span className="block text-lg font-bold text-slate-900">{judul}</span>
      {ket && <span className="mt-1 flex flex-wrap items-center gap-1.5 text-base text-slate-500">{ket}</span>}
      {harga && <span className="mt-2 block text-base font-bold text-[#1A9E9E]">{harga}</span>}
    </button>
  );
}

/** Tombol angka (sesi, durasi, peserta). */
function Angka({ aktif, onClick, children }: { aktif: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={aktif}
      className={`relative rounded-xl border-2 py-3 text-lg font-bold transition-all ${aktif ? "border-[#1A9E9E] bg-[#1A9E9E] text-white" : "border-slate-200 text-slate-700 hover:border-[#1A9E9E]/50"}`}
    >
      {children}
    </button>
  );
}

const EMPTY_FORM: FormData = { name: "", email: "", wa: "", countryCode: "+62", refCode: "" };

// ─────────────────────────────────────────────────────────────────────────────
// KOMPONEN UTAMA
// ─────────────────────────────────────────────────────────────────────────────

/** [masa-berlaku-paket-v1] Masa berlaku paket sesi (Private, Semi Private, Kids) dalam bulan. */
const masaBerlakuBulan = (sesi: number) => Math.ceil(sesi / 4) + 1;

export default function FunnelFlow({ route }: { route: FunnelRoute }) {
  const router = useRouter();
  const sp = useSearchParams();

  const { step, langEn, programSlug, program, level } = route;

  // ── Pilihan lanjutan: awalnya dari query, lalu jadi state lokal supaya
  // mengklik opsi tidak memicu navigasi bolak-balik ke server tiap ketukan.
  const [teacherType, setTeacherType] = useState<"lokal" | "native">(
    sp.get("pengajar") === "native" && isNativeAvailable(langEn || "") ? "native" : "lokal",
  );
  const [duration, setDuration] = useState(Number(sp.get("durasi")) || 60);
  // 16 sesi = 1 sub-level (saran, bukan minimum) → jadi bawaan; 4/8/12 tetap boleh.
  const [sessions, setSessions] = useState(Number(sp.get("sesi")) || SESI_SUBLEVEL);
  // semi-class-size-picker-v1 — jumlah siswa Semi-Private dipilih sendiri (2–10).
  // Query ?peserta= boleh diketik orang, jadi dijepit ke rentang yang sah biar
  // simulasi di layar tidak pernah beda dari hitungan ulang server.
  const [classSize, setClassSize] = useState(() => {
    const n = Number(sp.get("peserta")) || SEMI_PRIVATE_MIN;
    return Math.min(Math.max(Math.round(n), SEMI_PRIVATE_MIN), SEMI_PRIVATE_MAX);
  });
  // [jadwal-publik-v1] jam mingguan dari tautan lama /jadwal/<bahasa> (kini dialihkan), teks siap simpan
  // ("Selasa 19.00-20.00, Kamis 19.00-20.00 · Tetap tiap minggu · …") → leads.schedule_preference.
  const [jadwal] = useState(() => (sp.get("jadwal") || "").slice(0, 500));
  const [classMode, setClassMode] = useState<"online" | "offline">(
    sp.get("mode") === "offline" ? "offline" : "online",
  );
  const [offlineCity, setOfflineCity] = useState(sp.get("kota") || "");
  /* [addon-harga-per-jenis-v1] Modul & Recording dipilih SENDIRI-SENDIRI
     (Rp150.000 + Rp100.000). `?addon=1` dari tautan lama = dua-duanya. */
  const [addEbook, setAddEbook] = useState(sp.get("addon") === "1" || sp.get("modul") === "1");
  const [addRecording, setAddRecording] = useState(sp.get("addon") === "1" || sp.get("rekaman") === "1");
  // [kids-cefr-level-v1] Kelas Kids punya DUA sumbu: kelompok usia (Little
  // Learner / Young Explorer — itu yang jadi segmen `level` di URL) dan level
  // kemampuan bahasa. Sebelumnya sumbu kedua tidak pernah ditanyakan, jadi anak
  // bilingual yang sudah di A2/B1 tetap ditagih tarif A1 — padahal
  // computeKidsPerSession() memang sudah sadar level sejak kids-lang-pricing-v1.
  // Levelnya ikut sebagai query `lvl` (bukan segmen path) supaya URL langkah
  // Kids tetap /daftar/<bahasa>/kids/<kelompok-usia>.
  const [kidsLevel, setKidsLevel] = useState(() => {
    const q = (sp.get("lvl") || "").toUpperCase();
    return KIDS_PRICE_LEVELS.includes(q) ? q : "A1";
  });

  // Level dipilih di halaman langkah 3 (bareng durasi & paket), baru dibawa ke URL.
  // ?level= dipakai alur tes penempatan: hasilnya (A1/A2/B1/B2) sudah tahu level
  // siswa, jadi kartunya tinggal terpilih duluan.
  // [funnel-naik-v1] Tanpa ?level=, level pertama (A1) langsung terpilih: dulu
  // tombol "Lanjut" mati & ringkasan harga kosong sampai orang memilih kartu
  // level di tengah halaman — 97 sesi sampai sini, hanya 23 yang lanjut (Okt 2026).
  // Kids dikecualikan: segmen level-nya = kelompok usia, harus dipilih sadar.
  const suggestedLevel = (sp.get("level") || "").toUpperCase();
  const [selLevel, setSelLevel] = useState(() => {
    if (level) return level;
    if (!programSlug) return "";
    const opts = levelsForProgram(programSlug);
    const cocok = opts.find((o) => o.toUpperCase() === suggestedLevel);
    if (cocok) return cocok;
    return programSlug === "kids" ? "" : opts[0] || "";
  });
  const [showRef, setShowRef] = useState(false);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // ── Data diri: sessionStorage (survive pindah langkah), prefill dari
  // localStorage `linguo_prefill` yang diisi tes penempatan.
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(FORM_KEY);
      if (stored) {
        const d = JSON.parse(stored);
        setForm({ ...EMPTY_FORM, ...d });
        return;
      }
      const prefill = localStorage.getItem("linguo_prefill");
      if (prefill) {
        const d = JSON.parse(prefill);
        setForm({
          ...EMPTY_FORM,
          name: d.name || "",
          email: d.email || "",
          wa: String(d.whatsapp || "").replace(/[^0-9]/g, "").replace(/^62/, "").replace(/^0/, ""),
        });
      }
    } catch {}
  }, []);

  // [funnel-naik-v2] Pulang dari "Daftar dengan Google": nama & email diambil dari akun
  // Google, jadi tinggal mengisi nomor WhatsApp. Yang sudah diketik tidak ditimpa.
  useEffect(() => {
    if (step !== 4) return;
    let off = false;
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (off || !u?.email) return;
      setForm((f) => {
        if (f.name && f.email) return f;
        const next = {
          ...f,
          name: f.name || u.user_metadata?.full_name || u.user_metadata?.name || "",
          email: f.email || u.email || "",
        };
        try { sessionStorage.setItem(FORM_KEY, JSON.stringify(next)); } catch {}
        return next;
      });
    }).catch(() => {});
    return () => { off = true; };
  }, [step]);

  const saveForm = useCallback((next: FormData) => {
    setForm(next);
    try { sessionStorage.setItem(FORM_KEY, JSON.stringify(next)); } catch {}
  }, []);

  // Langkah konfirmasi tanpa data diri (mis. URL dibagikan / sessionStorage
  // hilang) → balikkan ke form, jangan tampilkan ringkasan kosong.
  useEffect(() => {
    if (step === 5 && !form.name && !form.email) {
      const stored = (() => { try { return sessionStorage.getItem(FORM_KEY); } catch { return null; } })();
      if (!stored) {
        router.replace(buildFunnelPath({ langEn, programSlug, level }) + optionQuery());
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, form.name, form.email]);

  // ── Query pilihan lanjutan, dipasang tiap pindah langkah ──
  function optionQuery(): string {
    const q = new URLSearchParams();
    if (programSlug === "private" || programSlug === "kids") {
      if (hasTeacherPick) q.set("pengajar", teacherType);
      q.set("durasi", String(duration));
      q.set("sesi", String(sessions));
    }
    // [kids-cefr-level-v1] level kemampuan bahasa anak — sumbu kedua Kids.
    if (programSlug === "kids") q.set("lvl", kidsLevel);
    if (programSlug === "semi-private") {
      q.set("peserta", String(classSize));
      q.set("durasi", String(duration));
      q.set("sesi", String(sessions));
    }
    if (programSlug === "private" && jadwal) q.set("jadwal", jadwal);
    if (canOffline) {
      q.set("mode", classMode);
      if (classMode === "offline" && offlineCity.trim()) q.set("kota", offlineCity.trim());
    }
    // [private-addon-ebook-recording-v1] add-on ikut di query untuk SEMUA program
    // yang menawarkannya, bukan cuma Reguler — kalau tidak, centang di langkah 3
    // Private hilang begitu orang menekan Back.
    if (supportsAddon(program || "")) {
      if (addEbook) q.set("modul", "1");
      if (addRecording) q.set("rekaman", "1");
    }
    const s = q.toString();
    return s ? `?${s}` : "";
  }

  // ── Harga (mirror /api/create-funnel-invoice) ──
  const lang = langEn || "";
  const isRegulerFlow = program === "Kelas Reguler";
  // langLabel = nama yang DISIMPAN ke lead/registrasi (alur Reguler: "English -
  // Conversation"). Untuk DITAMPILKAN pakai langDisplay — halaman berbahasa
  // Indonesia, jadi "Korea", bukan "Korean". Jangan tukar keduanya: nama Inggris
  // itu kunci pricelist & kolom bahasa di dashboard.
  const langLabel = isRegulerFlow && lang ? regulerLangName(lang) : lang;
  const langDisplay = isRegulerFlow ? langLabel : lang ? langNameId(lang) : "";
  const nativeAvailable = isNativeAvailable(lang);
  // [bahasa-daerah-teacher-type-v1] Bahasa daerah Nusantara pengajarnya memang
  // orang lokal yang sekaligus penutur asli, jadi dikotomi "Lokal vs Native"
  // tidak berlaku di sana — blok pilihannya disembunyikan dan tipe pengajar
  // dikunci ke lokal (server juga menurunkannya, lihat create-funnel-invoice).
  // Didefinisikan SEBELUM blok harga: harga per sesi membacanya.
  const hasTeacherPick =
    (program === "Kelas Private" || program === "Kelas Kids") && offersTeacherTypeChoice(lang);
  const effTeacherType = hasTeacherPick ? teacherType : "lokal";
  const privateBase60 = getPrivateBase60(lang, selLevel || "A1");
  const privatePerSession = applyNativeMultiplier(
    Math.round((privateBase60 * duration) / 60),
    effTeacherType,
  );
  const kidsKey = KIDS_LEVEL_KEY[selLevel];
  const kidsPerSession = kidsKey
    ? computeKidsPerSession(kidsKey, duration, effTeacherType, lang, kidsLevel)
    : 0;
  const semiPrice = program === "Semi Private" ? getSemiPrivatePrice(lang, selLevel, classSize, duration) : null;
  // Pembanding "hemat X%": tarif privat 1-on-1 di bahasa, level & durasi yang
  // sama (tanpa markup native — Semi-Private memang tidak menawarkan native).
  const semiSoloPerSession = Math.round((privateBase60 * duration) / 60);
  const semiSavingPct =
    program === "Semi Private" && semiPrice?.perStudent && semiSoloPerSession
      ? Math.round(((semiSoloPerSession - semiPrice.perStudent) / semiSoloPerSession) * 100)
      : 0;

  const isSessionProg = program === "Kelas Private" || program === "Semi Private" || program === "Kelas Kids";
  const canOffline = supportsOffline(program || "");
  const isOffline = canOffline && classMode === "offline";
  const perSessionOnline =
    program === "Kelas Private" ? privatePerSession
    : program === "Kelas Kids" ? kidsPerSession
    : program === "Semi Private" ? (semiPrice?.perStudent || 0)
    : 0;
  const perSession = canOffline ? applyOfflineSurcharge(perSessionOnline, classMode) : perSessionOnline;
  const offlineReady = !isOffline || offlineCity.trim().length >= 3;
  // [private-addon-ebook-recording-v1] Add-on modul + recording sekarang juga
  // ditawarkan di Kelas Private, bukan cuma Reguler.
  const canAddon = supportsAddon(program || "");
  const wantEbook = canAddon && addEbook;
  const wantRecording = canAddon && addRecording;
  const addonAmount = (wantEbook ? ADDON_EBOOK_PRICE : 0) + (wantRecording ? ADDON_RECORDING_PRICE : 0);
  const addonLabelDipilih =
    wantEbook && wantRecording ? "Modul (E-Book) + Recording Kelas"
    : wantEbook ? "Modul (E-Book)"
    : wantRecording ? "Recording Kelas"
    : "";
  const totalAmount =
    (isSessionProg ? perSession * sessions
    : program === "IELTS/TOEFL Prep" ? IELTS_PRICE
    : program === "Kelas Reguler" ? REGULER_PRICE
    : 0) + addonAmount;

  const DURATION_OPTS = program === "Kelas Kids" ? [30, 45, 60] : [30, 45, 60, 75, 90];

  // [funnel-trial-tawar-v1] Harga trial = tarif 1 sesi online di bahasa/level/durasi yang sama.
  const trialPrice =
    program === "Kelas Private"
      ? computePrivateTrialPrice(lang, duration, effTeacherType, selLevel) || perSessionOnline
      : program === "Kelas Kids" && KIDS_LEVEL_KEY[selLevel]
        ? computeKidsTrialPrice(KIDS_LEVEL_KEY[selLevel], effTeacherType, lang) || 0
        : 0;
  const openTrial = () => {
    const w = window as any;
    try { w.gtag?.("event", "funnel_trial_offer_click", { program, language: lang, level: selLevel, sessions }); } catch {}
    const preset = program === "Kelas Kids"
      ? { program: "kids", language: lang, teacherType: effTeacherType, kidsType: KIDS_LEVEL_KEY[selLevel] }
      : { program: "private", language: lang, level: selLevel, duration, teacherType: effTeacherType };
    if (typeof w.__openTrialWizard === "function") w.__openTrialWizard(preset);
    else window.location.href = "/kelas-trial";
  };

  // ── Navigasi ──
  const goForm = () => {
    if (!selLevel) return;
    router.push(buildFunnelPath({ langEn, programSlug, level: selLevel }) + optionQuery());
  };
  const goConfirm = () => {
    if (!validateForm()) return;
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", "funnel_form_submitted", { program, language: lang, level });
    }
    trackConversion("form", `${program} · ${langLabel} ${level}`);
    // [funnel-naik-v2] Catat sebagai draft (lihat /api/funnel-draft) — tak ditunggu.
    try {
      fetch("/api/funnel-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          wa: form.countryCode.replace("+", "") + form.wa,
          program,
          language: langLabel,
          level,
          total: totalAmount,
          path: buildFunnelPath({ langEn, programSlug, level }) + optionQuery(),
        }),
      }).catch(() => {});
    } catch {}
    router.push(buildFunnelPath({ langEn, programSlug, level, confirm: true }) + optionQuery());
  };

  function validateForm() {
    if (!form.name.trim()) { setFormError("Masukkan nama lengkap"); return false; }
    if (!form.email.trim() || !form.email.includes("@")) { setFormError("Masukkan email yang valid"); return false; }
    if (!form.wa || form.wa.length < 9) { setFormError("Masukkan nomor WhatsApp yang valid"); return false; }
    if (form.countryCode === "+62" && form.wa[0] !== "8") { setFormError("Nomor Indonesia harus diawali 8"); return false; }
    setFormError("");
    return true;
  }

  // ── Checkout ──
  const handlePay = async () => {
    setSaving(true);
    setFormError("");
    try {
      const fullNum = form.countryCode.replace("+", "") + form.wa;
      const refFinal =
        form.refCode.trim() ||
        (typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("ref") || localStorage.getItem("linguo_ref") || ""
          : "");

      // Kelas Reguler punya endpoint sendiri (paket batch + add-on e-book/recording).
      if (program === "Kelas Reguler") {
        const res = await fetch("/api/create-invoice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            wa_number: fullNum,
            // [reguler-english-conversation-v1] simpan nama kelas resminya.
            language: langLabel,
            program: "reguler",
            level: level,
            productKey: "reguler-" + String(level).toLowerCase(),
            addon_ebook: wantEbook,
            addon_recording: wantRecording,
            referral_source: localStorage.getItem("linguo_ref") || undefined,
            ref_code: refFinal || undefined,
          }),
        });
        const data = await res.json();
        if (data.invoice_url) {
          trackConversion("invoice", `${program} · ${langLabel} ${level}`);
          window.location.href = data.invoice_url;
          return;
        }
        setFormError(data.error || "Gagal membuat invoice. Silakan coba lagi.");
        setSaving(false);
        return;
      }

      const res = await fetch("/api/create-funnel-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          wa_number: fullNum,
          program,
          language: lang,
          level,
          // [kids-cefr-level-v1] level kemampuan bahasa anak (A1–B2). Dikirim
          // terpisah dari `level` karena untuk Kids `level` = kelompok usia.
          kids_level: program === "Kelas Kids" ? kidsLevel : null,
          duration,
          teacher_type: hasTeacherPick ? teacherType : null,
          // [private-addon-ebook-recording-v1] server menghitung ulang nominalnya.
          addon_ebook: wantEbook,
          addon_recording: wantRecording,
          sessions: isSessionProg ? sessions : null,
          schedule_preference: program === "Kelas Private" && jadwal ? jadwal : null,
          class_size: program === "Semi Private" ? classSize : null,
          class_mode: canOffline ? classMode : "online",
          class_city: isOffline ? offlineCity.trim() : null,
          ref_code: refFinal || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.invoice_url) {
        trackConversion("invoice", `${program} · ${langLabel} ${level}`);
        window.location.href = data.invoice_url;
        return;
      }
      setFormError(data?.error || "Gagal memproses pembayaran. Coba lagi ya.");
      setSaving(false);
    } catch (e) {
      console.error("Checkout error:", e);
      setFormError("Koneksi bermasalah. Silakan coba lagi.");
      setSaving(false);
    }
  };

  const handleGoogleSignIn = async () => {
    // [funnel-google-balik-form-v1] Alamat langkah ini (lengkap dengan pilihan paketnya)
    // dibawa lewat ?next=, yang memang dibaca /akun sesudah sesi terbentuk. Dulu dititipkan
    // di cookie `linguo_funnel`, padahal cookie itu cuma dibaca /auth/callback — sementara
    // login ini mendarat di /akun. Jadi orang tertahan di dashboard, tak pernah balik ke
    // formulir (Bug Tracker 2e64ae44, 29 Nov 2026: 3x login sukses, 3x harus Back manual).
    const next = window.location.pathname + window.location.search;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/akun?next=${encodeURIComponent(next)}` },
    });
  };

  const levels = programSlug ? levelsForProgram(programSlug) : [];

  // ── [daftar-per-bagian-v1] Langkah 3 dipecah: satu pertanyaan per layar supaya
  // tidak perlu menggulir. Bagian aktif disimpan di ?bagian= lewat history bawaan
  // (tanpa navigasi server), jadi tombol Back browser mundur satu pertanyaan.
  const bagianList: Bagian[] = [
    ...(hasTeacherPick && nativeAvailable ? (["pengajar"] as const) : []),
    "level",
    ...(program === "Kelas Kids" ? (["level-anak"] as const) : []),
    ...(program === "Semi Private" ? (["peserta"] as const) : []),
    ...(isSessionProg ? (["sesi"] as const) : []),
    ...(canOffline ? (["mode"] as const) : []),
    ...(isSessionProg ? (["ringkasan"] as const) : []),
  ];
  const mauKe = bagianList.indexOf(sp.get("bagian") as Bagian);
  // Tautan dibuka di tengah jalan tanpa level (Kids) / kota offline → balik ke bagian yang kurang.
  const batas = !selLevel
    ? bagianList.indexOf("level")
    : !offlineReady
      ? bagianList.indexOf("mode")
      : bagianList.length - 1;
  const bagianIdx = Math.min(Math.max(mauKe, 0), batas);
  const bagian = bagianList[bagianIdx];
  const terakhir = bagianIdx === bagianList.length - 1;

  const keBagian = (i: number) => {
    const q = new URLSearchParams(window.location.search);
    q.set("bagian", bagianList[i]);
    window.history.pushState(null, "", `${window.location.pathname}?${q}`);
    window.scrollTo({ top: 0 });
  };
  const maju = () => (terakhir ? goForm() : keBagian(bagianIdx + 1));

  // Pilihan ikut ditulis ke URL (tanpa menambah riwayat) supaya tetap ada setelah
  // muat ulang / Back dari Data diri. Parameter lain (ref, utm, dst.) dibiarkan.
  const opsi = step === 3 ? optionQuery() : "";
  useEffect(() => {
    if (step !== 3) return;
    const q = new URLSearchParams(window.location.search);
    ["addon", "modul", "rekaman", "kota"].forEach((k) => q.delete(k));
    new URLSearchParams(opsi).forEach((v, k) => q.set(k, v));
    if (selLevel) q.set("level", selLevel);
    const url = `${window.location.pathname}?${q}`;
    if (url !== window.location.pathname + window.location.search) window.history.replaceState(null, "", url);
  }, [step, opsi, selLevel, bagian]);

  // Balik dari Data diri → bagian terakhir, level yang tadi dipilih tetap terpasang.
  const kembaliKePaket = (() => {
    const q = new URLSearchParams(optionQuery());
    if (level) q.set("level", level);
    q.set("bagian", bagianList[bagianList.length - 1]);
    return buildFunnelPath({ langEn, programSlug }) + `?${q}`;
  })();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-5 sm:pb-10">
      <Stepper step={step} langEn={langEn} programSlug={programSlug} level={level} />

      {/* ── LANGKAH 3 — satu pertanyaan per layar [daftar-per-bagian-v1] ── */}
      {step === 3 && langEn && programSlug && (
        <Card>
          <div className="flex items-center justify-between gap-3">
            {bagianIdx === 0 ? (
              <BackLink href={buildFunnelPath({ langEn })}>Ganti program</BackLink>
            ) : (
              <button
                type="button"
                onClick={() => keBagian(bagianIdx - 1)}
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[#1A9E9E] hover:underline"
              >
                <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
                Kembali
              </button>
            )}
            <Chosen langEn={langEn} program={program} />
          </div>

          <div className="mt-4 flex items-baseline justify-between gap-3">
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {bagian === "level" && program === "Kelas Kids" ? "Usia anak?" : JUDUL_BAGIAN[bagian]}
            </h1>
            {bagianList.length > 1 && (
              <span className="shrink-0 text-sm text-slate-500">{bagianIdx + 1} dari {bagianList.length}</span>
            )}
          </div>

          <div className="mt-5">
            {bagian === "pengajar" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Pilihan
                  aktif={teacherType === "lokal"}
                  onClick={() => { setTeacherType("lokal"); maju(); }}
                  judul="Pengajar Lokal"
                  ket="Berpengalaman & bersertifikat"
                  harga="Tarif normal"
                />
                <Pilihan
                  aktif={teacherType === "native"}
                  onClick={() => { setTeacherType("native"); maju(); }}
                  judul="Pengajar Native"
                  ket="Penutur asli"
                  harga={`${NATIVE_MULTIPLIER}× tarif lokal`}
                />
              </div>
            )}

            {bagian === "level" && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  {levels.map((lv) => (
                    <Pilihan
                      key={lv}
                      aktif={selLevel === lv}
                      onClick={() => {
                        setSelLevel(lv);
                        // Bagian terakhir (Reguler/IELTS) menunggu tombol Lanjut; level baru belum ada di state.
                        if (!terakhir) keBagian(bagianIdx + 1);
                      }}
                      judul={levelLabel(lv)}
                      ket={
                        <>
                          {levelDesc(lv)}
                          <PadananUjianBadge bahasa={langEn} level={lv} size="xs" />{/* [padanan-ujian-v1] */}
                        </>
                      }
                    />
                  ))}
                </div>
                {program !== "Kelas Kids" && program !== "Kelas Reguler" && (
                  <p className="mt-3 text-sm text-slate-500">
                    Belum tahu?{" "}
                    <a href="/silabus/english/coba" className="font-semibold text-[#1A9E9E] hover:underline">Tes penempatan gratis</a>
                  </p>
                )}
              </>
            )}

            {/* [kids-cefr-level-v1] Usia tidak menentukan level; tarif ikut level ini. */}
            {bagian === "level-anak" && (
              <div className="grid grid-cols-2 gap-3">
                {KIDS_PRICE_LEVELS.map((lv) => (
                  <Pilihan
                    key={lv}
                    aktif={kidsLevel === lv}
                    onClick={() => { setKidsLevel(lv); maju(); }}
                    judul={lv}
                    ket={KIDS_LEVEL_DESC[lv]}
                  />
                ))}
              </div>
            )}

            {/* [semi-private-mekanisme-grup-v1] Kalimat "tidak mencarikan teman" jangan
                dihapus: salah paham paling sering di WhatsApp. */}
            {bagian === "peserta" && (
              <>
                <div className="grid grid-cols-5 gap-2 sm:gap-3">
                  {SEMI_PRIVATE_SIZES.map((n) => (
                    <Angka key={n} aktif={classSize === n} onClick={() => setClassSize(n)}>{n}</Angka>
                  ))}
                </div>
                {semiSavingPct > 0 && (
                  <p className="mt-4 text-base font-semibold text-[#1A9E9E]">Hemat {semiSavingPct}% per orang dibanding Private</p>
                )}
                <p className="mt-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  Termasuk kamu. Anggota grup dicari sendiri, <b>Linguo tidak mencarikan teman</b>. Tiap orang daftar &amp; bayar porsinya masing-masing.
                </p>
              </>
            )}

            {bagian === "sesi" && (
              <>
                <div className="grid grid-cols-5 gap-2 pt-2 sm:gap-3">
                  {SESSION_OPTS.map((n) => (
                    <Angka key={n} aktif={sessions === n} onClick={() => setSessions(n)}>
                      {n}
                      {n === SESI_SUBLEVEL && (
                        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-400 px-2 text-xs font-bold leading-5 text-slate-900">Saran</span>
                      )}
                    </Angka>
                  ))}
                </div>
                {program !== "Kelas Kids" && (
                  <p className="mt-2 text-sm text-slate-500">{SESI_SUBLEVEL} sesi = 1 sub-level (mis. A1.1)</p>
                )}
                <h2 className="mb-3 mt-6 text-lg font-bold text-slate-900">Menit per sesi</h2>
                <div className={`grid gap-2 sm:gap-3 ${DURATION_OPTS.length === 3 ? "grid-cols-3" : "grid-cols-5"}`}>
                  {DURATION_OPTS.map((d) => (
                    <Angka key={d} aktif={duration === d} onClick={() => setDuration(d)}>{d}</Angka>
                  ))}
                </div>
                {/* [sertifikat-standar-jam-v1] */}
                {program !== "Kelas Kids" && duration < 60 && (
                  <p className="mt-3 text-sm text-amber-800">
                    Sertifikat butuh 16 jam per sub-level, jadi perlu tambah {16 - (16 * duration) / 60} jam (tidak wajib).{" "}
                    <a href="/harga#standar-sertifikat" target="_blank" className="underline">Detail</a>
                  </p>
                )}
              </>
            )}

            {/* Private, Semi Private & Kids [kids-offline-v1] */}
            {bagian === "mode" && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Pilihan
                    aktif={classMode === "online"}
                    onClick={() => { setClassMode("online"); maju(); }}
                    judul="Online"
                    ket="Live via Zoom"
                    harga="Tarif normal"
                  />
                  <Pilihan
                    aktif={classMode === "offline"}
                    onClick={() => setClassMode("offline")}
                    judul="Offline"
                    ket="Pengajar datang ke tempatmu"
                    harga={`+${fmtRp(OFFLINE_SURCHARGE_PER_SESSION)}/sesi`}
                  />
                </div>
                {isOffline && (
                  <div className="mt-4">
                    <label htmlFor="kota-kelas" className="mb-1 block text-sm font-medium text-slate-700">Kecamatan &amp; kota</label>
                    <input
                      id="kota-kelas"
                      type="text"
                      value={offlineCity}
                      onChange={(e) => setOfflineCity(e.target.value)}
                      placeholder="Contoh: Bekasi Timur, Kota Bekasi"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base focus:border-[#1A9E9E] focus:outline-none focus:ring-2 focus:ring-[#1A9E9E]/20"
                    />
                    <p className="mt-2 text-sm text-slate-500">
                      Tergantung pengajar di areamu. Kalau belum ada: pindah online (selisih dikembalikan) atau refund penuh.
                    </p>
                  </div>
                )}
              </>
            )}

            {bagian === "ringkasan" && (
              <div className="space-y-4">
                <div className="grid gap-x-8 gap-y-2 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2 sm:p-5">
                  <Row label={program === "Kelas Kids" ? "Usia" : "Level"} value={levelLabel(selLevel)} />
                  {program === "Kelas Kids" && <Row label="Level bahasa" value={kidsLevel} />}
                  {hasTeacherPick && <Row label="Pengajar" value={effTeacherType === "native" ? "Native" : "Lokal"} />}
                  {program === "Semi Private" && <Row label="Peserta" value={`${classSize} orang`} />}
                  <Row label="Paket" value={`${sessions} sesi × ${duration} menit`} />
                  <Row label="Mode" value={isOffline ? `Offline, ${offlineCity.trim()}` : "Online"} />
                  <Row label={program === "Semi Private" ? "Per orang / sesi" : "Harga / sesi"} value={fmtRp(perSession)} />
                  {program === "Semi Private" && <Row label="Total satu grup" value={fmtRp(perSession * classSize * sessions)} />}
                </div>

                {/* [private-addon-ebook-recording-v1] nominal dihitung ulang di server. */}
                {program === "Kelas Private" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { on: addEbook, toggle: () => setAddEbook((v) => !v), price: ADDON_EBOOK_PRICE, title: "Modul (E-Book)" },
                      { on: addRecording, toggle: () => setAddRecording((v) => !v), price: ADDON_RECORDING_PRICE, title: "Recording kelas" },
                    ].map((opt) => (
                      <label
                        key={opt.title}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition-all ${opt.on ? "border-[#1A9E9E] bg-[#1A9E9E]/[0.05]" : "border-slate-200 hover:border-[#1A9E9E]/50"}`}
                      >
                        <input type="checkbox" checked={opt.on} onChange={opt.toggle} className="h-5 w-5 shrink-0 accent-[#1A9E9E]" />
                        <span className="flex-1 text-base font-semibold text-slate-800">{opt.title}</span>
                        <span className="whitespace-nowrap text-sm font-bold text-[#1A9E9E]">+{fmtRp(opt.price)}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* [jaminan-jadwal-v1] Sejalan dengan /pengembalian-dana bagian 3. */}
                <p className="flex items-start gap-2 text-sm text-slate-600">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1A9E9E]" />
                  Jadwal dicocokkan setelah bayar. Tidak ada yang cocok? Dana kembali 100%.
                </p>

                {/* [funnel-trial-tawar-v1] jalan keluar murah buat yang masih ragu. */}
                {(program === "Kelas Private" || program === "Kelas Kids") && !isOffline && trialPrice > 0 && sessions > 1 && (
                  <p className="text-sm text-slate-600">
                    Masih ragu?{" "}
                    <button type="button" onClick={openTrial} className="font-bold text-[#1A9E9E] underline">
                      Coba 1 sesi trial {fmtRp(trialPrice)}
                    </button>
                  </p>
                )}
              </div>
            )}

            {program === "Kelas Reguler" && (
              <p className="mt-4 text-sm text-slate-500">
                {REGULER_EB && <>Early bird s.d. 20 Des 2026 (normal {fmtRp(REGULER_NORMAL_PRICE)}). </>}
                8 sesi @ 90 menit, 1x/minggu. Dibuka minimal {REGULER_MIN_PESERTA} peserta.
              </p>
            )}
            {program === "IELTS/TOEFL Prep" && (
              <p className="mt-4 text-sm text-slate-500">
                {IELTS_EB && <>Early bird s.d. 20 Des 2026 (normal {fmtRp(ETP_NORMAL_PRICE)}). </>}
                16 sesi @ 90 menit, 2x/minggu. Dibuka minimal {ETP_MIN_PESERTA} peserta.
              </p>
            )}
          </div>

          {/* [funnel-naik-v2] Total + Lanjut menempel di bawah layar HP. pr-24: tombol chat
              Ling (fixed kanan-bawah) jangan menutupi tombol. Di layar lebar tetap di tempat. */}
          <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-slate-200 bg-white/95 py-3 pl-4 pr-24 backdrop-blur sm:static sm:mt-6 sm:gap-6 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
            {totalAmount > 0 && selLevel && (
              <div className="shrink-0">
                <p className="text-xs text-slate-500">Total{program === "Semi Private" ? " (kamu)" : ""}</p>
                <p className="text-lg font-extrabold leading-tight text-[#1A9E9E] sm:text-2xl">{fmtRp(totalAmount)}</p>
              </div>
            )}
            <button
              type="button"
              onClick={maju}
              disabled={(bagian === "level" && !selLevel) || (bagian === "mode" && !offlineReady)}
              className="w-full rounded-full bg-[#1A9E9E] py-4 text-base font-bold text-white transition-all hover:bg-[#178888] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {bagian === "level" && !selLevel ? "Pilih usia dulu" : bagian === "mode" && !offlineReady ? "Isi kota dulu" : "Lanjut"}
            </button>
          </div>
        </Card>
      )}

      {/* ── LANGKAH 4 — Data diri ── */}
      {step === 4 && langEn && programSlug && (
        <Card>
          <div className="flex items-center justify-between gap-3">
            <BackLink href={kembaliKePaket}>Ubah paket</BackLink>
            <Chosen langEn={langEn} program={program} level={level} />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">Data diri</h1>

          <div className="mt-5 space-y-3">
            <button
              onClick={handleGoogleSignIn}
              type="button"
              className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-base font-medium text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Daftar dengan Google
            </button>
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-sm text-slate-500">atau isi manual</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Nama Lengkap</label>
              <input
                type="text"
                placeholder="John Doe"
                value={form.name}
                onChange={(e) => { saveForm({ ...form, name: e.target.value }); setFormError(""); }}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-base focus:border-[#1A9E9E] focus:outline-none focus:ring-2 focus:ring-[#1A9E9E]/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                placeholder="john@email.com"
                value={form.email}
                onChange={(e) => { saveForm({ ...form, email: e.target.value }); setFormError(""); }}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-base focus:border-[#1A9E9E] focus:outline-none focus:ring-2 focus:ring-[#1A9E9E]/20"
              />
            </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Nomor WhatsApp</label>
              <div className="flex">
                <select
                  value={form.countryCode}
                  onChange={(e) => saveForm({ ...form, countryCode: e.target.value })}
                  className="w-[68px] cursor-pointer appearance-none rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 px-3 text-center text-base font-medium text-slate-600 focus:outline-none"
                >
                  {["+62","+60","+65","+66","+81","+82","+86","+91","+1","+44","+61","+49","+33","+971","+966","+7","+55","+234"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="tel"
                  placeholder="812-3456-7890"
                  value={form.wa}
                  onChange={(e) => {
                    saveForm({ ...form, wa: e.target.value.replace(/[^0-9]/g, "").replace(/^0/, "") });
                    setFormError("");
                  }}
                  className="min-w-0 flex-1 rounded-r-xl border border-slate-200 px-4 py-3 text-base focus:border-[#1A9E9E] focus:outline-none focus:ring-2 focus:ring-[#1A9E9E]/20"
                />
              </div>
            </div>
            {/* [funnel-naik-v1] Kode referral dilipat: kolom kosong yang tidak dipunyai
                kebanyakan orang menambah panjang formulir & bikin ragu. */}
            {showRef || form.refCode ? (
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Kode Referral (opsional)</label>
                <input
                  type="text"
                  placeholder="Masukkan kode referral jika ada"
                  value={form.refCode}
                  onChange={(e) => saveForm({ ...form, refCode: e.target.value })}
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-base focus:border-[#1A9E9E] focus:outline-none"
                />
                <p className="mt-1 text-sm text-slate-500">Dapatkan dari teman atau afiliator Linguo</p>
              </div>
            ) : (
              <button type="button" onClick={() => setShowRef(true)} className="text-sm font-medium text-[#1A9E9E] hover:underline">
                Punya kode referral?
              </button>
            )}
          </div>

          {formError && <p className="mt-2 text-sm text-red-600">{formError}</p>}
          {/* [funnel-naik-v1] Total & jaminan wajib terlihat sebelum orang menyerahkan nomor WA. */}
          <p className="mt-4 flex items-start gap-1.5 text-sm text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1A9E9E]" />
            {isSessionProg
              ? "Batal sebelum sesi pertama, dana kembali 100%"
              : program === "Kelas Reguler"
                ? `Kurang dari ${REGULER_MIN_PESERTA} peserta: pindah batch atau refund penuh`
                : "Bayar aman lewat Xendit"}
          </p>
          <div className="mt-4 flex items-center gap-4 sm:gap-6">
            <div className="shrink-0">
              <p className="text-xs text-slate-500">Total{program === "Semi Private" ? " (kamu)" : ""}</p>
              <p className="text-xl font-extrabold leading-tight text-[#1A9E9E] sm:text-2xl">{fmtRp(totalAmount)}</p>
            </div>
            <button
              onClick={goConfirm}
              className="w-full rounded-full bg-[#1A9E9E] py-4 text-base font-bold text-white transition-all hover:bg-[#178888] active:scale-95"
            >
              Lanjut
            </button>
          </div>
        </Card>
      )}

      {/* ── LANGKAH 5 — Konfirmasi & bayar ── */}
      {step === 5 && langEn && programSlug && (
        <Card>
          <div className="flex items-center justify-between gap-3">
            <BackLink href={buildFunnelPath({ langEn, programSlug, level }) + optionQuery()}>Edit data</BackLink>
            <Chosen langEn={langEn} program={program} />
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">Cek &amp; bayar</h1>

          <div className="mt-4 rounded-2xl bg-slate-50 p-5">
            <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            <Row label="Nama" value={form.name} />
            <Row label="Email" value={form.email} />
            <Row label="WhatsApp" value={`${form.countryCode}${form.wa}`} />
            {isRegulerFlow && langDisplay !== lang && <Row label="Kelas" value={langDisplay} />}
            {hasTeacherPick && <Row label="Pengajar" value={teacherType === "native" ? "Native Speaker" : "Lokal"} />}
            {canOffline && <Row label="Mode kelas" value={isOffline ? `Offline, ${offlineCity.trim()}` : "Online (Zoom)"} />}
            {program === "Semi Private" && <Row label="Jumlah peserta" value={`${classSize} orang`} />}
            <Row label={program === "Kelas Kids" ? "Kelompok usia" : "Level"} value={levelLabel(level || "")} />
            {program === "Kelas Kids" && (
              <Row label="Level bahasa" value={`${kidsLevel} — ${KIDS_LEVEL_DESC[kidsLevel] ?? ""}`} />
            )}
            {isSessionProg && <Row label="Paket" value={`${sessions} sesi × ${duration} menit`} />}
            {program === "Kelas Private" && jadwal && <Row label="Jadwal pilihan" value={jadwal} />}
            {program === "Kelas Reguler" && <Row label="Durasi" value="8 sesi @ 90 menit" />}
            </div>

            {program === "Kelas Reguler" ? (
              <>
                {/* [addon-harga-per-jenis-v1] Modul Rp150.000 & Recording Rp100.000
                    dipilih terpisah; dua-duanya = Rp250.000. Harga di layar ini dulu
                    tertulis +Rp150.000 untuk bundel — itu isi laporannya. */}
                <div className="mt-3 grid gap-x-8 border-t border-slate-200 pt-3 sm:grid-cols-2">
                {[
                  { on: addEbook, toggle: () => setAddEbook((v) => !v), price: ADDON_EBOOK_PRICE, title: "Modul (E-Book)", desc: "Akses selamanya" },
                  { on: addRecording, toggle: () => setAddRecording((v) => !v), price: ADDON_RECORDING_PRICE, title: "Recording kelas", desc: "Rekaman semua sesi, akses selamanya" },
                ].map((opt) => (
                  <button
                    key={opt.title}
                    type="button"
                    onClick={opt.toggle}
                    className="group flex w-full items-center justify-between gap-3 py-1 text-left"
                  >
                    <span className="flex items-start gap-2.5">
                      <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 transition-all ${opt.on ? "border-[#1A9E9E] bg-[#1A9E9E]" : "border-slate-300 group-hover:border-[#1A9E9E]/50"}`}>
                        {opt.on && <svg className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd"/></svg>}
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-slate-700">{opt.title}</span>
                        <span className="mt-0.5 block text-sm leading-snug text-slate-400">{opt.desc}</span>
                      </span>
                    </span>
                    <span className={`whitespace-nowrap text-sm font-semibold transition-colors ${opt.on ? "text-[#1A9E9E]" : "text-slate-400"}`}>
                      +{fmtRp(opt.price)}
                    </span>
                  </button>
                ))}
                </div>
                <div className="mt-3 space-y-1.5 rounded-xl border border-amber-100 bg-amber-50 p-3">
                  <p className="text-sm leading-relaxed text-amber-900">
                    Dibuka minimal <b>{REGULER_MIN_PESERTA} peserta</b>; kalau kurang, pindah batch atau <b>refund penuh</b>.
                    Setelah kelas berjalan, pembayaran tidak bisa di-refund atau dialihkan.
                  </p>
                  <details>
                  <summary className="cursor-pointer text-sm font-semibold text-amber-900 underline">Rincian kebijakan</summary>
                  {/* [reguler-pengalihan-saldo-v1] Kalimat lama berbunyi "Namun
                      saldo bisa dialihkan ke Kelas Private atau produk lain" tanpa
                      syarat apa pun — padahal pengalihan HANYA berlaku selama
                      kelasnya belum dimulai. Begitu batch berjalan, saldo tidak
                      bisa dipindah ke mana pun. Dipisah jadi dua kondisi supaya
                      siswa tidak merasa dijanjikan sesuatu yang tak ada. */}
                  <ul className="ml-4 mt-2 list-disc space-y-1 text-sm leading-relaxed text-amber-900">
                    <li>
                      <b>Kelas belum dimulai:</b> saldo dapat dialihkan ke Kelas Private atau program lain
                      sesuai kebijakan yang berlaku, dengan mengajukan perubahan program ke tim kami.
                    </li>
                    <li>
                      <b>Kelas sudah berjalan:</b> pembayaran tidak dapat di-refund dan saldo{" "}
                      <b>tidak dapat dialihkan</b> ke Kelas Private maupun produk/program lain.
                    </li>
                  </ul>
                  </details>
                </div>
              </>
            ) : (
              <>
                {addonAmount > 0 && (
                  <div className="mt-2.5 flex items-center justify-between border-t border-slate-200 pt-2.5 text-sm text-slate-500">
                    <span>{addonLabelDipilih}</span>
                    <span>+{fmtRp(addonAmount)}</span>
                  </div>
                )}
                {/* [tnc-kelas-private-v1] Ringkasan /pengembalian-dana bagian 3 (Kelas Private &
                    Kelas Anak) + jaminan jadwal. Kalau halaman kebijakan berubah, samakan di sini. */}
                {isSessionProg && (
                  <div className="mt-3 space-y-1.5 rounded-xl border border-[#1A9E9E]/20 bg-[#1A9E9E]/5 p-3">
                    <p className="text-sm leading-relaxed text-slate-700">
                      Batal sebelum sesi pertama: <b>dana kembali 100%</b>. Paket berlaku{" "}
                      <b>{masaBerlakuBulan(sessions)} bulan</b>, sisa sesi setelahnya hangus. Reschedule paling lambat <b>H-1</b>.
                    </p>
                    <details>
                    <summary className="cursor-pointer text-sm font-semibold text-[#1A9E9E]">Rincian jadwal &amp; kebijakan kelas</summary>
                    <ul className="ml-4 mt-2 list-disc space-y-1 text-sm leading-relaxed text-slate-700">
                      <li>Jadwal dicocokkan dengan pengajar <b>setelah pembayaran</b>, lewat form pendataan. Kalau belum cocok, admin bantu carikan pengajar atau jam lain.</li>
                      <li>Kalau tetap tidak ada yang cocok sebelum kelas dimulai, <b>dana kembali 100%</b>.</li>
                      <li>Pembatalan sebelum sesi pertama: <b>dana kembali 100%</b>. Setelah sesi pertama berjalan: dikembalikan proporsional atas sisa sesi, dikurangi biaya administrasi payment gateway.</li>
                      {/* [masa-berlaku-paket-v1] Rumus sama dengan form Registrasi dashboard:
                          ceil(sesi/4)+1 bulan (10 sesi = 4 bln, 16 sesi = 5 bln, sesuai infografis
                          "Ketentuan Teknis Private Class"). */}
                      <li>Paket <b>{sessions} sesi berlaku {masaBerlakuBulan(sessions)} bulan</b> sejak pembayaran dikonfirmasi. Sisa sesi yang belum terpakai setelah itu hangus.</li>
                      <li>Reschedule (siswa maupun pengajar) paling lambat <b>H-1</b> sebelum kelas. Tanpa pemberitahuan, sesi dianggap hangus. Pengecualian kondisi darurat (sakit, pemadaman listrik, force majeure) berlaku <b>maksimal 2 kali</b> per paket.</li>
                    </ul>
                    </details>
                  </div>
                )}
              </>
            )}
          </div>

          {program === "Kelas Reguler" && (
            <button type="button" onClick={() => setAgreeTerms((v) => !v)} className="group my-4 flex w-full items-start gap-2.5 text-left">
              <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 transition-all ${agreeTerms ? "border-[#1A9E9E] bg-[#1A9E9E]" : "border-slate-300 group-hover:border-[#1A9E9E]/50"}`}>
                {agreeTerms && <svg className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd"/></svg>}
              </span>
              <span className="text-sm leading-snug text-slate-500">
                Dengan ini saya menyetujui <b className="text-slate-700">syarat pembukaan kelas &amp; kebijakan pembayaran</b> Linguo yang tertera di atas.
              </span>
            </button>
          )}

          {/* [tnc-kelas-private-v1] Wajib dicentang sebelum bayar. Pakai <label> (bukan <button>)
              supaya tautan kebijakan di dalamnya sah dan tetap bisa dibuka. */}
          {isSessionProg && (
            <label className="group my-4 flex w-full cursor-pointer items-start gap-2.5 text-left">
              <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="sr-only" />
              <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 transition-all ${agreeTerms ? "border-[#1A9E9E] bg-[#1A9E9E]" : "border-slate-300 group-hover:border-[#1A9E9E]/50"}`}>
                {agreeTerms && <svg className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd"/></svg>}
              </span>
              <span className="text-sm leading-snug text-slate-500">
                Saya sudah membaca dan menyetujui{" "}
                <a href="/syarat-ketentuan" target="_blank" rel="noopener" className="font-bold text-slate-700 underline hover:text-[#1A9E9E]">Syarat &amp; Ketentuan</a>{" "}
                serta{" "}
                <a href="/pengembalian-dana" target="_blank" rel="noopener" className="font-bold text-slate-700 underline hover:text-[#1A9E9E]">Kebijakan Pengembalian Dana</a>{" "}
                Linguo, termasuk jadwal &amp; kebijakan kelas di atas.
              </span>
            </label>
          )}

          {formError && <p className="mb-2 text-center text-sm text-red-600">{formError}</p>}
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="shrink-0">
              <p className="text-xs text-slate-500">Total{program === "Semi Private" ? " (kamu)" : ""}</p>
              <p className="text-xl font-extrabold leading-tight text-[#1A9E9E] sm:text-2xl">{fmtRp(totalAmount)}</p>
            </div>
            <button
              onClick={handlePay}
              disabled={saving || ((program === "Kelas Reguler" || isSessionProg) && !agreeTerms)}
              className="w-full rounded-full bg-[#fbbf24] py-4 text-base font-bold text-slate-900 transition-all hover:bg-[#f59e0b] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Memproses..." : "Bayar"}
            </button>
          </div>
          {(program === "Kelas Reguler" || isSessionProg) && !agreeTerms && (
            <p className="mt-2 text-center text-sm text-slate-500">Centang persetujuan untuk lanjut bayar.</p>
          )}
        </Card>
      )}
    </div>
  );

}
