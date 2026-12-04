"use client";

// landing-analytics-v1 — pelacak halaman + durasi kunjungan untuk analytics
// internal (dibaca di admin dashboard). Kirim satu "view" tiap kali user pindah
// halaman atau meninggalkan tab, lewat sendBeacon ke /api/track.
//
// Hanya halaman PUBLIK yang dicatat — area login/akun dikecualikan (lihat
// EXCLUDED_PREFIXES). Jalur ini terpisah dari GA4/FB Pixel yang sudah ada.
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { bioSourceFromPath } from "@/lib/bioSource";

// Path yang TIDAK dilacak (area login/akun & alur auth).
const EXCLUDED_PREFIXES = ["/akun", "/student", "/onboarding", "/auth"];
// Kunjungan lebih pendek dari ini dianggap noise (mis. redirect kilat).
const MIN_DURATION_MS = 1000;
const SID_KEY = "linguo-analytics-sid";

function isTracked(path: string): boolean {
  return !EXCLUDED_PREFIXES.some((p) => path === p || path.startsWith(p + "/"));
}

function getSessionId(): string {
  try {
    let sid = sessionStorage.getItem(SID_KEY);
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem(SID_KEY, sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

// landing-sumber-utm-v1 — asal kunjungan yang TIDAK terbaca dari referrer:
// UTM, click ID iklan, dan kanal halaman /link/<kanal>. Ditangkap sekali di
// pendaratan lalu disimpan per sesi, karena saat view dikirim (pindah halaman)
// URL-nya sudah bukan URL pendaratan lagi.
const SRC_KEY = "linguo-analytics-src";
const AD_CLICK_PARAMS: [string, string][] = [
  ["gclid", "gclid"], ["gbraid", "gclid"], ["wbraid", "gclid"],
  ["ttclid", "ttclid"], ["msclkid", "msclkid"],
];
type Source = { utm_source?: string; utm_medium?: string; utm_campaign?: string; click_id?: string };

function captureSource(): void {
  try {
    if (sessionStorage.getItem(SRC_KEY)) return; // sentuhan pertama sesi yang dipakai
    const sp = new URLSearchParams(location.search);
    const src: Source = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign"] as const) {
      const v = (sp.get(k) || "").trim().toLowerCase().slice(0, 80);
      if (v) src[k] = v;
    }
    const bio = bioSourceFromPath(location.pathname);
    if (bio && !src.utm_source) {
      src.utm_source = bio;
      src.utm_medium = "bio";
    }
    const ad = AD_CLICK_PARAMS.find(([p]) => sp.get(p));
    if (ad) src.click_id = ad[1];
    if (Object.keys(src).length) sessionStorage.setItem(SRC_KEY, JSON.stringify(src));
  } catch {
    // sessionStorage diblokir — sumber jatuh ke referrer saja
  }
}

function getSource(): Source {
  try {
    return JSON.parse(sessionStorage.getItem(SRC_KEY) || "{}") as Source;
  } catch {
    return {};
  }
}

// Browser yang dikendalikan skrip (Puppeteer/Playwright/Lighthouse) bukan
// pengunjung — dulu ikut terhitung sebagai sesi "Langsung" dari desktop.
function isAutomated(): boolean {
  try {
    return navigator.webdriver === true;
  } catch {
    return false;
  }
}

function getDevice(): "mobile" | "desktop" {
  try {
    return window.matchMedia("(max-width: 768px)").matches ? "mobile" : "desktop";
  } catch {
    return "desktop";
  }
}

// landing-klik-v1 — jenis klik, dibaca kartu "Website Landing" di Overview admin.
const CTA_RE = /daftar|bayar|beli|checkout|trial|coba|pesan|gabung|mulai|register|enroll|buy|book/i;

function classifyClick(el: HTMLElement, href: string, label: string): string {
  if (/wa\.me|whatsapp\.com/i.test(href)) return "whatsapp";
  // data-track-kind memaksa jenisnya — dipakai /link, yang tombolnya penunjuk
  // jalan (nav), bukan konversi walau labelnya memuat "Coba"/"Daftar".
  const forced = el.closest<HTMLElement>("[data-track-kind]")?.dataset.trackKind;
  if (forced) return forced;
  if (el.closest("[data-track]") || CTA_RE.test(label)) return "cta";
  if (href) {
    try {
      const u = new URL(href, location.href);
      if (u.protocol.startsWith("http")) return u.host === location.host ? "nav" : "outbound";
    } catch {
      // href aneh (javascript:, mailto:) — anggap tombol biasa
    }
  }
  return "button";
}

function sendClick(target: EventTarget | null) {
  const el = (target as HTMLElement | null)?.closest?.("a, button, [role='button']") as HTMLElement | null;
  if (!el) return;
  const path = location.pathname;
  if (!isTracked(path) || isAutomated()) return;
  const href = el instanceof HTMLAnchorElement ? el.getAttribute("href") || "" : "";
  const label = (
    el.getAttribute("data-track") ||
    el.getAttribute("aria-label") ||
    el.innerText ||
    el.getAttribute("title") ||
    ""
  ).replace(/\s+/g, " ").trim().slice(0, 120);
  const payload = JSON.stringify({
    type: "click",
    session_id: getSessionId(),
    path,
    label,
    href: href.slice(0, 500),
    kind: classifyClick(el, href, label),
    device: getDevice(),
  });
  try {
    const blob = new Blob([payload], { type: "application/json" });
    if (!navigator.sendBeacon("/api/track", blob)) {
      fetch("/api/track", { method: "POST", body: payload, keepalive: true });
    }
  } catch {
    // diamkan — analytics tak boleh ganggu UX
  }
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  // Kunjungan yang sedang berjalan: path + waktu masuk. null = tak sedang dilacak.
  const current = useRef<{ path: string; enteredAt: number } | null>(null);

  useEffect(() => {
    // Kirim view yang sedang berjalan (dipanggil saat pindah halaman / tab hidden).
    const flush = () => {
      const c = current.current;
      if (!c) return;
      current.current = null;
      const duration_ms = Date.now() - c.enteredAt;
      if (duration_ms < MIN_DURATION_MS) return;
      const payload = JSON.stringify({
        session_id: getSessionId(),
        path: c.path,
        title: document.title,
        referrer: document.referrer,
        duration_ms,
        device: getDevice(),
        ...getSource(),
      });
      try {
        const blob = new Blob([payload], { type: "application/json" });
        if (!navigator.sendBeacon("/api/track", blob)) {
          fetch("/api/track", { method: "POST", body: payload, keepalive: true });
        }
      } catch {
        // diamkan — analytics tak boleh ganggu UX
      }
    };

    captureSource();

    // Mulai lacak halaman saat ini (kalau termasuk halaman publik).
    if (isTracked(pathname) && !isAutomated()) {
      current.current = { path: pathname, enteredAt: Date.now() };
    }

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flush();
      } else if (isTracked(pathname) && !isAutomated() && !current.current) {
        // kembali ke tab — mulai hitung ulang dari sekarang
        current.current = { path: pathname, enteredAt: Date.now() };
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);

    // Cleanup dipanggil saat pathname berubah → catat durasi halaman sebelumnya.
    return () => {
      flush();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, [pathname]);

  // landing-klik-v1 — satu pendengar di dokumen (fase capture) untuk semua klik.
  useEffect(() => {
    const onClick = (e: MouseEvent) => sendClick(e.target);
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
