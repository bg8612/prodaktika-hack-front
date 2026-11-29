const fs=require('node:fs');
const html=fs.readFileSync('C:/Users/Александр/Downloads/ITMO STARS - конкурс проектов для поступления в ИТМО без 300 баллов ЕГЭ.html','utf8');
const strings=[];
for(const m of html.matchAll(/self\.__next_f\.push\((.*?)\)<\/script>/gs)){
 try{const value=JSON.parse(m[1]);if(typeof value[1]==='string')strings.push(value[1]);}catch{}
}
const payload=strings.join('');
function objectAt(text,start){let depth=0,inString=false,escaped=false;for(let i=start;i<text.length;i++){const c=text[i];if(inString){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')inString=false;}else{if(c==='"')inString=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0)return JSON.parse(text.slice(start,i+1));}}}
function textOf(node){if(!node)return '';if(typeof node==='string')return node;return (node.text||'')+(node.content||[]).map(textOf).join(node.type==='doc'?'\n':'');}
const faqs=[];
for(const m of payload.matchAll(/"attributes":\s*\{/g)){
 try{const a=objectAt(payload,m.index+m[0].lastIndexOf('{'));if(a.title?.type==='rich_text'&&a.content?.type==='rich_text'){
  const question=textOf(a.title.value),answer=textOf(a.content.value);
  if(question&&answer&&!faqs.some(f=>f.question===question))faqs.push({question,answer});
 }}catch{}
}
const links=[...html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(m=>({href:m[1],text:m[2].replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim()})).filter(l=>l.text);
fs.writeFileSync('src/stars/generated/content.ts','// Original copy extracted as data, without executing saved scripts.\nexport const faqs='+JSON.stringify(faqs)+'\nexport const links='+JSON.stringify(links)+'\n');
console.log('FAQ answers:',faqs.length,'links:',links.length);
