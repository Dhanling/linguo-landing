// Galeri lokal: sampul, tujuan, dan latar materi tiap sesi.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const folder='public/slide-cover/mongolian-a2-german-v1';
const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const card=(id,label)=>`<article>${existsSync(`${folder}/${id}.webp`)?`<img loading="lazy" src="../${folder}/${id}.webp" alt="${escape(label)}">`:'<div class="pending">Menunggu gambar</div>'}<p>${escape(label)}</p></article>`;
let content='';
for(let sub=1;sub<=4;sub++){
 const key=`mongolian-a2-${sub}`;const deck=JSON.parse(readFileSync(`output/imagegen/mongolian-a2-german-v1/${key}.json`,'utf8'));
 content+=`<h2>A2.${sub}</h2>`;
 for(const [n,slides] of Object.entries(deck))content+=`<section><h3>${escape(slides[0].heading)}</h3><div class="grid">${card(`${key}-sesi-${n}-cover`,'Slide 1 · Sampul')}${card(`${key}-sesi-${n}-objectives`,'Slide 2 · Tujuan')}${card('../mongolian-a1-german-v1/mongolian-a1-body',`Slide 3 · ${slides[2]?.heading||'Materi'}`)}</div></section>`;
}
writeFileSync('reports/preview-mongolian-a2-artwork.html',`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mongolia A2 — artwork</title><style>body{font-family:system-ui;background:#f2f7f6;color:#174343;margin:24px}h1,h2{color:#1a9e9e}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}article{background:white;border-radius:12px;overflow:hidden}img{display:block;width:100%;aspect-ratio:16/9}p{padding:0 14px}.pending{aspect-ratio:16/9;display:grid;place-items:center;background:#ddd}section{margin-bottom:28px}@media(max-width:700px){.grid{grid-template-columns:1fr}}</style><h1>Mongolia A2 — referensi Jerman</h1><p>Preview ilustrasi lokal. Teks materi dan elemen interaktif ditampilkan oleh viewer aplikasi; tidak tertanam dalam gambar.</p>${content}</html>`);
console.log('Galeri Mongolia diperbarui');
