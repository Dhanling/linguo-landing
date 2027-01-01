"use client";

// [simulasi-inshell-v1] Katalog simulasi versi in-shell (dipakai di tab /akun, sidebar tetap tampil).
// Sebelumnya cuma ada di route terpisah /akun/simulasi yang nutup sidebar.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase-client";
import {
  fetchPublishedSimulations, fetchMyEntitlements, fetchSimulationCovers, getSimAttemptStatus, type SimAttemptStatus,
  TEST_TYPE_LABEL, testTypeLabel, type Simulation, type TestType,
} from "@/lib/simulations";
import {
  ClipboardCheck, ArrowRight, Layers, ListChecks, Clock, Loader2, Lock, Sparkles, PlayCircle, Ticket,
} from "lucide-react";
import SimulasiBeliModal from "./SimulasiBeliModal";
// [sim-riwayat-v1] daftar skor pengerjaan sebelumnya (tak tampil di mode pratinjau)
import RiwayatSkor from "./simulasi/RiwayatSkor";
import { SimulasiDetailModal, IkonInfo, KotakInfo } from "./simulasi/SimulasiDetailModal"; // [simulasi-kartu-ringkas-v1]
import { SIM_TEST_TYPES, testTypeLive, PAKET, SKILL_META, applyLive } from "@/lib/simulasiPakets";
import { useSimTersedia } from "@/lib/useSimTersedia";
import { readProgress, readAnyProgress, answeredCount } from "@/lib/simProgress";
import { useT } from "@/lib/uiLang"; // [ui-lang-switcher-v1]

const TEAL = "#1A9E9E";
const TEAL_DEEP = "#0F6E56";
const PRICE = 79000;
const formatRp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
// [sim-ujian-bahasa-v1] Semua jenis tes yang dijual (lib/simulasiPakets).
const ALL_TYPES: TestType[] = [...SIM_TEST_TYPES];
// [perf:simulasi-cache-v1] cache module-level: pindah tab lalu balik → render instan
// dari cache (tanpa spinner), data tetap di-refresh di belakang layar.
let simCache: { sims: Simulation[]; owned: TestType[]; authed: boolean; covers: Partial<Record<TestType, string>> } | null = null;
// [perf:preview-cache-v1] cache TERPISAH per siswa buat mode pratinjau — sengaja
// tidak menumpang simCache supaya katalog siswa yang dipratinjau tak bocor ke
// sesi login staf di tab yang sama. Tanpa ini tiap balik ke tab Simulasi selalu
// spinner + satu panggilan server lagi.
let simPreviewCache: { student: string; sims: Simulation[]; owned: TestType[]; covers: Partial<Record<TestType, string>> } | null = null;

/**
 * [perf:simulasi-prewarm-v1] Panaskan katalog dari dashboard saat browser senggang,
 * jadi klik menu "Simulasi Tes" langsung render dari cache — bukan menunggu 4 query
 * berangkat dari nol. Aman dipanggil berkali-kali: sekali isi, sisanya no-op.
 */
export async function prewarmSimulasiCatalog() {
  if (simCache) return;
  try {
    // [perf:simulasi-identitas-lokal-v1] identitas dibaca dari sesi LOKAL —
    // getStudentInfo() ikut menarik baris `profiles` lewat jaringan, padahal
    // katalog cuma butuh tahu "sudah login atau belum".
    const { data: { session } } = await supabase.auth.getSession();
    const [sims, owned, covers] = await Promise.all([
      fetchPublishedSimulations(),
      fetchMyEntitlements(),
      fetchSimulationCovers(),
    ]);
    if (!simCache) simCache = { sims, owned, authed: !!session?.user, covers };
  } catch {
    /* pemanasan gagal → tab tetap memuat sendiri saat dibuka */
  }
}

/**
 * [perf:simulasi-prewarm-v1] Versi mode pratinjau (POV siswa). Dulu pemanasan
 * SENGAJA dilewati saat pratinjau, jadi justru layar yang paling lambat —
 * satu route server + beberapa gelombang query — yang tak pernah dipanaskan.
 */
