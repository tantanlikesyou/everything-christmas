#!/usr/bin/env node
// Export the default plates as static SVGs using Node. No browser required.
const fs = require('node:fs');
const path = require('node:path');
require('../assets/optical/art.js');
require('../assets/optical/components.js');
require('../assets/optical/library.js');
require('../assets/optical/extra.js');
require('../assets/optical/prints.js');
require('../assets/optical/catalog.js');
const O = globalThis.ChristmasOptical;
const dest = process.argv[2];
if (!dest) throw new Error('Expected an output directory');
fs.mkdirSync(dest, {recursive:true});
const papers = {
  sleighRide:'ice',carillon:'pine',drummer:'pink',globeScene:'pink',fireplace:'gold',cardinal:'ice',fir:'navy',
  weather:'pink',nap:'navy',lights:'pink',cookie:'gold',chorus:'pine',cover:'black',post:'blue',
  railway:'navy',flight:'red',dial:'blue',matches:'pine',brew:'ice',kettle:'pink',baubles:'black',
  wreath:'ice',parcel:'pink',book:'red',activity:'plum',todo:'milk',moon:'plum',drifts:'blue',
  sun:'milk',pony:'gold',calendar:'gold',trim:'pink',tiles:'milk'
};
for (const name of O.scenes) {
  const paper = O.palette[papers[name]];
  const width = ['cover','railway','flight','sleighRide','trim','tiles'].includes(name) ? 400 : 200;
  const drawing = name === 'pony' ? O.at(O.pony(),100,100,.95) : O[name]();
  const out = O.svg(O.rect(0,0,width,200,paper)+drawing,width)
    .replace('<svg ', '<svg width="'+width*3+'" height="600" ')
    .replaceAll(/var\(--eco-paper,[^)]+\)/g,paper)
    .replace('class="eco-pageleaf"', 'class="eco-pageleaf" opacity="0"');
  if (/NaN|undefined/.test(out)) throw new Error('Missing geometry in '+name);
  fs.writeFileSync(path.join(dest,name+'.svg'),out);
}
// Static examples of the small state-driven parts, on transparent paper.
const examples = {delivery:[2],parcels:[0],airmail:[false],postbox:[true],starTrail:[],mintDisc:[true],token:[true],
  candles:[[3,8,2,7,6],1],garland:[.6],chorusStrip:[],snowDome:[0],drummer:[2]};
function writePart(name,markup) {
  const [,w,h] = markup.match(/viewBox="0 0 (\d+) (\d+)"/);
  const out = markup.replace('<svg ', '<svg width="'+w*3+'" height="'+h*3+'" ')
    .replaceAll(/var\(--eco-paper,[^)]+\)/g,'#fffaf0');
  if (/NaN|undefined/.test(out)) throw Error('Missing geometry in '+name);
  fs.writeFileSync(path.join(dest,'part-'+name+'.svg'),out);
}
for (const [name,args] of Object.entries(examples)) writePart(name,O.parts[name](...args));
for (const item of O.catalog.items) writePart(item.key,O.catalog.draw(item.key));
console.log(O.scenes.length+' scenes, '+Object.keys(examples).length+' parts and '+O.catalog.items.length+' catalog illustrations exported as static SVGs');
