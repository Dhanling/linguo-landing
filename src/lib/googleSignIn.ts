// [google-login-domain-linguo-v1] Login Google LANGSUNG ke Google, mendarat di linguo.id.
//
// Kenapa: `supabase.auth.signInWithOAuth` memantulkan user lewat
// `<project-ref>.supabase.co/auth/v1/callback`, jadi layar persetujuan Google
// menulis "lanjutkan ke jbtgciepdmqxxcjflrxz.supabase.co" — siswa mengira itu
// situs asing. Di sini kita minta ID token ke Google sendiri (OpenID Connect,
// `response_type=id_token`) dengan alamat balik di linguo.id, lalu menukarnya
// jadi sesi Supabase lewat `signInWithIdToken` di /auth/google. Identitasnya
// tetap sama (provider google + `sub` yang sama) → akun lama tidak dobel.
//
// SAKLAR: jalur ini hanya aktif kalau `NEXT_PUBLIC_GOOGLE_CLIENT_ID` terisi DAN
// host-nya terdaftar di OAuth client Google. Selain itu (env kosong, domain
// pratinjau Vercel) otomatis balik ke alur Supabase lama, supaya login tidak
// pernah putus gara-gara konfigurasi Google Cloud belum selesai.
import { supabase } from "@/lib/supabase-client";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

// Harus sama persis dengan "Authorized redirect URIs" di OAuth client Google
// (`https://<host>/auth/google`). Menambah host di sini tanpa mendaftarkannya
// di Google = redirect_uri_mismatch.
const HOST_TERDAFTAR = ["linguo.id", "www.linguo.id", "localhost"];

export const GOOGLE_FLOW_KEY = "linguo_google_flow";
export const GOOGLE_CALLBACK_PATH = "/auth/google";

export type GoogleFlow = { state: string; nonce: string; redirectTo: string; at: number };

function acakHex(bytes = 16): string {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Mulai login Google. `redirectTo` = URL tujuan setelah sesi jadi (sama seperti
 * `options.redirectTo` di signInWithOAuth). Kalau sukses, halaman berpindah ke
 * Google dan janji ini tidak pernah perlu ditunggu hasilnya.
 */
export async function signInWithGoogle(redirectTo: string): Promise<{ error: { message: string } | null }> {
  const lama = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    return { error: error ? { message: error.message } : null };
  };

  if (!CLIENT_ID || !HOST_TERDAFTAR.includes(window.location.hostname) || !window.crypto?.subtle) {
    return lama();
  }

  try {
    const state = acakHex();
    const nonce = acakHex();
    const flow: GoogleFlow = { state, nonce, redirectTo, at: Date.now() };
    sessionStorage.setItem(GOOGLE_FLOW_KEY, JSON.stringify(flow));

    // Google menerima nonce yang SUDAH di-hash; Supabase menerima nonce mentah
    // lalu meng-hash-nya sendiri dan membandingkan dengan klaim di ID token.
    const qs = new URLSearchParams({
      client_id: CLIENT_ID,
      redirect_uri: window.location.origin + GOOGLE_CALLBACK_PATH,
      response_type: "id_token",
      scope: "openid email profile",
      nonce: await sha256Hex(nonce),
      state,
    });
    window.location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + qs.toString());
    return { error: null };
  } catch (e) {
    // sessionStorage diblokir (mode privat tertentu) dsb. → pakai alur lama.
    console.warn("[google-login-domain-linguo] jalur langsung gagal disiapkan, pakai alur Supabase:", e);
    return lama();
  }
}
