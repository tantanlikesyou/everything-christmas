// Run with Node. Check the offline catalog and static exports without browser dependencies.
'use strict';
const assert = require('node:assert/strict');
for (const file of ['art','library','extra','prints','catalog']) require('../assets/optical/'+file+'.js');
const {catalog, library, extra, prints} = globalThis.ChristmasOptical;
const keys = [...library.names, ...extra.keys, ...prints.names];
assert.equal(new Set(keys).size, keys.length, 'Keys must identify exactly one drawing');
assert.deepEqual(catalog.items.map(x=>x.key).sort(), keys.sort());
const seen = new Set();
const normalize = svg => svg.replace(/eco-\d+-/g,'eco-');
for (const row of catalog.items) {
  assert.ok(row.label && row.uses && row.category && row.width, row.key);
  assert.ok(catalog.search(row.key).some(x=>x.key===row.key));
  const sample = normalize(catalog.draw(row.key));
  assert.ok(!seen.has(sample), 'Duplicate sample '+row.key);
  seen.add(sample);
  const states = new Set();
  for (const fraction of [0,.25,.5,.75,1]) {
    const svg = catalog.draw(row.key,fraction);
    assert.match(svg,/viewBox="0 0 200 150"/);
    assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|<image|foreignObject/i,row.key);
    const ids = new Set([...svg.matchAll(/id="([^"]+)"/g)].map(m=>m[1]));
    for (const ref of svg.matchAll(/url\(#([^)]+)\)/g)) assert(ids.has(ref[1]),row.key+' missing paint');
    states.add(normalize(svg));
  }
  assert.equal(states.size>1,row.interactive,row.key+' state mismatch');
}
assert.throws(()=>catalog.draw('toString'),RangeError);
assert(catalog.search('voice recording').some(x=>x.key==='microphone'));
assert(catalog.search('saved item').some(x=>x.key==='key'));
console.log(seen.size+' distinct drawings verified');
