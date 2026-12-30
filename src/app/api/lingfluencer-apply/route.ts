import { NextRequest, NextResponse } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// [lingfluencer-threads-v1] + Threads (Bug Tracker b55a009b)
const VALID_PLATFORMS = ["ig_reels", "ig_story", "ig_feeds", "twitter", "tiktok", "threads"] as const;

const PLATFORM_LABELS: Record<string, string> = {
  ig_reels: "IG Reels",
  ig_story: "IG Story (min. 5 story)",
  ig_feeds: "IG Feeds",
  twitter: "X (Twitter) Thread",
  tiktok: "TikTok",
  threads: "Threads",
};

async function supaFetch(path: string, options?: RequestInit) {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      ...(options?.headers || {}),
    },
  });
}

/**
 * Normalize a WhatsApp number to full international digits (no + prefix), e.g.
 * `6281234567890` or `447911123456` — matching the stored lingfluencers.whatsapp
 * convention.
 *
 * The client now submits the country code already prefixed (dial + local). We
 * therefore treat the input as international by default, and only special-case
 * legacy Indonesia-local formats:
 *   - `08xxx` / `8xxx`  → assume Indonesia → `628xxx`
 *   - `+447xxx` / `447xxx` / `6281xxx` → already international → digits as-is
 */
function normalizeWhatsApp(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (!digits) return null;
  // Legacy Indonesia local format (leading trunk 0) → prepend 62.
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  // E.164 allows up to 15 digits; minimum sanity floor for a real number.
  if (digits.length < 8 || digits.length > 15) return null;
  return digits;
}

/**
 * Pick primary `platform` value (singular text column in lingfluencers).
 * Priority: IG > TikTok > Twitter. Matches existing dashboard data convention.
 */
function pickPrimaryPlatform(platforms: string[]): string {
  if (platforms.some((p) => p.startsWith("ig_"))) return "instagram";
  if (platforms.includes("tiktok")) return "tiktok";
  if (platforms.includes("threads")) return "threads";
  if (platforms.includes("twitter")) return "twitter";
  return "instagram";
}

// [lingfluencer-ebook-v1] Program E-Book (form /lingfluencer/ebook): influencer pilih
// SATU bahasa. Daftar ini = EBOOK_LANGUAGES di components/lingfluencer/LingfluencerForm.tsx.
const EBOOK_LANGUAGES: Record<string, string> = {
  English: "Inggris", Spanish: "Spanyol", Japanese: "Jepang", Mandarin: "Mandarin",
  Korean: "Korea", German: "Jerman", Italian: "Italia", Thai: "Thailand",
  French: "Prancis", Turkish: "Turki", Arabic: "Arab",
};
// [lingfluencer-lingcore-v1] Program Lingcore = LINGCORE_LANGUAGES di LingfluencerForm.tsx.
const LINGCORE_LANGUAGES: Record<string, string> = { Japanese: "Jepang", English: "Inggris" };
type Program = "e_learning" | "e_book" | "lingcore";
const asProgram = (v: unknown): Program => (v === "e_book" || v === "lingcore" ? v : "e_learning");
/** Cek dobel per program: pendaftar e-learning lama tetap boleh ikut program e-book. */
const programFilter = (p: Program) => (p === "e_learning" ? "&type=not.in.(e_book,lingcore)" : `&type=eq.${p}`);

/**
 * Build structured `notes` content — captures data yang gak punya kolom dedicated
 * (PIC, consents, full platform list).
 */
function buildNotes(opts: {
  pic_name: string;
  content_platforms: string[];
  socmed_username: string;
  socmed_review_consent: boolean;
  gbusiness_review_consent: boolean;
  ebook_language?: string | null;
  program: Program;
}): string {
  const labels = opts.content_platforms
    .map((p) => PLATFORM_LABELS[p] || p)
    .join(", ");
  const today = new Date().toISOString().slice(0, 10);
  return [
    opts.program === "lingcore"
      ? `[Auto] Daftar via form publik linguo.id/lingfluencer/lingcore (${today})`
      : opts.ebook_language
      ? `[Auto] Daftar via form publik linguo.id/lingfluencer/ebook (${today})`
      : `[Auto] Daftar via form publik linguo.id/lingfluencer (${today})`,
    ...(opts.program === "lingcore" && opts.ebook_language ? [`Lingcore pilihan: ${LINGCORE_LANGUAGES[opts.ebook_language] ?? opts.ebook_language} (akses 1 bulan)`] : []),
    ...(opts.program === "e_book" && opts.ebook_language ? [`E-book pilihan: ${EBOOK_LANGUAGES[opts.ebook_language] ?? opts.ebook_language} (A1, akses 1 bulan)`] : []),
    `PIC outreach: ${opts.pic_name}`,
    `Platforms terpilih: ${labels}`,
    `Username sosmed (raw): ${opts.socmed_username}`,
    `Setuju review sosmed (max 14h): ${opts.socmed_review_consent ? "Ya" : "Tidak"}`,
    `Setuju review Google Business (max 14h): ${opts.gbusiness_review_consent ? "Ya" : "Tidak"}`,
  ].join("\n");
}

