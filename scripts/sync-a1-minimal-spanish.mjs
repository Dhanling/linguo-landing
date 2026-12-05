// Daftarkan sampul minimalis baru tanpa mengubah aset bahasa lainnya.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const folder = 'public/slide-cover/a1-minimal-spanish-v2';
const queue = JSON.parse(readFileSync('output/imagegen/a1-minimal-spanish-v2/queue.json', 'utf8'));
const ready = JSON.parse(readFileSync('src/data/a1CuteCoverReady.json', 'utf8'));
const names = readdirSync(folder).filter(n => n.endsWith('.webp'));
for (const n of names) ready[n.slice(0, -5)] = `/${folder.slice(7)}/${n}`;
writeFileSync('src/data/a1CuteCoverReady.json', JSON.stringify(ready, null, 2) + '\n');
const pending = queue.filter(x => !names.includes(`${x.key}-sesi-${x.n}.webp`));
writeFileSync('output/imagegen/a1-minimal-spanish-v2/progress.json', JSON.stringify({completed: queue.length-pending.length, total:queue.length,pending}, null, 2));
console.log(`${queue.length-pending.length}/${queue.length} sampul minimalis selesai`);

const totals = {};
for (const item of queue) {
  const row = totals[item.slug] ??= { selesai: 0, total: 0 };
  row.total++;
  if (names.includes(`${item.key}-sesi-${item.n}.webp`)) row.selesai++;
}
const report = ['# Sampul A1 minimalis — tujuh bahasa', '', 'Dibuat dengan built-in ImageGen, mengikuti referensi slide Spanyol dan contoh Bulgaria yang disetujui. Karakter cute full body, gaya vector minimalis, latar sederhana.', '', '| Bahasa | Selesai | Target |', '| --- | ---: | ---: |', ...Object.entries(totals).map(([lang, n]) => `| ${lang} | ${n.selesai} | ${n.total} |`), '', `Total: ${queue.length-pending.length}/${queue.length}.`, '', 'Aset: public/slide-cover/a1-minimal-spanish-v2. Mapping: src/data/a1CuteCoverReady.json. Status ini adalah aset lokal; tidak menyatakan deployment production.', ''];
writeFileSync('reports/cover-a1-minimal-spanish-v2.md', report.join('\n'));
