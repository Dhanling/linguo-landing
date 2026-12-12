// =============================================================================
// /links — [link-bio-v1] pengganti linktr.ee/asklinguo (Bug Tracker a3cad0cb).
//
// Halaman tautan bio: satu kolom tombol untuk ditaruh di bio Instagram/TikTok/
// Threads. Sengaja TANPA navbar/footer penuh — pengunjung datang dari HP lewat
// bio dan cuma butuh daftar tombol yang bisa ditekan sekali. Isinya dari
// src/data/linkBio.ts; nomor WA & akun sosial dari BRAND_FACTS.
// Alias: /linktree, /bio, /link → diarahkan ke sini (next.config.ts).
// =============================================================================
import Link from "next/link";
import styles from "./links.module.css";
import Image from "next/image";
import { connection } from "next/server";
import BioCards from "./BioCards";
import { FacebookIcon, InstagramIcon, LinkedInIcon, TikTokIcon, YouTubeIcon } from "@/components/BrandIcons";

import { pageMetadata } from "@/lib/seo";
import { BRAND_FACTS } from "@/lib/brand-facts";
import { BIO_LINKS } from "@/data/linkBio";

const F = BRAND_FACTS;

export const metadata = pageMetadata({
  path: "/links",
  title: `Tautan Resmi ${F.name} — Daftar Kelas, Customer Support, E-Learning`,
  description: `Semua tautan resmi ${F.name} di satu halaman: pendaftaran Kelas Reguler, TOEFL/IELTS Prep, Private Class, Linguo for Corporate, E-Learning, E-book, lowongan kerja, dan customer support WhatsApp.`,
  keywords: ["linguo links", "linktree linguo", "daftar kelas linguo", "customer support linguo"],
  ogTitle: `Tautan Resmi ${F.name}`,
});

const SOCIAL_ICON: { match: string; label: string; Icon: typeof InstagramIcon }[] = [
  { match: "instagram.com", label: "Instagram", Icon: InstagramIcon },
  { match: "tiktok.com", label: "TikTok", Icon: TikTokIcon },
  { match: "youtube.com", label: "YouTube", Icon: YouTubeIcon },
  { match: "facebook.com", label: "Facebook", Icon: FacebookIcon },
  { match: "linkedin.com", label: "LinkedIn", Icon: LinkedInIcon },
];

export default async function LinksPage() {
  // Read the shared price at request time, including after the ETP promo ends.
  await connection();
  const socials = F.social
    .map((url) => {
      const meta = SOCIAL_ICON.find((s) => url.includes(s.match));
      return meta ? { url, ...meta } : null;
    })
    .filter((s): s is NonNullable<typeof s> => !!s);

  return (
    <main className={styles.page}>
      <svg className={styles.brushTop} viewBox="0 0 290 190" aria-hidden="true">
        <path d="M-70 35C22 168 143 58 265-54M-53 64C41 178 157 57 271-38M-52 77C44 187 169 53 277-29" />
      </svg>
      <svg className={styles.brushBottom} viewBox="0 0 290 190" aria-hidden="true">
        <path d="M-70 35C22 168 143 58 265-54M-53 64C41 178 157 57 271-38M-52 77C44 187 169 53 277-29" />
      </svg>
      <div className={styles.shell}>
        <header className={styles.header}>
          <Link href="/" className={styles.logo} aria-label={`Beranda ${F.name}`}>
            <Image src="/logo-icon.png" alt="" width={88} height={88} priority />
          </Link>
          <h1 className={styles.heading}>
            @asklinguo
            <svg className={styles.spark} viewBox="0 0 42 38" fill="none" aria-hidden="true">
              <path d="M10 15 15 4M21 19 31 10M26 29 38 26" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </h1>
          <p className={styles.tagline}>
            Kursus {F.languageCountLabel} online &amp; offline · kelas live via Zoom · level {F.cefrLevels}
          </p>
          {socials.length > 0 && (
            <div className={styles.socials} aria-label="Media sosial Linguo">
              {socials.map(({ url, label, Icon }) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} className={styles.social}>
                  <Icon className={styles.socialIcon} />
                </a>
              ))}
            </div>
          )}
        </header>

        <BioCards items={BIO_LINKS.map(({ illustration, label, note, href, highlight }) => ({
          illustration, label, note, href, highlight,
        }))} />

        <p className={styles.footer}>
          <Link href="/">linguo.id</Link> · {F.legalName}
        </p>
      </div>
    </main>
  );
}
