// Rend planche.png : node planche.js [sortie]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const im=(f,s)=>`<img width=${s} height=${s} src="data:image/svg+xml;base64,${fs.readFileSync(path.resolve(__dirname,f)).toString('base64')}">`;
const cur='../../../public/brand/logo-pieds';
const L=[[cur+'.svg','actuel'],['A.svg','A'],['B.svg','B'],['C.svg','C']],D=[cur+'-light.svg','A-dark.svg','B-dark.svg','C-dark.svg'];
const row=(c,x)=>`<div class="r ${c}">${x.map(t=>`<div>${t}</div>`).join('')}</div>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:2400,height:1000}});
await p.setContent(`<style>body{margin:0;font:34px sans-serif;color:#0B3A3D}.r{display:grid;grid-template-columns:repeat(4,1fr);text-align:center;padding:36px 20px}.d{background:#0B3A3D}img{display:block;margin:14px auto}</style>`
+row('',L.map(([f,n])=>n+im(f,540)))+row('d',D.map(f=>im(f,540)))+row('',L.map(([f])=>im(f,64)))+row('d',D.map(f=>im(f,64))));
await p.waitForTimeout(300);await p.screenshot({path:process.argv[2]||path.join(__dirname,'planche.png'),fullPage:true});await b.close()})()
