"use client";

import { useState, useEffect, Fragment } from "react";
import Image from "next/image";
import {
  Languages, Mic, Users, MessageCircleMore, CheckCircle2, Building2,
  Stethoscope, Scale, GraduationCap, Globe, Briefcase, Calendar,
  MapPin, Phone, Loader2, ChevronDown, ChevronLeft, ChevronRight, Check, Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { supabase } from "@/lib/supabase-client";
import { BRAND_FACTS } from "@/lib/brand-facts";
import {
  LANGUAGES, INDUSTRIES, MODES, LOCATION_TYPES, ONLINE_PLATFORMS, BUDGET_RANGES,
  EQUIPMENT_NEEDS, DAILY_HOURS, TRAVEL_COVER,
} from "@/components/interpreter/constants";
import TautanLegal from "@/components/TautanLegal"; // [xendit-legal-links-v1]
import { COPY, MODE_COPY_EN, LOCATION_LABELS_EN, valueLabel, type Lang, type Copy } from "@/components/interpreter/i18n"; // [interpreter-form-en-v1]

// ---------------------------------------------------------------------------
// FAQ + Industry badges (unchanged from v1)
// ---------------------------------------------------------------------------
const INDUSTRY_BADGES = [
  { icon: Briefcase,     label: "Finance" },
  { icon: Stethoscope,   label: "Healthcare" },
  { icon: Scale,         label: "Legal" },
  { icon: GraduationCap, label: "Education" },
  { icon: Building2,     label: "Government" },
  { icon: Globe,         label: "Hospitality" },
];

// ---------------------------------------------------------------------------
// Wizard steps definition
// ---------------------------------------------------------------------------
// Judul langkah ada di COPY[lang].steps (i18n.ts); di sini cukup ikonnya.
const STEPS = [
  { icon: Calendar },
  { icon: Globe },
  { icon: MapPin },
  { icon: Phone },
];

// [interpreter-form-en-v1] Nomor internasional (+86, +65, ...) harus lolos. Dulu
// selalu di-parse dengan default "ID", jadi "8613800000000" (tanpa +) gagal.
// Urutan: apa adanya dengan default ID → "00<kode negara>" → digit diberi "+".
function parsePhone(raw: string) {
  const trimmed = raw.trim();
  const first = parsePhoneNumberFromString(trimmed, "ID");
  if (first?.isValid()) return first;
  const digits = trimmed.replace(/[^\d]/g, "");
  if (!trimmed.startsWith("+") && digits) {
    const candidates = digits.startsWith("00") ? [digits.slice(2)] : digits.startsWith("0") ? [] : [digits];
    for (const c of candidates) {
      const p = parsePhoneNumberFromString("+" + c);
      if (p?.isValid()) return p;
    }
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------
type FormState = {
  event_title: string; event_date: string; is_multi_day: boolean;
  event_end_date: string; event_start_time: string; event_end_time: string;
  participant_count: string; topic: string;
  industry: string;
  source_language: string; source_language_other: string;
  target_language: string; target_language_other: string;
  bidirectional: boolean; mode: string; interpreter_count: number;
  location_type: string; venue_address: string; venue_city: string;
  online_platform: string; prep_materials_url: string; client_notes: string;
  equipment_needs: string[]; equipment_notes: string; daily_hours: string; travel_cover: string;
  company_name: string; contact_name: string; contact_email: string;
  contact_phone: string; budget_range: string;
};

// __PATCH_INTERPRETER_REDESIGN_B_COLORS__
const initialForm: FormState = {
  event_title: "", event_date: "", is_multi_day: false,
  event_end_date: "", event_start_time: "", event_end_time: "",
  participant_count: "", topic: "",
  industry: "",
  source_language: "Indonesia", source_language_other: "",
  target_language: "", target_language_other: "",
  bidirectional: true, mode: "", interpreter_count: 1,
  location_type: "", venue_address: "", venue_city: "",
  online_platform: "", prep_materials_url: "", client_notes: "",
  equipment_needs: [], equipment_notes: "", daily_hours: "", travel_cover: "",
  company_name: "", contact_name: "", contact_email: "",
  contact_phone: "", budget_range: "",
};

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function InterpreterPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  // [interpreter-form-en-v1] ?lang=en → English. Dibaca sesudah mount (bukan
  // useSearchParams) supaya tak perlu Suspense dan tak ada hydration mismatch.
  const [lang, setLang] = useState<Lang>("id");
  const t: Copy = COPY[lang];
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en") setLang("en");
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  function switchLang(next: Lang) {
    setLang(next);
    const url = new URL(window.location.href);
    if (next === "en") url.searchParams.set("lang", "en");
    else url.searchParams.delete("lang");
    window.history.replaceState(null, "", url.toString());
  }

  const isOnsiteOrHybrid = form.location_type === "onsite" || form.location_type === "hybrid";
  const isOnlineOrHybrid = form.location_type === "online" || form.location_type === "hybrid";

  function set<K extends keyof FormState>(key: K, val: FormState[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }
  function resolveLanguage(value: string, other: string): string {
    return value === "Lainnya" ? other.trim() : value;
  }
  function scrollToForm() {
    if (typeof window !== "undefined") {
      document.getElementById("form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // --------- Per-step validation ---------
  function validateStep(s: number): string | null {
    if (s === 0) {
      if (!form.event_title.trim()) return t.errEventTitle;
      if (!form.event_date) return t.errEventDate;
      if (form.is_multi_day && !form.event_end_date) return t.errEndDate;
    }
    if (s === 1) {
      const src = resolveLanguage(form.source_language, form.source_language_other);
      const tgt = resolveLanguage(form.target_language, form.target_language_other);
      if (!src) return t.errSrc;
      if (!tgt) return t.errTgt;
      if (src === tgt) return t.errSame;
      if (!form.mode) return t.errMode;
    }
    if (s === 2) {
      if (!form.location_type) return t.errLocation;
      if ((form.location_type === "onsite" || form.location_type === "hybrid") && !form.venue_city.trim()) {
        return t.errCity;
      }
      if ((form.location_type === "online" || form.location_type === "hybrid") && !form.online_platform.trim()) {
        return t.errPlatform;
      }
    }
    if (s === 3) {
      if (!form.company_name.trim()) return t.errCompany;
      if (!form.contact_name.trim()) return t.errContact;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact_email)) return t.errEmail;
      if (!parsePhone(form.contact_phone)) return t.errPhone;
    }
    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) { toast.error(err); return; }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    if (typeof window !== "undefined") {
      document.getElementById("wizard-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  function handleBack() {
    setStep((s) => Math.max(s - 1, 0));
    if (typeof window !== "undefined") {
      document.getElementById("wizard-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  function jumpTo(s: number) {
    if (s < step) setStep(s); // only allow going back
  }

  async function handleSubmit() {
    // Final validation across all steps
    for (let i = 0; i < STEPS.length; i++) {
      const err = validateStep(i);
      if (err) {
        toast.error(err);
        setStep(i);
        return;
      }
    }

    setSubmitting(true);
    const phoneParsed = parsePhone(form.contact_phone);
    const srcLang = resolveLanguage(form.source_language, form.source_language_other);
    const tgtLang = resolveLanguage(form.target_language, form.target_language_other);

    const payload = {
      company_name: form.company_name.trim(),
      contact_name: form.contact_name.trim(),
      contact_email: form.contact_email.trim().toLowerCase(),
      contact_phone: phoneParsed!.number,
      event_title: form.event_title.trim(),
      event_date: form.event_date,
      event_end_date: form.is_multi_day && form.event_end_date ? form.event_end_date : null,
      event_start_time: form.event_start_time || null,
      event_end_time: form.event_end_time || null,
      is_multi_day: form.is_multi_day,
      participant_count: form.participant_count ? Number(form.participant_count) : null,
      topic: form.topic.trim() || null,
      industry: form.industry || null,
      source_language: srcLang,
      target_language: tgtLang,
      bidirectional: form.bidirectional,
      mode: form.mode,
      interpreter_count: form.interpreter_count,
      location_type: form.location_type,
      venue_address: isOnsiteOrHybrid ? form.venue_address.trim() || null : null,
      venue_city: isOnsiteOrHybrid ? form.venue_city.trim() || null : null,
      online_platform: isOnlineOrHybrid ? form.online_platform || null : null,
      prep_materials_url: form.prep_materials_url.trim() || null,
      equipment_needs: form.equipment_needs.length ? form.equipment_needs : null,
      equipment_notes: form.equipment_notes.trim() || null,
      daily_hours: form.daily_hours || null,
      travel_cover: form.travel_cover || null,
      // [interpreter-form-en-v1] Penanda untuk tim: brief dari form English → balas dalam English.
      client_notes: lang === "en"
        ? ["[EN form] Client filled the English form — reply in English.", form.client_notes.trim()].filter(Boolean).join("\n")
        : form.client_notes.trim() || null,
      budget_range: form.budget_range || null,
      status: "new",
    };

    const { error } = await supabase.from("interpreter_requests").insert(payload);
    setSubmitting(false);

    if (error) {
      console.error("[interpreter_requests insert]", error);
      toast.error(t.errSubmit);
      return;
    }
    toast.success(t.okSubmit);
    setSubmitted(true);
    if (typeof window !== "undefined") {
      document.getElementById("form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleReset() {
    setForm(initialForm);
    setStep(0);
    setSubmitted(false);
  }

  const StepIcon = STEPS[step].icon;

  return (
    <main className="min-h-screen bg-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* HEADER (sticky) */}
      <header className="sticky top-[var(--promo-bar-h,0px)] z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2 text-slate-800 hover:text-[#1A9E9E] transition-colors">
            <Image src="/images/logo-white.png" alt="Linguo" width={90} height={32} priority className="h-8 w-auto brightness-0" />
          </a>
          <div className="flex items-center gap-3">
            <LangSwitch lang={lang} onChange={switchLang} />
            <a href={`${BRAND_FACTS.contact.whatsappUrl}?text=${encodeURIComponent(t.waText)}`} target="_blank" rel="noopener noreferrer"
              className="bg-[#1A9E9E] hover:bg-[#178888] text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-all active:scale-95">
              {t.contactUs}
            </a>
          </div>
        </div>
      </header>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d4f4f] via-[#1A9E9E] to-[#24b8b8]" />
        <div className="relative max-w-6xl mx-auto px-4 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-4 py-1.5 rounded-full mb-6 tracking-wider uppercase">
              <Languages className="h-3.5 w-3.5" /> {t.heroBadge}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-6">
              <span className="text-[#fbbf24]">{t.heroTitleA}</span><br />{t.heroTitleB}
            </h1>
            <p className="text-white/80 text-base sm:text-lg mb-8 leading-relaxed max-w-xl">
              {t.heroBody}
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={scrollToForm}
                className="bg-[#fbbf24] hover:bg-[#f59e0b] text-slate-900 font-bold px-8 py-4 rounded-full transition-all active:scale-95 text-sm">
                {t.sendInquiry}
              </button>
              <a href={`${BRAND_FACTS.contact.whatsappUrl}?text=${encodeURIComponent(t.waText)}`} target="_blank" rel="noopener noreferrer"
                className="bg-white/15 hover:bg-white/25 text-white font-semibold px-8 py-4 rounded-full transition-all active:scale-95 text-sm backdrop-blur-sm border border-white/20 inline-flex items-center gap-2">
                <MessageCircleMore className="h-4 w-4" /> {t.chatWa}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CLIENTS (logo wall) */}
      <section className="py-10 border-b border-slate-100 bg-slate-50">
        <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-widest mb-6">{t.trustedBy}</p>
        <div className="flex items-center justify-center flex-wrap gap-8 sm:gap-12 px-6 max-w-5xl mx-auto">
          {[
            { name: "AIESEC",   img: "/images/clients/aiesec.png" },
            { name: "BINUS",    img: "/images/clients/binus.png" },
            { name: "Gojek",    img: "/images/clients/gojek.png" },
            { name: "KAI",      img: "/images/clients/kai.png" },
            { name: "Mondelez", img: "/images/clients/mondelez.png" },
          ].map((c) => (
            <img key={c.name} src={c.img} alt={c.name} className="h-8 sm:h-10 object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all" />
          ))}
        </div>
      </section>

      {/* MODE CARDS */}
      <section className="py-12 sm:py-16 border-y border-gray-100">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-2">
            {t.modesTitle}
          </h2>
          <p className="text-gray-600 text-center mb-10 max-w-2xl mx-auto">
            {t.modesSub}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MODES.map((m, i) => {
              const Icon = [Users, Mic, MessageCircleMore][i];
              const mc = lang === "en" ? MODE_COPY_EN[m.value] ?? m : m;
              return (
                <div key={m.value} className="rounded-2xl border border-gray-200 p-6 hover:border-[#1A9E9E]/40 hover:shadow-md transition">
                  <Icon className="h-8 w-8 text-[#1A9E9E] mb-3" />
                  <h3 className="font-semibold text-lg text-gray-900">{mc.label}</h3>
                  <p className="text-sm text-gray-600 mt-1 font-medium">{mc.short}</p>
                  <p className="text-sm text-gray-500 mt-3">{mc.long}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* KENAPA LINGUO */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-10">
            {t.whyTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {t.why.map((b, i) => (
              <div key={i} className="flex gap-4">
                <CheckCircle2 className="h-6 w-6 text-[#1A9E9E] flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">{b.t}</h3>
                  <p className="text-sm text-gray-600 mt-1">{b.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section className="py-12 bg-gray-50">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-8">
            {t.industriesTitle}
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            {INDUSTRY_BADGES.map((b, i) => {
              const Icon = b.icon;
              return (
                <div key={i} className="flex items-center gap-2 rounded-full bg-white border border-gray-200 px-4 py-2 text-sm text-gray-700">
                  <Icon className="h-4 w-4 text-[#1A9E9E]" /> {b.label}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-10">FAQ</h2>
          <div className="space-y-3">
            {t.faq.map((f, i) => (
              <div key={i} className="rounded-xl border border-gray-200">
                <button type="button" onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left font-medium text-gray-900 hover:bg-gray-50 rounded-xl">
                  <span>{f.q}</span>
                  <ChevronDown className={`h-5 w-5 text-gray-400 transition ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && <div className="px-5 pb-4 text-sm text-gray-600">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FORM (WIZARD) */}
      <section id="form" className="py-16 sm:py-24 bg-gradient-to-br from-[#0d4f4f] via-[#1A9E9E] to-[#24b8b8] relative overflow-hidden">
        <div className="mx-auto max-w-3xl px-4">
          {submitted ? (
            <SuccessCard onReset={handleReset} t={t} />
          ) : (
            <>
              <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-2">
                {t.sendInquiry}
              </h2>
              <p className="text-white/70 text-center mb-8">
                {t.formSub}
              </p>

              {/* Step indicator */}
              <StepIndicator step={step} jumpTo={jumpTo} t={t} />

              {/* Wizard card */}
              <div id="wizard-card" className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl">
                {/* Step header */}
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                  <div className="h-11 w-11 rounded-xl bg-[#1A9E9E]/10 text-[#1A9E9E] flex items-center justify-center">
                    <StepIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">{t.stepOf(step + 1, STEPS.length)}</p>
                    <h3 className="font-semibold text-gray-900 text-lg">{t.steps[step].title}</h3>
                  </div>
                </div>

                {/* Step body */}
                <div key={step} className="animate-fadeSlide space-y-4">
                  {step === 0 && <Step1Event form={form} set={set} t={t} />}
                  {step === 1 && <Step2LangMode form={form} set={set} t={t} lang={lang} />}
                  {step === 2 && <Step3Location form={form} set={set} t={t} lang={lang}
                                    isOnsiteOrHybrid={isOnsiteOrHybrid} isOnlineOrHybrid={isOnlineOrHybrid} />}
                  {step === 3 && <Step4Contact form={form} set={set} t={t} lang={lang} />}
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
                  <button type="button" onClick={handleBack} disabled={step === 0}
                    className="px-4 py-2.5 rounded-lg text-gray-700 font-medium hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5 transition">
                    <ChevronLeft className="h-4 w-4" /> {t.back}
                  </button>
                  {step < STEPS.length - 1 ? (
                    <button type="button" onClick={handleNext}
                      className="px-6 py-2.5 rounded-lg bg-[#1A9E9E] text-white font-semibold hover:bg-[#178888] flex items-center gap-1.5 transition shadow-lg shadow-[#1A9E9E]/20">
                      {t.next} <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button type="button" onClick={handleSubmit} disabled={submitting}
                      className="px-6 py-2.5 rounded-lg bg-[#1A9E9E] text-white font-semibold hover:bg-[#178888] disabled:opacity-60 flex items-center gap-1.5 transition shadow-lg shadow-[#1A9E9E]/20">
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      {submitting ? t.sending : t.sendInquiry}
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs text-white/60 text-center mt-6">
                {t.consent}
              </p>
            </>
          )}
        </div>
      </section>

      {/* Local CSS for fade-slide animation */}
      <style jsx>{`
        @keyframes fadeSlide {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        :global(.animate-fadeSlide) { animation: fadeSlide 0.3s ease-out; }
      `}</style>
      {/* FOOTER */}
      <footer className="bg-[#14726E] text-white py-10">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <a href="/" className="inline-block mb-4">
            <Image src="/images/logo-white.png" alt="Linguo" width={113} height={40} className="h-10 w-auto mx-auto" />
          </a>
          <p className="text-white/60 text-sm mb-2">PT. Linguo Edu Indonesia</p>
          <p className="text-white/40 text-xs">Happy Creative Hub, Jl. Cisitu Indah III No.2, Dago, Coblong, Bandung 40135</p>
          <div className="border-t border-white/20 mt-6 pt-6 text-xs text-white/40">
            <TautanLegal className="mb-2" />
            © {new Date().getFullYear()} Linguo.id
          </div>
        </div>
      </footer>

      {/* sentinel: __PATCH_INTERPRETER_REDESIGN_A_CHROME__ */}
    </main>
  );
}

// ===========================================================================
// Step Indicator
// ===========================================================================
function StepIndicator({ step, jumpTo, t }: { step: number; jumpTo: (s: number) => void; t: Copy }) {
  return (
    <div className="mb-8">
      {/* Mobile: compact bar */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-white">{t.stepShort(step + 1, STEPS.length)}</span>
          <span className="text-xs text-white/80">{t.steps[step].title}</span>
        </div>
        <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
          <div className="h-full bg-white transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>

      {/* Desktop: dot stepper */}
      <div className="hidden sm:flex items-center max-w-2xl mx-auto">
        {STEPS.map((_s, i) => (
          <Fragment key={i}>
            <button type="button" onClick={() => jumpTo(i)}
              disabled={i > step}
              className={`group flex flex-col items-center gap-2 ${i < step ? "cursor-pointer" : i === step ? "cursor-default" : "cursor-not-allowed"}`}>
              <div className={`h-10 w-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-200
                ${i < step ? "bg-white text-[#1A9E9E] shadow-md shadow-black/20" :
                  i === step ? "bg-white text-[#1A9E9E] ring-4 ring-white/30 shadow-lg shadow-black/25" :
                  "bg-white/15 text-white border border-white/40"}`}>
                {i < step ? <Check className="h-5 w-5" /> : i + 1}
              </div>
              <span className={`text-xs font-medium ${i <= step ? "text-white" : "text-white/70"}`}>{t.steps[i].short}</span>
            </button>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mx-3 mb-6 transition-all duration-300 ${i < step ? "bg-white" : "bg-white/30"}`} />
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

// ===========================================================================
// Step 1: Event
// ===========================================================================
function Step1Event({ form, set, t }: any) {
  return (
    <>
      <Field label={t.eventTitle} required>
        <input type="text" value={form.event_title} onChange={(e) => set("event_title", e.target.value)}
          placeholder={t.eventTitlePh} className={inputCls} />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.eventDate} required>
          <input type="date" value={form.event_date} onChange={(e) => set("event_date", e.target.value)} className={inputCls} />
          <QuickChips
            options={[
              { label: t.dateChips[0], val: addDays(1) },
              { label: t.dateChips[1], val: addDays(7) },
              { label: t.dateChips[2], val: addDays(14) },
              { label: t.dateChips[3], val: addDays(30) },
            ]}
            onSelect={(v) => set("event_date", v)}
            isActive={(v) => form.event_date === v}
          />
        </Field>
        <Field label={t.multiDay}>
          <label className="flex items-center gap-2 h-[42px] px-3 cursor-pointer">
            <input type="checkbox" checked={form.is_multi_day}
              onChange={(e) => set("is_multi_day", e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-[#1A9E9E] focus:ring-[#1A9E9E]" />
            <span className="text-sm text-gray-700">{t.multiDayLabel}</span>
          </label>
        </Field>
      </div>
      {form.is_multi_day && (
        <Field label={t.endDate} required>
          <input type="date" value={form.event_end_date}
            onChange={(e) => set("event_end_date", e.target.value)} className={inputCls} />
        </Field>
      )}
      <div className="grid grid-cols-2 gap-4">
        <Field label={t.startTime}>
          <input type="time" value={form.event_start_time}
            onChange={(e) => set("event_start_time", e.target.value)} className={inputCls} />
          <QuickChips
            options={["08:00", "09:00", "10:00", "13:00", "14:00"]}
            onSelect={(v) => set("event_start_time", v)}
            isActive={(v) => form.event_start_time === v}
          />
        </Field>
        <Field label={t.endTime}>
          <input type="time" value={form.event_end_time}
            onChange={(e) => set("event_end_time", e.target.value)} className={inputCls} />
          <QuickChips
            options={["11:00", "12:00", "16:00", "17:00", "18:00"]}
            onSelect={(v) => set("event_end_time", v)}
            isActive={(v) => form.event_end_time === v}
          />
        </Field>
      </div>
      <Field label={t.participants}>
        <input type="number" min={1} value={form.participant_count}
          onChange={(e) => set("participant_count", e.target.value)}
          placeholder={t.participantsPh} className={inputCls} />
        <QuickChips
          options={[
            { label: "<10", val: "5" },
            { label: "10–30", val: "20" },
            { label: "30–50", val: "40" },
            { label: "50–100", val: "75" },
            { label: "100–300", val: "200" },
            { label: ">300", val: "500" },
          ]}
          onSelect={(v) => set("participant_count", v)}
          isActive={(v) => form.participant_count === v}
        />
      </Field>
      <Field label={t.topic}>
        <input type="text" value={form.topic} onChange={(e) => set("topic", e.target.value)}
          placeholder={t.topicPh} className={inputCls} />
        <QuickChips
          options={["Investor Pitch", "Product Launch", "Training", "Conference", "Board Meeting", "Site Visit", "Workshop", "Negotiation"]}
          onSelect={(v) => set("topic", v)}
          isActive={(v) => form.topic === v}
        />
      </Field>
    </>
  );
}

// ===========================================================================
// Step 2: Language & Mode
// ===========================================================================
function Step2LangMode({ form, set, t, lang }: any) {
  return (
    <>
      <Field label={t.industry}>
        <select value={form.industry} onChange={(e) => set("industry", e.target.value)} className={inputCls}>
          <option value="">{t.industryPh}</option>
          {INDUSTRIES.map((i) => <option key={i} value={i}>{valueLabel(lang, i)}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.sourceLang} required>
          <select value={form.source_language} onChange={(e) => set("source_language", e.target.value)} className={inputCls}>
            {LANGUAGES.map((l) => <option key={l} value={l}>{valueLabel(lang, l)}</option>)}
            <option value="Lainnya">{t.otherType}</option>
          </select>
          {form.source_language === "Lainnya" && (
            <input type="text" value={form.source_language_other}
              onChange={(e) => set("source_language_other", e.target.value)}
              placeholder={t.otherLangPh} className={`${inputCls} mt-2`} />
          )}
        </Field>
        <Field label={t.targetLang} required>
          <select value={form.target_language} onChange={(e) => set("target_language", e.target.value)} className={inputCls}>
            <option value="">{t.chooseLang}</option>
            {LANGUAGES.map((l) => <option key={l} value={l}>{valueLabel(lang, l)}</option>)}
            <option value="Lainnya">{t.otherType}</option>
          </select>
          {form.target_language === "Lainnya" && (
            <input type="text" value={form.target_language_other}
              onChange={(e) => set("target_language_other", e.target.value)}
              placeholder={t.otherLangPh} className={`${inputCls} mt-2`} />
          )}
        </Field>
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={form.bidirectional}
          onChange={(e) => set("bidirectional", e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-[#1A9E9E] focus:ring-[#1A9E9E]" />
        <span className="text-sm text-gray-700">
          {t.bidirectional}
        </span>
      </label>
      <Field label={t.mode} required>
        <div className="space-y-2">
          {MODES.map((m) => (
            <label key={m.value}
              className={`flex gap-3 p-3 rounded-lg border cursor-pointer transition ${form.mode === m.value ? "border-[#1A9E9E] bg-[#1A9E9E]/10" : "border-gray-200 hover:border-gray-300"}`}>
              <input type="radio" name="mode" value={m.value} checked={form.mode === m.value}
                onChange={(e) => set("mode", e.target.value)}
                className="mt-1 h-4 w-4 text-[#1A9E9E] focus:ring-[#1A9E9E]" />
              <div>
                <div className="font-medium text-gray-900">{lang === "en" ? MODE_COPY_EN[m.value]?.label ?? m.label : m.label}</div>
                <div className="text-xs text-gray-600 mt-0.5">{lang === "en" ? MODE_COPY_EN[m.value]?.long ?? m.long : m.long}</div>
              </div>
            </label>
          ))}
        </div>
      </Field>
      <Field label={t.interpreterCount}>
        <input type="number" min={1} max={10} value={form.interpreter_count}
          onChange={(e) => set("interpreter_count", Math.max(1, Number(e.target.value) || 1))}
          className={inputCls} />
        <QuickChips
          options={[1, 2, 3, 4]}
          onSelect={(v) => set("interpreter_count", v)}
          isActive={(v) => form.interpreter_count === v}
        />
        <p className="text-xs text-gray-500 mt-1">
          {t.interpreterHint}
        </p>
      </Field>
    </>
  );
}

// ===========================================================================
// Step 3: Location & Materials
// ===========================================================================
function Step3Location({ form, set, t, lang, isOnsiteOrHybrid, isOnlineOrHybrid }: any) {
  return (
    <>
      <Field label={t.locationType} required>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {LOCATION_TYPES.map((lt) => (
            <label key={lt.value}
              className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer text-sm transition ${form.location_type === lt.value ? "border-[#1A9E9E] bg-[#1A9E9E]/10 text-[#1A9E9E]" : "border-gray-200 hover:border-gray-300 text-gray-700"}`}>
              <input type="radio" name="location_type" value={lt.value}
                checked={form.location_type === lt.value}
                onChange={(e) => set("location_type", e.target.value)}
                className="h-4 w-4 text-[#1A9E9E] focus:ring-[#1A9E9E]" />
              {lang === "en" ? LOCATION_LABELS_EN[lt.value] ?? lt.label : lt.label}
            </label>
          ))}
        </div>
      </Field>
      {isOnsiteOrHybrid && (
        <>
          <Field label={t.venueAddress}>
            <input type="text" value={form.venue_address}
              onChange={(e) => set("venue_address", e.target.value)}
              placeholder={t.venueAddressPh} className={inputCls} />
          </Field>
          <Field label={t.city} required>
            <input type="text" value={form.venue_city}
              onChange={(e) => set("venue_city", e.target.value)}
              placeholder={t.cityPh} className={inputCls} />
            <QuickChips
              options={["Jakarta", "Bandung", "Surabaya", "Bali", "Yogyakarta", "Medan", "Semarang"]}
              onSelect={(v) => set("venue_city", v)}
              isActive={(v) => form.venue_city === v}
            />
          </Field>
        </>
      )}
      {isOnlineOrHybrid && (
        <Field label={t.platform} required>
          <select value={form.online_platform}
            onChange={(e) => set("online_platform", e.target.value)} className={inputCls}>
            <option value="">{t.platformPh}</option>
            {ONLINE_PLATFORMS.map((p) => <option key={p} value={p}>{valueLabel(lang, p)}</option>)}
          </select>
        </Field>
      )}
      {/* [interpreter-equipment-v1] Alat & logistik: penentu besar harga penawaran. */}
      <Field label={t.equipment}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {EQUIPMENT_NEEDS.map((eq) => {
            const active = form.equipment_needs.includes(eq);
            return (
              <label key={eq}
                className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer text-sm transition ${active ? "border-[#1A9E9E] bg-[#1A9E9E]/10 text-[#1A9E9E]" : "border-gray-200 hover:border-gray-300 text-gray-700"}`}>
                <input type="checkbox" checked={active}
                  onChange={() => set("equipment_needs", active
                    ? form.equipment_needs.filter((v: string) => v !== eq)
                    : [...form.equipment_needs, eq])}
                  className="h-4 w-4 text-[#1A9E9E] focus:ring-[#1A9E9E] rounded" />
                {valueLabel(lang, eq)}
              </label>
            );
          })}
        </div>
        <input type="text" value={form.equipment_notes}
          onChange={(e) => set("equipment_notes", e.target.value)}
          placeholder={t.equipmentPh} className={`${inputCls} mt-2`} />
      </Field>
      <Field label={t.dailyHours}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DAILY_HOURS.map((h) => (
            <button key={h} type="button" onClick={() => set("daily_hours", h)}
              className={`p-2.5 rounded-lg border text-xs transition ${form.daily_hours === h ? "border-[#1A9E9E] bg-[#1A9E9E]/10 text-[#1A9E9E]" : "border-gray-200 hover:border-gray-300 text-gray-700"}`}>
              {valueLabel(lang, h)}
            </button>
          ))}
        </div>
      </Field>
      {isOnsiteOrHybrid && (
        <Field label={t.travel}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {TRAVEL_COVER.map((tc) => (
              <button key={tc} type="button" onClick={() => set("travel_cover", tc)}
                className={`p-2.5 rounded-lg border text-xs transition ${form.travel_cover === tc ? "border-[#1A9E9E] bg-[#1A9E9E]/10 text-[#1A9E9E]" : "border-gray-200 hover:border-gray-300 text-gray-700"}`}>
                {valueLabel(lang, tc)}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {t.travelHint}
          </p>
        </Field>
      )}
      <Field label={t.prepUrl}>
        <input type="url" value={form.prep_materials_url}
          onChange={(e) => set("prep_materials_url", e.target.value)}
          placeholder={t.prepUrlPh} className={inputCls} />
      </Field>
      <Field label={t.notes}>
        <textarea value={form.client_notes} onChange={(e) => set("client_notes", e.target.value)}
          rows={3} placeholder={t.notesPh} className={inputCls} />
      </Field>
    </>
  );
}

// ===========================================================================
// Step 4: Contact
// ===========================================================================
function Step4Contact({ form, set, t, lang }: any) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.company} required>
          <input type="text" value={form.company_name}
            onChange={(e) => set("company_name", e.target.value)} className={inputCls} />
        </Field>
        <Field label={t.contactName} required>
          <input type="text" value={form.contact_name}
            onChange={(e) => set("contact_name", e.target.value)} className={inputCls} />
        </Field>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.email} required>
          <input type="email" value={form.contact_email}
            onChange={(e) => set("contact_email", e.target.value)}
            placeholder={t.emailPh} className={inputCls} />
        </Field>
        <Field label={t.phone} required>
          <input type="tel" value={form.contact_phone}
            onChange={(e) => set("contact_phone", e.target.value)}
            placeholder={t.phonePh} className={inputCls} />
          {t.phoneHint && <p className="text-xs text-gray-500 mt-1">{t.phoneHint}</p>}
        </Field>
      </div>
      <Field label={t.budget}>
        <select value={form.budget_range} onChange={(e) => set("budget_range", e.target.value)} className={inputCls}>
          <option value="">{t.budgetPh}</option>
          {BUDGET_RANGES.map((b) => <option key={b} value={b}>{valueLabel(lang, b)}</option>)}
        </select>
      </Field>
    </>
  );
}

// ===========================================================================
// Success card
// ===========================================================================
function SuccessCard({ onReset, t }: { onReset: () => void; t: Copy }) {
  return (
    <div className="bg-white rounded-3xl p-8 sm:p-12 text-center shadow-2xl">
      <div className="mx-auto h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-5">
        <CheckCircle2 className="h-9 w-9 text-green-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.successTitle}</h2>
      <p className="text-gray-600 max-w-md mx-auto">
        {t.successBodyA}<strong>{t.successBodyStrong}</strong>{t.successBodyB}
      </p>
      <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A9E9E]/10 text-[#1A9E9E] text-sm">
        <Sparkles className="h-4 w-4" /> {t.successRef}
      </div>
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <button onClick={onReset}
          className="px-5 py-2.5 rounded-lg bg-[#1A9E9E] text-white font-medium hover:bg-[#178888] transition">
          {t.sendAgain}
        </button>
        <a href={BRAND_FACTS.contact.whatsappUrl} target="_blank" rel="noopener noreferrer"
          className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition inline-flex items-center justify-center gap-2">
          <MessageCircleMore className="h-4 w-4" /> {t.waLinguo}
        </a>
      </div>
    </div>
  );
}

// ===========================================================================
// [interpreter-form-en-v1] Saklar bahasa ID | EN
// ===========================================================================
function LangSwitch({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="flex items-center rounded-full border border-slate-200 p-0.5 text-xs font-semibold" role="group" aria-label="Language">
      {(["id", "en"] as const).map((l) => (
        <button key={l} type="button" onClick={() => onChange(l)} aria-pressed={lang === l}
          className={`px-2.5 py-1 rounded-full transition ${lang === l ? "bg-[#1A9E9E] text-white" : "text-slate-500 hover:text-slate-800"}`}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

// ===========================================================================
// QuickChips + date helper
// ===========================================================================
function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

type ChipOpt = string | number | { label: string; val: any };
function QuickChips({ options, onSelect, isActive }: {
  options: ChipOpt[];
  onSelect: (val: any) => void;
  isActive?: (val: any) => boolean;
}) {
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {options.map((opt, i) => {
        const isObj = typeof opt === "object" && opt !== null && "label" in (opt as any);
        const label = isObj ? (opt as any).label : String(opt);
        const val = isObj ? (opt as any).val : opt;
        const active = isActive ? isActive(val) : false;
        return (
          <button type="button" key={i} onClick={() => onSelect(val)}
            className={`px-2.5 py-1 rounded-full text-xs border transition ${
              active
                ? "bg-[#1A9E9E]/10 text-[#1A9E9E] border-[#1A9E9E]/40 font-medium"
                : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 hover:border-gray-300"
            }`}>
            {label}
          </button>
        );
      })}
    </div>
  );
}

// ===========================================================================
// UI helpers
// ===========================================================================
const inputCls = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#1A9E9E] focus:ring-2 focus:ring-[#1A9E9E]/20 outline-none transition";

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}
