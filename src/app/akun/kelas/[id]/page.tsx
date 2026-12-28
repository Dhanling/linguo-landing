"use client";

// [kelas-detail-page-v1] Route detail kelas → /akun/kelas/[id]?tab=<materi|progress|...>.
// Pengganti ClassDetailModal (popup di beranda): konten tab + flow reschedule/cancel
// kelewat berat buat modal. Reuse StudentShell (rail + panel) yang sama dengan /akun,
// pola persis /akun/perpustakaan. Rail nav → balik ke /akun?menu=<tab>.
//
// [kelas-detail-resilient-v1] Anti "diklik malah balik ke beranda":
//   • Card beranda menitipkan data reg via sessionStorage → render INSTAN tanpa
//     nunggu query (klik dari beranda tak mungkin gagal karena jaringan/RLS/token).
//   • Query verifikasi dibedakan ERROR vs BUKAN-PEMILIK: error transien (401 saat
//     token lagi di-refresh, jaringan kedip) di-retry sekali lalu tampil UI
//     "Coba Lagi" — JANGAN lempar user ke beranda; redirect hanya kalau query
//     sukses tapi reg terbukti bukan miliknya / tidak ada.

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";
import { supabase, resolveSessionForGate } from "@/lib/supabase-client"; // [auth-gate-resilient-v1]
import { ambilKelasPeserta } from "@/lib/kelasPeserta"; // [peserta-semi-akun-v1]
// [kelas-switch-instan-v1] pasang data handoff sebelum paint → pindah level tanpa kedip
import { useIsoLayoutEffect, simpanDaftarLevel } from "@/lib/kelasCache";
import StudentShell, { type AkunTab } from "@/components/akun/StudentShell";
import BootLoader, { BootHold } from "@/components/akun/BootLoader"; // [boot-splash-v1]
import ClassDetailView from "@/components/akun/ClassDetailView";

// Kunci handoff dari card beranda (lihat onClick Link card di /akun page.tsx).
// (Bukan export — page App Router hanya boleh export default + route config.)
const regHandoffKey = (id: string) => `linguo_reg_${id}`;

