// [pendataan-siswa-private-v1] Form Pendataan Siswa — pengganti Google Form.
//
// Dibuka siswa lewat link ber-token yang dibagikan admin dari dashboard setelah
// tagihan private dibuat / pembayaran masuk. Datanya langsung mendarat di tabel
// yang sama dengan data pembayaran (lihat migrasi 20260805120000), jadi tidak
// ada lagi langkah "salin dari spreadsheet ke dashboard".
//
// [pendataan-wizard-v3] Dulu semua pertanyaan tertumpuk di satu halaman panjang
// dan bagian jadwal memakan 7 blok "Pagi/Siang/Malam + tambah jam spesifik" —
// siswa capek sebelum sampai bawah. Sekarang: 4 langkah pendek, dan jadwalnya
// jadi kisi (hari × jam) yang tiap kotaknya 30 menit, tinggal ketuk/geser.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2,
  ChevronDown, ChevronLeft, ChevronRight, Clock, Globe, GraduationCap, Heart, History, Loader2, Mail,
  MapPin, Megaphone, MessageCircle, Phone, Plus, School, SearchX, Sparkles, Target, Trash2, User, Users, X,
} from "lucide-react";
import { WILAYAH_ID, getCitiesByProvince } from "@/lib/wilayah-id";
import { NEGARA, NEGARA_ID, isIndonesia } from "@/lib/negara";
import type { HasilCocok } from "@/lib/cocokJadwal";

const TEAL = "#1A9E9E";
const WA_CS = "6282116859493";

type IntakeForm = {
  token: string;
  status: "pending" | "submitted";
  contact_name: string | null;
  contact_whatsapp: string | null;
  contact_email: string | null;
  language: string | null;
  program: string | null;
  level: string | null;
  full_name: string | null;
  nickname: string | null;
  whatsapp: string | null;
  email: string | null;
  preferred_schedule: string | null;
  birth_date: string | null;
  institution: string | null;
  learning_goal: string | null;
  hobby: string | null;
  // [teacher-gender-pref-v1]
  teacher_gender_pref: string | null;
  // [teacher-gender-stock-v1] true kalau pengajar aktif bahasa ini ada yang
  // pria DAN wanita — kalau tidak, pertanyaannya tidak ditampilkan.
  teacher_gender_choice?: boolean;
  // [pendataan-reguler-v1] Kelas batch (Reguler / Test Prep): jadwal sudah pasti
  // per batch → langkah Jadwal tidak ditampilkan.
  is_batch?: boolean;
  prior_experience: string | null;
  // [pendataan-domisili-referral-v1]
  // [pendataan-negara-v1] `country` kosong = baris lama, waktu itu formulirnya
  // cuma bisa Indonesia. `province` menampung "negara bagian / wilayah" untuk
  // siswa luar negeri — kolomnya sengaja tidak digandakan.
  country: string | null;
  province: string | null;
  city: string | null;
  referral_source: string | null;
  // [pendataan-alamat-offline-v1] Alamat detail — cuma ditanyakan kalau
  // kelasnya offline. `class_mode` dihitung server dari registrasi/tagihannya.
  class_mode: "online" | "offline" | null;
  address: string | null;
  district: string | null;
  postal_code: string | null;
  // [pendataan-peserta-semi-v1] Peserta lain kelas Semi-Private. `peer_count`
  // & `peer_fixed` dihitung server dari ukuran grup di registrasi/tagihan.
  additional_participants?: Partial<Peer>[] | null;
  peer_count?: number;
  peer_fixed?: boolean;
  // [pendataan-durasi-sesi-v1] Durasi satu sesi (menit) dari registrasi/tagihan.
  session_minutes?: number | null;
  // [pendataan-siswa-lama-v1] Data diri dari pendaftaran sebelumnya (form lama
  // yang sudah dikirim + baris students). Cuma mengisi kolom yang masih kosong.
  prefill?: {
    siswaLama: boolean;
    data: Partial<Record<
      "full_name" | "nickname" | "whatsapp" | "email" | "birth_date" | "institution" | "country"
      | "province" | "city" | "referral_source" | "hobby" | "teacher_gender_pref", string>>;
  } | null;
};

/** Satu peserta selain yang mengisi form. `experience` disimpan sebagai
 *  `prior_experience`; usia diketik sebagai teks supaya kolomnya bisa kosong. */
type Peer = {
  name: string;
  nickname: string;
  wa: string;
  email: string;
  age: string;
  prior_experience: string;
};

const EMPTY_PEER: Peer = { name: "", nickname: "", wa: "", email: "", age: "", prior_experience: "" };
const MAX_PEERS = 5;

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const DAYS_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

// ── Jadwal: 1 kotak = 30 menit ────────────────────────────────────────────────
// Kotak disimpan sebagai "hari|menit-sejak-tengah-malam" (contoh "0|780" =
// Senin 13.00). Waktu selalu WIB, sama seperti jadwal kelas di dashboard.
const STEP_MIN = 30;
const EARLY_START = 6 * 60;   // 06.00 — disembunyikan sampai siswa memintanya
const DAY_START = 8 * 60;     // 08.00
const DAY_END = 22 * 60;      // 22.00 (kotak terakhir 21.30-22.00) — dulu 21.00, siswa yang mulai 20.30 tak bisa pilih sesi 60 menit [pendataan-jam-22-v1]