export async function prewarmSimulasiPreview(studentId: string) {
  if (!studentId || simPreviewCache?.student === studentId) return;
  try {
    const res = await fetch(`/api/preview-simulasi?student=${encodeURIComponent(studentId)}`);
    if (!res.ok) return;
    const j = await res.json();
    if (simPreviewCache?.student === studentId) return;
    simPreviewCache = {
      student: studentId,
      sims: (j.simulations || []) as Simulation[],
      owned: (j.owned || []) as TestType[],
      covers: (j.covers || {}) as Partial<Record<TestType, string>>,
    };
  } catch {
    /* pemanasan gagal → tab tetap memuat sendiri saat dibuka */
  }
}

// [simulasi-kartu-ringkas-v1] Kartu ringkas: sampul, nama, ikon + tooltip, satu tombol.
// Klik di mana saja pada kartu = popup rincian; tombolnya langsung ke aksi.
const KARTU =
  "group flex cursor-pointer flex-col rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-md";
const TOMBOL =
  "inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold text-white transition";

// "Simulasi IELTS Academic — Full Test (Paket 1)" → ["IELTS Academic", "Full Test (Paket 1)"]
function pecahJudul(title: string): [string, string] {
  const [a, ...sisa] = title.split(" — ");
  return [a.replace(/^Simulasi\s+/i, ""), sisa.join(" — ")];
}

