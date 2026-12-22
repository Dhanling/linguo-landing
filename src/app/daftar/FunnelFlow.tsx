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
import { CalendarCheck, ShieldCheck } from "lucide-react";
import { RectFlag } from "@/components/RectFlag";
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
  ADDON_EBOOK_RECORDING_PRICE,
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
  getFlagCode,
  levelBadge,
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
    sp.get("pengajar") === "native" ? "native" : "lokal",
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
    if (opts.includes(suggestedLevel)) return suggestedLevel;
    return programSlug === "kids" ? "" : opts[0] || "";
  });
  const [showRef, setShowRef] = useState(false);
  // [funnel-naik-v2] "Opsi lain" terbuka sendiri kalau tautan membawa pilihan non-bawaan.
  const [showMore, setShowMore] = useState(
    () =>
      sp.get("mode") === "offline" ||
      (!!sp.get("durasi") && sp.get("durasi") !== "60") ||
      ["addon", "modul", "rekaman"].some((k) => sp.get(k) === "1"),
  );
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

  const opsiRingkas = [
    canOffline ? (isOffline ? `Offline${offlineCity.trim() ? ` · ${offlineCity.trim()}` : ""}` : "Online") : "",
    isSessionProg ? `${duration} menit/sesi` : "",
    program === "Kelas Private" ? addonLabelDipilih || "tanpa tambahan" : "",
  ].filter(Boolean).join(" · ");

  const durationProg = program === "Kelas Private" || program === "Kelas Kids";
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

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-24 pt-6">
      <Stepper step={step} langEn={langEn} programSlug={programSlug} level={level} />

      {/* ── LANGKAH 3 — Level, paket & opsi kelas ── */}
      {step === 3 && langEn && programSlug && (
        <Card>
          <BackLink href={buildFunnelPath({ langEn })}>Ganti program</BackLink>
          <Chosen langEn={langEn} program={program} />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            {program === "Kelas Kids" ? "Pilih jenis kelas anak" : "Pilih level & paket"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {program === "Kelas Kids" ? "Sesuaikan dengan usia anak" : "Mulai dari mana, dan berapa lama tiap sesi?"}
          </p>

          {/* [semi-private-mekanisme-grup-v1] Penjelasan mekanisme grup dipasang
              PALING ATAS, sebelum orang menyentuh harga. Kalimatnya sama persis
              dengan yang ada di langkah 1 (StepLang) & kartu program — salah
              paham "Linguo yang mencarikan teman satu grup" adalah keberatan
              paling sering di WhatsApp, jadi diulang di tiap titik keputusan. */}
          {program === "Semi Private" && (
            <div className="mt-5 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-900">💡 Info Semi-Private</p>
              <p className="mt-1 text-[12px] leading-relaxed text-amber-900/90">
                Program Semi-Private diperuntukkan bagi kamu yang <b>sudah punya anggota grup sendiri</b> —
                teman, keluarga, atau rekan kerja. <b>Linguo tidak mengumpulkan siswa</b> dari pendaftar lain
                untuk membentuk grup. Grup berisi {SEMI_PRIVATE_MIN}–{SEMI_PRIVATE_MAX} orang dan tiap anggota
                mendaftar &amp; membayar porsinya masing-masing.
              </p>
            </div>
          )}

          {/* Tipe pengajar — Private & Kids */}
          {hasTeacherPick && (
            <section className="mt-6">
              <h2 className="text-base font-bold text-slate-900">Tipe pengajar</h2>
              <p className="mb-3 text-sm text-slate-500">Pengajar lokal bersertifikat, atau penutur asli?</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  onClick={() => setTeacherType("lokal")}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${teacherType === "lokal" ? "border-[#1A9E9E] bg-[#1A9E9E]/[0.04]" : "border-slate-100 hover:border-[#1A9E9E]/40"}`}
                >
                  <p className="text-sm font-bold text-slate-900">Pengajar Lokal</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-500">Pengajar Indonesia berpengalaman & bersertifikat</p>
                  <p className="mt-1.5 text-[11px] font-bold text-[#1A9E9E]">Tarif normal</p>
                </button>
                {nativeAvailable ? (
                  <button
                    onClick={() => setTeacherType("native")}
                    className={`rounded-xl border-2 p-3 text-left transition-all ${teacherType === "native" ? "border-[#fbbf24] bg-[#fbbf24]/[0.06]" : "border-slate-100 hover:border-[#fbbf24]/60"}`}
                  >
                    <p className="text-sm font-bold text-slate-900">Pengajar Native</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-500">Diajar langsung penutur asli — full immersion</p>
                    <p className="mt-1.5 text-[11px] font-bold text-[#1A9E9E]">{NATIVE_MULTIPLIER}× tarif lokal</p>
                  </button>
                ) : (
                  <div className="cursor-not-allowed rounded-xl border-2 border-slate-100 bg-slate-50 p-3 opacity-70">
                    <p className="text-sm font-bold text-slate-500">Pengajar Native</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                      Belum tersedia untuk Bahasa {langNameId(langEn)}.
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Level */}
          <section className="mt-6">
            <h2 className="text-base font-bold text-slate-900">
              {program === "Kelas Kids" ? "Kelompok usia" : "Level"}
            </h2>
            <p className="mb-3 text-sm text-slate-500">
              {program === "Kelas Kids" ? "Pilih sesuai usia anak" : "Pemula pilih A1. Belum tahu levelmu? Ambil tes penempatan gratis dulu."}
            </p>
            <div className="flex flex-col gap-2">
              {levels.map((lv) => (
                <button
                  key={lv}
                  onClick={() => setSelLevel(lv)}
                  className={`flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all hover:border-[#1A9E9E]/40 ${selLevel === lv ? "border-[#1A9E9E] bg-[#1A9E9E]/[0.04]" : "border-slate-100"}`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1A9E9E]/10 text-sm font-bold text-[#1A9E9E]">
                    {levelBadge(lv)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">{levelLabel(lv)}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      {levelDesc(lv)}
                      <PadananUjianBadge bahasa={langEn} level={lv} size="xs" />{/* [padanan-ujian-v1] */}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            {program === "Kelas Reguler" && (
              <p className="mt-3 text-xs text-slate-400">*Kelas Reguler saat ini tersedia untuk level A1</p>
            )}
          </section>

          {/* [kids-cefr-level-v1] Level kemampuan bahasa anak — sumbu kedua Kids.
              Usia TIDAK menentukan level: anak bilingual bisa saja sudah di A2/B1.
              Tarifnya ikut level, sama seperti kelas dewasa (KIDS_PRICE_LL/YE). */}
          {program === "Kelas Kids" && (
            <section className="mt-6">
              <h2 className="text-base font-bold text-slate-900">Level bahasa anak</h2>
              <p className="mb-3 text-sm text-slate-500">
                Kelompok usia menentukan gaya belajarnya; level ini menentukan materinya.
                Anak yang sudah terbiasa dua bahasa boleh mulai di level yang lebih tinggi.
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {KIDS_PRICE_LEVELS.map((lv) => (
                  <button
                    key={lv}
                    onClick={() => setKidsLevel(lv)}
                    className={`rounded-xl border-2 px-2 py-2.5 text-center transition-all ${kidsLevel === lv ? "border-[#1A9E9E] bg-[#1A9E9E] text-white shadow-md" : "border-slate-100 text-slate-600 hover:border-[#1A9E9E]/40"}`}
                  >
                    <span className="block text-sm font-bold">{lv}</span>
                    <span className={`block text-[10px] leading-tight ${kidsLevel === lv ? "text-white/80" : "text-slate-400"}`}>
                      {KIDS_LEVEL_DESC[lv]}
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                Belum yakin? Pilih {KIDS_PRICE_LEVELS[0]} — pengajar akan menyesuaikan di sesi pertama,
                dan level bisa dinaikkan tanpa biaya tambahan sebelum kelas dimulai.
              </p>
            </section>
          )}

          {/* Jumlah siswa — khusus Semi Private (semi-class-size-picker-v1) */}
          {program === "Semi Private" && (
            <section className="mt-6">
              <h2 className="text-base font-bold text-slate-900">Jumlah siswa</h2>
              <p className="mb-3 text-sm text-slate-500">
                Belajar bareng berapa orang? Makin ramai, makin murah per orangnya.
              </p>
              <div className="grid grid-cols-5 gap-2">
                {SEMI_PRIVATE_SIZES.map((n) => (
                  <button
                    key={n}
                    onClick={() => setClassSize(n)}
                    className={`rounded-xl border-2 py-2.5 text-sm font-bold transition-all ${classSize === n ? "border-[#1A9E9E] bg-[#1A9E9E] text-white shadow-md" : "border-slate-100 text-slate-600 hover:border-[#1A9E9E]/40"}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                Termasuk kamu. Teman satu grup dicari sendiri ya — Linguo tidak menggabungkan
                siswa dari pendaftar lain. Tiap anggota bayar porsinya masing-masing.
              </p>
              {semiSavingPct > 0 && (
                <p className="mt-1.5 text-[11px] font-semibold text-[#1A9E9E]">
                  Hemat {semiSavingPct}% per orang dibanding kelas privat 1-on-1.
                </p>
              )}
            </section>
          )}

          {/* Durasi & jumlah sesi — program berbasis sesi */}
          {isSessionProg && (
            <>
              <section className="mt-6">
                <h2 className="text-base font-bold text-slate-900">Jumlah sesi</h2>
                <p className="mb-3 text-sm text-slate-500">
                  {program === "Kelas Kids"
                    ? "Pilih paket jumlah pertemuan"
                    : `1 sub-level (mis. A1.1) = ${SESI_SUBLEVEL} sesi. Boleh ambil lebih sedikit dulu, lalu tambah kapan saja.`}
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {SESSION_OPTS.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSessions(s)}
                      className={`relative rounded-xl border-2 py-2.5 text-sm font-bold transition-all ${sessions === s ? "border-[#1A9E9E] bg-[#1A9E9E] text-white shadow-md" : "border-slate-100 text-slate-600 hover:border-[#1A9E9E]/40"}`}
                    >
                      {s}
                      {s === SESI_SUBLEVEL && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-400 px-1.5 text-[9px] font-extrabold uppercase leading-4 text-white">Saran</span>
                      )}
                    </button>
                  ))}
                </div>
                {program !== "Kelas Kids" && <p className="mt-2 text-xs text-slate-500">
                  {sessions < SESI_SUBLEVEL
                    ? `${sessions} sesi belum menuntaskan 1 sub-level — sisanya bisa ditambah nanti tanpa mulai ulang.`
                    : sessions === SESI_SUBLEVEL
                      ? "Pas 1 sub-level, sampai siap naik ke level berikutnya."
                      : `${sessions} sesi ≈ ${(sessions / SESI_SUBLEVEL).toLocaleString("id-ID", { maximumFractionDigits: 1 })} sub-level.`}
                </p>}
              </section>
            </>
          )}

          {/* [jadwal-sesudah-bayar-v1] Kalender jam kosong tidak lagi publik: sesudah bayar siswa
              mengisi jam yang dia bisa di form pendataan, lalu langsung melihat cocok/tidaknya
              dengan pengajar. Jam bawaan tautan lama (?jadwal=) tetap ikut tersimpan. */}
          {program === "Kelas Private" && langEn && (
            <section className="mt-6 rounded-2xl border border-[#1A9E9E]/20 bg-[#1A9E9E]/5 p-4">
              <div className="flex items-start gap-3">
                <CalendarCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1A9E9E]" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900">Jadwal fleksibel, dicocokkan setelah daftar</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
                    Sesudah pembayaran, kamu isi jam yang kamu bisa di form pendataan. Kami langsung mencocokkannya dengan jam kosong pengajar Bahasa {langNameId(langEn)}, dan kalau belum cocok, admin bantu carikan.
                  </p>
                  {/* [jaminan-jadwal-v1] Sejalan dengan /pengembalian-dana bagian 3: batal sebelum
                      sesi pertama = dana kembali 100%. Sengaja tanpa janji jumlah hari. */}
                  <p className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-[#1A9E9E]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>Jadwal belum cocok dengan pengajar? Admin bantu carikan. Kalau tetap tidak ada yang cocok sebelum kelas dimulai, dana kembali 100%.</span>
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* [funnel-naik-v2] Opsi yang jarang diubah (mode kelas, durasi, tambahan) dilipat
              jadi satu baris ringkas. Dulu halaman ini 7 bagian berurutan dan tombol Lanjut
              ada di paling bawah: Okt 2026 hanya 27% sesi di sini yang lanjut ke Data Diri.
              Terbuka sendiri kalau tautan membawa pilihan non-bawaan (offline, durasi lain,
              add-on) supaya pilihan itu tidak tersembunyi. */}
          {(canOffline || isSessionProg || (program === "Kelas Private" && selLevel)) && (
            <section className="mt-6 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setShowMore((v) => !v)}
                aria-expanded={showMore}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-slate-900">Opsi lain (opsional)</span>
                  <span className="mt-0.5 block truncate text-[12px] text-slate-500">{opsiRingkas}</span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-[#1A9E9E]">{showMore ? "Tutup" : "Ubah"}</span>
              </button>
              {(showMore || !offlineReady) && (
                <div className="border-t border-slate-100 px-4 pb-4">
                  {/* Mode kelas — Private, Semi Private & Kids [kids-offline-v1] */}
                  {canOffline && (
                    <section className="mt-5">
                      <h2 className="text-base font-bold text-slate-900">Mode kelas</h2>
                      <p className="mb-3 text-sm text-slate-500">Belajar online, atau pengajar yang datang ke tempatmu?</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setClassMode("online")}
                          className={`rounded-xl border-2 p-3 text-left transition-all ${classMode === "online" ? "border-[#1A9E9E] bg-[#1A9E9E]/[0.04]" : "border-slate-100 hover:border-[#1A9E9E]/40"}`}
                        >
                          <p className="text-sm font-bold text-slate-900">Online</p>
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-500">Live via Zoom, dari mana saja</p>
                          <p className="mt-1.5 text-[11px] font-bold text-[#1A9E9E]">Tarif normal</p>
                        </button>
                        <button
                          onClick={() => setClassMode("offline")}
                          className={`rounded-xl border-2 p-3 text-left transition-all ${classMode === "offline" ? "border-[#1A9E9E] bg-[#1A9E9E]/[0.04]" : "border-slate-100 hover:border-[#1A9E9E]/40"}`}
                        >
                          <p className="text-sm font-bold text-slate-900">Offline</p>
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-500">Pengajar datang ke tempatmu</p>
                          <p className="mt-1.5 text-[11px] font-bold text-[#1A9E9E]">+{fmtRp(OFFLINE_SURCHARGE_PER_SESSION)}/sesi</p>
                        </button>
                      </div>
                      {isOffline && (
                        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                          <p className="text-[11px] leading-relaxed text-amber-900">
                            <b>Menyesuaikan ketersediaan pengajar.</b> Kelas offline hanya jalan kalau ada pengajar yang bisa
                            menjangkau daerahmu. Setelah pembayaran, tim kami cek dulu pengajar di area itu — kalau belum ada,
                            kamu bisa pindah ke kelas online (selisih biaya offline dikembalikan) atau dana direfund penuh.
                          </p>
                          <label className="mb-1 mt-3 block text-xs font-semibold text-slate-700">
                            Kota / area kelas <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={offlineCity}
                            onChange={(e) => setOfflineCity(e.target.value)}
                            placeholder="Contoh: Bekasi Timur, Kota Bekasi"
                            className="w-full rounded-xl border border-amber-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#1A9E9E] focus:outline-none focus:ring-2 focus:ring-[#1A9E9E]/20"
                          />
                          <p className="mt-1.5 text-[10px] text-amber-800/80">
                            Sebutkan kecamatan & kota biar tim gampang cari pengajar terdekat.
                          </p>
                        </div>
                      )}
                    </section>
                  )}
                  {isSessionProg && (
                    <section className="mt-5">
                      <h2 className="text-base font-bold text-slate-900">Durasi per sesi</h2>
                      <p className="mb-3 text-sm text-slate-500">Pilih lama belajar tiap sesi</p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {DURATION_OPTS.map((d) => (
                          <button
                            key={d}
                            onClick={() => setDuration(d)}
                            className={`rounded-xl border-2 py-2.5 text-sm font-bold transition-all ${duration === d ? "border-[#1A9E9E] bg-[#1A9E9E] text-white shadow-md" : "border-slate-100 text-slate-600 hover:border-[#1A9E9E]/40"}`}
                          >
                            {d} menit
                          </button>
                        ))}
                      </div>
                      {/* [sertifikat-standar-jam-v1] */}
                      {program !== "Kelas Kids" && duration < 60 && (
                        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                          Standar sertifikat = 16 jam belajar per sublevel. 16 sesi × {duration} menit = {(16 * duration) / 60} jam,
                          jadi untuk dapat sertifikat perlu tambah {16 - (16 * duration) / 60} jam (tidak wajib).{" "}
                          <a href="/harga#standar-sertifikat" target="_blank" className="underline">Detail</a>
                        </p>
                      )}
                    </section>
                  )}
                  {/* [private-addon-ebook-recording-v1] Add-on modul + recording untuk
                      Kelas Private. Sebelumnya opsi ini cuma ada di jalur WhatsApp:
                      siswa yang daftar sendiri lewat web tidak pernah tahu fasilitasnya
                      ada, dan admin kehilangan penjualan tambahan. Nominalnya tetap
                      dihitung ulang di /api/create-funnel-invoice. */}
                  {program === "Kelas Private" && selLevel && (
                    <section className="mt-5">
                      <h2 className="text-base font-bold text-slate-900">Tambahan (opsional)</h2>
                      <p className="mb-3 text-sm text-slate-500">Bisa ditambahkan sekarang, tanpa transaksi terpisah</p>
                      {/* [addon-harga-per-jenis-v1] Dua baris terpisah — dulu satu centang
                          bundel, jadi yang cuma butuh rekaman ikut bayar modul. */}
                      <div className="space-y-2">
                        {[
                          {
                            on: addEbook,
                            toggle: () => setAddEbook((v) => !v),
                            price: ADDON_EBOOK_PRICE,
                            title: "Modul (E-Book)",
                            desc: "Modul lengkap sesuai bahasa & levelmu — akses selamanya, bisa dibaca kapan saja.",
                          },
                          {
                            on: addRecording,
                            toggle: () => setAddRecording((v) => !v),
                            price: ADDON_RECORDING_PRICE,
                            title: "Recording Kelas",
                            desc: "Rekaman semua sesi kelasmu — akses selamanya, bisa diulang kapan saja.",
                          },
                        ].map((opt) => (
                          <button
                            key={opt.title}
                            type="button"
                            onClick={opt.toggle}
                            className={`group flex w-full items-start justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all ${opt.on ? "border-[#1A9E9E] bg-[#1A9E9E]/[0.04]" : "border-slate-100 hover:border-[#1A9E9E]/40"}`}
                          >
                            <span className="flex items-start gap-2.5">
                              <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 transition-all ${opt.on ? "border-[#1A9E9E] bg-[#1A9E9E]" : "border-slate-300 group-hover:border-[#1A9E9E]/50"}`}>
                                {opt.on && <svg className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd"/></svg>}
                              </span>
                              <span>
                                <span className="block text-sm font-bold text-slate-800">{opt.title}</span>
                                <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">{opt.desc}</span>
                              </span>
                            </span>
                            <span className={`whitespace-nowrap text-sm font-bold ${opt.on ? "text-[#1A9E9E]" : "text-slate-400"}`}>
                              +{fmtRp(opt.price)}
                            </span>
                          </button>
                        ))}
                        {addEbook && addRecording && (
                          <p className="px-1 text-[11px] text-slate-500">
                            Modul + Recording — total tambahan {fmtRp(ADDON_EBOOK_RECORDING_PRICE)}
                          </p>
                        )}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Ringkasan harga */}
          {selLevel && isSessionProg && perSessionOnline > 0 && (
            <div className="mt-6 rounded-2xl border-2 border-[#1A9E9E]/20 bg-[#1A9E9E]/[0.03] p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {program === "Semi Private" ? `Per orang / sesi (${classSize} peserta)` : `Harga / sesi (${duration} menit)`}
                </span>
                <span>{fmtRp(perSessionOnline)}</span>
              </div>
              {isOffline && (
                <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span>Biaya kelas offline / sesi</span>
                  <span>+{fmtRp(OFFLINE_SURCHARGE_PER_SESSION)}</span>
                </div>
              )}
              <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                <span>Jumlah sesi</span>
                <span>× {sessions}</span>
              </div>
              {addonAmount > 0 && (
                <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span>{addonLabelDipilih}</span>
                  <span>+{fmtRp(addonAmount)}</span>
                </div>
              )}
              <div className="mt-2.5 flex items-center justify-between border-t border-[#1A9E9E]/15 pt-2.5">
                <span className="text-sm font-semibold text-slate-700">
                  Total tagihan{program === "Semi Private" ? " (kamu)" : ""}
                </span>
                <span className="text-xl font-extrabold text-[#1A9E9E]">{fmtRp(totalAmount)}</span>
              </div>
              {/* Semi-Private: tampilkan juga hitungan satu grup, supaya orang
                  yang mengumpulkan temannya tahu total yang harus dikumpulkan.
                  Yang DITAGIH tetap porsi satu orang (perSession × sesi). */}
              {program === "Semi Private" && (
                <div className="mt-2.5 rounded-xl bg-white/70 px-3 py-2.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Satu grup / sesi ({classSize} orang)</span>
                    <span>{fmtRp(perSession * classSize)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Total satu grup ({sessions} sesi)</span>
                    <span className="font-bold text-slate-700">{fmtRp(perSession * classSize * sessions)}</span>
                  </div>
                </div>
              )}
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                Bayar aman via Xendit. Jadwal diatur Admin setelah pembayaran.
                {program === "Semi Private" && " Tiap anggota grup daftar & bayar porsinya sendiri lewat halaman ini."}
              </p>
            </div>
          )}

          {/* [funnel-trial-tawar-v1] 19 Nov 2026: langkah 3 → Data Diri cuma 27% (target 35%)
              dan tagihan Private Rp1,7–1,9 jt yang dibuat tak dibayar, sementara 2 dari 7
              pembayaran web pekan itu justru trial 1 sesi. Orang yang ragu dengan total paket
              dikasih jalan keluar murah, bukan menutup tab: wizard trial terbuka dengan
              bahasa/level/durasi/tipe pengajar yang sama sudah terisi. */}
          {selLevel && (program === "Kelas Private" || program === "Kelas Kids") && !isOffline && trialPrice > 0 && sessions > 1 && (
            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-[#1A9E9E]/40 bg-white p-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-800">Masih ragu? Coba 1 sesi trial dulu</p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  Cukup {fmtRp(trialPrice)} untuk 1 sesi{program === "Kelas Private" ? ` ${duration} menit` : ""} bareng pengajar Linguo. Cocok? Baru lanjut ambil paket.
                </p>
              </div>
              <button
                type="button"
                onClick={openTrial}
                className="shrink-0 rounded-full border-2 border-[#1A9E9E] px-3.5 py-2 text-xs font-bold text-[#1A9E9E] transition-all hover:bg-[#1A9E9E]/5 active:scale-95"
              >
                Coba trial
              </button>
            </div>
          )}

          {program === "Kelas Reguler" && (
            <div className="mt-6 rounded-2xl border-2 border-[#1A9E9E]/20 bg-[#1A9E9E]/5 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Biaya kelas</span>
                <div className="text-right">
                  {REGULER_EB && (
                    <span className="mr-1.5 text-xs text-slate-400 line-through">Rp {REGULER_NORMAL_PRICE.toLocaleString("id-ID")}</span>
                  )}
                  <span className="text-lg font-extrabold text-[#1A9E9E]">Rp {REGULER_PRICE.toLocaleString("id-ID")}</span>
                  <span className="text-xs font-medium text-slate-400">/8 sesi</span>
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">{REGULER_EB ? "Early bird s.d. 20 Des 2026 • " : ""}8 sesi grup class • 90 menit/sesi • 1x/minggu • dibuka minimal {REGULER_MIN_PESERTA} peserta</p>
            </div>
          )}

          {program === "IELTS/TOEFL Prep" && (
            <div className="mt-6 rounded-2xl border-2 border-[#1A9E9E]/20 bg-[#1A9E9E]/5 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Biaya program</span>
                <span className="text-lg font-extrabold text-[#1A9E9E]">
                  {IELTS_EB && <span className="mr-1.5 text-xs font-semibold text-slate-400 line-through">{fmtRp(ETP_NORMAL_PRICE)}</span>}
                  {fmtRp(IELTS_PRICE)}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">{IELTS_EB ? "Early bird s.d. 20 Des 2026 • " : ""}16 sesi @ 90 menit • 2x/minggu • dibuka minimal {ETP_MIN_PESERTA} peserta</p>
            </div>
          )}

          {/* [funnel-naik-v2] Total + Lanjut menempel di bawah layar HP — dulu tombolnya baru
              kelihatan setelah menggulir melewati semua opsi. pr-24: tombol chat Ling
              (fixed kanan-bawah) jangan menutupi tombol. Di layar lebar tetap di tempat. */}
          <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-slate-200 bg-white/95 py-3 pl-4 pr-24 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
            {totalAmount > 0 && (
              <div className="shrink-0 sm:hidden">
                <p className="text-[10px] leading-none text-slate-400">Total</p>
                <p className="text-base font-extrabold leading-tight text-[#1A9E9E]">{fmtRp(totalAmount)}</p>
              </div>
            )}
            <button
              onClick={goForm}
              disabled={!selLevel || !offlineReady}
              className="w-full rounded-full bg-[#1A9E9E] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#1A9E9E]/25 transition-all hover:bg-[#178888] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {!selLevel ? "Pilih level dulu" : !offlineReady ? "Isi kota/area kelas dulu" : "Lanjut ke Data Diri →"}
            </button>
          </div>
        </Card>
      )}

      {/* ── LANGKAH 4 — Data diri ── */}
      {step === 4 && langEn && programSlug && (
        <Card>
          <BackLink href={buildFunnelPath({ langEn, programSlug }) + optionQuery()}>Ganti level</BackLink>
          <Chosen langEn={langEn} program={program} level={level} />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Lengkapi data diri</h1>
          <p className="mt-1 text-sm text-slate-500">Isi data di bawah agar tim kami bisa menghubungimu</p>

          {/* [funnel-naik-v1] Dari 23 sesi yang sampai di sini, cuma 2 yang lanjut ke
              konfirmasi (Okt 2026). Total & jaminan dulu baru tampil di langkah 5 —
              sekarang diulang di atas formulir supaya orang tahu apa yang dibayar
              dan bahwa uangnya aman sebelum menyerahkan nomor WA. */}
          {totalAmount > 0 && (
            <div className="mt-4 rounded-2xl border-2 border-[#1A9E9E]/20 bg-[#1A9E9E]/[0.03] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">
                  Total tagihan{program === "Semi Private" ? " (kamu)" : ""}
                </span>
                <span className="text-lg font-extrabold text-[#1A9E9E]">{fmtRp(totalAmount)}</span>
              </div>
              <ul className="mt-2 space-y-1 text-[12px] leading-snug text-slate-600">
                {isSessionProg ? (
                  <>
                    <li className="flex items-start gap-1.5"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1A9E9E]" />Batal sebelum sesi pertama = dana kembali 100%</li>
                    <li className="flex items-start gap-1.5"><CalendarCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1A9E9E]" />Jadwal dicocokkan dengan pengajar setelah bayar</li>
                  </>
                ) : program === "Kelas Reguler" ? (
                  <li className="flex items-start gap-1.5"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1A9E9E]" />Kuota minimal {REGULER_MIN_PESERTA} peserta belum terpenuhi = pindah batch berikutnya atau refund penuh</li>
                ) : null}
                <li className="flex items-start gap-1.5"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1A9E9E]" />Bayar aman lewat halaman pembayaran Xendit</li>
              </ul>
            </div>
          )}

          <div className="mt-5 space-y-3">
            <button
              onClick={handleGoogleSignIn}
              type="button"
              className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Daftar dengan Google
            </button>
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs text-slate-400">atau isi manual</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Nama Lengkap</label>
              <input
                type="text"
                placeholder="John Doe"
                value={form.name}
                onChange={(e) => { saveForm({ ...form, name: e.target.value }); setFormError(""); }}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-[#1A9E9E] focus:outline-none focus:ring-2 focus:ring-[#1A9E9E]/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
              <input
                type="email"
                placeholder="john@email.com"
                value={form.email}
                onChange={(e) => { saveForm({ ...form, email: e.target.value }); setFormError(""); }}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-[#1A9E9E] focus:outline-none focus:ring-2 focus:ring-[#1A9E9E]/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Nomor WhatsApp</label>
              <div className="flex">
                <select
                  value={form.countryCode}
                  onChange={(e) => saveForm({ ...form, countryCode: e.target.value })}
                  className="w-[68px] cursor-pointer appearance-none rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 px-3 text-center text-sm font-medium text-slate-600 focus:outline-none"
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
                  className="flex-1 rounded-r-xl border border-slate-200 px-4 py-3 text-sm focus:border-[#1A9E9E] focus:outline-none focus:ring-2 focus:ring-[#1A9E9E]/20"
                />
              </div>
            </div>
            {/* [funnel-naik-v1] Kode referral dilipat: kolom kosong yang tidak dipunyai
                kebanyakan orang menambah panjang formulir & bikin ragu. */}
            {showRef || form.refCode ? (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Kode Referral (opsional)</label>
                <input
                  type="text"
                  placeholder="Masukkan kode referral jika ada"
                  value={form.refCode}
                  onChange={(e) => saveForm({ ...form, refCode: e.target.value })}
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:border-[#1A9E9E] focus:outline-none"
                />
                <p className="mt-1 text-xs text-slate-400">Dapatkan dari teman atau afiliator Linguo</p>
              </div>
            ) : (
              <button type="button" onClick={() => setShowRef(true)} className="text-xs font-medium text-[#1A9E9E] hover:underline">
                Punya kode referral?
              </button>
            )}
          </div>

          {formError && <p className="mt-2 text-xs text-red-500">{formError}</p>}
          <button
            onClick={goConfirm}
            className="mt-5 w-full rounded-full bg-[#1A9E9E] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#1A9E9E]/25 transition-all hover:bg-[#178888] active:scale-95"
          >
            Lanjut ke Konfirmasi →
          </button>
        </Card>
      )}

      {/* ── LANGKAH 5 — Konfirmasi & bayar ── */}
      {step === 5 && langEn && programSlug && (
        <Card>
          <BackLink href={buildFunnelPath({ langEn, programSlug, level }) + optionQuery()}>Edit data</BackLink>
          <h1 className="mt-4 text-center text-2xl font-extrabold text-slate-900">Konfirmasi Pendaftaran</h1>
          <p className="mt-1 text-center text-sm text-slate-500">Pastikan data di bawah sudah benar</p>

          <div className="mt-5 space-y-2.5 rounded-2xl bg-slate-50 p-5">
            <Row label="Nama" value={form.name} />
            <Row label="Email" value={form.email} />
            <Row label="WhatsApp" value={`${form.countryCode}${form.wa}`} />
            <div className="my-2.5 border-t border-slate-200" />
            <Row
              label="Bahasa"
              value={
                <span className="flex items-center gap-2">
                  <RectFlag code={getFlagCode(langEn)} h={16} />
                  {langDisplay}
                </span>
              }
            />
            <Row label="Program" value={<span className="text-[#1A9E9E]">{program}</span>} />
            {hasTeacherPick && <Row label="Pengajar" value={teacherType === "native" ? "Native Speaker" : "Lokal"} />}
            {canOffline && <Row label="Mode kelas" value={isOffline ? "Offline (pengajar datang)" : "Online (Zoom)"} />}
            {isOffline && offlineCity.trim() && <Row label="Lokasi kelas" value={offlineCity.trim()} />}
            {program === "Semi Private" && <Row label="Jumlah peserta" value={`${classSize} orang`} />}
            <Row label={program === "Kelas Kids" ? "Kelompok usia" : "Level"} value={levelLabel(level || "")} />
            {program === "Kelas Kids" && (
              <Row label="Level bahasa" value={`${kidsLevel} — ${KIDS_LEVEL_DESC[kidsLevel] ?? ""}`} />
            )}
            {isSessionProg && <Row label="Durasi / sesi" value={`${duration} menit`} />}
            {isSessionProg && <Row label="Jumlah sesi" value={`${sessions} sesi`} />}
            {program === "Kelas Private" && jadwal && <Row label="Jadwal pilihan" value={jadwal} />}

            {program === "Kelas Reguler" ? (
              <>
                <Row label="Durasi" value="8 sesi @ 90 menit" />
                <div className="mt-2.5 flex items-center justify-between border-t border-slate-200 pt-2.5">
                  <span className="text-xs text-slate-500">Biaya kelas</span>
                  <span className="text-sm font-medium">Rp {REGULER_PRICE.toLocaleString("id-ID")} <span className="font-normal text-slate-400">/8 sesi</span></span>
                </div>
                {/* [addon-harga-per-jenis-v1] Modul Rp150.000 & Recording Rp100.000
                    dipilih terpisah; dua-duanya = Rp250.000. Harga di layar ini dulu
                    tertulis +Rp150.000 untuk bundel — itu isi laporannya. */}
                {[
                  { on: addEbook, toggle: () => setAddEbook((v) => !v), price: ADDON_EBOOK_PRICE, title: "Tambah Modul (E-Book)", desc: "Materi lengkap sesuai bahasa & levelmu · akses selamanya" },
                  { on: addRecording, toggle: () => setAddRecording((v) => !v), price: ADDON_RECORDING_PRICE, title: "Tambah Recording Kelas", desc: "Rekaman semua sesi · akses selamanya" },
                ].map((opt) => (
                  <button
                    key={opt.title}
                    type="button"
                    onClick={opt.toggle}
                    className="group mt-1 flex w-full items-center justify-between gap-3 border-t border-slate-200 pt-3 text-left"
                  >
                    <span className="flex items-start gap-2.5">
                      <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 transition-all ${opt.on ? "border-[#1A9E9E] bg-[#1A9E9E]" : "border-slate-300 group-hover:border-[#1A9E9E]/50"}`}>
                        {opt.on && <svg className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd"/></svg>}
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-slate-700">{opt.title}</span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-slate-400">{opt.desc}</span>
                      </span>
                    </span>
                    <span className={`whitespace-nowrap text-sm font-semibold transition-colors ${opt.on ? "text-[#1A9E9E]" : "text-slate-400"}`}>
                      +{fmtRp(opt.price)}
                    </span>
                  </button>
                ))}
                <div className="mt-1 flex items-center justify-between border-t-2 border-slate-200 pt-3">
                  <span className="text-sm font-bold text-slate-800">Total</span>
                  <span className="text-base font-extrabold text-[#1A9E9E]">{fmtRp(totalAmount)}</span>
                </div>
                <div className="mt-3 space-y-1.5 rounded-xl border border-amber-100 bg-amber-50 p-3">
                  <p className="text-[11px] leading-relaxed text-amber-900">
                    <b>Syarat pembukaan kelas:</b> Kelas Reguler dibuka jika minimal <b>{REGULER_MIN_PESERTA} peserta</b> terkumpul. Jika kuota
                    belum tercapai, kamu akan ditawari batch berikutnya atau <b>refund penuh</b>.
                  </p>
                  {/* [reguler-pengalihan-saldo-v1] Kalimat lama berbunyi "Namun
                      saldo bisa dialihkan ke Kelas Private atau produk lain" tanpa
                      syarat apa pun — padahal pengalihan HANYA berlaku selama
                      kelasnya belum dimulai. Begitu batch berjalan, saldo tidak
                      bisa dipindah ke mana pun. Dipisah jadi dua kondisi supaya
                      siswa tidak merasa dijanjikan sesuatu yang tak ada. */}
                  <p className="text-[11px] leading-relaxed text-amber-900">
                    <b>Kebijakan pembayaran:</b>
                  </p>
                  <ul className="ml-3.5 list-disc space-y-1 text-[11px] leading-relaxed text-amber-900">
                    <li>
                      <b>Kelas belum dimulai:</b> saldo dapat dialihkan ke Kelas Private atau program lain
                      sesuai kebijakan yang berlaku, dengan mengajukan perubahan program ke tim kami.
                    </li>
                    <li>
                      <b>Kelas sudah berjalan:</b> pembayaran tidak dapat di-refund dan saldo{" "}
                      <b>tidak dapat dialihkan</b> ke Kelas Private maupun produk/program lain.
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                {addonAmount > 0 && (
                  <div className="mt-2.5 flex items-center justify-between border-t border-slate-200 pt-2.5 text-xs text-slate-500">
                    <span>{addonLabelDipilih}</span>
                    <span>+{fmtRp(addonAmount)}</span>
                  </div>
                )}
                <div className="mt-2.5 flex items-center justify-between border-t-2 border-slate-200 pt-2.5">
                  <span className="text-sm font-bold text-slate-800">
                    Total tagihan{program === "Semi Private" ? " (kamu)" : ""}
                  </span>
                  <span className="text-base font-extrabold text-[#1A9E9E]">{fmtRp(totalAmount)}</span>
                </div>
                {/* [tnc-kelas-private-v1] Ringkasan /pengembalian-dana bagian 3 (Kelas Private &
                    Kelas Anak) + jaminan jadwal. Kalau halaman kebijakan berubah, samakan di sini. */}
                {isSessionProg && (
                  <div className="mt-3 space-y-1.5 rounded-xl border border-[#1A9E9E]/20 bg-[#1A9E9E]/5 p-3">
                    <p className="text-[11px] font-bold leading-relaxed text-slate-800">Jadwal &amp; kebijakan kelas:</p>
                    <ul className="ml-3.5 list-disc space-y-1 text-[11px] leading-relaxed text-slate-700">
                      <li>Jadwal dicocokkan dengan pengajar <b>setelah pembayaran</b>, lewat form pendataan. Kalau belum cocok, admin bantu carikan pengajar atau jam lain.</li>
                      <li>Kalau tetap tidak ada yang cocok sebelum kelas dimulai, <b>dana kembali 100%</b>.</li>
                      <li>Pembatalan sebelum sesi pertama: <b>dana kembali 100%</b>. Setelah sesi pertama berjalan: dikembalikan proporsional atas sisa sesi, dikurangi biaya administrasi payment gateway.</li>
                      {/* [masa-berlaku-paket-v1] Rumus sama dengan form Registrasi dashboard:
                          ceil(sesi/4)+1 bulan (10 sesi = 4 bln, 16 sesi = 5 bln, sesuai infografis
                          "Ketentuan Teknis Private Class"). */}
                      <li>Paket <b>{sessions} sesi berlaku {masaBerlakuBulan(sessions)} bulan</b> sejak pembayaran dikonfirmasi. Sisa sesi yang belum terpakai setelah itu hangus.</li>
                      <li>Reschedule (siswa maupun pengajar) paling lambat <b>H-1</b> sebelum kelas. Tanpa pemberitahuan, sesi dianggap hangus. Pengecualian kondisi darurat (sakit, pemadaman listrik, force majeure) berlaku <b>maksimal 2 kali</b> per paket.</li>
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>

          {program === "Kelas Reguler" && (
            <button type="button" onClick={() => setAgreeTerms((v) => !v)} className="group mb-3 flex w-full items-start gap-2.5 text-left">
              <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 transition-all ${agreeTerms ? "border-[#1A9E9E] bg-[#1A9E9E]" : "border-slate-300 group-hover:border-[#1A9E9E]/50"}`}>
                {agreeTerms && <svg className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd"/></svg>}
              </span>
              <span className="text-[12px] leading-snug text-slate-500">
                Dengan ini saya menyetujui <b className="text-slate-700">syarat pembukaan kelas &amp; kebijakan pembayaran</b> Linguo yang tertera di atas.
              </span>
            </button>
          )}

          {/* [tnc-kelas-private-v1] Wajib dicentang sebelum bayar. Pakai <label> (bukan <button>)
              supaya tautan kebijakan di dalamnya sah dan tetap bisa dibuka. */}
          {isSessionProg && (
            <label className="group mb-3 flex w-full cursor-pointer items-start gap-2.5 text-left">
              <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="sr-only" />
              <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border-2 transition-all ${agreeTerms ? "border-[#1A9E9E] bg-[#1A9E9E]" : "border-slate-300 group-hover:border-[#1A9E9E]/50"}`}>
                {agreeTerms && <svg className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd"/></svg>}
              </span>
              <span className="text-[12px] leading-snug text-slate-500">
                Saya sudah membaca dan menyetujui{" "}
                <a href="/syarat-ketentuan" target="_blank" rel="noopener" className="font-bold text-slate-700 underline hover:text-[#1A9E9E]">Syarat &amp; Ketentuan</a>{" "}
                serta{" "}
                <a href="/pengembalian-dana" target="_blank" rel="noopener" className="font-bold text-slate-700 underline hover:text-[#1A9E9E]">Kebijakan Pengembalian Dana</a>{" "}
                Linguo, termasuk jadwal &amp; kebijakan kelas di atas.
              </span>
            </label>
          )}

          {formError && <p className="mb-2 text-center text-xs text-red-500">{formError}</p>}
          <button
            onClick={handlePay}
            disabled={saving || ((program === "Kelas Reguler" || isSessionProg) && !agreeTerms)}
            className="w-full rounded-full bg-[#fbbf24] py-3.5 text-sm font-bold text-slate-900 shadow-lg transition-all hover:bg-[#f59e0b] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Memproses..." : `Bayar ${fmtRp(totalAmount)} →`}
          </button>
          {(program === "Kelas Reguler" || isSessionProg) && !agreeTerms && (
            <p className="mt-2 text-center text-[11px] text-slate-400">Centang persetujuan di atas untuk lanjut bayar.</p>
          )}
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Kamu akan diarahkan ke halaman pembayaran Xendit yang aman
          </p>
        </Card>
      )}
    </div>
  );

}
