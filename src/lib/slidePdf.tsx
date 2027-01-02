'use client';

// [slide-pdf-v1] Unduh slide materi jadi berkas PDF sungguhan (bukan jendela cetak)
// supaya siswa bisa mencetaknya — laporan 493d9570 (Seri, Italian A1.1, 2 Jan 2027).
//
// Tiap slide dirender ulang dengan SlideCard yang sama di luar layar, difoto
// (html-to-image), lalu disusun dua slide per halaman A4 tegak (hemat kertas).
// Alamat email siswa dicetak di kaki tiap halaman sebagai tanda kepemilikan;
// tanda air Linguo ikut dari SlideCard-nya sendiri.
//
// html-to-image & jsPDF diimpor saat tombol ditekan, jadi bundel /akun tak ikut berat.

import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { SlideCard } from '@/components/akun/SlideDeckViewer';
import type { MateriSlide } from '@/lib/materiSlides';

/** Ukuran kartu (px) yang dicoba berurutan. Huruf slide punya batas atas (clamp … rem),
 *  jadi sedikit lebih lebar memuat lebih banyak isi. Kalau masih harus digulir (dialog
 *  panjang), kartunya DITINGGIKAN — bukan hurufnya dikecilkan sampai tak terbaca. */
const UKURAN: Array<[number, number]> = [[1120, 630], [1360, 765], ...Array.from({ length: 9 }, (_, i): [number, number] => [1360, 885 + i * 120])];
const LEBAR_FOTO = 1600;
const KOSONG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const jeda = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const maks = (p: Promise<unknown>, ms: number) => Promise.race([p.catch(() => undefined), jeda(ms)]);

/** Ada isi slide yang masih harus digulir (= terpotong kalau difoto)? */
function terpotong(el: HTMLElement): boolean {
  return Array.from(el.querySelectorAll<HTMLElement>('*')).some((n) => {
    if (n.scrollHeight <= n.clientHeight + 2) return false;
    const o = getComputedStyle(n).overflowY;
    return o === 'auto' || o === 'scroll';
  });
}

async function tungguGambar(el: HTMLElement) {
  await maks(Promise.all(Array.from(el.querySelectorAll('img')).map((g) =>
    g.complete ? g.decode().catch(() => undefined) : new Promise<void>((r) => { g.onload = g.onerror = () => r(); }))), 8_000);
}

export async function unduhSlidePdf(opts: {
  slides: MateriSlide[];
  lang?: string | null;
  judul: string;
  subjudul?: string;
  pemilik?: string | null;
  kunci?: boolean;
  onProgres?: (selesai: number, total: number) => void;
}): Promise<void> {
  const { slides, lang, judul, subjudul, pemilik, kunci, onProgres } = opts;
  const [{ toJpeg, getFontEmbedCSS }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')]);

  const wadah = document.createElement('div');
  wadah.setAttribute('aria-hidden', 'true');
  wadah.style.cssText = 'position:fixed;left:-10000px;top:0;pointer-events:none;';
  // Foto = salinan DOM, jadi animasi masuk (opacity 0 → 1) terulang dari awal dan isinya
  // terfoto kosong. Matikan semua animasi di kartu yang akan difoto.
  const gaya = document.createElement('style');
  gaya.textContent = '[data-slide-pdf] *,[data-slide-pdf] *::before,[data-slide-pdf] *::after{animation:none!important;transition:none!important}';
  wadah.setAttribute('data-slide-pdf', '');
  wadah.appendChild(gaya);
  const kartu = document.createElement('div');
  wadah.appendChild(kartu);
  document.body.appendChild(wadah);
  const akar = createRoot(kartu);

  try {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    const LEBAR_MM = 190, KIRI = 10, ATAS = 18, BAWAH = 280, SELA = 12;
    let y = ATAS;
    let fontCss: string | undefined;

    for (let n = 0; n < slides.length; n++) {
      onProgres?.(n, slides.length);
      let [lebar, tinggi] = UKURAN[0];
      for (const [l, h] of UKURAN) {
        [lebar, tinggi] = [l, h];
        kartu.style.width = `${l}px`;
        kartu.style.height = `${h}px`;
        // Dipasang ULANG tiap ukuran (key baru): visual seperti VisualBunyi mengecilkan
        // isinya saat pertama dipasang — kalau kartunya diubah sesudah itu, isinya terpotong.
        flushSync(() => akar.render(<SlideCard key={`${n}-${h}`} s={slides[n]} showAnswers={kunci} lang={lang} className="h-full w-full" />));
        await jeda(60);
        if (!terpotong(kartu)) break;
      }
      await tungguGambar(kartu);
      if (n === 0) await maks(document.fonts.ready, 5_000);
      await jeda(120); // animasi masuk selesai dulu
      if (fontCss === undefined) fontCss = await getFontEmbedCSS(kartu).catch(() => '');
      const foto = () => toJpeg(kartu, { quality: 0.88, pixelRatio: LEBAR_FOTO / lebar, backgroundColor: '#ffffff', fontEmbedCSS: fontCss,
        // Satu gambar hilang/404 cukup jadi kosong, jangan menggagalkan seluruh PDF.
        imagePlaceholder: KOSONG, onImageErrorHandler: () => undefined });
      // Safari kerap melewatkan gambar di foto pertama → foto sekali untuk pemanasan.
      if (/^((?!chrome|android|crios).)*safari/i.test(navigator.userAgent)) await foto();
      const url = await foto();

      const t = (LEBAR_MM * tinggi) / lebar;
      if (y > ATAS && y + t > BAWAH) { pdf.addPage(); y = ATAS; }
      pdf.addImage(url, 'JPEG', KIRI, y, LEBAR_MM, t, undefined, 'FAST');
      pdf.setDrawColor(215).setLineWidth(0.2).rect(KIRI, y, LEBAR_MM, t);
      y += t + SELA;
    }
    const kaki = pemilik ? `Salinan pribadi ${pemilik} · linguo.id` : 'Salinan pribadi siswa Linguo · linguo.id';
    const halaman = pdf.getNumberOfPages();
    for (let h = 1; h <= halaman; h++) {
      pdf.setPage(h);
      pdf.setFontSize(8).setTextColor(120);
      pdf.text(kaki, KIRI, 290);
      pdf.text(`${h} / ${halaman}`, KIRI + LEBAR_MM, 290, { align: 'right' });
    }
    onProgres?.(slides.length, slides.length);
    const nama = ['Linguo', subjudul && !judul.startsWith(subjudul) ? subjudul : '', judul].filter(Boolean).join(' - ').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    pdf.save(`${nama}.pdf`);
  } finally {
    akar.unmount();
    wadah.remove();
  }
}
