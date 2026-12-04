// Salin aset yang terdaftar saja ke worktree deploy agar versi terbaru terjaga.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
const targets = process.argv.slice(2);
const ready = JSON.parse(readFileSync('src/data/a1CuteCoverReady.json', 'utf8'));
for (const path of Object.values(ready)) {
  if (!/^\/slide-cover\/(a1-cute-2026-11|a1-minimal-spanish-v2)\/[a-z0-9-]+\.webp$/.test(path)) throw new Error(`Jalur tidak didukung: ${path}`);
  if (!existsSync(`public${path}`)) throw new Error(`Aset belum tersedia: ${path}`);
}
for (const root of targets) {
  for (const path of Object.values(ready)) {
    const destination = `${root}/public${path}`;
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(`public${path}`, destination);
  }
  writeFileSync(`${root}/src/data/a1CuteCoverReady.json`, JSON.stringify(ready, null, 2) + '\n');
}
console.log(`${Object.keys(ready).length} sampul WebP disiapkan untuk ${targets.length} repositori.`);
