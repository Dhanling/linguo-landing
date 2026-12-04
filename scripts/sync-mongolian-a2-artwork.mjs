// Catat ilustrasi Mongolia yang sudah selesai dan siapkan mapping per sesi.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const base='output/imagegen/mongolian-a2-german-v1';
const folder='public/slide-cover/mongolian-a2-german-v1';
const queue=JSON.parse(readFileSync(`${base}/queue.json`,'utf8'));
const pending=queue.filter(x=>!existsSync(`${folder}/${x.id}.webp`));
writeFileSync(`${base}/progress.json`,JSON.stringify({completed:queue.length-pending.length,total:queue.length,pending},null,2));
const ready=Object.fromEntries(queue.filter(x=>existsSync(`${folder}/${x.id}.webp`)).map(x=>[x.id,`/slide-cover/mongolian-a2-german-v1/${x.id}.webp`]));
writeFileSync('src/data/mongolianA2ArtworkReady.json',JSON.stringify(ready,null,2)+'\n');
console.log(`${queue.length-pending.length}/${queue.length} ilustrasi Mongolia selesai`);
const lines=['# Artwork Mongolia A2','','Referensi: slide Jerman dan contoh Mongolia yang disetujui. Karakter cute full body, background sederhana.','','| Sublevel | Sampul | Tujuan |','| --- | ---: | ---: |'];
for(let sub=1;sub<=4;sub++){
 const count=kind=>Object.keys(ready).filter(id=>id.startsWith(`mongolian-a2-${sub}-`)&&id.endsWith(`-${kind}`)).length;
 lines.push(`| A2.${sub} | ${count('cover')}/16 | ${count('objectives')}/16 |`);
}
lines.push('',`Latar slide 3–penutup: ${'tersedia (memakai latar A1)' }.`, `Total aset: ${queue.length-pending.length}/${queue.length}.`,'','Status aset lokal; bukan konfirmasi deployment.');
writeFileSync('reports/mongolian-a2-artwork.md',lines.join('\n')+'\n');
