const fs=require('fs');
const folder='C:/Users/Александр/Downloads/ITMO STARS - конкурс проектов для поступления в ИТМО без 300 баллов ЕГЭ_files';
for(const f of fs.readdirSync(folder).filter(f=>f.endsWith('.css'))){let t=fs.readFileSync(folder+'/'+f,'utf8');for(const m of t.matchAll(/@font-face[^}]+}/g))console.log(m[0]);}
const o=JSON.parse(fs.readFileSync('reference/figma-scan-2026-11-28T08-28-07-082Z.json'));
for(const n of Object.values(o.rawSnapshot.nodes)){const p=n.properties;if(p.fills?.value?.some(f=>f.type==='IMAGE'))console.log('IMAGE',n.id,n.name, p.absoluteBoundingBox.value,p.fills.value);}
const h=fs.readFileSync('C:/Users/Александр/Downloads/ITMO STARS - конкурс проектов для поступления в ИТМО без 300 баллов ЕГЭ.html','utf8');
console.log('HTML IMAGES', [...h.matchAll(/<img[^>]+>/g)].map(m=>m[0]).join('\n'));
console.log('BG', [...h.matchAll(/background-image[^;]+/g)].map(m=>m[0]).join('\n').slice(0,4000));
console.log('LINKS', [...h.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(m=>({href:m[1],text:m[2].replace(/<[^>]*>/g,'').slice(0,100)})));
