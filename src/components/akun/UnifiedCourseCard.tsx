"use client";

import { motion } from "framer-motion";
import {
  User,
  Users,
  Baby,
  ClipboardList,
  Clock,
  GraduationCap,
  Calendar,
  Video,
  Info,
  Heart,
  Target,
  FileText,
  type LucideIcon,
} from "lucide-react";
import { getFlagUrl } from "@/lib/lang-visuals";
import { displayLanguage } from "@/lib/classLanguage";
import { jamBerzona } from '@/lib/jamSiswa';
import { useT, useUiLang } from "@/lib/uiLang"; // [ui-lang-switcher-v1]
import { sapaan } from "@/lib/teacherName"; // [panggilan-pengajar-v1]

// ── Types ──────────────────────────────────────────────────────────
export type CourseReg = {
  id: string;
  product: string;
  language: string;
  level: string;
  status: string;
  sessions_total: number;
  sessions_used: number;
  duration: string;
  total_amount: number;
  payment_status: string;
  registration_date: string;
  teacher_id?: string;
  teachers?: { name: string; whatsapp?: string } | null;
  payment_proof_url?: string | null;
  payment_proof_uploaded_at?: string | null;
  payment_verified_at?: string | null;
  payment_rejection_reason?: string | null;
  batch_id?: string | null;
  // [jadwal-batch-kalender-v1] nama kolom = tabel `regular_batches` yang asli
  batch?: {
    id: string;
    batch_code: string;
    session_day: string;
    session_start_time: string;
    start_date: string;
    end_date: string;
    zoom_link?: string;
    total_sessions?: number | null;
  } | null;
};

type ScheduleItem = {
  id: string;
  registration_id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
};

// ── Product badge config ──────────────────────────────────────────
const PRODUCT_BADGE: Record<string, { label: string; icon: LucideIcon; color: string; bg: string }> = {
  "Kelas Private":            { label: "Private",   icon: User,          color: "text-teal-700",   bg: "bg-teal-50" },
  "Kelas Reguler":            { label: "Reguler",   icon: Users,         color: "text-blue-700",   bg: "bg-blue-50" },
  "Kelas Kids":               { label: "Kids",      icon: Baby,          color: "text-purple-700", bg: "bg-purple-50" },
  "English Test Preparation": { label: "Test Prep", icon: ClipboardList, color: "text-amber-700",  bg: "bg-amber-50" },
};

// ── Helpers ────────────────────────────────────────────────────────
// [reguler-english-conversation-v1] tabel bendera lokal dibuang — pakai sumber
// tunggal @/lib/lang-visuals yang sudah menormalkan nama kelas reguler
// ("English - Conversation A1.1 (ENG-A11-AUG26)" -> bendera English).

const LEVEL_SEQUENCE = ["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","A2.4","B1.1","B1.2","B1.3","B1.4","B1.5","B2.1","B2.2","B2.3","B2.4","B2.5","B2.6","B2.7"];
const LEVEL_MILESTONES = ["A1","A2","B1","B2"];

function getLevelProgress(level: string) {
  const idx = LEVEL_SEQUENCE.indexOf(level);
  return idx >= 0 ? ((idx + 1) / LEVEL_SEQUENCE.length) * 100 : 5;
}

// ── Props ──────────────────────────────────────────────────────────
type Props = {
  reg: CourseReg;
  index: number;
  /** Upcoming schedule for this registration (first one only) */
  nextSchedule?: ScheduleItem | null;
  /** User id (needed for PaymentCard) */
  userId?: string;
  /** Callbacks */
  onDetail?: (reg: CourseReg) => void;
  onBooking?: (reg: CourseReg) => void;
  /** Render prop for the payment section — receives reg + userId */
  renderPayment?: (reg: CourseReg, userId: string) => React.ReactNode;
  /** Card variant — "pending" renders the sidebar-style compact card */
  variant?: "active" | "pending";
};

