// Salin paket Mongolia yang sudah selesai ke checkout dashboard terpisah.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {dirname} from 'node:path';
const ready=JSON.parse(readFileSync('src/data/mongolianA1ArtworkReady.json','utf8'));
for(const root of process.argv.slice(2)){
 for(const name of ['mongolianA1Artwork.ts','mongolianA1ArtworkReady.json'])copyFileSync(`src/data/${name}`,`${root}/src/data/${name}`);
 for(const path of Object.values(ready)){
  if(!/^\/slide-cover\/mongolian-a1-german-v1\/[a-z0-9-]+\.webp$/.test(path))throw Error('Jalur aset tidak valid');
  const target=`${root}/public${path}`;mkdirSync(dirname(target),{recursive:true});copyFileSync(`public${path}`,target);
 }
}
console.log(`${Object.keys(ready).length} aset disiapkan`);
