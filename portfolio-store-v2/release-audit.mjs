import assert from 'node:assert/strict';
import { chromium,firefox,webkit } from 'playwright';
import { preview } from 'vite';
import { createRequire } from 'node:module';
import { mkdir,writeFile } from 'node:fs/promises';
const require=createRequire(import.meta.url),axe=require.resolve('axe-core/axe.min.js');
const server=await preview({preview:{host:'127.0.0.1',port:4174,strictPort:true}});
const out='test-artifacts';await mkdir(out,{recursive:true});const report=[];
try{
 for(const [name,type] of Object.entries({chromium,firefox,webkit})){
  const browser=await type.launch({headless:true});
  try{
   for(const [width,height] of [[1280,800],[390,844],[320,700],[844,390]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){if(kind==='webgl'||kind==='webgl2'||kind==='experimental-webgl')return null;return original.call(this,kind,...args)}});
    await page.goto('http://127.0.0.1:4174/');
    await page.waitForFunction(()=>document.getElementById('status').textContent.includes('3D unavailable'));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.locator('#catalogue').click();assert.equal(await page.locator('.case').count(),10);
    await page.getByRole('searchbox').fill('Cycle Almanac');assert.equal(await page.locator('.case').count(),1);
    await page.locator('.case').click();assert.match(await page.locator('#panelTitle').textContent(),/Cycle Almanac/);
    await page.getByRole('button',{name:'Save to rental collection'}).click();
    await page.keyboard.press('Escape');assert.equal(await page.locator('#panel').evaluate(e=>e.open),false);
    await page.locator('[data-zone="checkout"]').click();assert.match(await page.locator('.receipt').textContent(),/Cycle Almanac/);
    await page.locator('#close').click();await page.locator('[data-zone="about"]').click();assert.equal(await page.locator('.skill-grid article').count(),8);
    await page.getByRole('button',{name:'Open staff terminal'}).click();await page.locator('#terminalInput').fill('help');await page.locator('#terminalInput').press('Enter');
    assert.match(await page.locator('#terminalOutput').textContent(),/AVAILABLE COMMANDS/);
    await page.getByRole('button',{name:'Back to staff file'}).click();
    if(name==='chromium'&&width===1280){
     await page.addScriptTag({path:axe});
     for(const view of ['staff','store','catalogue']){
      if(view==='store')await page.locator('#close').click();
      if(view==='catalogue')await page.locator('#catalogue').click();
      const result=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
      report.push({view,violations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
      console.log('ACCESSIBILITY '+JSON.stringify(report.at(-1)));
     }
     await writeFile(out+'/accessibility.json',JSON.stringify(report,null,2));
     assert.ok(report.every(r=>r.violations.every(v=>!['serious','critical'].includes(v.impact))),'Serious accessibility findings');
    }
    assert.deepEqual(errors,[]);await page.screenshot({path:out+'/fallback-'+name+'-'+width+'.png'});await page.close();console.log('PASS fallback '+name+' '+width+'x'+height);
   }
  }finally{await browser.close()}
 }
}finally{await new Promise(resolve=>server.httpServer.close(resolve))}
