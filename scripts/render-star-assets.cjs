// Export the original ITMO star model as static transparent assets for LeCodes.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve('dist/original-chunks')
const output = path.resolve('assets/stars/hero')
fs.mkdirSync(output, { recursive: true })
const html = `<!doctype html><meta charset="utf-8"><title>Original star assets</title>
<style>body{background:#0955cc;color:white;font:16px sans-serif}canvas{width:300px;height:300px}button{padding:16px}</style>
<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>
<button id="save" disabled>Сохранить звёзды</button><p id="status">Загрузка модели…</p><div id="previews"></div>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from '/GLTFLoader.js';
const source = await new GLTFLoader().loadAsync('/star.glb');
const definitions = [
 ['yellow-left', '#ffc85c', [-16.04281826366305,24.36844788241226,-16.615776058793873]],
 ['blue-right', '#3c86fe', [10.313240312354818,-32.65859432245693,-16.329297161228464]],
 ['yellow-top', '#ffc85c', [44.79488534391605,-22.241176686390272,-11.120588343195136]],
];
const exports = [];
for (const [name, color, rotation] of definitions) {
 const scene = new THREE.Scene();
 const model = source.scene.clone();
 model.traverse(node => {if(node.isMesh){node.material=node.material.clone();node.material.color.set(color);}});
 const group = new THREE.Group();group.rotation.set(...rotation.map(v=>v*Math.PI/180));group.add(model);scene.add(group);
 group.updateMatrixWorld(true);
 const box = new THREE.Box3();
 group.traverse(node=>{if(node.isMesh){const attr=node.geometry.attributes.position;for(let i=0;i<attr.count;i++)box.expandByPoint(new THREE.Vector3().fromBufferAttribute(attr,i).applyMatrix4(node.matrixWorld));}});
 const center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
 const margin=1, width=Math.ceil(size.x*3)+margin*2,height=Math.ceil(size.y*3)+margin*2;
 const camera=new THREE.OrthographicCamera(-width/6,width/6,height/6,-height/6,.01,5000);
 camera.position.set(center.x,center.y,1000);camera.lookAt(center.x,center.y,0);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(width,height);renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;
 scene.add(new THREE.AmbientLight(0xffffff,10));
 const sun=new THREE.DirectionalLight(0xffffff,10);sun.position.set(10,10,10);scene.add(sun);
 const envScene=new THREE.Scene();envScene.add(new THREE.Mesh(new THREE.SphereGeometry(100,64,64),new THREE.MeshBasicMaterial({color:'white',side:THREE.BackSide})));
 const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(envScene).texture;
 renderer.render(scene,camera);document.querySelector('#previews').append(renderer.domElement);
 exports.push({name,canvas:renderer.domElement});
}
document.querySelector('#save').disabled=false;document.querySelector('#status').textContent='Три исходные модели готовы';
document.querySelector('#save').onclick=async()=>{for(const {name,canvas} of exports){const blob=await new Promise(resolve=>canvas.toBlob(resolve));await fetch('/export/'+name,{method:'POST',body:blob});}document.querySelector('#status').textContent='Сохранены три PNG';};
</script>`
http.createServer((req, res) => {
 if (req.method === 'POST' && /^\/export\/(yellow-left|blue-right|yellow-top)$/.test(req.url)) {
  const chunks=[];req.on('data',chunk=>chunks.push(chunk));req.on('end',()=>{fs.writeFileSync(path.join(output,req.url.split('/').pop()+'.png'),Buffer.concat(chunks));res.end('OK')});return
 }
 if (req.url === '/') {res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);return}
 const file=path.join(root,path.basename(req.url));
 try {let data=fs.readFileSync(file);if(file.endsWith('GLTFLoader.js'))data=Buffer.from(data.toString().replace('../utils/BufferGeometryUtils.js','/BufferGeometryUtils.js'));res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'application/octet-stream');res.end(data)}catch{res.writeHead(404);res.end()}
}).listen(4501,'127.0.0.1',()=>console.log('Star asset exporter: http://localhost:4501'))