export default function UnifiedCourseCard({
  reg,
  index,
  nextSchedule,
  userId,
  onDetail,
  onBooking,
  renderPayment,
  variant = "active",
}: Props) {
  const t = useT(); // [ui-lang-switcher-v1]
  const uiLang = useUiLang();
  const dateLocale = uiLang === "en" ? "en-GB" : "id-ID";
  const badge = PRODUCT_BADGE[reg.product] || PRODUCT_BADGE["Kelas Private"];
  const BadgeIcon = badge.icon;
  const isReguler = reg.product === "Kelas Reguler";
  const isKids = reg.product === "Kelas Kids";
  const isTestPrep = reg.product === "English Test Preparation";
  const isPrivate = reg.product === "Kelas Private";
  const progress = reg.sessions_total > 0 ? Math.round((reg.sessions_used / reg.sessions_total) * 100) : 0;
  const levelProgress = getLevelProgress(reg.level || "A1.1");
  const currentMilestone = LEVEL_MILESTONES.indexOf((reg.level || "A1").split(".")[0]);
  const nextClassDate = nextSchedule ? new Date(nextSchedule.scheduled_at) : null;
  const isPendingPayment = reg.status === "Menunggu Pembayaran";
  const isActive = reg.status === "Aktif";

  // ── Pending variant — PaymentCard penuh + WA fallback ──────────
  if (variant === "pending") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.08 }}
        className="rounded-2xl border shadow-sm p-4 bg-amber-50 border-amber-200 overflow-hidden"
      >
        {/* Header: flag + bahasa + level */}
        <div className="flex items-center gap-3 mb-3">
          <div className="h-11 w-11 rounded-xl bg-white border flex items-center justify-center shrink-0">
            <img src={getFlagUrl(reg.language || "")} alt="" className="h-6 w-6 object-contain" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 truncate" title={displayLanguage(reg.language) || reg.product}>{displayLanguage(reg.language) || reg.product}</h4>
            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${badge.bg} ${badge.color} whitespace-nowrap`}>
                <BadgeIcon className="w-3 h-3" strokeWidth={2.5} />
                {badge.label}
              </span>
              <span className="inline-flex items-center rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-700">{reg.level}</span>
            </div>
          </div>
        </div>

        {/* [enroll-remove-manual-transfer-v1] PaymentCard — Xendit (otomatis) + kontak admin via WA.
            WA fallback sekunder duplikat dihapus (PaymentCard sudah punya link WA sendiri). */}
        {renderPayment && userId && (
          <div>
            {renderPayment(reg, userId)}
          </div>
        )}
      </motion.div>
    );
  }

  // ── Active / main variant ────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className={`rounded-2xl border shadow-sm p-4 hover:shadow-md transition-shadow ${
        isPendingPayment ? "bg-amber-50 border-amber-200" : "bg-white border-gray-100"
      }`}
    >
      {/* Payment status banner */}
      {isPendingPayment && (
        <div className="flex items-center gap-2 mb-3 text-amber-700 bg-amber-100 rounded-xl px-3 py-1.5">
          <Clock className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span className="text-xs font-semibold">Menunggu Pembayaran</span>
        </div>
      )}

      {/* Header: Flag + Language + Product Badge */}
      <div className="flex items-center gap-3 mb-3">
        <div className="h-11 w-11 shrink-0 rounded-xl bg-teal-50 flex items-center justify-center shadow-sm">
          <img src={getFlagUrl(reg.language)} alt="" className="h-6 w-6 object-contain" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-gray-900 truncate">{displayLanguage(reg.language)}</h4>
          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap ${badge.bg} ${badge.color}`}>
              <BadgeIcon className="w-3 h-3" strokeWidth={2.5} />
              {t(badge.label)}
            </span>
            {reg.duration && <span className="text-[10px] text-gray-400 whitespace-nowrap">{reg.duration} {t("mnt/sesi")}</span>}
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-700">{reg.level}</span>
      </div>

      {/* Teacher */}
      {reg.teachers && (
        <div className="flex items-center gap-1.5 mb-3 text-xs text-gray-500">
          <GraduationCap className="w-3.5 h-3.5" strokeWidth={2} />
          <span>{sapaan(reg.teachers.name)}</span>
        </div>
      )}

      {/* ── PRODUCT-SPECIFIC CONTENT ── */}

      {/* REGULER: Batch info */}
      {isReguler && reg.batch && (
        <div className="mb-3 rounded-xl bg-blue-50/70 border border-blue-100 p-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wide">{t("Jadwal Tetap")}</span>
            <span className="text-[10px] text-blue-500 font-medium">{reg.batch.batch_code}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-blue-800">
            <Calendar className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span className="font-semibold">{reg.batch.session_day}, {String(reg.batch.session_start_time || "").slice(0, 5)} WIB</span>
          </div>
          {reg.batch.start_date && reg.batch.end_date && (
            <p className="text-[10px] text-blue-500">
              {t("Periode")}: {new Date(reg.batch.start_date).toLocaleDateString(dateLocale, { day: "numeric", month: "short" })} — {new Date(reg.batch.end_date).toLocaleDateString(dateLocale, { day: "numeric", month: "short", year: "numeric" })}
            </p>
          )}
          {reg.batch.zoom_link && (
            <a href={reg.batch.zoom_link} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 hover:text-blue-700 mt-1">
              <Video className="w-3.5 h-3.5" strokeWidth={2.5} />
              {t("Buka Zoom")}
            </a>
          )}
        </div>
      )}

      {/* REGULER without batch: fallback */}
      {isReguler && !reg.batch && isActive && (
        <div className="mb-3 rounded-xl bg-blue-50/50 border border-blue-100 px-3 py-2 text-xs text-blue-600 flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={2} />
          <span>{t("Jadwal batch akan segera diinfokan admin via WhatsApp")}</span>
        </div>
      )}

      {/* KIDS: Parent-friendly note */}
      {isKids && isActive && (
        <div className="mb-3 rounded-xl bg-purple-50/70 border border-purple-100 px-3 py-2 text-xs text-purple-700 flex items-start gap-1.5">
          <Heart className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={2.5} fill="currentColor" />
          <span>{t("Kelas disesuaikan untuk anak usia 5–12 tahun")} · {reg.duration === "30" ? t("30 menit") : t("45 menit")}/{t("sesi")}</span>
        </div>
      )}

      {/* TEST PREP: Target info */}
      {isTestPrep && isActive && (
        <div className="mb-3 rounded-xl bg-amber-50/70 border border-amber-100 px-3 py-2 text-xs text-amber-700 flex items-start gap-1.5">
          <Target className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={2.5} />
          <span>{t("Target")}: {reg.language} · {reg.sessions_total > 0 ? `${reg.sessions_total} ${t("sesi persiapan")}` : t("Sesi diatur admin")}</span>
        </div>
      )}

      {/* Next class countdown (all products) */}
      {nextClassDate && isActive && (
        <div className="mb-3 rounded-xl bg-emerald-50 border border-emerald-100 px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold whitespace-nowrap">
              <Calendar className="w-3.5 h-3.5" strokeWidth={2.5} />
              {t("Kelas berikutnya")}:
            </span>
            <span className="text-emerald-700 font-bold">
              {nextClassDate.toLocaleDateString(dateLocale, { weekday: "short", day: "numeric", month: "short" })} · {jamBerzona(nextClassDate, dateLocale)}
            </span>
          </div>
        </div>
      )}

      {/* Session progress */}
      <div className="mb-1">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-500">{isReguler ? t("Pertemuan") : t("Sesi")}</span>
          <span className="font-semibold text-gray-700">{reg.sessions_used}/{reg.sessions_total} ({progress}%)</span>
        </div>
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-teal-400 to-teal-600"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, delay: index * 0.1 + 0.3 }}
          />
        </div>
      </div>

      {/* Payment card (for pending payment active cards) */}
      {isPendingPayment && userId && renderPayment && renderPayment(reg, userId)}

      {/* Booking button — only for active PRIVATE classes with teacher */}
      {isActive && reg.teacher_id && isPrivate && (
        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={(e) => { e.stopPropagation(); onDetail?.(reg); }}
            className="inline-flex h-10 shrink-0 items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors sm:h-auto"
          >
            <FileText className="w-3.5 h-3.5" strokeWidth={2.5} />
            {t("Detail")}
          </button>
          <button
            onClick={() => onBooking?.(reg)}
            className="flex-1 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors shadow-sm"
          >
            <Calendar className="w-4 h-4" strokeWidth={2.5} />
            {t("Booking Sesi")}
          </button>
        </div>
      )}

      {/* Detail button for Reguler/Kids/TestPrep active classes */}
      {isActive && !isPrivate && (
        <button
          onClick={(e) => { e.stopPropagation(); onDetail?.(reg); }}
          className="w-full mt-3 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
        >
          <FileText className="w-3.5 h-3.5" strokeWidth={2.5} />
          {t("Lihat Detail Kelas")}
        </button>
      )}

      {/* Level progress */}
      <div className="mt-3 pt-3 border-t border-gray-50">
        <div className="flex justify-between mb-1.5">
          <span className="text-[10px] font-medium text-gray-400">{t("Level Progress")}</span>
          <span className="text-xs font-bold text-teal-600">{reg.level}</span>
        </div>
        <div className="relative">
          <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-teal-600 transition-all duration-700" style={{ width: levelProgress + "%" }} />
          </div>
          <div className="flex justify-between mt-1">
            {LEVEL_MILESTONES.map((m, mi) => (
              <div key={m} className="flex flex-col items-center" style={{ width: "25%" }}>
                <div className={`h-1.5 w-1.5 rounded-full -mt-[6px] ${mi <= currentMilestone ? "bg-teal-600" : "bg-gray-300"}`} />
                <span className={`text-[8px] mt-0.5 ${mi <= currentMilestone ? "text-teal-600 font-bold" : "text-gray-400"}`}>{m}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
