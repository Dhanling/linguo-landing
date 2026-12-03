import ready from '../data/pteB11CoverReady.json';

/** Sampul khusus PTE B1.1; pertahankan gambar pilihan pengajar dan level lain. */
export function pteB11Cover(cover: string, isTitle = true): string {
  if (!isTitle) return cover;
  const match = /^\/slide-cover\/pte(?:-academic)?-b1-1-sesi-(\d+)-cover-cute-vector-v1\.svg$/.exec(cover);
  return match ? (ready as Record<string, string>)[`pte-b1-1-sesi-${match[1]}`] ?? cover : cover;
}
