import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getCurriculum, languages, displayLangTitle } from "@/data/curriculum";
import { DIALEK_ARAB, NAMA_HARGA_DIALEK } from "@/data/curriculum/languages";
import { daftarSlugFromLanguageSlug, langSlugOf } from "@/lib/funnelRouting";
import { wajibCekPengajar } from "@/lib/trial-pricing";
import { SILABUS_SCENES, sceneForSession } from "@/lib/silabusScene";
import IllustratedCurriculum from "./IllustratedCurriculum";

const available = languages.flatMap(language => {
  const curriculum = getCurriculum(language.slug);
  return curriculum ? [curriculum] : [];
});

describe("Halaman silabus berilustrasi", () => {
  it.each(available.map(c => [c.meta.slug, c] as const))("%s memakai karakter, sesi, dan jalur daftar bahasanya", (slug, curriculum) => {
    const html = renderToStaticMarkup(<IllustratedCurriculum curriculum={curriculum} />);
    // business-english meminjam adegan English & tidak punya grid first-chapter sendiri.
    // SIBI meminjam adegan BIPA, daftar lewat CS, dan belum punya placement [isyarat-sibi-v1].
    const sibi = slug === "sibi";
    const dialek = DIALEK_ARAB.has(slug); // [silabus-dialek-arab-v1]
    const lewatCs = sibi || wajibCekPengajar(NAMA_HARGA_DIALEK[slug]);
    const borrowed = slug === "business-english" || sibi || dialek;
    expect(html).toContain(`/images/silabus/scenes-v1/${sibi ? "bipa" : dialek ? "arabic" : borrowed ? "english" : slug}.webp`);
    if (!borrowed) {
      expect(html).toContain(`/images/silabus/first-chapter-v1/${slug}.webp`);
      expect(new Set([...html.matchAll(/data-scene="(session-\d+)"/g)].map(m => m[1])).size).toBe(16);
    } else {
      expect(html).not.toContain(`/images/silabus/first-chapter-v1/`);
    }
    expect(html).toContain(displayLangTitle(curriculum.meta));
    const registration = ["ielts", "toefl-itp"].includes(slug)
      ? "/daftar/inggris/ielts-toefl"
      : lewatCs ? "https://wa.me/6282116859493?text="
      : dialek ? `/daftar/${langSlugOf(NAMA_HARGA_DIALEK[slug])}`
      : borrowed ? "/daftar/inggris"
      : `/daftar/${daftarSlugFromLanguageSlug(slug) || ""}`.replace(/\/$/, "");
    expect(html).toContain(lewatCs ? `href="${registration}` : `href="${registration}"`);
    if (sibi || dialek) expect(html).not.toContain(`href="/silabus/${slug}/coba"`);
    else expect(html).toContain(`href="/silabus/${slug}/coba"`);
    const chapter = curriculum.levels[0].sublevels[0];
    expect((html.match(/aria-controls="[^"]+-session-/g) || []).length).toBe(chapter.sessions.length);
    for (const session of chapter.sessions) expect(html).toContain(`id="${slug}-${chapter.code}-session-${session.number}-`);
    if (slug !== "english") expect(html).not.toContain("/images/silabus/english-round-eyes/");
  });
  it("memilih adegan berbeda sesuai materi kartu", () => {
    expect(sceneForSession({title:"Alphabet & Pronunciation"})).toBe("alphabet");
    expect(sceneForSession({title:"Numbers 0–20"})).toBe("numbers");
    expect(sceneForSession({title:"Family Members"})).toBe("family");
    expect(sceneForSession({title:"Waktu dan rutinitas", topics:["vocabulary"]})).toBe("time");
    expect(sceneForSession({title:"Pelajaran lokal", topics:["airport and hotel"]})).toBe("travel");
    expect(new Set(SILABUS_SCENES).size).toBe(20);
  });
});
