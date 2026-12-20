// Run with the existing Playwright installation. No network or test data needed.
'use strict';
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(resolve(__dirname,'../assets/optical/catalog.html')).href);
    const result = await page.evaluate(() => {
      const {performance:M,catalog:C} = ChristmasOptical;
      const slot = document.createElement('div');
      document.body.append(slot);
      let variants = 0;
      for (const item of C.items) {
        const states = item.interactive ? new Set([0,.25,.5,.75,1,item.sample]) : [item.sample];
        for (const fraction of states) {
          slot.innerHTML = C.draw(item.key, fraction);
          const initial = slot.innerHTML;
          const player = M.mount(slot,item.key);
          const poses = new Set();
          for (let j=0;j<=32;j++) {
            player.seek(j/32);
            const pose = slot.innerHTML;
            if (/NaN|Infinity|undefined/.test(pose)) throw Error(item.key+' invalid pose '+j);
            poses.add(pose);
          }
          if (poses.size < 12 || slot.innerHTML !== initial) throw Error(item.key+' movement or reset');
          player.seek(.33);
          const sample = slot.innerHTML;
          player.seek(.72);
          player.seek(.33);
          if (slot.innerHTML !== sample) throw Error(item.key+' timeline drift');
          player.destroy();
          if (slot.innerHTML !== initial) throw Error(item.key+' cleanup');
          variants++;
        }
      }
      slot.remove();
      return {keys:M.keys.slice().sort(), catalog:C.items.map(x=>x.key).sort(), variants};
    });
    assert.deepEqual(result.keys,result.catalog);
    await page.goto(pathToFileURL(resolve(__dirname,'../assets/showcase.html')).href);
    const levels = page.getByRole('radio');
    const trim = page.locator('.eco-decor:visible');
    assert.equal(await trim.count(), 0);
    await levels.nth(1).click();
    assert.equal(await trim.count(), 0);
    await levels.nth(2).click();
    assert.equal(await trim.count(), 3);
    const action = page.locator('.eco-card button').first();
    await action.click();
    const number = await action.locator('.eco-number').textContent();
    const swinging = () => page.locator('.eco-decor .eco-pendant').evaluateAll(
      pendants => pendants.some(p => p.getAnimations().length > 0));
    assert.equal(await swinging(), false, 'Reduced motion should keep ornaments still');
    await levels.first().click();
    assert.equal(await trim.count(), 0);
    assert.equal(await action.locator('.eco-number').textContent(), number);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await levels.nth(2).click();
    await action.click();
    assert.equal(await swinging(), true, 'The action should swing the ornaments');
    await page.evaluate(() => {
      const {decor} = ChristmasOptical;
      const host = document.createElement('article');
      host.className = 'eco-card';
      host.dataset.level = 'festive';
      host.style.cssText = 'width:320px;height:320px';
      document.querySelector('.eco-grid').append(host);
      const cluster = decor.cluster(host);
      const village = decor.village(host);
      cluster.style.width = '96px';
      village.style.width = '240px';
      village.style.bottom = '0';
      for (const el of [cluster, village]) {
        if (el.getAttribute('aria-hidden') !== 'true' ||
            getComputedStyle(el.querySelector('path')).pointerEvents !== 'none') {
          throw Error('Decorative art must not intercept input');
        }
        const svg = el.querySelector('svg');
        const box = svg.getBBox(), view = svg.viewBox.baseVal;
        // getBBox rounds the origin and size independently to single precision.
        const epsilon = 0.001;
        if (box.width <= 0 || box.height <= 0 || box.x < -epsilon || box.y < -epsilon ||
            box.x + box.width > view.width + epsilon || box.y + box.height > view.height + epsilon) {
          throw Error(el.className + ' is empty or outside its viewBox');
        }
      }
    });
    assert.deepEqual(errors,[]);
    console.log(result.keys.length+' illustrations, '+result.variants+' starting poses and Festive decorations verified');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
