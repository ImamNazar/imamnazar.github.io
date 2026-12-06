import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
const target = new URL('./index.html', import.meta.url).href;
const browser = await chromium.launch({headless:true});
try {
  for (const width of [1440, 390, 320]) {
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',err=>errors.push(String(err)));
    await page.goto(target);
    const nav=page.getByRole('navigation');
    await page.getByRole('button',{name:'After hours',exact:true}).click();
    assert.equal(await page.locator('#night').getAttribute('aria-pressed'),'true');
    await page.getByRole('button',{name:'Day mode',exact:true}).click();
    assert.equal(await page.locator('#night').getAttribute('aria-pressed'),'false');
    await nav.getByRole('button',{name:'Projects',exact:true}).click();
    await page.waitForSelector('#collection .tape');
    assert.equal(await page.locator('#collection .tape').count(),8);
    await page.locator('#search').fill('Terraform');
    assert.equal(await page.locator('#collection .tape').count(),1);
    const tape=page.locator('#collection .tape').first();
    await tape.click();
    await page.locator('dialog[open]').waitFor();
    await page.locator('#flip').click();
    assert.equal(await page.locator('#flip').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#inspectCover').evaluate(e=>e.classList.contains('flipped')),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog[open]').count(),0);
    assert.equal(await tape.evaluate(e=>e===document.activeElement),true);
    await page.locator('#search').fill('nothing matches 7123');
    assert.equal(await page.locator('#collection .tape').count(),0);
    await page.locator('#search').fill('');
    assert.equal(await page.locator('#collection .tape').count(),8);
    await nav.getByRole('button',{name:'About & skills',exact:true}).click();
    await page.waitForSelector('#about:not([hidden])');
    assert.equal(await page.locator('#skills > div').count(),8);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),true);
    await nav.getByRole('button',{name:'Store',exact:true}).click();
    await page.waitForSelector('#store:not([hidden])');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),true);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('PASS: '+width+'px');
  }
} finally { await browser.close(); }