function KelasDetailInner() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const [reg, setReg] = useState<any>(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0); // tombol "Coba Lagi" → jalankan ulang effect
  // [preview-keep-param-v1] POV staf ("Lihat sebagai Siswa"): halaman ini dulu tak
  // kenal `?preview=` sama sekali. Akibatnya kartu kelas yang diklik dari pratinjau
  // mendarat di sini TANPA sesi (isinya cuma nyangkut dari handoff sessionStorage),
  // lalu tiap menu di sidebar mengarah ke /akun polos → gate login. Dari sisi user
  // persis seperti "klik Beranda malah keluar akun", padahal memang tak pernah login.
  const previewId = searchParams.get("preview");
  const [previewSchedules, setPreviewSchedules] = useState<any[] | null>(null);
  // [kelas-level-switcher-v1] Daftar registrasi siswa buat strip pindah level —
  // di pratinjau harus ikut endpoint service role (anon kena RLS).
  const [previewRegs, setPreviewRegs] = useState<any[] | null>(null);
  // [kelas-sesi-mati-jujur-v1] Halaman ini sengaja tahan banting: kalau sesi login
  // sudah tak sah, isi hero tetap tampil dari handoff sessionStorage. Efek sampingnya
  // BOHONG — query `schedules`/`registrations` yang ditolak RLS balik KOSONG (bukan
  // error), jadi halaman memasang wajah "belum ada sesi terjadwal" & strip level
  // hilang, seolah datanya memang tak ada. Flag ini dipakai buat mengaku terus terang.
  const [sesiMati, setSesiMati] = useState(false);
  // [kelas-level-switcher-v3] Sesi pratinjau ("Lihat sebagai Siswa") punya masa
  // berlaku. Begitu kodenya kedaluwarsa, /api/preview-student menjawab 403 — halaman
  // tetap tampak normal (isinya nyangkut dari handoff kartu) tapi daftar level &
  // jadwal diam-diam kosong. Flag ini yang bikin halaman mengaku.
  const [pratinjauMati, setPratinjauMati] = useState(false);

  // [kelas-switch-instan-v1] Handoff dibaca SEBELUM paint. Dulu pembacaannya
  // menumpang useEffect di bawah (jalan sesudah paint), jadi tiap pindah level
  // spinner sempat tergambar satu frame walaupun datanya sudah ada di tangan —
  // persis "kedip" yang terlihat saat mengklik chip level.
  useIsoLayoutEffect(() => {
    try {
      const h = JSON.parse(sessionStorage.getItem(regHandoffKey(params.id)) || "null");
      if (h && h.id === params.id) setReg(h);
      else setReg(null); // level lain yang belum pernah dibuka → biar spinner-nya jujur
    } catch {}
  }, [params.id]);

  useEffect(() => {
    let alive = true;
    (async () => {
      // Mode pratinjau: tak ada sesi yang bisa diverifikasi. Data diambil dari
      // handoff kartu, atau endpoint pratinjau (service role, dijaga cookie).
      if (previewId) {
        let shown = false;
        try {
          const h = JSON.parse(sessionStorage.getItem(regHandoffKey(params.id)) || "null");
          if (h && h.id === params.id && alive) { setReg(h); shown = true; }
        } catch {}
        try {
          const res = await fetch(`/api/preview-student?id=${encodeURIComponent(previewId)}`, { cache: "no-store" });
          if (!res.ok) throw new Error("preview fetch failed");
          const json = await res.json();
          const found = (json.student?.registrations || []).find((r: any) => r.id === params.id);
          if (!alive) return;
          setPratinjauMati(false);
          if (found) setReg(found);
          setPreviewRegs(json.student?.registrations || []);
          simpanDaftarLevel(previewId, json.student?.registrations); // [kelas-level-switcher-v3]
          // Jadwal ikut dari endpoint yang sama — query `schedules` langsung
          // pasti kosong di pratinjau (RLS memblok anon), dan tab Jadwal kosong
          // itu menyesatkan: kelihatan seperti siswanya belum punya jadwal.
          setPreviewSchedules((json.schedules || []).filter((s: any) => s.registration_id === params.id));
          if (!found && !shown) setLoadError(true);
        } catch {
          if (!alive) return;
          // Handoff menyelamatkan tampilan, TAPI jangan biarkan halaman berlagak
          // lengkap: strip level & jadwal pratinjau memang tak terambil.
          if (shown) setPratinjauMati(true);
          else setLoadError(true);
        }
        return;
      }
      // 0) Handoff dari beranda: card sudah punya data reg lengkap → tampil duluan.
      //    Query di bawah tetap jalan sebagai verifikasi + penyegar di background.
      let handoff: any = null;
      try {
        handoff = JSON.parse(sessionStorage.getItem(regHandoffKey(params.id)) || "null");
      } catch {}
      if (handoff && handoff.id === params.id && alive) setReg(handoff);

      // [auth-gate-resilient-v1] jangan pantulkan user ke layar masuk hanya karena
      // getSession() menjawab null sesaat (lihat resolveSessionForGate).
      const email = (await resolveSessionForGate()).user?.email;
      if (!email) {
        // belum login → dashboard (yang nampung UI login). Kalau ada handoff
        // (baru saja klik dari beranda, sesi kemungkinan cuma telat pulih) biarkan
        // konten tampil — data lanjutan toh tetap dijaga RLS — TAPI beri tahu
        // siswanya, jangan biarkan dia membaca halaman setengah data sebagai fakta.
        // [hangus-materi-pengganti-v1] bawa ?next supaya sesudah login siswa kembali ke
        // kelas + sesi yang dituju (link WA materi pengganti ?sesi=N), bukan ke beranda.
        if (!handoff) router.replace(`/akun?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
        else if (alive) setSesiMati(true);
        return;
      }
      if (alive) setSesiMati(false);

      // Verifikasi kepemilikan: registration harus milik student dgn email login ini.
      const load = () =>
        Promise.all([
          // [akun-student-kembar-v2] BUKAN maybeSingle(): email dengan >1 baris students
          // membuat maybeSingle() balik null → siswa diusir dari kelasnya sendiri.
          supabase.from("students").select("id").eq("email", email),
          supabase
            .from("registrations")
            .select(`
              id, student_id, product, language, level, status,
              sessions_total, sessions_used,
              duration, total_amount, payment_status,
              teacher_id, archived_at, batch_id, test_prep_batch_id,
              teachers(name, title, avatar_url)
            `)
            .eq("id", params.id)
            .maybeSingle(),
        ]);

      let [sRes, rRes] = await load();
      // Retry sekali: error paling sering transien (token habis pas di-refresh,
      // jaringan kedip) — kasih napas sebentar lalu ulang.
      if ((sRes.error || rRes.error) && alive) {
        await new Promise((r) => setTimeout(r, 1200));
        if (!alive) return;
        [sRes, rRes] = await load();
      }
      if (!alive) return;

      if (sRes.error || rRes.error) {
        console.warn(
          "[kelas-detail] query verifikasi gagal:",
          sRes.error?.message || "-",
          rRes.error?.message || "-"
        );
        // Ada handoff → sudah tampil, biarkan. Tanpa handoff → UI retry, bukan redirect.
        if (!handoff) setLoadError(true);
        return;
      }

      const idSiswa = new Set(((sRes.data as { id: string }[] | null) || []).map((s) => s.id));
      const student = idSiswa.size > 0;
      const regData = rRes.data;
      if (!regData || !student || !idSiswa.has(regData.student_id)) {
        // [peserta-semi-akun-v1] Bukan pendaftar, tapi mungkin peserta tambahan kelas ini.
        const sebagaiPeserta = (await ambilKelasPeserta(supabase))?.regs.find((r: any) => r.id === params.id);
        if (!alive) return;
        if (sebagaiPeserta) {
          setReg(sebagaiPeserta);
          try { sessionStorage.setItem(regHandoffKey(params.id), JSON.stringify(sebagaiPeserta)); } catch {}
          return;
        }
        // Query SUKSES tapi reg tak terlihat/bukan miliknya. Kalau user baru saja
        // klik card miliknya di beranda (handoff ada), jangan usir — tampilkan
        // data handoff & catat buat debug (kemungkinan besar RLS/data lagi aneh).
        if (handoff) {
          console.warn("[kelas-detail] verifikasi kepemilikan tidak lolos, pakai data handoff beranda", {
            regFound: !!regData,
            studentFound: !!student,
          });
          return;
        }
        router.replace("/akun");
        return;
      }

      setReg(regData);
      try {
        sessionStorage.setItem(regHandoffKey(params.id), JSON.stringify(regData));
      } catch {}
    })();
    return () => { alive = false; };
  }, [params.id, router, attempt, previewId]);

  // [preview-keep-param-v1] menu sidebar & tombol kembali ikut membawa ?preview=
  const previewQs = previewId ? `&preview=${encodeURIComponent(previewId)}` : "";
  const goTab = (t: AkunTab) => router.push(`/akun?menu=${t}${previewQs}`);

  return (
    <StudentShell active="beranda" onTabChange={goTab} previewStudentId={previewId}>
      {reg ? (
        <ClassDetailView reg={reg} initialTab={searchParams.get("tab")} previewStudentId={previewId} previewSchedules={previewSchedules} previewRegs={previewRegs} sesiMati={sesiMati} pratinjauMati={pratinjauMati} />
      ) : loadError ? (
        <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
          <div className="text-[15px] font-semibold text-slate-700">Gagal memuat detail kelas</div>
          <div className="max-w-xs text-[13px] text-slate-500">
            Koneksi atau sesi lagi bermasalah. Coba muat ulang — kalau masih gagal, balik ke beranda dulu ya.
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { setLoadError(false); setAttempt((n) => n + 1); }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#16796E] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0F5A52]"
            >
              <RefreshCw className="h-4 w-4" strokeWidth={2.5} /> Coba Lagi
            </button>
            <button
              onClick={() => router.push("/akun")}
              className="rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-200"
            >
              Ke Beranda
            </button>
          </div>
        </div>
      ) : (
        <BootHold>
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-7 w-7 animate-spin text-slate-300" />
          </div>
        </BootHold>
      )}
    </StudentShell>
  );
}

export default function KelasDetailPage() {
  // useSearchParams wajib dibungkus Suspense di App Router (CSR bailout saat build).
  return (
    <Suspense
      fallback={<BootLoader />}
    >
      <KelasDetailInner />
    </Suspense>
  );
}
