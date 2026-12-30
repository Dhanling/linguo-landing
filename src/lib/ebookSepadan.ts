/* [elearning-bukan-ebook-v1] 30 Des 2026: pembeli E-Learning Arab mengira yang dibelinya
 * e-book ("kalau tau ini rekaman, saya nggak akan beli"). Setiap checkout E-Learning kini
 * menyebut jelas bahwa isinya video, dan menawarkan e-book bahasa yang sama. */
export type BarisEbook = { title: string; slug: string; language: string | null };

/** Bahasa (huruf kecil) → slug e-book A1 utamanya. "Levantine Arabic 101" & edisi Inggris dilewati. */
export function petaEbookA1(baris: BarisEbook[]): Record<string, string> {
  const peta: Record<string, string> = {};
  for (const b of baris) {
    if (b.language && /^\S+ 101 - A1$/.test(b.title.trim())) peta[b.language.trim().toLowerCase()] ??= b.slug;
  }
  return peta;
}
