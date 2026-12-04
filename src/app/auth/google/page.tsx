"use client";
// [google-login-domain-linguo-v1] Pendaratan login Google langsung (lihat src/lib/googleSignIn.ts).
// Google mengembalikan `#id_token=…&state=…` ke sini; token ditukar jadi sesi
// Supabase lalu user diteruskan ke tujuan semula.
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Spinner } from "@/components/Spinner";
import { GOOGLE_FLOW_KEY, type GoogleFlow } from "@/lib/googleSignIn";

// Token & nonce sekali pakai — jangan sampai effect ganda (StrictMode) menukarnya dua kali.
let sudahJalan = false;

// Hanya boleh meneruskan ke alamat di origin yang sama (cegah open redirect).
function tujuanAman(raw: string | undefined): string {
  try {
    const u = new URL(raw || "/akun", window.location.origin);
    if (u.origin === window.location.origin) return u.pathname + u.search + u.hash;
  } catch {}
  return "/akun";
}

export default function AuthGooglePage() {
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    if (sudahJalan) return;
    sudahJalan = true;

    (async () => {
      const p = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      // Token jangan menetap di URL / riwayat browser.
      try { window.history.replaceState(null, "", window.location.pathname); } catch {}

      let flow: GoogleFlow | null = null;
      try {
        flow = JSON.parse(sessionStorage.getItem(GOOGLE_FLOW_KEY) || "null");
        sessionStorage.removeItem(GOOGLE_FLOW_KEY);
      } catch {}

      const err = p.get("error");
      if (err) {
        // User menutup/menolak layar Google → balik saja ke halaman asal, bukan layar galat.
        if (err === "access_denied") { window.location.replace(tujuanAman(flow?.redirectTo)); return; }
        setErrMsg(p.get("error_description") || err);
        return;
      }

      const idToken = p.get("id_token");
      if (!idToken || !flow || p.get("state") !== flow.state) {
        // Halaman dibuka ulang / dari tab lain: kalau sesi sudah ada, lanjut saja.
        const { data } = await supabase.auth.getSession();
        if (data.session) { window.location.replace(tujuanAman(flow?.redirectTo)); return; }
        setErrMsg("Sesi login Google tidak cocok atau sudah kedaluwarsa. Silakan coba masuk lagi.");
        return;
      }

      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: idToken,
        nonce: flow.nonce,
      });
      if (error) {
        console.error("[google-login-domain-linguo] signInWithIdToken:", error.message);
        setErrMsg(error.message);
        return;
      }
      window.location.replace(tujuanAman(flow.redirectTo));
    })();
  }, []);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div className="max-w-md mx-auto px-6 text-center text-slate-900">
        {!errMsg ? (
          <div>
            <Spinner size={72} className="mx-auto mb-6" />
            <h2 className="text-xl font-bold mb-2">Memproses login...</h2>
            <p className="text-sm text-slate-500">Mohon tunggu sebentar</p>
          </div>
        ) : (
          <div>
            <h2 className="text-xl font-bold mb-3">Login Google belum berhasil</h2>
            <p className="text-slate-500 text-sm mb-6">{errMsg}</p>
            <div className="flex gap-3 justify-center">
              <a href="/akun" className="bg-[#1A9E9E] hover:bg-[#178888] text-white font-semibold px-6 py-3 rounded-full text-sm transition-all">
                Coba masuk lagi
              </a>
              <a href="https://wa.me/6282116859493" target="_blank" rel="noopener noreferrer"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-6 py-3 rounded-full text-sm transition-all">
                WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
