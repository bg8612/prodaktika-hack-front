const sharp = require('C:/Users/Александр/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const fs = require('node:fs');
const dir = 'dist/responsive-qa/';
async function compare(left, right, width, height, output) {
  const first = await sharp(left).extract({left:0,top:0,width,height}).png().toBuffer();
  const second = await sharp(right).extract({left:0,top:0,width,height}).png().toBuffer();
  await sharp({create:{width:width*2,height,channels:4,background:'#FFFFFF'}})
    .composite([{input:first,left:0,top:0},{input:second,left:width,top:0}]).png().toFile(dir+output);
}
(async () => {
  await compare(dir+'source-desktop.png',dir+'desktop.png',1528,744,'desktop-comparison.png');
  // The attached phone reference includes a dark frame. Normalize its content
  // to 390 CSS px before comparing, without changing the app screenshot.
  const phone = 'C:/Users/8523~1/AppData/Local/Temp/codex-clipboard-5fc9926d-e258-4f62-9294-534551b44a75.png';
  if(fs.existsSync(phone)) {
    await sharp(phone).extract({left:11,top:20,width:367,height:792}).resize(390,842).png().toFile(dir+'phone-reference.png');
    await compare(dir+'phone-reference.png',dir+'mobile.png',390,842,'mobile-comparison.png');
  }
})().catch(error=>{console.error(error);process.exitCode=1});
