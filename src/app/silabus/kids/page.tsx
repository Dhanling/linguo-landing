// [silabus-kids-v1] /silabus/kids — daftar silabus Kelas Anak per bahasa.
import Link from "next/link";
import { getLanguageBySlug } from "@/data/curriculum/languages";
import { KIDS_LANGS, kidsTotalSessions } from "@/data/curriculum/kids";
import { LangSlugFlag } from "@/components/RectFlag";
import { pageMetadata } from "@/lib/seo";
import BreadcrumbLd from "@/components/BreadcrumbLd";

export const metadata = pageMetadata({
  path: "/silabus/kids",
  title: "Silabus Kelas Anak 5–12 Tahun — Inggris, Mandarin, Korea, Jepang & lainnya | Linguo.id",
  description:
    "Silabus khusus anak Linguo: Pre-A1 (Little Learner, 5–8 th, 30 menit) sampai A2 (Young Explorer, 9–12 th, 45 menit). Belajar lewat lagu, permainan, cerita, dan proyek.",
  keywords: ["silabus bahasa inggris anak", "kurikulum bahasa anak", "kursus bahasa anak online"],
});

const STEPS = [
  { code: "Pre-A1", tier: "Little Learner", age: "5–8 tahun · 30 menit", desc: "Lisan dulu: lagu, gerak, flashcard, permainan. Hampir tanpa baca-tulis.", dot: "bg-pink-500" },
  { code: "A1", tier: "Young Explorer", age: "9–12 tahun · 45 menit", desc: "Mulai membaca & menulis, kalimat lengkap tentang diri, sekolah, dan hari-hari.", dot: "bg-emerald-500" },
  { code: "A2", tier: "Young Explorer", age: "9–12 tahun · 45 menit", desc: "Bercerita, proyek, presentasi, drama, dan latihan ujian anak.", dot: "bg-sky-500" },
];

export default function Page() {
  return (
    <main className="min-h-screen bg-white pb-20">
      <BreadcrumbLd trail={[{ name: "Silabus", path: "/silabus" }, { name: "Silabus Kids", path: "/silabus/kids" }]} />
      <section className="pt-20 md:pt-28 pb-10">
        <div className="max-w-4xl mx-auto px-6">
          <Link href="/silabus" className="text-sm text-gray-500 hover:text-gray-900">← Semua silabus</Link>
          <p className="text-xs uppercase tracking-widest text-gray-500 mt-6 mb-2">Silabus Kids · 5–12 tahun</p>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-gray-900 mb-4">Silabus khusus anak, bukan versi kecil kelas dewasa</h1>
          <p className="text-gray-700 text-base md:text-lg max-w-2xl">
            Materi dibuat per tema yang dekat dengan dunia anak: warna, hewan, keluarga, sekolah, sampai cerita dan proyek. 160 sesi dari Pre-A1 sampai A2, setara jenjang ujian anak internasional.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-3">
          {STEPS.map((s) => (
            <div key={s.code} className="rounded-2xl border border-gray-200 p-5">
              <span className={`inline-block w-2 h-2 rounded-full ${s.dot} mb-2`} />
              <div className="font-bold text-gray-900">{s.code} · {s.tier}</div>
              <div className="text-xs text-gray-500 mb-2">{s.age}</div>
              <p className="text-sm text-gray-700">{s.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-3">Sesudah A2 atau usia 13+, anak lanjut ke silabus remaja &amp; dewasa (A2 → B1 → B2).</p>
      </section>

      <section className="max-w-4xl mx-auto px-6 mt-12">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Pilih bahasa</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {KIDS_LANGS.map((k) => {
            const name = getLanguageBySlug(k.slug)?.name ?? k.slug;
            return (
              <Link key={k.slug} href={`/silabus/kids/${k.slug}`} className="group flex items-center gap-4 rounded-2xl border border-gray-200 p-4 hover:border-gray-900 transition-colors">
                <LangSlugFlag slug={k.slug} h={36} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-900">Bahasa {name}</div>
                  <div className="text-xs text-gray-500 truncate">{kidsTotalSessions(k)} sesi · {k.exams ?? "Pre-A1 → A2"}</div>
                </div>
                <span className="text-gray-400 group-hover:text-gray-900">→</span>
              </Link>
            );
          })}
        </div>
        <p className="text-sm text-gray-600 mt-6">
          Bahasa lain untuk anak tetap bisa (lihat <Link href="/kelas-anak" className="text-[#1A9E9E] font-medium hover:underline">Kelas Anak</Link>); pengajar menyusun materi dengan kerangka tema yang sama.
        </p>
      </section>
    </main>
  );
}
