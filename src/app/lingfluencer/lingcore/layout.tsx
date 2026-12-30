import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/lingfluencer/lingcore",
  title: "Lingfluencer Lingcore — Belajar Bahasa Gratis 1 Bulan | Linguo.id",
  description:
    "Program kolaborasi kreator Linguo: pilih Lingcore bahasa Jepang atau Inggris gratis 1 bulan, lalu bagikan review-mu.",
  keywords: ["lingfluencer lingcore", "kolaborasi influencer bahasa", "aplikasi belajar bahasa gratis"],
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
