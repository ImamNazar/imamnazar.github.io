import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const axe=await readFile(require.resolve('axe-core/axe.min.js'),'utf8');
const server=createServer(async(req,res)=>{const path=new URL(req.url,'http://localhost').pathname;
const file=path==='/'?'index.html':path==='/store3d.js'?'store3d.js':null;
if(!file){res.writeHead(404);return res.end()}
try{const data=await readFile(new URL('./'+file,import.meta.url));res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8'});res.end(data)}catch{res.writeHead(500);res.end()}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/';
const output='portfolio-store/test-artifacts';await mkdir(output,{recursive:true});
try{
 for(const [name,engine] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]]){
  const browser=await engine.launch({headless:true});
  try{
   for(const [width,height] of [[1280,800],[844,390],[390,844]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    await page.goto(url);
    const nav=page.getByRole('navigation');
    await page.locator('#skipContent').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#main').evaluate(e=>e===document.activeElement),true);
    await nav.getByRole('button',{name:'Projects',exact:true}).click();
    await page.waitForSelector('#collection .tape');
    assert.equal(await page.locator('#collection .tape').count(),10);
    await page.locator('#collection .tape').first().click();
    await page.locator('#flip').click();
    assert.equal(await page.locator('#flip').getAttribute('aria-pressed'),'true');
    await page.locator('#screenTape').click();
    assert.equal(await page.locator('#screenPanel').isVisible(),true);
    await page.locator('#nextFrame').click();
    assert.match(await page.locator('#counter').textContent(),/^2 \/ /);
    await page.locator('#eject').click();
    await page.locator('#close').click();
    await nav.getByRole('button',{name:'About & skills',exact:true}).click();
    await page.waitForSelector('#about:not([hidden])');
    await page.locator('.academic summary').click();
    assert.equal(await page.locator('.academic').getAttribute('open')!==null,true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await page.screenshot({path:output+'/'+name+'-staff-'+width+'x'+height+'.png',fullPage:true});
    if(name==='chromium'&&width===1280){
     const results={};for(const section of ['about','projects','store']){
      await nav.getByRole('button',{name:section==='about'?'About & skills':section==='projects'?'Projects':'Store',exact:true}).click();
      await page.waitForSelector('#'+section+':not([hidden])');
      if(!await page.evaluate(()=>Boolean(window.axe)))await page.addScriptTag({content:axe});
      const a=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
      results[section]=a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));
     }
     console.log('ACCESSIBILITY AUDIT '+JSON.stringify(results));
     // Gate serious/critical violations; remaining findings are still logged for review.
     assert.deepEqual(Object.values(results).flat().filter(v=>['serious','critical'].includes(v.impact)),[]);
    }
    assert.deepEqual(errors,[]);
    await page.close();console.log('PASS '+name+' '+width+'x'+height);
   }
  }finally{await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve))}
