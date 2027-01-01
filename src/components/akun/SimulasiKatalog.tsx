"use client";

// [simulasi-inshell-v1] Katalog simulasi versi in-shell (dipakai di tab /akun, sidebar tetap tampil).
// Sebelumnya cuma ada di route terpisah /akun/simulasi yang nutup sidebar.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase-client";
import {
  fetchPublishedSimulations, fetchMyEntitlements, fetchSimulationCovers, getSimAttemptStatus, type SimAttemptStatus,
  TEST_TYPE_LABEL, testTypeLabel, type Simulation, type TestType,
} from "@/lib/simulations";
import {
  ClipboardCheck, ArrowRight, Layers, ListChecks, Clock, Globe, Loader2, Lock, Sparkles, PlayCircle,
} from "lucide-react";
import SimulasiBeliModal from "./SimulasiBeliModal";
// [sim-riwayat-v1] daftar skor pengerjaan sebelumnya (tak tampil di mode pratinjau)
import RiwayatSkor from "./simulasi/RiwayatSkor";
import { SIM_TEST_TYPES, testTypeLive } from "@/lib/simulasiPakets";
import { useSimTersedia } from "@/lib/useSimTersedia";
import { readProgress, readAnyProgress, answeredCount } from "@/lib/simProgress";
import { useT } from "@/lib/uiLang"; // [ui-lang-switcher-v1]

const TEAL = "#1A9E9E";
const TEAL_DEEP = "#0F6E56";
const PRICE = 79000;
const formatRp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
// [sim-ujian-bahasa-v1] Semua jenis tes yang dijual (lib/simulasiPakets).
const ALL_TYPES: TestType[] = [...SIM_TEST_TYPES];
// Warna badge per jenis tes di kartu paket yang dimiliki.
const TYPE_COLOR: Partial<Record<TestType, string>> = {
  toefl: "#2563eb", ielts: "#e11d48", pte: "#0B7FA3", hsk: "#D94F30", jlpt: "#C2185B",
  topik: "#1E5AA8", goethe: "#2E7D32", tocfl: "#00838F", delf: "#3949AB", dele: "#C77700",
};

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

// Kartu simulasi: link biasa untuk siswa, kotak mati saat pratinjau staf —
// halaman pengerjaan butuh sesi login, jadi tautannya cuma berujung layar masuk.
const SIM_CARD_CLASS =
  "group flex flex-col overflow-hidden rounded-2xl bg-white transition hover:border-gray-200 hover:shadow-md";

