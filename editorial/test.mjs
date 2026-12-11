import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(new URL('../portfolio-store-v2/package.json',import.meta.url));
const {chromium}=require('playwright'),axe=require.resolve('axe-core/axe.min.js');
const root=process.cwd(),types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.glb':'model/gltf-binary','.xml':'application/xml','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let path=resolve(root,'.'+pathname);if(pathname.endsWith('/'))path=resolve(path,'index.html');if(!path.startsWith(root+sep)){res.writeHead(403).end();return}const body=await readFile(path);res.writeHead(200,{'content-type':types[extname(path)]||'application/octet-stream'}).end(body)}catch{res.writeHead(404).end('Not found')}});
await new Promise(r=>server.listen(4190,'127.0.0.1',r));const base='http://127.0.0.1:4190';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const out='editorial/test-artifacts';await mkdir(out,{recursive:true});const report=[];
try{
 for(const [width,height] of [[1440,900],[390,844],[320,700],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},javaScriptEnabled:false,reducedMotion:'reduce'});const requests=[];page.on('request',r=>requests.push(r.url()));
  await page.goto(base+'/');assert.match(await page.locator('h1').textContent(),/Mohamed Imam/);assert.equal(await page.locator('.project').count(),3);
  assert.ok(await page.locator('a[href="/store/"]').count()>=1);
  assert.ok(!requests.some(u=>/\.js($|\?)|\.glb($|\?)|floor-ao\.png/.test(u)),'Homepage must not fetch the 3D runtime');
  await page.screenshot({path:out+'/home-'+width+'.png',fullPage:true});
  await page.locator('nav a[href="/projects/"]').click();assert.equal(await page.locator('.project').count(),10);
  const links=await page.locator('.project h3 a').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
  for(const url of links){await page.goto(base+url);assert.ok((await page.locator('h1').textContent()).length>4);assert.ok((await page.locator('.tags span').count())>0)}
  await page.goto(base+'/resume/');assert.match(await page.locator('h1').textContent(),/Mohamed Imam/);
  await page.goto(base+'/about/');assert.equal(await page.locator('.skill-grid article').count(),8);
  await page.close();console.log('PASS no-JavaScript content '+width+'x'+height);
 }
 for(const width of [1440,390,320,844]){
  const page=await browser.newPage({viewport:{width,height:width===844?390:900},reducedMotion:'reduce'});
  for(const route of ['/','/projects/','/projects/aws-infrastructure/','/about/','/resume/']){
   await page.goto(base+route);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow '+width+' '+route);
   if(width===1440){await page.addScriptTag({path:axe});const result=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));report.push({route,violations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});}
  }await page.close();
 }
 await writeFile(out+'/accessibility.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));assert.ok(report.every(r=>r.violations.length===0),'Automated accessibility findings');
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(base+'/store/');await page.waitForSelector('canvas[data-asset-state="authored"][data-floor-lighting="baked-ao"]',{timeout:60000});
 await page.locator('#catalogue').click();assert.equal(await page.locator('.case').count(),10);await page.locator('#close').click();await page.locator('.professional-return').click();assert.match(await page.locator('h1').textContent(),/Mohamed Imam/);
 assert.deepEqual(errors,[]);await page.close();console.log('PASS relocated Director’s Cut and professional return');
}finally{await browser.close();await new Promise(r=>server.close(r))}
