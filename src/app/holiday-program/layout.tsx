// [holiday-program-v1] Halaman "use client" → metadata lewat layout tipis ini.
import type { ReactNode } from "react";
import BreadcrumbLd from "@/components/BreadcrumbLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/holiday-program",
  title: "Holiday Program English Kids — Kelas Liburan Anak SD | Linguo.id",
  description:
    "Kelas English liburan untuk anak 6–12 tahun: 12 sesi live via Zoom, Senin–Kamis selama 3 minggu, maksimal 6 anak per kelas. Early bird Rp399.000.",
  keywords: [
    "kelas bahasa inggris liburan anak",
    "holiday program english anak",
    "kursus inggris anak liburan sekolah",
    "kelas speaking anak online",
  ],
});

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <BreadcrumbLd trail={[{ name: "Holiday Program Kids", path: "/holiday-program" }]} />
      {children}
    </>
  );
}
