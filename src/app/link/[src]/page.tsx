// [link-bio-v1] /link/<kanal> — halaman yang sama dengan /link; kanalnya dibaca
// pelacak dari path (src/lib/bioSource.ts). Kanal di luar daftar → 404.
import LinkBio, { linkBioMetadata } from "../LinkBio";
import { BIO_SOURCES } from "@/lib/bioSource";

export const metadata = linkBioMetadata;
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(BIO_SOURCES).map((src) => ({ src }));
}

export default function LinkKanalPage() {
  return <LinkBio />;
}
