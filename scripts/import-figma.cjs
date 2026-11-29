// Reproducible conversion of the supplied snapshots; no source scripts are executed.
const fs = require('node:fs');
const path = require('node:path');
const { removeLandingSections } = require('./landing-sections.cjs');
const dir = 'C:/Users/Александр/Downloads/ITMO STARS - конкурс проектов для поступления в ИТМО без 300 баллов ЕГЭ_files';
fs.mkdirSync('src/stars/generated', {recursive:true});
fs.mkdirSync('assets/stars', {recursive:true});
const files=[...new Set([...fs.readdirSync(dir), ...fs.readdirSync('assets/stars')])].filter(f=>/\.(png|jpg|svg)$/.test(f));
for(const f of files) if(fs.existsSync(path.join(dir,f)))fs.copyFileSync(path.join(dir,f),path.join('assets/stars',f));
const namesByHash={};
for(const file of fs.readdirSync('reference')){
 const o=JSON.parse(fs.readFileSync('reference/'+file));
 for(const n of Object.values(o.rawSnapshot.nodes)){
  const fill=n.properties.fills?.value?.find(f=>f.type==='IMAGE');
  if(fill?.imageHash&&files.includes(n.name))namesByHash[fill.imageHash]=n.name;
 }
}
Object.assign(namesByHash,{
 ed69c8ec90dbb5ffe4b9988802a34622053dce13:'f8588816e737dd0d4ceb3508343723b3d097cc27.png',
 e6f16e7cb4cd2bc8051378913491015cbc06dab4:'3f8b40012dff28f80e8720bc9117740f6489aea0.png',
 c0cc3d3df030270e5eaf246e67d4c1057933f079:'7b32ead38d07e3635c0bc84a5d57441689221cae.png',
 '4394f0f2b73bf8b2ad0b56aff5b5d244b9a7a0db':'72e1cbf30f4990d33466a7379dc432fb48a79542.png',
});
const color=(f)=>{const c=f?.color;return c?`rgba(${Math.round(c.r*255)},${Math.round(c.g*255)},${Math.round(c.b*255)},${(f.opacity??1)*(c.a??1)})`:undefined};
const missing=new Set();
for(const file of fs.readdirSync('reference')){
 const o=JSON.parse(fs.readFileSync('reference/'+file));const ns=o.rawSnapshot.nodes;
 const root=ns[o.rawSnapshot.roots[0].id];const rootBox=root.properties.absoluteBoundingBox.value;
 function convert(id,parentBox){
  const n=ns[id],p=n.properties,v=o.visualSnapshot.nodes[id];
  const get=k=>p[k]?.value;
  if(get('visible')===false||get('effectiveVisible')===false||get('opacity')===0)return null;
  const b=get('absoluteBoundingBox');if(!b||b.width<=0||b.height<=0)return null;
  const s={position:'absolute',left:b.x-parentBox.x,top:b.y-parentBox.y,width:b.width,height:b.height,flexShrink:0};
  if(get('opacity')<1)s.opacity=get('opacity');
  if(get('clipsContent'))s.overflow='hidden';
  const fills=get('fills')?.filter(f=>f.visible!==false)||[];
  const solid=fills.find(f=>f.type==='SOLID');
  if(solid)s.bgColor=color(solid);
  const radius=get('cornerRadius');if(typeof radius==='number'&&radius)s.borderRadius=radius;
  const stroke=get('strokes')?.find(f=>f.visible!==false&&f.type==='SOLID');
  if(stroke&&get('strokeWeight')){s.borderColor=color(stroke);s.borderWidth=get('strokeWeight');}
  const out={id,n:n.name,s};
  const image=fills.find(f=>f.type==='IMAGE');
  if(image){out.image=namesByHash[image.imageHash]||(n.name==='Component 10'?'mockVideo.png':undefined);if(!out.image)missing.add(n.id+': '+n.name);}
  if(v?.asset?.data){out.svg=v.asset.data;delete s.bgColor;}
  if(n.type==='TEXT'){
   out.text=get('characters');delete s.bgColor;
   const segments=n.text?.styledSegments?.value||[];
   const first=segments[0]||{};
   Object.assign(s,{fontFamily:'Inter',fontSize:get('fontSize')||first.fontSize||16,fontWeight:get('fontWeight')||first.fontWeight||400,
    lineHeight:get('lineHeight')?.value||first.lineHeight?.value||24,color:color(solid)||color(first.fills?.[0])||'#000000',
    textAlign:({LEFT:'left',CENTER:'center',RIGHT:'right',JUSTIFIED:'left'})[get('textAlignHorizontal')]||'left',
    fontStyle:/italic/i.test(get('fontName')?.style||first.fontName?.style||'')?'italic':'normal',textWrap:'nowrap'});
   const spacing=get('letterSpacing');if(spacing?.value)s.letterSpacing=spacing.unit==='PERCENT'?s.fontSize*spacing.value/100:spacing.value;
   if(segments.length>1)out.runs=segments.map(r=>({text:r.characters,weight:r.fontWeight||400,italic:/italic/i.test(r.fontName?.style||''),color:color(r.fills?.find(f=>f.type==='SOLID'))||s.color}));
   // A tiny tolerance avoids an extra line caused by floating-point rounding in layout.
   s.width+=0.25;
  }
  out.children=(n.sourceChildIds||[]).map(c=>convert(c,b)).filter(Boolean);
  return out;
 }
 const tree=convert(root.id,rootBox);tree.s.position='relative';
 const removedHeight=removeLandingSections(tree,rootBox.width);
 const mode=rootBox.width===390?'mobile':'desktop';
 fs.writeFileSync(`src/stars/generated/${mode}.ts`,`// Generated from supplied Figma snapshot. Regenerate with node scripts/import-figma.cjs.\nimport type { Layout } from '../model'\nexport const ${mode} = ${JSON.stringify({width:rootBox.width,height:rootBox.height-removedHeight,tree})} as Layout\n`);
 console.log(mode,rootBox.width,rootBox.height);
}
fs.writeFileSync('src/stars/generated/assets.ts',`// Original source images; literal asset calls are resolved by LeCodes.\nexport const images: Record<string, string | SvgSource> = {\n${files.map(f=>`${JSON.stringify(f)}: asset('../../../assets/stars/${f}')`).join(',\n')}\n}\n`);
console.log('Unresolved raster references:',[...missing]);
