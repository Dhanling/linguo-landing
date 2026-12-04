// Simpan hasil ImageGen dan catatan prompt tanpa mengubah sumber PNG.
const fs=require('fs'),sharp=require('sharp');
const [id,source,prompt]=process.argv.slice(2);
if(!/^[a-z0-9-]+$/.test(id))throw Error('ID tidak valid');
(async()=>{
 await sharp(source).webp({quality:85}).toFile(`public/slide-cover/next-priority-textured-v2/${id}.webp`);
 const file='output/imagegen/next-priority-textured-v2/generated.json';
 const data=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{};
 data[id]={source,prompt};fs.writeFileSync(file,JSON.stringify(data,null,2));
 console.log(id);
})().catch(e=>{console.error(e);process.exit(1)});
