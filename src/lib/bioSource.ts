// [link-bio-v1] Halaman link-in-bio milik sendiri: linguo.id/link/<kanal>.
// Kanal ditaruh di PATH (bukan ?utm_source=) supaya alamat yang ditempel di bio
// tetap pendek — pelacak menerjemahkannya jadi utm_source + utm_medium=bio.
// TikTok & WhatsApp tak mengirim referrer, jadi tanpa ini kliknya tercatat
// "Langsung" di tab Sumber Overview.
export const BIO_SOURCES: Record<string, string> = {
  ig: "instagram",
  tiktok: "tiktok",
  threads: "threads",
  yt: "youtube",
  fb: "facebook",
  x: "x",
  wa: "whatsapp",
};

/** "/link/tiktok" → "tiktok"; selain itu null. */
export function bioSourceFromPath(pathname: string): string | null {
  const m = /^\/link\/([a-z]+)\/?$/.exec(pathname);
  return m ? BIO_SOURCES[m[1]] ?? null : null;
}
