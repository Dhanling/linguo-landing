// Catat ilustrasi Mongolia yang sudah selesai dan siapkan mapping per sesi.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const base='output/imagegen/mongolian-a1-german-v1';
const folder='public/slide-cover/mongolian-a1-german-v1';
const queue=JSON.parse(readFileSync(`${base}/queue.json`,'utf8'));
const pending=queue.filter(x=>!existsSync(`${folder}/${x.id}.webp`));
writeFileSync(`${base}/progress.json`,JSON.stringify({completed:queue.length-pending.length,total:queue.length,pending},null,2));
const ready=Object.fromEntries(queue.filter(x=>existsSync(`${folder}/${x.id}.webp`)).map(x=>[x.id,`/slide-cover/mongolian-a1-german-v1/${x.id}.webp`]));
writeFileSync('src/data/mongolianA1ArtworkReady.json',JSON.stringify(ready,null,2)+'\n');
console.log(`${queue.length-pending.length}/${queue.length} ilustrasi Mongolia selesai`);
const lines=['# Artwork Mongolia A1','','Referensi: slide Jerman dan contoh Mongolia yang disetujui. Karakter cute full body, background sederhana.','','| Sublevel | Sampul | Tujuan |','| --- | ---: | ---: |'];
for(let sub=1;sub<=3;sub++){
 const count=kind=>Object.keys(ready).filter(id=>id.startsWith(`mongolian-a1-${sub}-`)&&id.endsWith(`-${kind}`)).length;
 lines.push(`| A1.${sub} | ${count('cover')}/16 | ${count('objectives')}/16 |`);
}
lines.push('',`Latar slide 3–penutup: ${ready['mongolian-a1-body']?'tersedia':'menunggu'}.`, `Total aset: ${queue.length-pending.length}/${queue.length}.`,'','Status aset lokal; bukan konfirmasi deployment.');
writeFileSync('reports/mongolian-a1-artwork.md',lines.join('\n')+'\n');
