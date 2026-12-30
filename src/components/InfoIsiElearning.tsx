import Link from 'next/link';
import { BookOpen, Clapperboard } from 'lucide-react';

/** [elearning-bukan-ebook-v1] Keterangan jenis produk di checkout E-Learning. */
export default function InfoIsiElearning({ bahasa, ebookSlug, className = '' }: {
  bahasa?: string | null;
  ebookSlug?: string | null;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl bg-amber-50 p-3 text-[13px] leading-snug text-amber-900 ${className}`}>
      <div className="flex items-start gap-2">
        <Clapperboard className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
        <p>
          <strong>Isinya video rekaman kelas</strong> untuk ditonton. Bukan e-book, dan bukan kelas
          langsung dengan pengajar.
        </p>
      </div>
      <Link
        href={ebookSlug ? `/toko/${ebookSlug}` : '/toko?jenis=ebook'}
        className="mt-2 inline-flex items-center gap-1.5 font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-800"
      >
        <BookOpen className="h-4 w-4" strokeWidth={2} aria-hidden />
        {ebookSlug && bahasa ? `Cari e-book? Buka E-Book Bahasa ${bahasa}` : 'Cari e-book? Lihat semua E-Book'}
      </Link>
    </div>
  );
}
