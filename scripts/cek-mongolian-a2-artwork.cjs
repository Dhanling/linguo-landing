// Periksa mapping slide 1, 2, dan 3+ lewat pengolah dek dashboard yang sebenarnya.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const esbuild = require('esbuild');
const sharp = require('sharp');
const dashboard = process.argv[2];
if (!dashboard) throw Error('Berikan lokasi worktree dashboard');
const base = 'output/imagegen/mongolian-a2-german-v1';
const queue = JSON.parse(fs.readFileSync(`${base}/queue.json`));
const bundle = path.resolve(`${base}/rapikan.cjs`);
esbuild.buildSync({entryPoints:[`${dashboard}/src/lib/dekSilabus.ts`], outfile:bundle,bundle:true,platform:'node',format:'cjs',alias:{'@':dashboard},logLevel:'warning'});
const { rapikanDek } = require(bundle);
(async () => {
 let bytes=0;
 for(const item of queue){
  const file=`public/slide-cover/mongolian-a2-german-v1/${item.id}.webp`;
  const metadata=await sharp(file).metadata();
  assert.equal(metadata.format,'webp');assert.ok(Math.abs(metadata.width/metadata.height-16/9)<0.02);
  bytes+=fs.statSync(file).size;
 }
 let sessions=0,bodySlides=0;
 for(let sub=1;sub<=4;sub++){
  const key=`mongolian-a2-${sub}`;
  const raw=JSON.parse(fs.readFileSync(`${base}/${key}.json`));
  const result=rapikanDek('mongolian',`A2.${sub}`,raw);
  for(const [n,slides] of Object.entries(result)){
   const prefix=`/slide-cover/mongolian-a2-german-v1/${key}-sesi-${n}`;
   assert.equal(slides[0].cover,`${prefix}-cover.webp`);
   assert.equal(slides[1].cover,`${prefix}-objectives.webp`);
   assert.equal(slides[1].ruang,'kiri');
   assert.equal(slides[0].heading,raw[n][0].heading);
   for(const s of slides.slice(2)){
    assert.equal(s.cover,'/slide-cover/mongolian-a1-german-v1/mongolian-a1-body.webp');
    bodySlides++;
   }
   for(const original of raw[n].filter(s=>s.visual))assert.ok(slides.some(s=>s.heading===original.heading && s.visual?.kind===original.visual.kind),'Visual interaktif harus dipertahankan');
   sessions++;
  }
  for(const [folder,data] of [['dek-silabus',raw],['dek-siswa',result]]){
   fs.mkdirSync(`${dashboard}/public/${folder}`,{recursive:true});
   fs.writeFileSync(`${dashboard}/public/${folder}/${key}.json`,JSON.stringify(data));
  }
 }
 assert.equal(sessions,64);
 const report={assets:queue.length,sessions,bodySlides,totalMB:Math.round(bytes/1048576*100)/100,passed:true};
 fs.writeFileSync(`${base}/verification.json`,JSON.stringify(report,null,2));
 console.log(report);
})().catch(error=>{console.error(error);process.exit(1)});