// ─────────────────────────────────────────────────────────────────────
// GET — proactive dup check by gmail dan/atau whatsapp
//   Query params (salah satu atau dua-duanya):
//     ?gmail=...        → cek email
//     ?whatsapp=...     → cek nomor WA (di-normalize dulu)
//   Response:
//     { exists, status,            ← backwards-compat (= email)
//       emailExists, emailStatus,
//       waExists, waStatus }
// ─────────────────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const gmail = url.searchParams.get("gmail")?.toLowerCase().trim();
  const waRaw = url.searchParams.get("whatsapp")?.trim();
  const program = asProgram(url.searchParams.get("program"));

  if (!gmail && !waRaw) {
    return NextResponse.json(
      { error: "gmail or whatsapp param required" },
      { status: 400 }
    );
  }

  let emailExists = false;
  let emailStatus: string | null = null;
  if (gmail) {
    const res = await supaFetch(
      `lingfluencers?email=eq.${encodeURIComponent(gmail)}${programFilter(program)}&select=id,status,created_at`
    );
    const rows = res.ok ? await res.json() : [];
    emailExists = rows.length > 0;
    emailStatus = rows[0]?.status || null;
  }

  let waExists = false;
  let waStatus: string | null = null;
  if (waRaw) {
    const normalizedWA = normalizeWhatsApp(waRaw);
    if (normalizedWA) {
      const res = await supaFetch(
        `lingfluencers?whatsapp=eq.${encodeURIComponent(normalizedWA)}${programFilter(program)}&select=id,status,created_at`
      );
      const rows = res.ok ? await res.json() : [];
      waExists = rows.length > 0;
      waStatus = rows[0]?.status || null;
    }
  }

  return NextResponse.json({
    // backwards-compat (existing callers expect exists/status = email)
    exists: emailExists,
    status: emailStatus,
    // explicit per-field
    emailExists,
    emailStatus,
    waExists,
    waStatus,
  });
}

