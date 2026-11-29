const fs = require('node:fs');
const source = JSON.parse(fs.readFileSync('reference/figma-scan-2026-11-28T08-28-07-082Z.json'));
const nodes = source.rawSnapshot.nodes;
function texts(id) {
  const n = nodes[id];
  return n.type === 'TEXT' ? [n.properties.characters.value.replace(/\n/g, ' ')] : n.sourceChildIds.flatMap(texts);
}
const news = ['90:1345','90:1380','90:1410','90:1437'].map((id, i) => {
  const copy = texts(id);
  return {title:copy[0],tags:copy.slice(1,-2),date:copy.at(-2),views:copy.at(-1),image:['p15130.jpg','p15120.jpg','p15131.jpg','p15129.jpg'][i],url:['https://news.itmo.ru/ru/education/trend/news/15130/','https://news.itmo.ru/ru/science/it/news/15120/','https://news.itmo.ru/ru/education/official/news/15131/','https://news.itmo.ru/ru/science/photonics/news/15129/'][i]};
});
function icon(snapshot, id) {
  const all = snapshot.rawSnapshot.nodes;
  const bounds = all[id].properties.absoluteBoundingBox.value;
  function collect(key) {
    const node = snapshot.visualSnapshot.nodes[key];
    if (node.asset?.data) {
      const box = node.bounds.absoluteBoundingBox.value;
      return `<svg x="${box.x-bounds.x}" y="${box.y-bounds.y}" width="${box.width}" height="${box.height}">${node.asset.data.replace(/<\/?svg[^>]*>/g,'')}</svg>`;
    }
    return all[key].sourceChildIds.map(collect).join('');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${bounds.width}" height="${bounds.height}" viewBox="0 0 ${bounds.width} ${bounds.height}">${collect(id)}</svg>`;
}
const mobile = JSON.parse(fs.readFileSync('reference/figma-scan-2026-11-28T08-28-59-839Z.json'));
fs.writeFileSync('src/stars/generated/responsive-content.ts', '// Original copy and vectors without fixed snapshot line breaks.\nexport const news = '+JSON.stringify(news)+'\nexport const burgerSvg = '+JSON.stringify(icon(mobile,'90:1610'))+'\nexport const socialIcons = '+JSON.stringify(['90:1503','90:1508','90:1513'].map(id=>icon(source,id)))+'\n');