function Sampul({ src, alt, className = "" }: { src?: string | null; alt: string; className?: string }) {
  return (
    <div className={`relative aspect-[16/7] w-full overflow-hidden bg-slate-100 ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center" style={{ background: `linear-gradient(135deg, ${TEAL_DEEP}, ${TEAL})` }}>
          <ClipboardCheck className="h-10 w-10 text-white/40" />
        </div>
      )}
    </div>
  );
}

// [preview-session-v1] Mode POV siswa tak punya sesi login, sedangkan SEMUA policy
// test_simulations & simulation_entitlements cuma berlaku utk role authenticated →
// klien anon baca nol baris. Di mode itu katalog diambil dari /api/preview-simulasi
// (service role, dikunci cookie pratinjau) dan tampil read-only.
export default function SimulasiKatalog({ previewStudentId = null }: { previewStudentId?: string | null }) {
  const preview = !!previewStudentId;
  const pvCache = preview && simPreviewCache?.student === previewStudentId ? simPreviewCache : null;
  const [sims, setSims] = useState<Simulation[]>(preview ? pvCache?.sims ?? [] : simCache?.sims ?? []);
  const [owned, setOwned] = useState<TestType[]>(preview ? pvCache?.owned ?? [] : simCache?.owned ?? []);
  const [covers, setCovers] = useState<Partial<Record<TestType, string>>>(preview ? pvCache?.covers ?? {} : simCache?.covers ?? {});
  const [loading, setLoading] = useState(preview ? !pvCache : !simCache);
  const [authed, setAuthed] = useState<boolean | null>(preview ? true : simCache ? simCache.authed : null);
  // Popup "Beli Paket": simpan jenis tes yang mau dibeli (null = tertutup).
  const [beliType, setBeliType] = useState<TestType | null>(null);
  // [simulasi-kartu-ringkas-v1] kartu yang rinciannya sedang dibuka
  const [detail, setDetail] = useState<{ jenis: "kunci"; t: TestType } | { jenis: "sim"; id: string } | null>(null);
  // Progres berjalan yang tersimpan lokal (per simulasi): utk progress bar "Lanjut".
  const [uid, setUid] = useState<string | null>(null);
  // Email akun yang sedang login — ditampilkan di kartu terkunci supaya siswa
  // (dan admin yang membantu) langsung sadar bila login-nya beda dari email checkout.
  const [email, setEmail] = useState<string | null>(null);
  // [simulasi-batas-3x-v1] Sisa kesempatan per jenis tes (tak ada = tanpa batas).
  const [jatah, setJatah] = useState<Partial<Record<TestType, SimAttemptStatus>>>({});
  useEffect(() => {
    if (preview || owned.length === 0) return;
    let alive = true;
    void Promise.all(owned.map(async (t) => [t, await getSimAttemptStatus(t)] as const)).then((rows) => {
      if (alive) setJatah(Object.fromEntries(rows.filter(([, j]) => j)) as Partial<Record<TestType, SimAttemptStatus>>);
    });
    return () => { alive = false; };
  }, [preview, owned]);
  const [progressMap, setProgressMap] = useState<Record<string, { answered: number; total: number }>>({});

  const refresh = async () => {
    // Pratinjau: satu panggilan server; cache modul sengaja TIDAK disentuh supaya
    // katalog siswa lain tak bocor ke sesi login staf di tab yang sama.
    if (previewStudentId) {
      try {
        const res = await fetch(`/api/preview-simulasi?student=${encodeURIComponent(previewStudentId)}`, { cache: "no-store" });
        if (res.ok) {
          const j = await res.json();
          const nextSims = (j.simulations || []) as Simulation[];
          const nextOwned = (j.owned || []) as TestType[];
          const nextCovers = (j.covers || {}) as Partial<Record<TestType, string>>;
          setSims(nextSims);
          setOwned(nextOwned);
          setCovers(nextCovers);
          simPreviewCache = { student: previewStudentId, sims: nextSims, owned: nextOwned, covers: nextCovers };
        }
      } catch {
        /* biarkan kosong — layar tetap tampil, bukan layar login */
      }
      setAuthed(true);
      setLoading(false);
      return;
    }
    // [perf:simulasi-parallel-v1] dulu identitas ditunggu SENDIRIAN dulu baru
    // sisanya jalan → satu round-trip ekstra yang menahan seluruh katalog.
    // [sim-fetch-retry-v1] Fetcher kini MELEMPAR bila query tetap gagal setelah
    // retry. Kegagalan JANGAN ditulis ke simCache — dulu hasil kosong palsu
    // (token sedang dirotasi) tersimpan di cache modul, lalu tiap buka tab siswa
    // berbayar terus disuguhi kartu terkunci "Beli Paket".
    try {
      // [perf:simulasi-identitas-lokal-v1] Identitas diambil dari sesi LOKAL
      // (tanpa jaringan). Dulu getStudentInfo() menahan seluruh katalog demi
      // satu baris `profiles` yang cuma dipakai untuk pra-isi form checkout —
      // dan form itu memanggilnya sendiri saat popup beli dibuka.
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user ?? null;
      setUid(user?.id ?? null);
      setEmail(user?.email ?? null);
      const [data, ents, cov] = await Promise.all([
        fetchPublishedSimulations(),
        fetchMyEntitlements(),
        fetchSimulationCovers(),
      ]);
      simCache = { sims: data, owned: ents, authed: !!user, covers: cov };
      setAuthed(!!user);
      setSims(data);
      setOwned(ents);
      setCovers(cov);
    } catch {
      // Pertahankan tampilan/cache yang ada; listener onAuthStateChange di bawah
      // akan me-refresh lagi begitu sesi/token pulih.
    }
    setLoading(false);
  };

  // Baca progres tersimpan (localStorage) → peta { answered, total } per simulasi.
  const reloadProgress = useCallback(() => {
    const m: Record<string, { answered: number; total: number }> = {};
    for (const s of sims) {
      // Coba key uid saat ini dulu; kalau tak ketemu (tersimpan di bawah identitas
      // lain krn race auth / sesi tamu), fallback pindai semua key sim ini.
      const p = readProgress(s.id, uid) ?? readAnyProgress(s.id);
      if (p) m[s.id] = { answered: answeredCount(p), total: s.question_count ?? 0 };
    }
    setProgressMap(m);
  }, [sims, uid]);

  // Baca ulang tiap kali daftar sim / user berubah, DAN tiap kali halaman ini
  // kembali aktif. Runner ujian dibuka di tab lain / lewat tombol back (bfcache),
  // jadi tanpa ini progres yang baru disimpan di sana tak pernah terbaca di kartu.
  useEffect(() => {
    reloadProgress();
    const onVisible = () => { if (!document.hidden) reloadProgress(); };
    const onStorage = (e: StorageEvent) => { if (!e.key || e.key.startsWith("sim-progress:")) reloadProgress(); };
    const onPageShow = () => reloadProgress(); // pemulihan bfcache (tombol back)
    window.addEventListener("focus", reloadProgress);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("focus", reloadProgress);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [reloadProgress]);

  useEffect(() => {
    let alive = true;
    (async () => { if (alive) await refresh(); })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // [sim-fetch-retry-v1] Muat ulang begitu sesi siap/pulih. Refresh pertama bisa
  // berangkat saat token masih dirotasi (balik dari OAuth, tab lama dibuka lagi)
  // → hasilnya kosong. Tanpa ini katalog diam di kartu terkunci sampai reload manual.
  useEffect(() => {
    if (preview) return;
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") void refresh();
    });
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview]);

  // Jenis tes yang belum dimiliki → tampilkan kartu teaser terkunci.
  // [ui-lang-switcher-v1] `tl` — `t` sudah dipakai jadi nama jenis tes di map.
  const tl = useT();
  // [sim-ujian-bahasa-v1] Kartu terkunci hanya untuk jenis tes yang minimal satu
  // levelnya sudah terbit — yang belum ada sama sekali disembunyikan (otomatis
  // muncul begitu admin mem-publish paketnya).
  const live = useSimTersedia();
  const lockedTypes = ALL_TYPES.filter((t) => !owned.includes(t) && testTypeLive(t, live));

  const persen = (p: { answered: number; total: number }) => (p.total > 0 ? Math.min(100, Math.round((p.answered / p.total) * 100)) : 0);

  // Tombol dipakai di kartu dan di popup rincian. stopPropagation: jangan ikut membuka popup.
  const tombolBeli = (t: TestType) => (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); setDetail(null); setBeliType(t); }}
      disabled={preview}
      title={preview ? tl("Mode pratinjau — pembelian hanya bisa dari akun siswa sendiri.") : undefined}
      className={`${TOMBOL} ${preview ? "cursor-not-allowed opacity-60" : "active:scale-95"}`}
      style={{ background: TEAL }}
    >
      <Sparkles className="h-4 w-4" /> {tl("Beli Paket")}
    </button>
  );
  const tombolMulai = (s: Simulation) => {
    const isi = (
      <>{progressMap[s.id] ? tl("Lanjutkan") : jatah[s.test_type]?.blocked ? tl("Beli lagi") : tl("Mulai")} <ArrowRight className="h-4 w-4" /></>
    );
    // Pratinjau staf: halaman pengerjaan butuh sesi login, tautannya cuma berujung layar masuk.
    return preview ? (
      <span className={`${TOMBOL} cursor-not-allowed opacity-60`} style={{ background: TEAL_DEEP }} title={tl("Mode pratinjau — hanya tampilan")}>{isi}</span>
    ) : (
      <Link href={`/akun/simulasi/${s.id}`} onClick={(e) => e.stopPropagation()} className={`${TOMBOL} active:scale-95`} style={{ background: TEAL_DEEP }}>{isi}</Link>
    );
  };
  const simDetail = detail?.jenis === "sim" ? sims.find((s) => s.id === detail.id) : undefined;

  return (
    <div className="w-full">
      {/* Header (tanpa tombol back — sidebar shell tetap tampil) */}
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ background: TEAL_DEEP }}>
          <ClipboardCheck className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-[20px] font-extrabold leading-tight text-[#12172B]">{tl("Simulasi Tes")}</h1>
          <p className="text-[13px] text-gray-500">{tl("Latihan tes bahasa dengan penilaian AI")}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : authed === false ? (
        <div className="rounded-2xl bg-white p-8 text-center">
          <p className="text-sm text-slate-600">{tl("Kamu perlu masuk dulu untuk mengerjakan simulasi.")}</p>
        </div>
      ) : (
        <>
        {/* Riwayat skor duluan: pertanyaan paling sering siswa = "skor tes saya
            sebelumnya di mana?". Pratinjau staf tak punya sesi → dilewati. */}
        {!preview && <RiwayatSkor />}

        {/* [simulasi-ielts-open-v1] 4 kartu per baris di layar lebar supaya kartu
            terkunci + kartu paket yang dimiliki tetap kompak (kartu 16/7 jadi kecil). */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* Paket terkunci (belum dibeli). lockedTypes hanya memuat jenis tes yang sudah terbit. */}
          {lockedTypes.map((t) => (
            <div key={`lock-${t}`} className={KARTU} onClick={() => setDetail({ jenis: "kunci", t })}>
              <Sampul src={covers[t]} alt="" className="rounded-t-2xl" />
              <div className="flex flex-1 flex-col p-4">
                <h2 className="flex items-center justify-between gap-2">
                  <button type="button" aria-haspopup="dialog" className="text-left font-bold text-slate-900 group-hover:text-teal-700">{TEST_TYPE_LABEL[t]}</button>
                  <span title={tl("Belum dibeli")}><Lock className="h-4 w-4 text-slate-400" /></span>
                </h2>
                <p className="mb-4 mt-1 text-sm font-semibold text-slate-600">{formatRp(PRICE)}</p>
                <div className="mt-auto">{tombolBeli(t)}</div>
              </div>
            </div>
          ))}
          {sims.map((s) => {
            const prog = progressMap[s.id];
            const j = jatah[s.test_type];
            const [nama, paket] = pecahJudul(s.title);
            return (
              <div key={s.id} className={KARTU} onClick={() => setDetail({ jenis: "sim", id: s.id })}>
                <div className="relative">
                  <Sampul src={s.cover_url} alt="" className="rounded-t-2xl" />
                  {prog && (
                    <div className="absolute inset-x-0 bottom-0 h-1.5 bg-slate-200" title={`${tl("Progres tersimpan")}: ${prog.answered}/${prog.total} ${tl("soal")}`}>
                      <div className="h-full" style={{ width: `${persen(prog)}%`, background: TEAL }} />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h2><button type="button" aria-haspopup="dialog" title={s.title} className="line-clamp-1 text-left font-bold text-slate-900 group-hover:text-teal-700">{nama}</button></h2>
                  {paket && <p className="line-clamp-1 text-xs text-slate-500">{paket}</p>}
                  <div className="mb-4 mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <IkonInfo icon={<ListChecks className="h-3.5 w-3.5" />} nilai={s.question_count} tip={`${s.question_count} ${tl("soal")}`} />
                    {s.duration_minutes > 0 && <IkonInfo icon={<Clock className="h-3.5 w-3.5" />} nilai={`${s.duration_minutes}m`} tip={`${s.duration_minutes} ${tl("menit")}`} />}
                    {j && <IkonInfo icon={<Ticket className="h-3.5 w-3.5" />} nilai={`${j.remaining}/${j.limit}`} tip={`${tl("Sisa")} ${j.remaining} ${tl("dari")} ${j.limit}× ${tl("kesempatan.")}`} />}
                  </div>
                  <div className="mt-auto">{tombolMulai(s)}</div>
                </div>
              </div>
            );
          })}
          {sims.length === 0 && lockedTypes.length === 0 && (
            <div className="sm:col-span-2 xl:col-span-3 rounded-2xl bg-white p-10 text-center text-slate-500">
              <ClipboardCheck className="mx-auto mb-3 h-8 w-8 opacity-50" />
              <p className="text-sm">{tl("Belum ada simulasi yang tersedia. Cek lagi nanti ya!")}</p>
            </div>
          )}
        </div>
        </>
      )}

      {/* [simulasi-kartu-ringkas-v1] Rincian kartu */}
      {detail?.jenis === "kunci" && (() => {
        const varian = applyLive(PAKET.filter((p) => p.testType === detail.t), live);
        const utama = varian.find((p) => !p.soon) ?? varian[0];
        return (
          <SimulasiDetailModal
            cover={<Sampul src={covers[detail.t]} alt={TEST_TYPE_LABEL[detail.t]} />}
            title={`${tl("Simulasi")} ${TEST_TYPE_LABEL[detail.t]}`}
            subtitle={tl("Format tes asli · penilaian AI")}
            onClose={() => setDetail(null)}
            footer={tombolBeli(detail.t)}
          >
            {varian.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {varian.map((p) => (
                  <span key={p.variant} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${p.soon ? "bg-slate-100 text-slate-500" : "bg-teal-50 text-teal-700"}`}>
                    {p.short}{p.soon && ` · ${tl("Segera")}`}
                  </span>
                ))}
              </div>
            )}
            {utama && (
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {utama.skills.map((k) => {
                  const Icon = SKILL_META[k].icon;
                  return (
                    <span key={k} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600">
                      <Icon className="h-4 w-4 text-teal-700" /> {utama.skillLabel?.[k] ?? SKILL_META[k].label}
                    </span>
                  );
                })}
              </div>
            )}
            <div>
              <p className="text-xl font-extrabold text-slate-900">{formatRp(PRICE)}</p>
              <p className="text-[13px] text-slate-500">{tl("Sekali bayar, bisa dikerjakan 3 kali.")}</p>
            </div>
            {/* Tombol beli memang MATI di pratinjau POV siswa; tanpa keterangan terbaca rusak. */}
            {preview && (
              <p className="text-xs leading-snug text-amber-600">
                {tl("Mode pratinjau — tombol beli dimatikan. Di akun siswa sendiri tombol ini membuka form checkout.")}
              </p>
            )}
            {/* Akses dicocokkan by email: siswa yang checkout pakai email lain langsung tahu penyebabnya. */}
            {email && (
              <p className="text-xs leading-snug text-slate-500">
                {tl("Sudah beli? Akses terhubung ke email pembelian — kamu login sebagai")}{" "}
                <span className="break-words font-semibold text-slate-600">{email}</span>.
              </p>
            )}
          </SimulasiDetailModal>
        );
      })()}
      {simDetail && (() => {
        const prog = progressMap[simDetail.id];
        const j = jatah[simDetail.test_type];
        return (
          <SimulasiDetailModal
            cover={<Sampul src={simDetail.cover_url} alt={testTypeLabel(simDetail.test_type, simDetail.test_variant)} />}
            title={simDetail.title}
            subtitle={simDetail.level ? `Level ${simDetail.level}` : null}
            onClose={() => setDetail(null)}
            footer={tombolMulai(simDetail)}
          >
            <div className="grid grid-cols-3 gap-2">
              <KotakInfo icon={<Layers className="h-4 w-4" />} nilai={simDetail.section_count} label={tl("bagian")} />
              <KotakInfo icon={<ListChecks className="h-4 w-4" />} nilai={simDetail.question_count} label={tl("soal")} />
              {simDetail.duration_minutes > 0 && <KotakInfo icon={<Clock className="h-4 w-4" />} nilai={simDetail.duration_minutes} label={tl("menit")} />}
            </div>
            {simDetail.description && <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{simDetail.description}</p>}
            {prog && (
              <p className="flex items-center gap-2 text-[13px] font-medium text-teal-700">
                <PlayCircle className="h-4 w-4 shrink-0" />
                {tl("Progres tersimpan")}: {prog.answered}/{prog.total} {tl("soal")} · {persen(prog)}%
              </p>
            )}
            {j && (
              <p className="flex items-start gap-2 text-[13px] font-medium text-slate-600">
                <Ticket className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {tl("Sisa")} {j.remaining} {tl("dari")} {j.limit}× {tl("kesempatan.")}
                  {j.blocked && ` ${tl("Beli lagi untuk menambah 3 kesempatan.")}`}
                </span>
              </p>
            )}
          </SimulasiDetailModal>
        );
      })()}

      <SimulasiBeliModal
        open={beliType !== null}
        onClose={() => setBeliType(null)}
        testType={beliType ?? undefined}
        onGranted={() => { setBeliType(null); refresh(); }}
      />
    </div>
  );
}
