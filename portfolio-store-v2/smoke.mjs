import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdir } from 'node:fs/promises';
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}});
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const out='test-artifacts';await mkdir(out,{recursive:true});
try{
 for(const [width,height] of [[1440,900],[390,844],[320,700],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:4173/');
  await page.waitForSelector('canvas[data-triangles]');
  const n=Number(await page.locator('canvas[data-triangles]').getAttribute('data-triangles'));assert.ok(n>1000,'Rendered scene should contain substantial geometry');
  assert.ok(await page.locator('.world').evaluate(e=>e.classList.contains('ready')));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.equal(await page.locator('#motion').isDisabled(),true);
  await page.screenshot({path:out+'/world-'+width+'.png'});
  await page.locator('[data-zone="projects"]').click();
  await page.locator('#panel[open]').waitFor();
  assert.equal(await page.locator('.case').count(),10);
  await page.getByRole('searchbox').fill('Cycle Almanac');assert.equal(await page.locator('.case').count(),1);
  await page.locator('.case').click();assert.match(await page.locator('#panelTitle').textContent(),/Cycle Almanac/);
  await page.getByRole('button',{name:'Save to rental collection'}).click();
  await page.getByRole('button',{name:'Play project preview'}).click();
  await page.getByRole('button',{name:'Next chapter'}).click();
  assert.match(await page.locator('.crt').textContent(),/Chapter 2/);
  await page.screenshot({path:out+'/screening-'+width+'.png'});
  await page.keyboard.press('Escape');
  await page.locator('[data-zone="checkout"]').click();
  assert.match(await page.locator('.receipt').textContent(),/Cycle Almanac/);
  await page.getByRole('button',{name:'Remove',exact:true}).click();assert.match(await page.locator('.receipt').textContent(),/empty/);
  await page.locator('#close').click();
  await page.locator('[data-zone="about"]').click();assert.equal(await page.locator('.skill-grid article').count(),8);
  await page.locator('#close').click();
  await page.locator('#light').click();assert.equal(await page.locator('#light').getAttribute('aria-pressed'),'true');
  await page.locator('#reset').click();await page.screenshot({path:out+'/night-'+width+'.png'});
  assert.deepEqual(errors,[]);await page.close();console.log('PASS '+width+'x'+height);
 }
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl2'||type==='webgl')return null;return orig.call(this,type,...args)}});
 await page.goto('http://127.0.0.1:4173/');
 await page.waitForFunction(()=>document.getElementById('status').textContent.includes('3D unavailable'));
 assert.equal(await page.locator('.fallback').isVisible(),true);
 await page.locator('#catalogue').click();assert.equal(await page.locator('.case').count(),10);
 await page.close();console.log('PASS no-WebGL catalogue');
}finally{await browser.close();await new Promise(resolve=>server.httpServer.close(resolve))}
