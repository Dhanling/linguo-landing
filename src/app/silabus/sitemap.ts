import type { MetadataRoute } from "next";
import { languages } from "@/data/curriculum";
import { DIALEK_ARAB } from "@/data/curriculum/languages";
import { KIDS_LANGS } from "@/data/curriculum/kids"; // [silabus-kids-v1]

// [seo-lastmod-jujur-v1] Silabus per bahasa datang dari data statis di
// @/data/curriculum, jadi isinya cuma berubah kalau kurikulumnya diedit —
// bukan tiap kali sitemap di-generate. Dulu semuanya dicap `new Date()` yang
// membuat Google berhenti mempercayai lastmod dari domain ini. Naikkan tanggal
// di bawah kalau data kurikulum benar-benar diperbarui.
const SILABUS_UPDATED = new Date("2026-08-17");
const DIALEK_ARAB_UPDATED = new Date("2026-12-30"); // [silabus-dialek-arab-v1]
const KIDS_UPDATED = new Date("2026-12-10");

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://linguo.id";

  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/silabus`, lastModified: SILABUS_UPDATED, changeFrequency: "weekly", priority: 0.8 },
  ];

  for (const lang of languages) {
    if (lang.available) {
      entries.push({
        url: `${base}/silabus/${lang.slug}`,
        lastModified: DIALEK_ARAB.has(lang.slug) ? DIALEK_ARAB_UPDATED : SILABUS_UPDATED,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  // [silabus-kids-v1]
  entries.push({ url: `${base}/silabus/kids`, lastModified: KIDS_UPDATED, changeFrequency: "monthly", priority: 0.7 });
  for (const k of KIDS_LANGS) {
    entries.push({ url: `${base}/silabus/kids/${k.slug}`, lastModified: KIDS_UPDATED, changeFrequency: "monthly", priority: 0.6 });
  }

  return entries;
}
