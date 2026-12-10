// [silabus-kids-v1] /silabus/kids/<bahasa> — silabus Kelas Anak (Pre-A1 → A2).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLanguageBySlug } from "@/data/curriculum/languages";
import { KIDS_LANGS, getKidsCurriculum, kidsTotalSessions } from "@/data/curriculum/kids";
import { pageMetadata } from "@/lib/seo";
import BreadcrumbLd from "@/components/BreadcrumbLd";
import KidsViewer from "./KidsViewer";

type Props = { params: Promise<{ lang: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return KIDS_LANGS.map((k) => ({ lang: k.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const k = getKidsCurriculum(lang);
  if (!k) return { title: "Silabus tidak ditemukan | Linguo.id" };
  const name = getLanguageBySlug(lang)?.name ?? lang;
  return pageMetadata({
    path: `/silabus/kids/${lang}`,
    title: `Silabus Bahasa ${name} untuk Anak 5–12 Tahun | Linguo.id`,
    description: `Silabus Kelas Kids Bahasa ${name}: ${kidsTotalSessions(k)} sesi, Pre-A1 (Little Learner, 5–8 th) sampai A2 (Young Explorer, 9–12 th). ${k.overview}`,
    keywords: [`silabus bahasa ${name.toLowerCase()} anak`, `kursus bahasa ${name.toLowerCase()} anak`, `les bahasa ${name.toLowerCase()} untuk anak`],
  });
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  const k = getKidsCurriculum(lang);
  if (!k) notFound();
  const name = getLanguageBySlug(lang)?.name ?? lang;
  return (
    <>
      <BreadcrumbLd trail={[{ name: "Silabus", path: "/silabus" }, { name: "Silabus Kids", path: "/silabus/kids" }, { name: `Bahasa ${name}`, path: `/silabus/kids/${lang}` }]} />
      <KidsViewer kids={k} langName={name} />
    </>
  );
}
