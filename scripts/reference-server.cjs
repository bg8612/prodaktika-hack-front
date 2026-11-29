const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve('C:/Users/Александр/Downloads');
const htmlName='ITMO STARS - конкурс проектов для поступления в ИТМО без 300 баллов ЕГЭ.html';
const root=process.cwd();
http.createServer((req,res)=>{
 let url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let file=url==='/'?path.join(base,htmlName):url.startsWith('/ITMO ')?path.join(base,url):path.join(root,url);
 if(!file.startsWith(base)&&!file.startsWith(root)){res.writeHead(403);return res.end()}
 try{let data=fs.readFileSync(file);const ext=path.extname(file);if(ext==='.html')data=Buffer.from(data.toString().replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/href="\/_next/g,'href="https://stars.itmo.ru/_next'));
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'})[ext]||'application/octet-stream');res.end(data)}catch{res.writeHead(404);res.end('Not found')}
}).listen(4500,'127.0.0.1',()=>console.log('Read-only reference: http://localhost:4500'));
