# Deployment Mongolia — 17 November 2026

- Dashboard: commit 04f94266797dc717221f819499823982e0f8cfcf berhasil di-push ke main. Production yang diperiksa berada di commit 205714d58085571ed8ad9119d0d898f53b4c86b1 dan sudah memuat patch aset yang identik, beserta perbaikan production lainnya. Tidak menimpa production dengan kode lebih lama.
- Landing: commit d806c6e4c3c2791de1db99eee9192ae57e2cddbe berhasil di-push ke main; Vercel success. Build lokal lulus setelah akses jaringan untuk font diizinkan.
- Seluruh dek production Mongolia A2.1–A2.4 (64 sesi) memiliki sampul/tujuan sesuai manifest 128 gambar. Seluruh slide mulai indeks 2 memakai latar ImageGen Tematik. Sembilan hash sampel aset dashboard cocok dengan file lokal.
- Pemeriksaan normalisasi landing: 225 jalur gambar A1/A2 valid.

Deployment landing: https://vercel.com/dhanlings-projects/linguo-landing/3GTTieWmGdz6kDxNJ1NEaCEJGzA2

## Audit Denmark production

A1.1: sampul, tujuan, dan isi tidak menggunakan SVG.
A1.2–A1.3: 32 sampul SVG + 32 tujuan SVG.
A2.1–A2.4: 64 sampul SVG + 64 tujuan SVG.
Seluruh slide isi mulai slide 3 memakai latar JPG ImageGen.
32 sampul pengganti A1 tersedia lokal dalam a1-minimal-spanish-v2; belum dirilis dalam paket Mongolia ini. Ilustrasi tujuan Denmark belum diganti.
