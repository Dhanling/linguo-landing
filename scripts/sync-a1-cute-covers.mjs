// Daftarkan hasil yang tersimpan dan optimalkan salinan kerja menjadi WebP.
import sharp from 'sharp';
import { readdirSync, writeFileSync, readFileSync, existsSync, unlinkSync } from 'node:fs';
const folder = 'public/slide-cover/a1-cute-2026-11';
const reference = 'arabic-a1-2-sesi-1.png';
for (const name of readdirSync(folder).filter(n => /^[a-z-]+-a1-\d+-sesi-\d+\.png$/.test(n))) {
  const webp = name.replace(/\.png$/, '.webp');
  if (!existsSync(`${folder}/${webp}`)) await sharp(`${folder}/${name}`).webp({ quality: 88 }).toFile(`${folder}/${webp}`);
  // PNG sumber ImageGen tetap ada di direktori generated_images; salinan kerja cukup WebP.
  if (name !== reference) unlinkSync(`${folder}/${name}`);
}
const names = readdirSync(folder).filter(n => /^[a-z-]+-a1-\d+-sesi-\d+\.webp$/.test(n));
const previous = JSON.parse(readFileSync('src/data/a1CuteCoverReady.json', 'utf8'));
const ready = { ...Object.fromEntries(names.sort().map(n => [n.slice(0, -5), `/slide-cover/a1-cute-2026-11/${n}`])), ...Object.fromEntries(Object.entries(previous).filter(([, path]) => path.startsWith('/slide-cover/a1-minimal-spanish-v2/'))) };
writeFileSync('src/data/a1CuteCoverReady.json', JSON.stringify(ready, null, 2) + '\n');
const queue = JSON.parse(readFileSync('output/imagegen/a1-cute-2026-11/queue.json', 'utf8'));
const pending = queue.filter(r => !ready[`${r.key}-sesi-${r.n}`]);
writeFileSync('output/imagegen/a1-cute-2026-11/progress.json', JSON.stringify({ completed: names.length, total: queue.length, pending }, null, 2) + '\n');
console.log(`${names.length}/${queue.length} sampul tersimpan; ${pending.length} belum dibuat.`);
