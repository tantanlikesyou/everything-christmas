#!/usr/bin/env node
/* The visual run test: open a widget page, press every card, and look at it.

     node scripts/runtest.js <page.html or URL> [--out dir] [--ref original.png] [--sel ".w"] [--phone] [--gl]

   For every card it saves three pictures (at rest, held down, just after release), writes report.json
   (errors, cards smaller than they should be, text below 11 px, low contrast, controls under 44 px)
   and lays everything out on one contact sheet, sheet.png, with the original image beside it when --ref is given.
   --phone repeats the rest shots at 390 px wide. --gl turns on WebGL (SwiftShader) for the painted-3D option.
   Needs Playwright with a Chromium; in this kind of container `require('playwright')` already works. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');

const argv = process.argv.slice(2), opt = { out: 'runtest', sel: '.w', ref: null, phone: false, gl: false };
let page = null;
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a === '--out') opt.out = argv[++i]; else if (a === '--ref') opt.ref = argv[++i]; else if (a === '--sel') opt.sel = argv[++i]; else if (a === '--phone') opt.phone = true; else if (a === '--gl') opt.gl = true; else page = a; }
if (!page) { console.error('usage: runtest.js <page.html|URL> [--out dir] [--ref image.png] [--sel ".w"] [--phone] [--gl]'); process.exit(2); }
fs.mkdirSync(opt.out, { recursive: true });

/* a local page is served over http from its own folder: browsers refuse CSS masks and some textures from file:// */
const serve = file => new Promise(res => {
  const root = path.dirname(path.resolve(file)), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json' };
  const srv = require('http').createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => res({ srv, href: `http://127.0.0.1:${srv.address().port}/${encodeURIComponent(path.basename(file))}` }));
});

(async () => {
  let server = null, target = page;
  if (!/^https?:/.test(page)) { server = await serve(page); target = server.href; }
  const args = opt.gl ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [];
  const b = await chromium.launch({ args });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/GPU stall/.test(m.text())) errors.push('console: ' + m.text().slice(0, 300)); });
  p.on('requestfailed', r => errors.push('failed: ' + r.url()));
  await p.goto(target); await p.waitForTimeout(1500);

  /* checks that need the live page */
  const audit = await p.evaluate(sel => {
    const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return { L: .2126 * r + .7152 * g + .0722 * b, a: m[3] === undefined ? 1 : +m[3] }; };
    const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const l = lum(c); if (l && l.a > .9) return l.L; if (getComputedStyle(e).backgroundImage !== 'none') return null; } return 1; };
    const out = { cards: [], smallText: [], lowContrast: [], smallTargets: [] };
    const cards = [...document.querySelectorAll(sel)].filter(c => c.offsetWidth);
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(); out.cards.push({ i, cls: c.className, w: Math.round(r.width), h: Math.round(r.height) }); });
    for (const el of document.querySelectorAll(sel + ' *')) {
      if (!el.offsetWidth || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), txt = el.textContent.trim().slice(0, 30);
      if (fs < 11) out.smallText.push({ txt, px: fs });
      const fg = lum(cs.color), bg = bgOf(el); if (!fg || bg === null) continue;
      const ratio = (Math.max(fg.L, bg) + .05) / (Math.min(fg.L, bg) + .05), big = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
      if (ratio < (big ? 3 : 4.5)) out.lowContrast.push({ txt, ratio: +ratio.toFixed(2), need: big ? 3 : 4.5 });
    }
    for (const el of document.querySelectorAll(sel + ' button,' + sel + ' [role=button],' + sel + ' [role=switch],' + sel + ' input,' + sel + ' [role=slider]')) {
      if (!el.offsetWidth) continue; const r = el.getBoundingClientRect(), af = getComputedStyle(el, '::after'), grow = af.position === 'absolute' ? Math.max(0, -parseFloat(af.left) || 0) * 2 : 0;
      if (Math.min(r.width, r.height) + grow < 44) out.smallTargets.push({ el: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
    }
    return out;
  }, opt.sel);

  /* three shots of every card: at rest, held down, just after release */
  const shots = [];
  const n = await p.locator(opt.sel).count();
  for (let i = 0; i < n; i++) {
    const c = p.locator(opt.sel).nth(i); if (!(await c.isVisible())) continue;
    await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); const bb = await c.boundingBox(); if (!bb) continue;
    const clip = { x: Math.max(0, bb.x - 8), y: Math.max(0, bb.y - 8), width: bb.width + 16, height: bb.height + 16 }, f = k => path.join(opt.out, `card${i}-${k}.png`);
    await p.mouse.move(5, 5); await p.waitForTimeout(150); await p.screenshot({ path: f('rest'), clip });
    await p.mouse.move(bb.x + bb.width * .62, bb.y + bb.height * .58); await p.mouse.down(); await p.waitForTimeout(180); await p.screenshot({ path: f('down'), clip });
    await p.mouse.up(); await p.waitForTimeout(320); await p.screenshot({ path: f('after'), clip });
    shots.push({ i, files: ['rest', 'down', 'after'].map(f) });
  }
  if (opt.phone) { await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600); await p.screenshot({ path: path.join(opt.out, 'phone.png'), fullPage: true }); }
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); await p.waitForTimeout(800); await p.screenshot({ path: path.join(opt.out, 'reduced-motion.png'), fullPage: true });

  const report = { page: target, errors, ...audit, shots: shots.length };
  fs.writeFileSync(path.join(opt.out, 'report.json'), JSON.stringify(report, null, 2));

  /* the contact sheet */
  const img = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const rows = shots.map(s => `<div class=r><b>card ${s.i}</b>${s.files.map((f, k) => `<figure><img src="${img(f)}"><figcaption>${['at rest', 'held down', 'after release'][k]}</figcaption></figure>`).join('')}</div>`).join('');
  const ref = opt.ref ? `<div class=r><b>original</b><figure><img src="${img(opt.ref)}" style="max-height:260px"><figcaption>the image you started from</figcaption></figure></div>` : '';
  const flag = (t, a) => a.length ? `<li><b>${t}</b>: ${a.map(x => JSON.stringify(x)).join(', ')}</li>` : '';
  const sheet = `<!DOCTYPE html><meta charset=utf-8><style>body{margin:0;padding:24px;background:#E9E9EB;font:14px/1.4 system-ui,sans-serif;color:#222}.r{display:flex;gap:16px;align-items:flex-start;margin-bottom:18px}.r b{width:70px;flex:none;padding-top:8px}figure{margin:0}img{display:block;max-height:220px;border-radius:6px}figcaption{font-size:12px;opacity:.6;margin-top:4px}ul{margin:0 0 20px;padding-left:18px}</style>
<h2 style="margin:0 0 12px">Visual run test</h2><ul>${flag('errors', errors)}${flag('text under 11px', audit.smallText)}${flag('low contrast', audit.lowContrast)}${flag('targets under 44px', audit.smallTargets)}${errors.length + audit.smallText.length + audit.lowContrast.length + audit.smallTargets.length ? '' : '<li>No errors, no small text, contrast passes, every target is 44 px or more.</li>'}</ul>${ref}${rows}`;
  const sp = await b.newPage({ viewport: { width: 1200, height: 800 } }); await sp.setContent(sheet); await sp.waitForTimeout(300);
  await sp.screenshot({ path: path.join(opt.out, 'sheet.png'), fullPage: true });
  console.log(JSON.stringify({ out: opt.out, errors: errors.length, smallText: audit.smallText.length, lowContrast: audit.lowContrast.length, smallTargets: audit.smallTargets.length, cards: shots.length }));
  await b.close(); if (server) server.srv.close();
})();