// ─────────────────────────────────────────────────────────────────────
// POST — submit form
// ─────────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      whatsapp,
      gmail,
      content_platforms,
      socmed_username,
      pic_name,
      socmed_review_consent,
      gbusiness_review_consent,
    } = body;
    const program = asProgram(body.program);
    // Kolom ebook_language dipakai bersama: bahasa e-book ATAU bahasa Lingcore.
    const ebookLanguage = program === "e_learning" ? null : String(body.ebook_language ?? "").trim();
    if (program === "lingcore" && !LINGCORE_LANGUAGES[ebookLanguage ?? ""]) {
      return NextResponse.json({ error: "Pilih satu bahasa Lingcore dulu" }, { status: 400 });
    }
    if (program === "e_book" && !EBOOK_LANGUAGES[ebookLanguage ?? ""]) {
      return NextResponse.json({ error: "Pilih satu bahasa e-book dulu" }, { status: 400 });
    }

    // ── Required field checks ────────────────────────────────────────
    if (
      !name?.trim() ||
      !whatsapp?.trim() ||
      !gmail?.trim() ||
      !socmed_username?.trim() ||
      !pic_name?.trim()
    ) {
      return NextResponse.json(
        { error: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    // ── Gmail validation (@gmail.com required) ───────────────────────
    const gmailLower = gmail.trim().toLowerCase();
    if (!gmailLower.endsWith("@gmail.com") || !gmailLower.includes("@")) {
      return NextResponse.json(
        { error: "Email wajib menggunakan alamat @gmail.com (buat akses paket e-learning)" },
        { status: 400 }
      );
    }

    // ── Content platforms validation ─────────────────────────────────
    if (!Array.isArray(content_platforms) || content_platforms.length === 0) {
      return NextResponse.json(
        { error: "Pilih minimal 1 platform untuk konten review" },
        { status: 400 }
      );
    }
    const invalidPlatforms = content_platforms.filter(
      (p: string) => !VALID_PLATFORMS.includes(p as any)
    );
    if (invalidPlatforms.length > 0) {
      return NextResponse.json(
        { error: `Platform tidak valid: ${invalidPlatforms.join(", ")}` },
        { status: 400 }
      );
    }

    // ── WhatsApp normalize & validate ────────────────────────────────
    const normalizedWA = normalizeWhatsApp(whatsapp);
    if (!normalizedWA) {
      return NextResponse.json(
        {
          error:
            "Format WhatsApp tidak valid. Sertakan kode negara, contoh: 6281234567890 atau 447911123456",
        },
        { status: 400 }
      );
    }

    // ── Consent boolean ──────────────────────────────────────────────
    if (socmed_review_consent !== true || gbusiness_review_consent !== true) {
      return NextResponse.json(
        {
          error:
            "Kamu wajib menyetujui memberikan review di sosmed dan Google Business",
        },
        { status: 400 }
      );
    }

    // ── Dup check on email (lingfluencers.email = our gmail) ─────────
    const dupRes = await supaFetch(
      `lingfluencers?email=eq.${encodeURIComponent(gmailLower)}${programFilter(program)}&select=id,status`
    );
    const dupRows = dupRes.ok ? await dupRes.json() : [];
    if (dupRows.length > 0) {
      return NextResponse.json(
        {
          error: `Gmail ini sudah pernah daftar Lingfluencer (status: ${dupRows[0].status}). Hubungi tim Linguo via WhatsApp kalau ada pertanyaan.`,
          duplicate: true,
          field: "gmail",
        },
        { status: 409 }
      );
    }

    // ── Dup check on WhatsApp ────────────────────────────────────────
    const waDupRes = await supaFetch(
      `lingfluencers?whatsapp=eq.${encodeURIComponent(normalizedWA)}${programFilter(program)}&select=id,status`
    );
    const waDupRows = waDupRes.ok ? await waDupRes.json() : [];
    if (waDupRows.length > 0) {
      return NextResponse.json(
        {
          error: `Nomor WhatsApp ini sudah pernah daftar Lingfluencer (status: ${waDupRows[0].status}). Hubungi tim Linguo kalau ada pertanyaan.`,
          duplicate: true,
          field: "whatsapp",
        },
        { status: 409 }
      );
    }

    // ── Build payload sesuai schema `lingfluencers` ──────────────────
    const username = socmed_username.trim().replace(/^@/, "");
    // Threads memakai username Instagram yang sama → simpan di ig_handle agar tampil di dashboard.
    const usesIg = content_platforms.some((p: string) => p.startsWith("ig_") || p === "threads");
    const usesTiktok = content_platforms.includes("tiktok");
    const primaryPlatform = pickPrimaryPlatform(content_platforms);

    const insertRes = await supaFetch("lingfluencers", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        name: name.trim(),
        email: gmailLower,
        whatsapp: normalizedWA,
        ig_handle: usesIg ? username : null,
        tiktok_handle: usesTiktok ? username : null,
        platform: primaryPlatform,
        status: "registered", // valid per CHECK constraint (default new submission)
        type: program,        // CHECK: e_learning | private | e_book | lingcore
        // kolom hanya dikirim untuk program e-book — form e-learning tetap jalan
        // walau migrasi kolom ini belum ada
        ...(ebookLanguage ? { ebook_language: ebookLanguage } : {}),
        followers: 0,         // belum tau, Intan isi belakangan via dashboard
        pic_outreach: pic_name.trim(), // ALSO write to dedicated column (filterable di dashboard)
        notes: buildNotes({
          pic_name: pic_name.trim(),
          content_platforms,
          socmed_username: username,
          socmed_review_consent,
          gbusiness_review_consent,
          ebook_language: ebookLanguage,
          program,
        }),
      }),
    });

    if (!insertRes.ok) {
      const err = await insertRes.text();
      console.error("Lingfluencer insert error:", insertRes.status, err);

      if (insertRes.status === 409 || err.toLowerCase().includes("duplicate")) {
        // DB-level unique constraint hit — tebak field dari isi error
        const isWa = err.toLowerCase().includes("whatsapp");
        return NextResponse.json(
          {
            error: isWa
              ? "Nomor WhatsApp ini sudah terdaftar."
              : "Email ini sudah terdaftar.",
            duplicate: true,
            field: isWa ? "whatsapp" : "gmail",
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: `DB error (${insertRes.status}): ${err.slice(0, 200)}` },
        { status: 500 }
      );
    }

    const data = await insertRes.json();
    return NextResponse.json({ success: true, id: data[0]?.id });
  } catch (e: any) {
    console.error("Lingfluencer apply error:", e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