function SimCard({ preview, href, children }: { preview: boolean; href: string; children: ReactNode }) {
  if (preview) {
    return (
      <div className={SIM_CARD_CLASS} title="Mode pratinjau — hanya tampilan">
        {children}
      </div>
    );
  }
  return (
    <Link href={href} className={SIM_CARD_CLASS}>
      {children}
    </Link>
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
          {/* Paket terkunci (belum dibeli) → CTA ke halaman checkout */}
          {lockedTypes.map((t) => {
            const comingSoon = !testTypeLive(t, live); // semua paket jenis tes ini masih "soon"
            return (
            <div key={`lock-${t}`} className={`flex flex-col overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-white ${comingSoon ? "opacity-90" : ""}`}>
              {/* Cover — pakai foto per-jenis dari admin bila ada (mis. logo IELTS);
                  fallback gradasi teal. Badge kunci/Segera di-overlay di atasnya. */}
              <div className="relative aspect-[16/7] w-full overflow-hidden bg-slate-100">
                {covers[t] ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={covers[t]} alt={TEST_TYPE_LABEL[t]} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center" style={{ background: `linear-gradient(135deg, ${TEAL_DEEP}, ${TEAL})` }}>
                    <ClipboardCheck className="h-10 w-10 text-white/40" />
                  </div>
                )}
                <div className="absolute left-2 top-2 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur">
                    <Lock className="h-3 w-3" />{TEST_TYPE_LABEL[t]}
                  </span>
                  {comingSoon && (
                    <span className="inline-flex items-center rounded-full bg-amber-400/95 px-2.5 py-1 text-[11px] font-bold text-amber-950 shadow-sm">{tl("Segera")}</span>
                  )}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-bold text-slate-900">{tl("Simulasi")} {TEST_TYPE_LABEL[t]}</h2>
                <p className="text-[13px] text-slate-500">{tl("Format tes asli · penilaian AI")}</p>
                {comingSoon ? (
                  <>
                    <p className="mt-3 text-sm text-slate-500">{tl("Masih dalam pengembangan. Segera hadir!")}</p>
                    <button disabled
                      className="mt-4 inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-slate-200 py-2.5 text-sm font-bold text-slate-500">
                      {tl("Segera Hadir")}
                    </button>
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-sm text-slate-500">{tl("Sekali bayar, bisa dikerjakan 3 kali.")}</p>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-lg font-extrabold text-slate-900">{formatRp(PRICE)}</span>
                      <span className="text-xs text-slate-400">/ {tl("sekali bayar")}</span>
                    </div>
                    <button
                      onClick={() => setBeliType(t)}
                      disabled={preview}
                      title={preview ? tl("Mode pratinjau — pembelian hanya bisa dari akun siswa sendiri.") : undefined}
                      className={`mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold text-white transition ${preview ? "cursor-not-allowed opacity-60" : "active:scale-95"}`}
                      style={{ background: TEAL }}
                    >
                      <Sparkles className="h-4 w-4" /> {tl("Beli Paket")}
                    </button>
                    {/* Tombol beli memang MATI di pratinjau POV siswa (staf tak
                        boleh checkout atas nama orang). Tanpa keterangan ini
                        tombolnya cuma "tidak bereaksi" dan terbaca sebagai rusak. */}
                    {preview && (
                      <p className="mt-2 text-center text-[11px] leading-snug text-amber-600">
                        {tl("Mode pratinjau — tombol beli dimatikan. Di akun siswa sendiri tombol ini membuka form checkout.")}
                      </p>
                    )}
                    {/* Akses dicocokkan by email — kalau siswa checkout pakai email lain,
                        baris ini yang bikin dia (dan admin) langsung tahu penyebabnya. */}
                    {email && (
                      <p className="mt-2 text-center text-[11px] leading-snug text-slate-400">
                        {tl("Sudah beli? Akses terhubung ke email pembelian — kamu login sebagai")}{" "}
                        <span className="font-semibold text-slate-500">{email}</span>.
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
            );
          })}
          {sims.map((s) => {
            const prog = progressMap[s.id];
            const pct = prog && prog.total > 0 ? Math.min(100, Math.round((prog.answered / prog.total) * 100)) : 0;
            return (
            <SimCard key={s.id} preview={preview} href={`/akun/simulasi/${s.id}`}>
              {/* Cover — pakai gambar dari admin (cover_url); fallback gradasi teal + ikon.
                  aspect-[16/7] menyamai kartu admin biar tak terlalu tinggi. */}
              <div className="relative aspect-[16/7] w-full overflow-hidden bg-slate-100">
                {s.cover_url ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={s.cover_url}
                      alt={s.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center" style={{ background: `linear-gradient(135deg, ${TEAL_DEEP}, ${TEAL})` }}>
                    <ClipboardCheck className="h-10 w-10 text-white/40" />
                  </div>
                )}
                {prog && (
                  <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-teal-600/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur">
                    <PlayCircle className="h-3 w-3" />{tl("Sedang dikerjakan")}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
              <div className="mb-3 flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white"
                  style={{ background: TYPE_COLOR[s.test_type] ?? "#e11d48" }}
                >
                  <Globe className="h-3 w-3" />{testTypeLabel(s.test_type, s.test_variant)}
                </span>
                {s.level && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">{s.level}</span>}
              </div>
              <h2 className="font-bold text-slate-900 group-hover:text-teal-700">{s.title}</h2>
              {s.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{s.description}</p>}
              <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1"><Layers className="h-3.5 w-3.5" />{s.section_count} {tl("bagian")}</span>
                <span className="flex items-center gap-1"><ListChecks className="h-3.5 w-3.5" />{s.question_count} {tl("soal")}</span>
                {s.duration_minutes > 0 && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{s.duration_minutes}m</span>}
              </div>

              {/* Progress bar — muncul bila ada sesi tersimpan yang belum dikumpulkan. */}
              {prog && (
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-medium">
                    <span className="text-teal-700">{tl("Progres tersimpan")}</span>
                    <span className="tabular-nums text-slate-500">{prog.answered}/{prog.total} {tl("soal")} · {pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full transition-[width]" style={{ width: `${pct}%`, background: TEAL }} />
                  </div>
                </div>
              )}

              {jatah[s.test_type] && (
                <p className="mt-3 text-xs font-medium text-slate-500">
                  {tl("Sisa")} {jatah[s.test_type]!.remaining} {tl("dari")} {jatah[s.test_type]!.limit}× {tl("kesempatan.")}
                </p>
              )}

              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700">
                {prog ? tl("Lanjutkan") : jatah[s.test_type]?.blocked ? tl("Beli lagi") : tl("Mulai")} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
              </div>
            </SimCard>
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

      <SimulasiBeliModal
        open={beliType !== null}
        onClose={() => setBeliType(null)}
        testType={beliType ?? undefined}
        onGranted={() => { setBeliType(null); refresh(); }}
      />
    </div>
  );
}