const blockKey = (dayIdx: number, minute: number) => `${dayIdx}|${minute}`;
const fmtTime = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}.${String(minute % 60).padStart(2, "0")}`;

/** Kotak-kotak berurutan digabung jadi satu rentang supaya yang dibaca admin
 *  ringkas: "Senin 19.00-20.30", bukan tiga baris 30 menit. */
function serializeBlocks(blocks: Set<string>): string {
  const byDay = new Map<number, number[]>();
  for (const key of blocks) {
    const [d, m] = key.split("|").map(Number);
    if (Number.isNaN(d) || Number.isNaN(m)) continue;
    const list = byDay.get(d) || [];
    list.push(m);
    byDay.set(d, list);
  }
  const out: string[] = [];
  for (let d = 0; d < DAYS.length; d++) {
    const mins = (byDay.get(d) || []).sort((a, b) => a - b);
    let i = 0;
    while (i < mins.length) {
      let end = mins[i] + STEP_MIN;
      let j = i + 1;
      while (j < mins.length && mins[j] === end) { end += STEP_MIN; j++; }
      out.push(`${DAYS[d]} ${fmtTime(mins[i])}-${fmtTime(end)}`);
      i = j;
    }
  }
  return out.join(", ");
}

/** Ada minimal satu rentang ≥ `n` kotak berurutan di hari yang sama, supaya
 *  satu sesi trial muat di dalamnya. */
function hasConsecutiveRun(blocks: Set<string>, n: number): boolean {
  for (const key of blocks) {
    const [d, m] = key.split("|").map(Number);
    let len = 1;
    while (len < n && blocks.has(blockKey(d, m + len * STEP_MIN))) len++;
    if (len >= n) return true;
  }
  return false;
}

/** Rentang (hasil serializeBlocks) yang lebih pendek dari satu sesi — tidak
 *  bisa dipakai pengajar. Contoh: paket 45 menit, siswa memilih "Senin 09.30-10.00". */
function shortRanges(text: string, sessionMin: number): string[] {
  if (!text || !sessionMin) return [];
  return text.split(", ").filter((r) => {
    const m = r.match(RANGE_RE);
    if (!m) return false;
    const len = (+m[4] * 60 + +m[5]) - (+m[2] * 60 + +m[3]);
    return len < sessionMin;
  });
}

const RANGE_RE = /^(\S+)\s+(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})$/;
const LEGACY_SLOT_RE = /^(\S+)\s+\w+\s*\((\d{1,2})-(\d{1,2})\)$/;   // "Senin pagi (08-12)"
const LEGACY_SPECIFIC_RE = /^(\S+)\s+pukul\s+(\d{1,2})[.:](\d{2})$/; // "Senin pukul 13.00"

/** Baca balik nilai tersimpan jadi kotak-kotak. Bentuk lama (rentang
 *  Pagi/Siang/Malam & "pukul HH.MM") ikut dikenali supaya form yang pernah diisi
 *  sebelum kisi ini ada tetap tampil terpilih. */
function parseSchedule(raw: string | null): Set<string> {
  const set = new Set<string>();
  if (!raw) return set;
  const add = (dayIdx: number, from: number, to: number) => {
    for (let m = Math.max(from, 0); m < Math.min(to, 24 * 60); m += STEP_MIN) {
      set.add(blockKey(dayIdx, m - (m % STEP_MIN)));
    }
  };
  // Buang ekor catatan ("… · Tetap tiap minggu", "(mulai 21 Okt)") dari kalender /jadwal/<bahasa>.
  for (const chunk of raw.split(",").map((s) => s.replace(/\s*(·|\(mulai\b).*$/, "").trim()).filter(Boolean)) {
    let m = chunk.match(RANGE_RE);
    if (m) {
      const d = DAYS.indexOf(m[1]);
      if (d >= 0) add(d, Number(m[2]) * 60 + Number(m[3]), Number(m[4]) * 60 + Number(m[5]));
      continue;
    }
    m = chunk.match(LEGACY_SLOT_RE);
    if (m) {
      const d = DAYS.indexOf(m[1]);
      if (d >= 0) add(d, Number(m[2]) * 60, Number(m[3]) * 60);
      continue;
    }
    m = chunk.match(LEGACY_SPECIFIC_RE);
    if (m) {
      const d = DAYS.indexOf(m[1]);
      if (d >= 0) add(d, Number(m[2]) * 60 + Number(m[3]), Number(m[2]) * 60 + Number(m[3]) + STEP_MIN);
    }
  }
  return set;
}

const GOALS = [
  "Persiapan kerja / karier",
  "Studi ke luar negeri",
  "Traveling",
  "Keluarga / pasangan",
  "Hobi & minat pribadi",
  "Kebutuhan kantor / bisnis",
];

// [pendataan-siswa-private-v2] Pengalaman belajar sebelumnya. Pilihannya
// menentukan sesi pertama: yang benar-benar nol mulai dari huruf & sapaan,
// yang pernah kursus langsung dites penempatan supaya tidak mengulang.
const EXPERIENCES = [
  "Belum pernah sama sekali",
  "Otodidak (aplikasi / YouTube)",
  "Pernah les / kursus",
  "Pelajaran sekolah / kampus",
  "Pernah tinggal / kerja di negaranya",
];

// [pendataan-domisili-referral-v1] "Tahu Linguo dari mana?" — ditanyakan ke
// siswa yang SUDAH bayar, jadi jawabannya lebih dipercaya daripada tebakan
// sumber lead di dashboard. Mendarat di `students.source`, kolom yang selama ini
// hampir selalu kosong.
const REFERRALS = [
  "Instagram",
  "TikTok",
  "Teman",
  "Keluarga",
  "Google / pencarian",
  "YouTube",
  "Facebook",
  "Grup WhatsApp / komunitas",
  "Sekolah / kampus / kantor",
  "Iklan",
  "Lainnya",
];

/** Yang butuh keterangan tambahan supaya jawabannya berguna: "Teman" tanpa nama
 *  tidak bisa dipakai untuk apa pun, "Lainnya" apalagi. */
const REFERRAL_NEEDS_NOTE: Record<string, string> = {
  "Teman": "Boleh sebut namanya? Kami ingin berterima kasih ke dia.",
  "Keluarga": "Boleh sebut siapa? Kami ingin berterima kasih ke dia.",
  "Lainnya": "Tulis dari mana kamu tahu Linguo.",
};

const PROVINCE_NAMES = WILAYAH_ID.map((p) => p.name);

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

// [teacher-gender-pref-v1] Siswa kadang minta pengajar perempuan/laki-laki.
// Jawabannya ikut ke notif permintaan pengajar di grup Special Case Private.
const TEACHER_PREFS = [
  { value: "wanita", label: "Wanita" },
  { value: "pria", label: "Pria" },
  { value: "bebas", label: "Bebas, siapa saja" },
] as const;

// `kind` = isi langkahnya, bukan urutannya: langkah "Peserta" cuma ada di
// kelas Semi-Private dan diselipkan sebelum Tujuan, jadi nomor urut bergeser.
const STEPS = [
  { kind: 0, title: "Data Diri", icon: User },
  { kind: 1, title: "Kontak", icon: Phone },
  { kind: 2, title: "Tujuan", icon: Target },
  { kind: 3, title: "Jadwal", icon: CalendarDays },
];
// [pendataan-peserta-semi-v1]
const PEER_STEP = { kind: 4, title: "Peserta", icon: Users };

// [pendataan-teks-kontras-v1] Semua teks di formulir ini dulu abu-abu muda
// (slate-400/500) dengan ukuran 11-12px. Di layar HP di bawah matahari, dan
// buat siswa yang matanya tidak setajam desainer, pertanyaannya praktis tak
// terbaca — dan pertanyaan yang tak terbaca dijawab asal. Sekarang: teks isi
// minimal `text-sm`, label & pertanyaan `text-base` hitam (slate-900), abu-abu
// dipakai hanya untuk yang benar-benar sekunder dan tetap di slate-600.
const inputClass =
  "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 placeholder:text-slate-500 shadow-sm transition focus:border-[#1A9E9E] focus:outline-none focus:ring-4 focus:ring-[#1A9E9E]/10";

const chipClass = (on: boolean) =>
  `inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-semibold transition active:scale-95 ${
    on ? "border-transparent text-white shadow-sm" : "border-slate-300 bg-white text-slate-800 hover:border-[#1A9E9E]/60 hover:text-slate-900"
  }`;

function Field({
  label, icon: Icon, required, hint, children,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-1.5 text-base font-bold text-slate-900">
        <Icon className="h-4 w-4 text-[#1A9E9E]" />
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{hint}</p>}
    </div>
  );
}

/** Dropdown teks dengan kolom cari — dipakai provinsi & kota/kabupaten.
 *  Daftarnya 38 provinsi & ~480 kab/kota: `<select>` bawaan berarti menggulir
 *  jauh tanpa bisa mengetik, dan di HP tampilannya lepas dari sisa formulir. */
function PilihWilayah({
  nilai, opsi, onPilih, placeholder, disabled,
}: {
  nilai: string;
  opsi: string[];
  onPilih: (v: string) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [cari, setCari] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const cariRef = useRef<HTMLInputElement>(null);

  const cocok = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return q ? opsi.filter((o) => o.toLowerCase().includes(q)) : opsi;
  }, [opsi, cari]);

  useEffect(() => {
    if (!open) return;
    // Sama seperti kalender: papan ketik virtual di HP akan menutupi daftarnya,
    // jadi fokus otomatis hanya di perangkat berpenunjuk.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) cariRef.current?.focus();
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapRef}>
      <button type="button" disabled={disabled}
        onClick={() => { setCari(""); setOpen((o) => !o); }}
        className={`${inputClass} flex items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:bg-slate-50`}>
        <span className={nilai ? "truncate text-slate-900" : "truncate text-slate-500"}>{nilai || placeholder}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 p-2">
            <input ref={cariRef} type="text" value={cari} onChange={(e) => setCari(e.target.value)}
              placeholder="Ketik untuk mencari…" aria-label={placeholder}
              className="w-full rounded-xl bg-slate-100 px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-500" />
          </div>
          <div role="listbox" className="max-h-60 overflow-y-auto overscroll-contain py-1">
            {cocok.length === 0 ? (
              <p className="px-4 py-3 text-sm text-slate-600">Tidak ada yang cocok.</p>
            ) : (
              cocok.map((o) => (
                <button key={o} type="button" role="option" aria-selected={o === nilai}
                  onClick={() => { onPilih(o); setOpen(false); }}
                  className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm transition hover:bg-slate-100 ${
                    o === nilai ? "font-bold" : "text-slate-800"
                  }`}
                  style={o === nilai ? { color: TEAL } : undefined}>
                  <span className="truncate">{o}</span>
                  {o === nilai && <Check className="h-4 w-4 shrink-0" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-teal-50/30 px-4 py-16">
      <div className="mx-auto max-w-md text-center">{children}</div>
    </div>
  );
}

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const THIS_YEAR = new Date().getFullYear();

// Daftar bulan & tahun dibuat sekali di luar komponen — acuannya tetap, jadi
// saringan pencariannya tidak dihitung ulang tiap kalender di-render.
const OPSI_BULAN = MONTHS.map((m, i) => ({ nilai: i + 1, label: m }));
const OPSI_TAHUN = Array.from({ length: 90 }, (_, i) => ({
  nilai: THIS_YEAR - i,
  label: String(THIS_YEAR - i),
}));

/** [pendataan-kalender-cari-v1] Dropdown bulan & tahun di kepala kalender,
 *  dengan kolom pencarian.
 *
 *  `<select>` bawaan membuka penggulung sistem: daftar 90 tahun harus digulir
 *  jauh dari 2026 ke 1998, tampilannya (abu gelap, font sistem) asing dibanding
 *  sisa formulir, dan tidak ada yang bisa diketik. Di sini "98" langsung
 *  menyisakan 1998, "ags" menyisakan Agustus.
 *
 *  Panelnya tetap di dalam kotak kalender — bukan portal — supaya klik di
 *  dalamnya tidak dianggap "di luar" oleh penutup otomatis kalendernya. */
