const fs = require('node:fs');
const file = 'C:/Users/Александр/Downloads/ITMO STARS - конкурс проектов для поступления в ИТМО без 300 баллов ЕГЭ.html';
// Keep the original header and hero. Hide later sections only to make a bounded
// screenshot; no original file or live reference DOM is changed.
const html = fs.readFileSync(file,'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
  .replace('<head>', '<head><base href="http://localhost:4500/"><style>#blocks-render-engine>:not(#block8776106975):not(#block7430768899){display:none!important}html{scrollbar-width:none;overflow:hidden}body{overflow:hidden}</style>');
fs.mkdirSync('dist/responsive-qa',{recursive:true});
fs.writeFileSync('dist/responsive-qa/source-first-screen.html',html);
