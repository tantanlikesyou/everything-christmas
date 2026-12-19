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
    assert.deepEqual(errors,[]);
    console.log(result.keys.length+' illustrations, '+result.variants+' starting poses verified');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