function PilihCari({
  nilai, opsi, onPilih, label, kelasTombol = "", rata = "kiri",
}: {
  nilai: number;
  opsi: { nilai: number; label: string }[];
  onPilih: (n: number) => void;
  label: string;
  kelasTombol?: string;
  /** Panel tahun dirapatkan ke kanan supaya tidak menjorok keluar kalender. */
  rata?: "kiri" | "kanan";
}) {
  const [open, setOpen] = useState(false);
  const [cari, setCari] = useState("");
  const [sorot, setSorot] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const cariRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const cocok = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return q ? opsi.filter((o) => o.label.toLowerCase().includes(q)) : opsi;
  }, [opsi, cari]);

  useEffect(() => {
    if (!open) return;
    // Di perangkat berpenunjuk fokusnya langsung ke kolom cari; di HP tidak —
    // papan ketik virtual akan naik menutupi daftarnya, padahal menggulir saja
    // sudah cukup buat kebanyakan orang.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) cariRef.current?.focus();
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Daftar dibuka tepat di pilihan yang berlaku, bukan di baris pertama.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector('[data-sorot="ya"]')?.scrollIntoView({ block: "nearest" });
  }, [open, sorot, cari]);

  const buka = () => {
    setCari("");
    setSorot(Math.max(0, opsi.findIndex((o) => o.nilai === nilai)));
    setOpen(true);
  };

  const pilih = (n: number) => { onPilih(n); setOpen(false); };

  const tombolPapanKetik = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      // Escape hanya menutup dropdown ini — kalendernya (yang menyimak Escape
      // di document) harus tetap terbuka.
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return buka();
      if (!cocok.length) return;
      const arah = e.key === "ArrowDown" ? 1 : -1;
      setSorot((s) => (s + arah + cocok.length) % cocok.length);
      return;
    }
    if (e.key === "Enter") {
      if (!open) { e.preventDefault(); return buka(); }
      if (cocok[sorot]) { e.preventDefault(); pilih(cocok[sorot].nilai); }
    }
  };

  const terpilih = opsi.find((o) => o.nilai === nilai);

  return (
    <div className={`relative ${kelasTombol}`} ref={wrapRef}>
      <button type="button" role="combobox" aria-expanded={open} aria-haspopup="listbox"
        aria-label={label}
        onClick={() => (open ? setOpen(false) : buka())}
        onKeyDown={tombolPapanKetik}
        className="flex w-full items-center justify-between gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#1A9E9E]/50 focus:border-[#1A9E9E] focus:outline-none aria-expanded:border-[#1A9E9E]">
        <span className="truncate">{terpilih?.label ?? "—"}</span>
        <ChevronDown className={`h-3 w-3 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className={`absolute top-full z-40 mt-1 w-full min-w-[104px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl ${
          rata === "kanan" ? "right-0" : "left-0"
        }`}>
          <div className="border-b border-slate-100 p-1.5">
            <input ref={cariRef} type="text" value={cari}
              onChange={(e) => { setCari(e.target.value); setSorot(0); }}
              onKeyDown={tombolPapanKetik}
              placeholder="Cari…" aria-label={`Cari ${label.toLowerCase()}`}
              className="w-full rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-700 outline-none placeholder:text-slate-400" />
          </div>
          <div ref={listRef} role="listbox" aria-label={label}
            className="max-h-44 overflow-y-auto overscroll-contain py-1">
            {cocok.length === 0 ? (
              <p className="px-3 py-2 text-xs text-slate-600">Tidak ada yang cocok.</p>
            ) : (
              cocok.map((o, i) => {
                const aktif = o.nilai === nilai;
                return (
                  <button key={o.nilai} type="button" role="option" aria-selected={aktif}
                    data-sorot={i === sorot ? "ya" : undefined}
                    onPointerEnter={() => setSorot(i)}
                    onClick={() => pilih(o.nilai)}
                    className={`flex w-full items-center justify-between gap-1 px-3 py-1.5 text-left text-xs transition ${
                      i === sorot ? "bg-slate-100" : ""
                    } ${aktif ? "font-bold" : "text-slate-600"}`}
                    style={aktif ? { color: TEAL } : undefined}>
                    <span className="truncate">{o.label}</span>
                    {aktif && <Check className="h-3 w-3 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Pemilih tanggal lahir dalam satu kolom. Tiga dropdown terpisah (tgl/bulan/
 *  tahun) memaksa tiga keputusan untuk satu jawaban, dan di HP tiap dropdown
 *  membuka penggulung sistem yang panjang. Di sini: satu tombol → kalender,
 *  dengan bulan & tahun yang bisa dilompati langsung. */
function BirthDatePicker({
  day, month, year, onPick,
}: {
  day: string; month: string; year: string;
  onPick: (d: string, m: string, y: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => (month ? Number(month) : 1));
  const [viewYear, setViewYear] = useState(() => (year ? Number(year) : THIS_YEAR - 20));
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // Di layar HP kalendernya lebih tinggi dari sisa halaman; tanpa ini
    // separuhnya tertutup bilah tombol dan siswa mengira tanggalnya cuma sedikit.
    boxRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const openPicker = () => {
    if (month) setViewMonth(Number(month));
    if (year) setViewYear(Number(year));
    setOpen(true);
  };

  const shift = (delta: number) => {
    const m = viewMonth + delta;
    if (m < 1) { setViewMonth(12); setViewYear(viewYear - 1); }
    else if (m > 12) { setViewMonth(1); setViewYear(viewYear + 1); }
    else setViewMonth(m);
  };

  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  // getDay() menghitung Minggu sebagai 0; kalender di sini mulai Senin.
  const lead = (new Date(viewYear, viewMonth - 1, 1).getDay() + 6) % 7;
  const today = new Date();
  const isFuture = (d: number) => new Date(viewYear, viewMonth - 1, d) > today;

  const label = day && month && year
    ? `${day} ${MONTHS[Number(month) - 1]} ${year}`
    : "Pilih tanggal lahir";

  return (
    <div className="relative" ref={boxRef}>
      <button type="button" onClick={() => (open ? setOpen(false) : openPicker())}
        className={`${inputClass} flex items-center justify-between text-left`}>
        <span className={day && month && year ? "text-slate-900" : "text-slate-500"}>{label}</span>
        <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {open && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
          className="absolute left-0 right-0 z-30 mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center gap-2">
            <button type="button" onClick={() => shift(-1)} aria-label="Bulan sebelumnya"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <PilihCari label="Bulan" nilai={viewMonth} opsi={OPSI_BULAN}
              onPilih={setViewMonth} kelasTombol="flex-1" />
            <PilihCari label="Tahun" nilai={viewYear} opsi={OPSI_TAHUN}
              onPilih={setViewYear} kelasTombol="w-[78px] shrink-0" rata="kanan" />
            <button type="button" onClick={() => shift(1)} aria-label="Bulan berikutnya"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1 text-center text-[11px] font-bold uppercase text-slate-600">{w}</div>
            ))}
            {Array.from({ length: lead }, (_, i) => <div key={`lead-${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
              const picked = Number(day) === d && Number(month) === viewMonth && Number(year) === viewYear;
              const future = isFuture(d);
              return (
                <button key={d} type="button" disabled={future}
                  onClick={() => { onPick(String(d), String(viewMonth), String(viewYear)); setOpen(false); }}
                  className={`aspect-square rounded-lg text-sm font-semibold transition ${
                    picked ? "text-white" : future ? "text-slate-300" : "text-slate-800 hover:bg-[#1A9E9E]/10"
                  }`}
                  style={picked ? { background: TEAL } : undefined}>
                  {d}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}

/** Kisi hari × jam. Punya penggulung sendiri (bukan ikut halaman) supaya ringkasan
 *  pilihan & tombol Kirim tetap terlihat sambil memilih; baris hari mengambang di
 *  puncaknya biar kolom tidak perlu dihafal waktu menggulung ke jam malam.
 *  Di HP kotaknya sengaja ketuk-saja (bukan geser) — kalau kotak menahan gerakan
 *  jari, penggulungnya jadi rebutan. */
function ScheduleGrid({
  blocks, setBlocks, showEarly, onShowEarly,
}: {
  blocks: Set<string>;
  setBlocks: (updater: (prev: Set<string>) => Set<string>) => void;
  showEarly: boolean;
  onShowEarly: () => void;
}) {
  const paintMode = useRef<"add" | "remove" | null>(null);
  const skipClick = useRef(false);

  useEffect(() => {
    const stop = () => { paintMode.current = null; };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const apply = useCallback((key: string, mode: "add" | "remove") => {
    setBlocks((prev) => {
      if (mode === "add" ? prev.has(key) : !prev.has(key)) return prev;
      const next = new Set(prev);
      if (mode === "add") next.add(key); else next.delete(key);
      return next;
    });
  }, [setBlocks]);

  const rows: number[] = [];
  for (let m = showEarly ? EARLY_START : DAY_START; m < DAY_END; m += STEP_MIN) rows.push(m);

  /** Satu ketukan untuk "tiap hari jam segini" — kasus paling sering di WA. */
  const toggleRow = (minute: number) => {
    const allOn = DAYS.every((_, d) => blocks.has(blockKey(d, minute)));
    setBlocks((prev) => {
      const next = new Set(prev);
      DAYS.forEach((_, d) => (allOn ? next.delete(blockKey(d, minute)) : next.add(blockKey(d, minute))));
      return next;
    });
  };

  return (
    <div className="select-none">
      {!showEarly && (
        <button type="button" onClick={onShowEarly}
          className="mb-2 text-sm font-bold text-slate-700 transition hover:text-[#1A9E9E]">
          + Tampilkan jam pagi (06.00-08.00)
        </button>
      )}

      <div className="max-h-[62vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid" style={{ gridTemplateColumns: `48px repeat(${DAYS.length}, minmax(0, 1fr))` }}>
          {/* Latar wajib pekat, bukan transparan: baris ini melayang di atas
              kotak-kotak yang lewat di bawahnya waktu digulung. */}
          <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50" />
          {DAYS_SHORT.map((d) => (
            <div key={d} className="sticky top-0 z-10 border-b border-l border-slate-200 bg-slate-50 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-slate-800">
              {d}
            </div>
          ))}

          {rows.map((minute) => {
            const onHour = minute % 60 === 0;
            return (
              <div key={minute} className="contents">
                <button type="button" onClick={() => toggleRow(minute)}
                  title="Pilih jam ini di semua hari"
                  className={`border-t bg-slate-50/80 pr-1.5 text-right text-[11px] font-bold tabular-nums transition hover:text-[#1A9E9E] ${
                    onHour ? "border-slate-200 text-slate-700" : "border-dashed border-slate-100 text-slate-400"
                  }`}>
                  {onHour ? fmtTime(minute) : ".30"}
                </button>
                {DAYS.map((_, d) => {
                  const key = blockKey(d, minute);
                  const on = blocks.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={on}
                      aria-label={`${DAYS[d]} ${fmtTime(minute)}`}
                      onPointerDown={(e) => {
                        // Sentuhan sengaja tidak ikut mode geser: kalau kotak
                        // menahan gerakan jari, halaman jadi tidak bisa di-scroll.
                        if (e.pointerType !== "mouse") return;
                        e.preventDefault();
                        skipClick.current = true;
                        const mode = on ? "remove" : "add";
                        paintMode.current = mode;
                        apply(key, mode);
                      }}
                      onPointerEnter={() => { if (paintMode.current) apply(key, paintMode.current); }}
                      onClick={() => {
                        if (skipClick.current) { skipClick.current = false; return; }
                        apply(key, on ? "remove" : "add");
                      }}
                      className={`h-8 border-l border-t transition-colors ${
                        onHour ? "border-t-slate-200" : "border-t-slate-100"
                      } ${on ? "border-l-white/40" : "border-l-slate-100 hover:bg-[#1A9E9E]/10"}`}
                      // Garis putus-putus menandai batas 30 menit; `border-dashed`
                      // Tailwind kena semua sisi, jadi sisi atasnya diatur di sini.
                      style={{ borderTopStyle: onHour ? "solid" : "dashed", ...(on ? { background: TEAL } : {}) }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function PendataanPage() {
  const params = useParams();
  const token = params.token as string;

  const [form, setForm] = useState<IntakeForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [alreadyDone, setAlreadyDone] = useState(false);
  const [done, setDone] = useState(false);
  // [jadwal-sesudah-bayar-v1] Hasil pencocokan jam pilihan dengan jam kosong pengajar.
  const [match, setMatch] = useState<HasilCocok | null>(null);
  // [pendataan-link-batch-v1] Link kelas Reguler sudah diantre ke WhatsApp siswa.
  const [linkWa, setLinkWa] = useState<{ terkirim: boolean; grup: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);

  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [birthDay, setBirthDay] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [institution, setInstitution] = useState("");
  const [country, setCountry] = useState(NEGARA_ID);
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [referral, setReferral] = useState("");
  const [referralNote, setReferralNote] = useState("");
  const [hobby, setHobby] = useState("");
  const [experience, setExperience] = useState("");
  const [experienceNote, setExperienceNote] = useState("");
  const [blocks, setBlocks] = useState<Set<string>>(new Set());
  const [showEarly, setShowEarly] = useState(false);
  const [goal, setGoal] = useState("");
  const [teacherPref, setTeacherPref] = useState("");
  // [pendataan-peserta-semi-v1]
  const [peers, setPeers] = useState<Peer[]>([]);
  const [siswaLama, setSiswaLama] = useState(false);

  useEffect(() => {
    fetch(`/api/pendataan?token=${encodeURIComponent(token)}`)
      .then((r) => { if (!r.ok) throw new Error("not found"); return r.json(); })
      .then((d: IntakeForm) => {
        setForm(d);
        if (d.status === "submitted") { setAlreadyDone(true); return; }
        // [pendataan-siswa-lama-v1] Isian form ini sendiri tetap menang; kolom
        // yang masih kosong diisi dari pendaftaran sebelumnya, baru dari kontak
        // tagihan. Yang tetap kosong wajib dilengkapi seperti biasa.
        const lama = d.prefill?.data || {};
        setSiswaLama(!!d.prefill?.siswaLama);
        d = {
          ...d,
          full_name: d.full_name || lama.full_name || null,
          nickname: d.nickname || lama.nickname || null,
          whatsapp: d.whatsapp || lama.whatsapp || null,
          email: d.email || lama.email || null,
          birth_date: d.birth_date || lama.birth_date || null,
          institution: d.institution || lama.institution || null,
          country: d.country || lama.country || null,
          province: d.province || lama.province || null,
          city: d.city || lama.city || null,
          referral_source: d.referral_source || lama.referral_source || null,
          hobby: d.hobby || lama.hobby || null,
          teacher_gender_pref: d.teacher_gender_pref || lama.teacher_gender_pref || null,
        };
        // Prefill dari yang sudah diketik admin waktu bikin tagihan — siswa
        // tinggal membetulkan, bukan mengetik ulang dari nol.
        setFullName(d.full_name || d.contact_name || "");
        setNickname(d.nickname || "");
        setWhatsapp(d.whatsapp || d.contact_whatsapp || "");
        setEmail(d.email || d.contact_email || "");
        setInstitution(d.institution || "");
        setGoal(d.learning_goal || "");
        setTeacherPref(d.teacher_gender_pref || "");
        const need = Math.min(d.peer_count || 0, MAX_PEERS);
        if (need > 0) {
          setPeers(Array.from({ length: need }, (_, i) => {
            const p = d.additional_participants?.[i] || {};
            return { ...EMPTY_PEER, ...p, age: p.age ? String(p.age) : "" };
          }));
        }
        setHobby(d.hobby || "");
        setCountry(d.country || NEGARA_ID);
        setProvince(d.province || "");
        setCity(d.city || "");
        setDistrict(d.district || "");
        setAddress(d.address || "");
        setPostalCode(d.postal_code || "");
        if (d.referral_source) {
          // Disimpan "<pilihan> — <detail>", sama seperti pengalaman belajar.
          const pick = REFERRALS.find((r) => d.referral_source!.startsWith(r));
          setReferral(pick || "");
          setReferralNote(pick ? d.referral_source!.slice(pick.length).replace(/^\s*—\s*/, "") : d.referral_source);
        }
        if (d.prior_experience) {
          // Disimpan sebagai "<pilihan> — <detail>"; dipecah balik supaya chip
          // yang dulu dipilih tetap tersorot waktu form dibuka ulang.
          const pick = EXPERIENCES.find((e) => d.prior_experience!.startsWith(e));
          setExperience(pick || "");
          setExperienceNote(pick ? d.prior_experience!.slice(pick.length).replace(/^\s*—\s*/, "") : d.prior_experience);
        }
        const parsed = parseSchedule(d.preferred_schedule);
        setBlocks(parsed);
        // Pilihan subuh yang pernah tersimpan harus kelihatan, bukan tersembunyi
        // di balik tombol "tampilkan jam pagi".
        for (const key of parsed) {
          if (Number(key.split("|")[1]) < DAY_START) { setShowEarly(true); break; }
        }
        if (d.birth_date) {
          const [y, m, dd] = d.birth_date.split("-");
          setBirthYear(y || ""); setBirthMonth(String(Number(m))); setBirthDay(String(Number(dd)));
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [token]);

  // [pendataan-alamat-offline-v1] Pengajar datang ke tempat siswa, jadi
  // kelas offline butuh alamat yang bisa didatangi — bukan cuma kota.
  const isOffline = form?.class_mode === "offline";
  const sessionMin = form?.session_minutes || 0;

  // [pendataan-negara-v1] Di luar Indonesia daftar provinsi & kab/kota kita
  // tidak berlaku, jadi wilayahnya diketik bebas. Kelas offline pun tidak
  // dilayani di luar negeri — pengajarnya tidak bisa datang — jadi blok alamat
  // detailnya ikut disembunyikan supaya tidak jadi jalan buntu.
  const luarNegeri = !isIndonesia(country);
  const mintaAlamat = isOffline && !luarNegeri;

  // [pendataan-peserta-semi-v1] Kelas Semi-Private: satu orang mengisi untuk
  // seluruh grup. Jadwal, tujuan & domisili cukup dari pengisi; peserta lain
  // cuma data yang dibutuhkan untuk grup WA, akun belajar, dan sertifikat.
  const peerCount = Math.min(form?.peer_count || 0, MAX_PEERS);
  const peerFixed = form?.peer_fixed !== false;
  const steps = useMemo(
    () => (form?.is_batch
      ? [STEPS[0], STEPS[1], STEPS[2]]
      : peerCount > 0 ? [STEPS[0], STEPS[1], PEER_STEP, STEPS[2], STEPS[3]] : STEPS),
    [peerCount, form?.is_batch],
  );
  const kind = steps[step]?.kind ?? 0;
  const setPeer = (i: number, patch: Partial<Peer>) =>
    setPeers((prev) => prev.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  const birthdate = birthYear && birthMonth && birthDay
    ? `${birthYear}-${birthMonth.padStart(2, "0")}-${birthDay.padStart(2, "0")}`
    : "";

  // Usia ikut tanggal lahir dan tidak bisa diketik terpisah: dua kolom yang
  // saling bertentangan adalah masalah administrasi yang baru ketahuan nanti.
  const age = useMemo(() => {
    if (!birthdate) return null;
    const d = new Date(`${birthdate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    const now = new Date();
    let a = now.getFullYear() - d.getFullYear();
    const before = now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate());
    if (before) a -= 1;
    return a >= 1 && a <= 120 ? a : null;
  }, [birthdate]);

  const scheduleText = useMemo(() => serializeBlocks(blocks), [blocks]);
  const scheduleChips = useMemo(
    () => (scheduleText ? scheduleText.split(", ") : []),
    [scheduleText],
  );

  const removeChip = (chip: string) => {
    const m = chip.match(RANGE_RE);
    if (!m) return;
    const d = DAYS.indexOf(m[1]);
    if (d < 0) return;
    const from = Number(m[2]) * 60 + Number(m[3]);
    const to = Number(m[4]) * 60 + Number(m[5]);
    setBlocks((prev) => {
      const next = new Set(prev);
      for (let x = from; x < to; x += STEP_MIN) next.delete(blockKey(d, x));
      return next;
    });
  };

  /** Galat langkah berjalan. Dikembalikan sebagai teks supaya tombol "Lanjut"
   *  tetap bisa ditekan — siswa dapat penjelasan, bukan tombol mati tanpa sebab.
   *
   *  [pendataan-semua-wajib-v1] Semua isian wajib, tak ada lagi yang opsional:
   *  data yang setengah terisi selalu berujung admin mengejar siswa satu per
   *  satu lewat WhatsApp. Email termasuk — akun belajar & kiriman materinya
   *  bergantung ke sana. */
  const isTrial = /trial/i.test(form?.program || "");
  // [trial-durasi-paket-v1] Durasi trial ikut paket yang dibeli (30/45/60/90),
  // bukan angka tetap 45. Durasi belum tercatat → minimal 2 kotak (1 jam).
  const trialBlocks = sessionMin ? Math.ceil(sessionMin / STEP_MIN) : 2;
  const trialRange = `${trialBlocks} kotak${trialBlocks > 1 ? " berurutan" : ""} (${trialBlocks * STEP_MIN} menit)`;

  const stepError = (stepIndex: number): string => {
    const s = steps[stepIndex]?.kind;
    if (s === 4) {
      for (let i = 0; i < peers.length; i++) {
        const p = peers[i];
        const who = `Peserta ${i + 2}`;
        if (!p.name.trim()) return `${who}: nama lengkap wajib diisi`;
        if (!p.nickname.trim()) return `${who}: nama panggilan wajib diisi`;
        if (!p.wa.trim()) return `${who}: nomor WhatsApp wajib diisi`;
        if (!p.email.trim()) return `${who}: email wajib diisi`;
        if (!/^\S+@\S+\.\S+$/.test(p.email.trim())) return `${who}: format email belum benar`;
        const a = Number(p.age);
        if (!(a >= 1 && a <= 120)) return `${who}: usia wajib diisi`;
        if (!p.prior_experience) return `${who}: pilih pengalaman belajarnya`;
      }
    }
    if (s === 0) {
      if (!fullName.trim()) return "Nama lengkap wajib diisi";
      if (!nickname.trim()) return "Nama panggilan wajib diisi";
      if (!birthdate) return "Lengkapi tanggal lahir";
      if (!country) return "Pilih negara tempat kamu tinggal";
      if (luarNegeri) {
        if (!province.trim()) return "Isi negara bagian / provinsi / wilayah domisilimu";
        if (!city.trim()) return "Isi kota domisilimu";
      } else {
        if (!province) return "Pilih provinsi domisilimu";
        if (!city) return "Pilih kota / kabupaten domisilimu";
      }
      if (mintaAlamat) {
        if (!district.trim()) return "Kecamatan wajib diisi untuk kelas offline";
        if (!address.trim()) return "Alamat lengkap wajib diisi untuk kelas offline";
        if (address.trim().length < 10) return "Alamat lengkap kurang detail — tulis nama jalan, nomor rumah, dan patokannya";
        if (postalCode.trim() && !/^\d{5}$/.test(postalCode.trim())) return "Kode pos harus 5 angka";
      }
      if (!institution.trim()) return "Sekolah / instansi / perusahaan wajib diisi";
      if (!hobby.trim()) return "Hobi & minat wajib diisi";
    }
    if (s === 1) {
      if (!whatsapp.trim()) return "Nomor WhatsApp wajib diisi";
      if (!email.trim()) return "Email wajib diisi";
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) return "Format email belum benar";
      if (!referral) return "Pilih dari mana kamu tahu Linguo";
      if (REFERRAL_NEEDS_NOTE[referral] && !referralNote.trim())
        return referral === "Lainnya" ? "Tulis dari mana kamu tahu Linguo" : "Sebutkan nama orang yang merekomendasikan Linguo";
    }
    if (s === 2) {
      if (!experience) return "Pilih pengalaman belajarmu sebelumnya";
      // Kolom ceritanya cuma muncul kalau siswa pernah belajar — yang benar-benar
      // nol tidak punya apa-apa untuk diceritakan.
      if (experience !== EXPERIENCES[0] && !experienceNote.trim())
        return "Ceritakan sedikit pengalaman belajarmu sebelumnya";
      if (!goal.trim()) return "Ceritakan sedikit tujuan belajarmu";
    }
    if (s === 3 && blocks.size === 0) return "Pilih minimal 1 blok waktu yang kamu bisa";
    if (s === 3 && sessionMin) {
      const short = shortRanges(scheduleText, sessionMin);
      if (short.length)
        return `Sesimu ${sessionMin} menit, jadi tiap pilihan minimal ${Math.ceil(sessionMin / STEP_MIN)} kotak berurutan. Belum cukup: ${short.join(", ")}`;
    }
    if (s === 3 && isTrial && !hasConsecutiveRun(blocks, trialBlocks))
      return `Untuk trial${sessionMin ? ` ${sessionMin} menit` : ""}, pilih minimal ${trialRange}`;
    if (s === 3 && form?.teacher_gender_choice && !teacherPref) return "Pilih preferensi pengajarmu";
    return "";
  };

  const go = (next: number) => {
    if (next > step) {
      const msg = stepError(step);
      if (msg) { setError(msg); return; }
    }
    setError("");
    setDir(next > step ? 1 : -1);
    setStep(next);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const last = step === steps.length - 1;

  /** Enter = tombol utama langkah ini. Kolom isian di sini bukan <form>, jadi
   *  tanpa ini Enter tidak melakukan apa-apa dan siswa harus meraih tombolnya. */
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    const el = e.target as HTMLElement;
    // Textarea butuh Enter untuk ganti baris; tombol & kotak pilihan sudah punya
    // arti sendiri untuk Enter (menekan dirinya).
    if (el.tagName === "TEXTAREA" || el.tagName === "BUTTON" || el.tagName === "SELECT") return;
    e.preventDefault();
    if (last) handleSubmit(); else go(step + 1);
  };

  const handleSubmit = async () => {
    for (let s = 0; s < steps.length; s++) {
      const msg = stepError(s);
      if (msg) { setDir(s < step ? -1 : 1); setStep(s); setError(msg); return; }
    }

    setError(""); setSaving(true);
    try {
      const res = await fetch("/api/pendataan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          full_name: fullName,
          nickname,
          whatsapp,
          email,
          birth_date: birthdate,
          country,
          province: province.trim(),
          city: city.trim(),
          district: mintaAlamat ? district : "",
          address: mintaAlamat ? address : "",
          postal_code: mintaAlamat ? postalCode : "",
          referral_source: referralNote.trim() ? `${referral} — ${referralNote.trim()}` : referral,
          institution,
          hobby,
          prior_experience: experienceNote.trim() ? `${experience} — ${experienceNote.trim()}` : experience,
          preferred_schedule: scheduleText,
          learning_goal: goal,
          teacher_gender_pref: form?.teacher_gender_choice ? teacherPref : "",
          additional_participants: peerCount > 0
            ? peers.map((p) => ({ ...p, age: Number(p.age) }))
            : [],
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) { setMatch(body?.match ?? null); setLinkWa(body?.link ?? null); setDone(true); return; }
      if (res.status === 409) { setAlreadyDone(true); return; }
      setError(body?.error || "Gagal menyimpan. Coba lagi.");
    } catch {
      setError("Koneksi terputus. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  // [pendataan-kirim-ios-v1] Bilah tombol `position: fixed` di Safari iOS bisa
  // tak menerima ketukan sesudah papan ketik ditutup (area sentuhnya bergeser
  // dari posisi gambarnya) — siswa Reguler mengetik tujuan di textarea lalu
  // "Kirim Data" tak bereaksi sama sekali (Desi, 8 Des). Langkah terakhir form
  // Reguler pendek, jadi tombolnya ditaruh di alur halaman: tak bisa bergeser.
  const navInline = last && !!form?.is_batch;
  const navButtons = (
    <>
      {step > 0 && (
        <button type="button" onClick={() => go(step - 1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-5 py-3.5 text-base font-bold text-slate-800 transition hover:bg-slate-50 active:scale-95">
          <ArrowLeft className="h-4 w-4" /> Kembali
        </button>
      )}
      {last ? (
        <button type="button" onClick={handleSubmit} disabled={saving}
          className="flex-1 rounded-full bg-[#fbbf24] py-3.5 text-base font-bold text-slate-900 shadow-lg shadow-amber-200/60 transition-all hover:bg-[#f59e0b] active:scale-95 disabled:opacity-50">
          {saving ? (form?.is_batch ? "Mengirim..." : "Mengirim & mencocokkan jadwal...") : "Kirim Data"}
        </button>
      ) : (
        <button type="button" onClick={() => go(step + 1)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-3.5 text-base font-bold text-white shadow-lg shadow-teal-200/60 transition-all hover:brightness-110 active:scale-95"
          style={{ background: TEAL }}>
          Lanjut <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </>
  );

  if (loading) {
    return (
      <Shell>
        <Loader2 className="mx-auto mb-4 h-9 w-9 animate-spin" style={{ color: TEAL }} />
        <p className="text-base text-slate-700">Memuat form...</p>
      </Shell>
    );
  }

  if (notFound) {
    return (
      <Shell>
        <SearchX className="mx-auto mb-4 h-12 w-12 text-red-400" />
        <h1 className="mb-2 text-2xl font-bold text-slate-900">Link tidak valid</h1>
        <p className="mb-6 text-base text-slate-700">Link pendataan ini tidak ditemukan. Pastikan link yang kamu buka utuh (tidak terpotong saat disalin dari WhatsApp).</p>
        <a href={`https://wa.me/${WA_CS}`} target="_blank" rel="noreferrer" className="font-semibold hover:underline" style={{ color: TEAL }}>
          Hubungi kami via WhatsApp
        </a>
      </Shell>
    );
  }

  if (alreadyDone || done) {
    return (
      <Shell>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }}>
          <CheckCircle2 className="mx-auto mb-4 h-14 w-14" style={{ color: TEAL }} />
        </motion.div>
        <h1 className="mb-2 text-2xl font-bold text-slate-900">
          {done ? "Data berhasil dikirim!" : "Data kamu sudah lengkap"}
        </h1>
        {done && match ? (
          <HasilJadwal match={match} nama={fullName || form?.contact_name || ""} bahasa={form?.language || ""} jadwal={scheduleText} />
        ) : (
          <p className="mb-6 text-base text-slate-700">
            {linkWa?.terkirim
              ? `Terima kasih! ${linkWa.grup ? "Link grup WhatsApp dan link kelasnya" : "Link kelasnya"} sedang kami kirim ke WhatsApp kamu. Cek chat dari Linguo ya.`
              : form?.is_batch
              ? "Terima kasih! Menjelang kelas dimulai, kamu akan kami masukkan ke grup WhatsApp kelas — link kelas & info lainnya dibagikan di sana."
              : "Tim Linguo akan menghubungi kamu via WhatsApp untuk konfirmasi jadwal dan pembuatan grup kelas."}
          </p>
        )}
        <div className="flex flex-col items-center gap-3">
          {/* Yang belum cocok sudah punya tombol "Chat admin soal jadwal" di kartunya. */}
          {!(done && match && match.status !== "cocok") && (
            <a href={`https://wa.me/${WA_CS}?text=Halo%20Linguo%2C%20saya%20sudah%20mengisi%20form%20pendataan`} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-green-500 px-6 py-3 font-semibold text-white transition hover:bg-green-600">
              <MessageCircle className="h-4 w-4" /> Chat WhatsApp
            </a>
          )}
          <a href="/" className="text-sm hover:underline" style={{ color: TEAL }}>Kembali ke halaman utama</a>
        </div>
      </Shell>
    );
  }

  const greetName = (form?.contact_name || "").split(" ")[0];
  // Langkah jadwal butuh ruang: kolom hari yang sempit bikin kotak 30 menit
  // susah dikenai. Lebar kartunya melar hanya di langkah itu.
  // [pendataan-lega-desktop-v1] Dulu semua langkah dikurung `max-w-lg` (512px):
  // di layar HP pas, di layar 27 inci jadi lajur kurus di tengah lautan kosong,
  // sementara kolomnya sendiri berdesakan. Sekarang kartunya ikut melebar dan
  // isinya pecah jadi dua kolom mulai `sm` — di HP tetap satu kolom.
  const shellWidth = last ? "max-w-5xl" : "max-w-3xl";

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-teal-50/40" onKeyDown={onKeyDown}>
      {/* Kop tetap menempel: bilah langkah harus selalu kelihatan supaya siswa
          tahu formnya pendek dan sisa berapa lagi. */}
      <div className="sticky top-0 z-20 border-b border-slate-100 bg-white/85 backdrop-blur-md">
        <div className={`mx-auto ${shellWidth} px-5 pb-3 pt-4 transition-[max-width] duration-300`}>
          <div className="mb-3 flex items-center justify-between">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo-white.png" alt="Linguo" className="h-8 brightness-0" />
            <span className="text-xs font-bold text-slate-600">
              Langkah {step + 1} dari {steps.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {steps.map((s, i) => (
              <button key={s.title} type="button" onClick={() => i < step && go(i)}
                className="group flex-1 text-left" aria-label={s.title}>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <motion.div className="h-full rounded-full"
                    initial={false}
                    animate={{ width: i < step ? "100%" : i === step ? "100%" : "0%", opacity: i <= step ? 1 : 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    style={{ background: i === step ? TEAL : `${TEAL}80` }} />
                </div>
                <span className={`mt-1.5 block truncate text-[11px] font-bold transition ${i === step ? "text-slate-900" : "text-slate-500"}`}>
                  {s.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={`mx-auto ${shellWidth} px-5 ${navInline ? "pb-10" : "pb-40"} pt-6 transition-[max-width] duration-300`}>
        {step === 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <h1 className="text-[26px] font-bold leading-tight tracking-tight text-slate-900">
              Hai{greetName ? ` ${greetName}` : ""}, {siswaLama ? "selamat datang kembali!" : "selamat bergabung!"}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-slate-700">
              {form?.is_batch
                ? `Isi ${steps.length} langkah singkat ini supaya pengajarmu bisa mengenalmu sebelum kelas dimulai.`
                : `Isi ${steps.length} langkah singkat ini supaya kami bisa menyiapkan pengajar, jadwal, dan grup kelasmu.`}
            </p>
            {siswaLama && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
                <History className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Kamu sudah pernah terdaftar di Linguo, jadi data yang sudah kami punya langsung kami isikan.
                  Cukup cek, lalu lengkapi kolom yang masih kosong.
                </span>
              </div>
            )}
            {(form?.language || form?.program) && (
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[#1A9E9E]/20 bg-[#1A9E9E]/5 px-4 py-3 text-sm font-medium">
                <Sparkles className="h-3.5 w-3.5" style={{ color: TEAL }} />
                {form?.language && <span className="font-semibold" style={{ color: TEAL }}>{form.language}</span>}
                {form?.language && form?.program && <span className="text-slate-300">•</span>}
                {form?.program && <span className="text-slate-600">{form.program}</span>}
                {form?.level && <><span className="text-slate-300">•</span><span className="text-slate-600">Level {form.level}</span></>}
              </div>
            )}
          </motion.div>
        )}

        <div className="rounded-3xl border border-slate-100 bg-white/80 p-5 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.12)] backdrop-blur-sm sm:p-7 lg:p-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: dir * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -24 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {/* ── 1. Data diri ── */}
              {kind === 0 && (
                <div className="space-y-5">
                  <StepHead icon={User} title="Data Diri" desc="Buat catatan kelas dan sertifikatmu nanti." />

                  {/* Nama lengkap & panggilan satu baris: keduanya pendek dan
                      dijawab berbarengan, tidak perlu dua baris penuh. */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nama lengkap" icon={User} required>
                      <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                        placeholder="Sesuai KTP" className={inputClass} />
                    </Field>
                    <Field label="Nama panggilan" icon={User} required>
                      <input type="text" value={nickname} onChange={(e) => setNickname(e.target.value)}
                        placeholder="contoh: Dina" className={inputClass} />
                    </Field>
                  </div>
                  <p className="-mt-2 text-sm leading-relaxed text-slate-600">
                    Nama panggilan dipakai pengajar saat kelas berlangsung.
                  </p>

                  {/* Tanggal lahir & instansi dipasangkan sebaris di layar lebar:
                      dua-duanya isian pendek, dan menumpuknya bikin formulir
                      memanjang tanpa alasan. Kalender tetap muat — panelnya
                      selebar kolomnya sendiri. */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Tanggal lahir" icon={CalendarDays} required>
                      <BirthDatePicker day={birthDay} month={birthMonth} year={birthYear}
                        onPick={(d, m, y) => { setBirthDay(d); setBirthMonth(m); setBirthYear(y); }} />
                      {age !== null && (
                        <p className="mt-2 text-sm font-bold" style={{ color: TEAL }}>Usia kamu {age} tahun</p>
                      )}
                    </Field>

                    {/* Wajib juga, tapi yang sedang tidak sekolah/bekerja tetap
                        punya jalan keluar — kolomnya tidak boleh jadi jalan buntu. */}
                    <Field label="Sekolah / instansi / perusahaan" icon={School}
                      required hint="Kalau saat ini tidak sekolah dan tidak bekerja, tulis “Tidak ada”.">
                      <input type="text" value={institution} onChange={(e) => setInstitution(e.target.value)}
                        placeholder="contoh: SMAN 3 Bandung / PT Linguo Nusantara" className={inputClass} />
                    </Field>
                  </div>

                  {/* [pendataan-domisili-referral-v1] Domisili: dipakai buat
                      mencocokkan pengajar offline & membaca sebaran siswa.
                      Kota baru bisa dipilih setelah provinsi — daftarnya
                      ~480 kab/kota, tanpa penyaring provinsi itu tidak manusiawi.

                      [pendataan-negara-v1] Negara ditanyakan lebih dulu. Di luar
                      Indonesia daftar provinsi & kab/kota kita tidak berlaku,
                      jadi dua kolomnya berubah jadi isian bebas — bukan dropdown
                      yang tidak memuat tempat tinggalnya. */}
                  <Field label="Negara tempat tinggal" icon={Globe} required>
                    <PilihWilayah nilai={country} opsi={NEGARA}
                      placeholder="Pilih negara"
                      onPilih={(v) => {
                        // Daftar wilayahnya berganti total, jadi jawaban lama
                        // tidak boleh ikut terbawa ke negara yang baru.
                        if (v !== country) { setProvince(""); setCity(""); }
                        setCountry(v);
                      }} />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={luarNegeri ? "Negara bagian / provinsi / wilayah" : "Provinsi"} icon={MapPin} required>
                      {luarNegeri ? (
                        <input type="text" value={province} onChange={(e) => setProvince(e.target.value)}
                          placeholder="contoh: New South Wales / Bayern / Selangor" className={inputClass} />
                      ) : (
                        <PilihWilayah nilai={province} opsi={PROVINCE_NAMES}
                          placeholder="Pilih provinsi"
                          onPilih={(v) => { setProvince(v); setCity(""); }} />
                      )}
                    </Field>
                    <Field label={luarNegeri ? "Kota" : "Kota / Kabupaten"} icon={MapPin} required>
                      {luarNegeri ? (
                        <input type="text" value={city} onChange={(e) => setCity(e.target.value)}
                          placeholder="contoh: Sydney / München / Kuala Lumpur" className={inputClass} />
                      ) : (
                        <PilihWilayah nilai={city} opsi={getCitiesByProvince(province)}
                          placeholder={province ? "Pilih kota / kabupaten" : "Pilih provinsi dulu"}
                          disabled={!province} onPilih={setCity} />
                      )}
                    </Field>
                  </div>
                  {luarNegeri ? (
                    <p className="-mt-2 text-sm leading-relaxed text-slate-600">
                      Kamu tinggal di luar Indonesia — tulis wilayah &amp; kotamu apa adanya
                      (boleh bahasa setempat). Ini kami pakai untuk menyesuaikan jam kelas
                      dengan zona waktumu.
                    </p>
                  ) : !isOffline ? (
                    <p className="-mt-2 text-sm leading-relaxed text-slate-600">
                      Domisili dipakai untuk menyesuaikan zona waktu kelas dan mencarikan
                      pengajar offline kalau kamu butuh.
                    </p>
                  ) : null}

                  {/* [pendataan-alamat-offline-v1] Kelas offline = pengajar
                      datang ke tempat siswa, jadi kota/kabupaten saja tidak
                      cukup. Kolomnya sengaja cuma muncul untuk kelas offline:
                      siswa online tidak perlu menyerahkan alamat rumahnya. */}
                  {mintaAlamat && (
                    <div className="space-y-4 rounded-2xl border border-dashed p-4 sm:p-5"
                      style={{ borderColor: `${TEAL}66`, backgroundColor: `${TEAL}0D` }}>
                      <p className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                        <MapPin className="h-4 w-4" style={{ color: TEAL }} />
                        Alamat kelas offline
                      </p>
                      <p className="-mt-2 text-sm leading-relaxed text-slate-600">
                        Kelasmu tatap muka, jadi pengajar datang ke alamat ini. Tulis
                        selengkap mungkin supaya tidak ada sesi yang molor karena tersesat.
                      </p>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Kecamatan" icon={MapPin} required>
                          <input type="text" value={district} onChange={(e) => setDistrict(e.target.value)}
                            placeholder="contoh: Coblong" className={inputClass} />
                        </Field>
                        <Field label="Kode pos" icon={MapPin} hint="Boleh dikosongkan kalau tidak hafal.">
                          <input type="text" inputMode="numeric" maxLength={5} value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ""))}
                            placeholder="contoh: 40132" className={inputClass} />
                        </Field>
                      </div>

                      <Field label="Alamat lengkap" icon={MapPin} required
                        hint="Nama jalan, nomor rumah, RT/RW, blok/unit, dan patokan terdekat.">
                        <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3}
                          placeholder="contoh: Jl. Dago No. 12, RT 03/RW 05, Perum Griya Asri Blok C2, seberang Indomaret"
                          className={`${inputClass} resize-none`} />
                      </Field>
                    </div>
                  )}

                  <Field label="Hobi & minat" icon={Heart} required
                    hint="Pengajar memakainya sebagai bahan obrolan dan contoh materi di kelas.">
                    <input type="text" value={hobby} onChange={(e) => setHobby(e.target.value)}
                      placeholder="contoh: masak, sepak bola, nonton drama Korea" className={inputClass} />
                  </Field>
                </div>
              )}

              {/* ── Peserta lain (Semi-Private) ── */}
              {kind === 4 && (
                <div className="space-y-5">
                  <StepHead icon={Users} title="Peserta Lain"
                    desc={`Kelasmu ${peerFixed ? `untuk ${peerCount + 1} orang` : "Semi-Private"}. Isi data singkat teman sekelasmu — jadwal dan tujuan belajar cukup dari kamu.`} />

                  {peers.map((p, i) => (
                    <div key={i} className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
                      <div className="flex items-center justify-between">
                        <p className="text-base font-bold text-slate-900">Peserta {i + 2}</p>
                        {!peerFixed && peers.length > peerCount && (
                          <button type="button" onClick={() => setPeers((prev) => prev.filter((_, j) => j !== i))}
                            className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 transition hover:text-red-600">
                            <Trash2 className="h-4 w-4" /> Hapus
                          </button>
                        )}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Nama lengkap" icon={User} required>
                          <input type="text" value={p.name} onChange={(e) => setPeer(i, { name: e.target.value })}
                            placeholder="Sesuai yang mau ditulis di sertifikat" className={inputClass} />
                        </Field>
                        <Field label="Nama panggilan" icon={User} required>
                          <input type="text" value={p.nickname} onChange={(e) => setPeer(i, { nickname: e.target.value })}
                            placeholder="contoh: Dina" className={inputClass} />
                        </Field>
                        <Field label="Nomor WhatsApp" icon={Phone} required hint="Nomor ini yang akan dimasukkan ke grup kelas.">
                          <input type="tel" inputMode="tel" value={p.wa} onChange={(e) => setPeer(i, { wa: e.target.value })}
                            placeholder="contoh: 08123456789" className={inputClass} />
                        </Field>
                        <Field label="Email" icon={Mail} required hint="Dipakai untuk kirim materi & akun belajar.">
                          <input type="email" inputMode="email" value={p.email} onChange={(e) => setPeer(i, { email: e.target.value })}
                            placeholder="nama@email.com" className={inputClass} />
                        </Field>
                        <Field label="Usia" icon={CalendarDays} required>
                          <input type="number" inputMode="numeric" min={1} max={120} value={p.age}
                            onChange={(e) => setPeer(i, { age: e.target.value.replace(/\D/g, "").slice(0, 3) })}
                            placeholder="contoh: 24" className={inputClass} />
                        </Field>
                      </div>

                      <div className="space-y-2">
                        <p className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                          <History className="h-4 w-4" style={{ color: TEAL }} />
                          Pernah belajar bahasa ini? <span className="text-red-500">*</span>
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {EXPERIENCES.map((e) => (
                            <button key={e} type="button" onClick={() => setPeer(i, { prior_experience: e })}
                              className={chipClass(p.prior_experience === e)}
                              style={p.prior_experience === e ? { background: TEAL } : undefined}>
                              {p.prior_experience === e && <Check className="h-3 w-3" />}
                              {e}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}

                  {!peerFixed && peers.length < MAX_PEERS && (
                    <button type="button" onClick={() => setPeers((prev) => [...prev, { ...EMPTY_PEER }])}
                      className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-slate-400 px-4 py-2.5 text-sm font-bold text-slate-800 transition hover:border-[#1A9E9E] hover:text-[#1A9E9E]">
                      <Plus className="h-4 w-4" /> Tambah peserta
                    </button>
                  )}
                </div>
              )}

              {/* ── 2. Kontak ── */}
              {kind === 1 && (
                <div className="space-y-5">
                  <StepHead icon={Phone} title="Kontak" desc="Ke sini kami kirim undangan grup kelas dan materi." />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nomor WhatsApp" icon={Phone} required hint="Nomor ini yang akan dimasukkan ke grup kelas.">
                      <input type="tel" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="contoh: 08123456789" className={inputClass} />
                    </Field>

                    <Field label="Email" icon={Mail} required hint="Dipakai untuk kirim materi & akun belajar.">
                      <input type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.com" className={inputClass} />
                    </Field>
                  </div>

                  {/* [pendataan-domisili-referral-v1] Ditaruh di sini, bukan di
                      langkah tujuan: langkah ini isinya cuma dua kolom, dan
                      pertanyaannya ringan — cocok jadi penutup. */}
                  <div className="space-y-3 border-t border-slate-200 pt-5">
                    <p className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                      <Megaphone className="h-4 w-4" style={{ color: TEAL }} />
                      Tahu Linguo dari mana? <span className="text-red-500">*</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {REFERRALS.map((r) => (
                        <button key={r} type="button"
                          onClick={() => { setReferral(r); setReferralNote(""); }}
                          className={chipClass(referral === r)}
                          style={referral === r ? { background: TEAL } : undefined}>
                          {referral === r && <Check className="h-3.5 w-3.5" />}
                          {r}
                        </button>
                      ))}
                    </div>
                    {REFERRAL_NEEDS_NOTE[referral] && (
                      <Field label={referral === "Lainnya" ? "Dari mana tepatnya?" : "Siapa namanya?"}
                        icon={Megaphone} required hint={REFERRAL_NEEDS_NOTE[referral]}>
                        <input type="text" value={referralNote} onChange={(e) => setReferralNote(e.target.value)}
                          placeholder={referral === "Lainnya" ? "contoh: pameran kampus, brosur" : "contoh: Dina Salsabila"}
                          className={inputClass} />
                      </Field>
                    )}
                  </div>
                </div>
              )}

              {/* ── 3. Pengalaman + tujuan ── */}
              {kind === 2 && (
                <div className="space-y-6">
                  <StepHead icon={Target} title="Tujuan Belajar" desc="Penentu level awal dan materi sesi pertamamu." />

                  <div className="space-y-3">
                    <p className="flex items-start gap-2 text-base leading-relaxed text-slate-800">
                      <History className="mt-0.5 h-4 w-4 shrink-0" style={{ color: TEAL }} />
                      Pernah belajar bahasa ini sebelumnya? Jawaban jujur membantu kami menaruhmu di
                      level yang pas — bukan mengulang yang sudah kamu bisa.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {EXPERIENCES.map((e) => (
                        <button key={e} type="button" onClick={() => setExperience(e)}
                          className={chipClass(experience === e)}
                          style={experience === e ? { background: TEAL } : undefined}>
                          {experience === e && <Check className="h-3 w-3" />}
                          {e}
                        </button>
                      ))}
                    </div>
                    {experience && experience !== EXPERIENCES[0] && (
                      <Field label="Ceritakan sedikit" icon={History} required
                        hint="Berapa lama, sampai level berapa, atau apa yang masih terasa sulit.">
                        <input type="text" value={experienceNote} onChange={(e) => setExperienceNote(e.target.value)}
                          placeholder="contoh: 6 bulan les sampai level A1, masih susah bicara"
                          className={inputClass} />
                      </Field>
                    )}
                  </div>

                  <div className="space-y-3 border-t border-slate-200 pt-5">
                    <p className="text-base font-bold text-slate-900">Kenapa kamu belajar bahasa ini?</p>
                    <div className="flex flex-wrap gap-2">
                      {GOALS.map((g) => (
                        <button key={g} type="button" onClick={() => setGoal(g)}
                          className={chipClass(goal === g)}
                          style={goal === g ? { background: TEAL } : undefined}>
                          {goal === g ? <Check className="h-3.5 w-3.5" /> : <Target className="h-3.5 w-3.5 text-slate-500" />}
                          {g}
                        </button>
                      ))}
                    </div>
                    <Field label="Ceritakan lebih detail" icon={GraduationCap} required
                      hint="Makin jelas tujuanmu, makin pas materi yang pengajar siapkan.">
                      <textarea value={goal} onChange={(e) => setGoal(e.target.value)} rows={4}
                        placeholder="contoh: Mau lanjut S2 di Jerman tahun depan, target B1 buat syarat visa."
                        className={`${inputClass} resize-none`} />
                    </Field>
                  </div>
                </div>
              )}

              {/* ── 4. Jadwal ── */}
              {kind === 3 && (
                <div className="space-y-4">
                  <StepHead icon={CalendarDays} title="Jadwal yang Diinginkan"
                    desc={sessionMin
                      ? `1 kotak = 30 menit. Sesimu ${sessionMin} menit, jadi pilih minimal ${Math.ceil(sessionMin / STEP_MIN)} kotak berurutan (${Math.ceil(sessionMin / STEP_MIN) * STEP_MIN} menit) di tiap waktu yang kamu bisa.`
                      : "1 kotak = 30 menit. Ketuk semua waktu yang kamu bisa (boleh banyak) — pilih rentang sepanjang 1 sesi kelasmu (mis. 60 menit = 2 kotak)."} />

                  {/* [trial-durasi-paket-v1] Siswa trial sering ragu: ini jadwal trial
                      atau daftar paket? Jelaskan, dan berapa kotak minimalnya. */}
                  {isTrial && (
                    <div className="rounded-2xl border px-3.5 py-3 text-sm leading-relaxed text-slate-700"
                      style={{ borderColor: `${TEAL}55`, background: `${TEAL}0d` }}>
                      <p className="font-bold text-slate-900">Jadwal ini untuk Trial Class{sessionMin ? ` (${sessionMin} menit)` : ""}, bukan pendaftaran paket.</p>
                      <p className="mt-1">
                        Pilih jam kamu luang, minimal <span className="font-bold text-slate-900">{trialRange}</span>.
                        Kelas trial{sessionMin ? ` ${sessionMin} menit` : ""} akan dijadwalkan di dalam rentang itu.
                      </p>
                    </div>
                  )}

                  {/* Ikon + teks dibungkus span sendiri: kalau teksnya jadi anak
                      langsung flex, tiap potongan kalimat pecah jadi kolom. */}
                  <div className="flex items-start gap-1.5 rounded-2xl bg-slate-50 px-3.5 py-3 text-sm leading-relaxed text-slate-700">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" style={{ color: TEAL }} />
                    <span>
                      Jam mengikuti WIB. Di komputer bisa <span className="font-bold text-slate-900">klik-tahan lalu geser</span> untuk
                      memilih banyak kotak sekaligus; ketuk jam di kiri untuk memilih jam itu di semua hari.
                    </span>
                  </div>

                  <ScheduleGrid blocks={blocks} setBlocks={setBlocks} showEarly={showEarly} onShowEarly={() => setShowEarly(true)} />

                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-700">
                      {blocks.size > 0
                        ? `${blocks.size} blok terpilih · ${(blocks.size * 30) / 60} jam`
                        : "Belum ada waktu terpilih"}
                    </p>
                    {blocks.size > 0 && (
                      <button type="button" onClick={() => setBlocks(() => new Set())}
                        className="text-sm font-bold text-slate-600 transition hover:text-red-500">
                        Bersihkan
                      </button>
                    )}
                  </div>

                  {scheduleChips.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {scheduleChips.map((c) => {
                        const short = sessionMin > 0 && shortRanges(c, sessionMin).length > 0;
                        return (
                        <span key={c} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold"
                          title={short ? `Kurang dari ${sessionMin} menit` : undefined}
                          style={short
                            ? { borderColor: "#fca5a5", color: "#dc2626", background: "#fef2f2" }
                            : { borderColor: `${TEAL}55`, color: TEAL, background: `${TEAL}0d` }}>
                          {c}{short && " · kurang"}
                          <button type="button" onClick={() => removeChip(c)} aria-label={`Hapus ${c}`}
                            className="opacity-60 transition hover:opacity-100">
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                        );
                      })}
                    </div>
                  )}

                  {form?.teacher_gender_choice && (
                  <div className="space-y-3 border-t border-slate-200 pt-5">
                    <p className="flex items-start gap-2 text-base font-bold text-slate-900">
                      <User className="mt-0.5 h-4 w-4 shrink-0" style={{ color: TEAL }} />
                      Preferensi pengajar
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {TEACHER_PREFS.map((o) => (
                        <button key={o.value} type="button" onClick={() => setTeacherPref(o.value)}
                          className={chipClass(teacherPref === o.value)}
                          style={teacherPref === o.value ? { background: TEAL } : undefined}>
                          {teacherPref === o.value && <Check className="h-3 w-3" />}
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-red-50 px-4 py-2.5 text-center text-sm font-semibold text-red-700">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
            </motion.p>
          )}
        </AnimatePresence>

        {navInline && (
          <div className="mt-5 flex items-center gap-3">
            {navButtons}
          </div>
        )}

        <p className="mt-5 text-center text-sm text-slate-600">
          Data kamu hanya dipakai untuk keperluan kelas di Linguo.
        </p>
        <div className="mt-2 text-center">
          <a href={`https://wa.me/${WA_CS}?text=Halo%20Linguo%2C%20saya%20ada%20kendala%20mengisi%20form%20pendataan`}
            target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 transition hover:text-[#1A9E9E]">
            <MessageCircle className="h-4 w-4" /> Ada kendala? Chat CS
          </a>
        </div>
      </div>

      {/* Navigasi menempel di bawah — jempol tidak perlu mencari tombol di ujung
          halaman yang panjang (kisi jadwal bisa 26 baris). */}
      {!navInline && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-100 bg-white/90 backdrop-blur-md">
          <div className={`mx-auto flex ${shellWidth} items-center gap-3 px-5 py-3.5 transition-[max-width] duration-300`}>
            {navButtons}
          </div>
        </div>
      )}
    </div>
  );
}

/** [jadwal-sesudah-bayar-v1] Kartu hasil cocok / sebagian / tidak cocok sesudah form dikirim.
 *  Yang belum cocok diarahkan ke admin lewat WA dengan jam pilihannya sudah terisi. */
function HasilJadwal({ match, nama, bahasa, jadwal }: { match: HasilCocok; nama: string; bahasa: string; jadwal: string }) {
  const waText = `Halo Linguo, saya ${nama}${bahasa ? ` (kelas ${bahasa})` : ""} sudah mengisi form pendataan. ` +
    `Jam yang saya bisa: ${jadwal}. ` +
    (match.status === "sebagian" ? "Jadwalnya baru cocok sebagian, mohon dibantu carikan pengajar." : "Jadwalnya belum cocok dengan pengajar, mohon dibantu carikan.");
  const tampil = {
    cocok: {
      Icon: CheckCircle2, warna: "border-emerald-200 bg-emerald-50", ikon: "text-emerald-600",
      judul: "Jadwalmu cocok dengan pengajar",
      ket: `Ada pengajar yang kosong di ${match.hariCocok} hari pilihanmu. Tim Linguo akan mengonfirmasi pengajar & tanggal mulai lewat WhatsApp.`,
    },
    sebagian: {
      Icon: AlertTriangle, warna: "border-amber-200 bg-amber-50", ikon: "text-amber-600",
      judul: "Jadwalmu baru cocok sebagian",
      ket: `Satu pengajar baru bisa memegang ${match.hariCocok} dari ${match.hariDiminta} hari pilihanmu. Admin bisa bantu carikan jam lain atau pengajar yang pas.`,
    },
    tidak: {
      Icon: AlertCircle, warna: "border-rose-200 bg-rose-50", ikon: "text-rose-600",
      judul: "Jadwalmu belum cocok dengan pengajar",
      ket: match.adaPengajar
        ? "Jam kosong pengajar saat ini belum ada yang pas dengan jam pilihanmu. Chat admin, nanti kami carikan pengajar yang cocok."
        : "Jam kosong pengajar bahasa ini belum terpasang di sistem. Chat admin, nanti kami carikan pengajar yang cocok.",
    },
  }[match.status];
  return (
    <div className={`mb-6 rounded-2xl border p-4 text-left ${tampil.warna}`}>
      <div className="flex gap-3">
        <tampil.Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tampil.ikon}`} />
        <div className="min-w-0">
          <p className="text-base font-bold text-slate-900">{tampil.judul}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">{tampil.ket}</p>
          {match.contoh.length > 0 && match.status !== "tidak" && (
            <p className="mt-2 text-sm text-slate-700">
              Contoh jam yang bisa: <b>{match.contoh.join(", ")}</b> ({match.durasi} menit, WIB)
            </p>
          )}
          {match.status !== "cocok" && (
            <a href={`https://wa.me/${WA_CS}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-600">
              <MessageCircle className="h-4 w-4" /> Chat admin soal jadwal
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function StepHead({
  icon: Icon, title, desc,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl" style={{ background: `${TEAL}12`, color: TEAL }}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-700">{desc}</p>
      </div>
    </div>
  );
}
