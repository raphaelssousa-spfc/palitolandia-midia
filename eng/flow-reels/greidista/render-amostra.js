const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const only=process.argv.slice(2).map(Number);
const run=async(l)=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/p.html');await p.evaluate(()=>Promise.all(['600','700','800'].map(w=>document.fonts.load(w+' 40px "Inter Display"'))));
for(const i of l){const d=await p.evaluate(t=>{draw(t);return c.toDataURL()},i/30);require('fs').writeFileSync(`${__dirname}/f/${String(i).padStart(4,'0')}.png`,Buffer.from(d.split(',')[1],'base64'))}};
const all=only.length?only:[...Array(405).keys()];await Promise.all([0,1,2,3].map(k=>run(all.filter((_,i)=>i%4==k))));await b.close()})()
