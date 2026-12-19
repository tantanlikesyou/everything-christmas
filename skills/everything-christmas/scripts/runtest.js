#!/usr/bin/env node
/* The visual run test: open a widget page, press every card, and look at it.

     node scripts/runtest.js <page.html or URL> [--out dir] [--ref original.png] [--ref-scale 2] [--sel ".w"] [--control selector] [--phone] [--gl]

   Cards are found with --sel (default ".w", the kit's card class: give your card that class, or pass --sel).
   On the showcase page (assets/showcase.html) the test steps through Original, Medium and Festive and checks
   the widgets in each. For every card it saves four pictures: at rest, held down on its control, just after
   release, and settled 1.6 s later (long enough for most finales). The control pressed is the card's first
   button, switch, slider, checkbox, input or focusable element; a card with none is pressed near its middle.
   report.json lists errors, text below 11 px, low contrast and controls under 44 px. Contrast over painted
   paper or images is measured from the pixels behind the text, against the lightest fifth of it for light text (the darkest fifth for dark text).
   sheet.png lays it all out at the real size, with the original beside it when --ref is given: --ref-scale
   is the pixel ratio of that image (2 for a retina screenshot), so the two line up and any drift shows.
   --phone audits 390 and 320 px widths across all levels. --gl turns on WebGL (SwiftShader) for the painted-3D option.
   Needs Playwright with a Chromium; in this kind of container `require('playwright')` already works. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');

const argv = process.argv.slice(2), opt = { out: 'runtest', sel: '.w', control: null, ref: null, refScale: 2, phone: false, gl: false };
let page = null;
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a === '--out') opt.out = argv[++i]; else if (a === '--ref') opt.ref = argv[++i]; else if (a === '--ref-scale') opt.refScale = +argv[++i] || 2; else if (a === '--sel') opt.sel = argv[++i]; else if (a === '--control') opt.control = argv[++i]; else if (a === '--phone') opt.phone = true; else if (a === '--gl') opt.gl = true; else page = a; }
if (!page) { console.error('usage: runtest.js <page.html|URL> [--out dir] [--ref image.png] [--ref-scale 2] [--sel ".w"] [--control selector] [--phone] [--gl]'); process.exit(2); }
fs.mkdirSync(opt.out, { recursive: true });

/* a local page is served over http from its own folder: browsers refuse CSS masks and some textures from file:// */
const serve = file => new Promise(res => {
  const root = path.dirname(path.resolve(file)), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };
  const srv = require('http').createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => res({ srv, href: `http://127.0.0.1:${srv.address().port}/${encodeURIComponent(path.basename(file))}` }));
});

/* in the page: is this element really on screen (not display:none, visibility:hidden or zero size) */
const VIS = `var vis = e => e.offsetWidth > 0 && (e.checkVisibility ? e.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true }) : getComputedStyle(e).visibility !== 'hidden');`;
const CTRL = 'button,[role=button],[role=switch],[role=slider],[role=checkbox],[role=radio],input,select,textarea,[tabindex]:not([tabindex="-1"])';

(async () => {
  let server = null, target = page;
  if (!/^https?:/.test(page)) { server = await serve(page); target = server.href; }
  const args = opt.gl ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [];
  const b = await chromium.launch({ args });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
  const lab = await b.newPage();   /* a quiet page for reading pixels */
  const errors = [];
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/GPU stall/.test(m.text())) errors.push('console: ' + m.text().slice(0, 300)); });
  p.on('requestfailed', r => errors.push('failed: ' + r.url()));
  await p.goto(target); await p.waitForTimeout(1500);

  /* the showcase's three words, if this is the showcase */
  const versions = await p.$$eval('#vs [role=radio]', bs => bs.map(x => x.textContent.trim()));
  if (await p.locator('#vs').count()) {
    const selected = await p.locator('#vs [role=radio][aria-checked=true]').allTextContents();
    if (versions.join('|') !== 'Original|Medium|Festive' || selected.join('|') !== 'Original') {
      errors.push('Expected Original, Medium, Festive with Original selected on load');
    }
  }
  const passes = versions.length ? versions : [''];
  const report = { page: target, errors, cards: [], smallText: [], lowContrast: [], smallTargets: [], shots: 0 };
  const shots = [];

  for (let v = 0; v < passes.length; v++) {
    const tag = passes[v], pre = tag ? tag.toLowerCase() + '-' : '';
    if (tag) { await p.locator('#vs [role=radio]').nth(v).click(); await p.mouse.move(5, 5); await p.waitForTimeout(1800); }

    /* checks that need the live page */
    const audit = await p.evaluate(([sel, VIS, CTRL]) => {
      eval(VIS);
      const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, Lof = ([r, g, b]) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
      const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const rgb = m.slice(0, 3).map(Number); return { L: Lof(rgb), rgb, a: m[3] === undefined ? 1 : +m[3] }; };
      /* a flat colour behind the text, or null when paper, an image or a see-through layer is in the way */
      const bgOf = el => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e), l = lum(s.backgroundColor); if (s.backgroundImage !== 'none') return null; if (l && l.a > .97) return l; if (l && l.a > .03) return null; } return { L: 1, rgb: [255, 255, 255] }; };
      const out = { cards: [], smallText: [], lowContrast: [], measure: [], smallTargets: [] };
      const cards = [...document.querySelectorAll(sel)].filter(vis);
      cards.forEach((c, i) => { const r = c.getBoundingClientRect(); out.cards.push({ i, cls: String(c.className.baseVal ?? c.className), w: Math.round(r.width), h: Math.round(r.height) }); });
      let k = 0;
      for (const c of cards) for (const el of c.querySelectorAll('*')) {
        if (!vis(el) || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), txt = el.textContent.trim().slice(0, 30);
        if (+cs.opacity === 0) continue;
        if (fs < 11) out.smallText.push({ txt, px: fs });
        const fg = lum(cs.color), bgc = bgOf(el), big = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700), need = big ? 3 : 4.5; if (!fg) continue;
        if (bgc === null) { el.dataset.rtm = ++k; out.measure.push({ k, txt, fg: fg.L, rgb: fg.rgb, a: fg.a, need }); continue; }
        /* a see-through ink is measured as drawn: blended with what lies behind it */
        const bg = bgc.L, fL = fg.a < 1 ? Lof(fg.rgb.map((v, i) => v * fg.a + bgc.rgb[i] * (1 - fg.a))) : fg.L;
        const ratio = (Math.max(fL, bg) + .05) / (Math.min(fL, bg) + .05);
        if (ratio < need) out.lowContrast.push({ txt, ratio: +ratio.toFixed(2), need });
      }
      for (const c of cards) for (const el of c.querySelectorAll('button,[role=button],[role=switch],[role=checkbox],[role=radio],input,select,[role=slider]')) {
        if (!vis(el)) continue; const r = el.getBoundingClientRect(), af = getComputedStyle(el, '::after'), grow = af.position === 'absolute' ? Math.max(0, -parseFloat(af.left) || 0) * 2 : 0;
        if (Math.min(r.width, r.height) + grow < 44) out.smallTargets.push({ el: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
      }
      return out;
    }, [opt.sel, VIS, CTRL]);

    /* text over paper or pictures: hide the text, photograph what is behind it, and read the pixels */
    for (const m of audit.measure) {
      const sel = `[data-rtm="${m.k}"]`;
      await p.$eval(sel, e => { e.dataset.rtc = e.style.cssText; e.style.setProperty('color', 'transparent', 'important'); e.style.setProperty('-webkit-text-fill-color', 'transparent', 'important'); e.style.setProperty('text-shadow', 'none', 'important'); });
      // Individual samples can be below the viewport or inside a scrolling region.
      // Locate again after scrolling instead of relying on the previous viewport position.
      const shot = await p.locator(sel).screenshot({ timeout: 5000 });
      await p.$eval(sel, e => { e.style.cssText = e.dataset.rtc; delete e.dataset.rtc; delete e.dataset.rtm; });
      const [L, B] = await lab.evaluate(async ([src, fg, rgb, a]) => {
        const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data, ls = [], lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
        const px = []; for (let i = 0; i < d.length; i += 4) px.push([.2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]), i]);
        px.sort((p, q) => p[0] - q[0]); const [l, i] = px[Math.floor(px.length * (fg > .18 ? .8 : .2))];
        /* a see-through ink is blended with the very pixel it is compared against */
        const f = a < 1 ? (([r, g, b]) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b))(rgb.map((v, k) => v * a + d[i + k] * (1 - a))) : fg; return [l, f];
      }, ['data:image/png;base64,' + shot.toString('base64'), m.fg, m.rgb, m.a]);
      const ratio = (Math.max(B, L) + .05) / (Math.min(B, L) + .05);
      if (ratio < m.need) audit.lowContrast.push({ txt: m.txt, ratio: +ratio.toFixed(2), need: m.need, over: 'paper' });
    }
    const add = (k, a) => report[k].push(...a.map(x => tag ? { version: tag, ...x } : x));
    add('cards', audit.cards); add('smallText', audit.smallText); add('lowContrast', audit.lowContrast); add('smallTargets', audit.smallTargets);

    /* four shots of every card on screen: at rest, held down on its control, just after release, settled */
    const n = await p.locator(opt.sel).count();
    for (let i = 0; i < n; i++) {
      const c = p.locator(opt.sel).nth(i);
      if (!(await c.evaluate((e, VIS) => { eval(VIS); return vis(e); }, VIS))) continue;
      await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); const bb = await c.boundingBox(); if (!bb) continue;
      const tb = await c.evaluate((e, CTRL) => { const own = e.matches(CTRL) ? null : [...e.querySelectorAll(CTRL)].find(x => x.offsetWidth && !x.disabled); if (!own) return null; const r = own.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, opt.control || CTRL);
      if (opt.control && !tb && !await c.evaluate((el,s)=>el.matches(s),opt.control)) throw Error('No enabled '+opt.control+' in card '+i);
      const at = tb || { x: bb.x + bb.width * .62, y: bb.y + bb.height * .58 };
      const clip = { x: Math.max(0, bb.x - 8), y: Math.max(0, bb.y - 8), width: bb.width + 16, height: bb.height + 16 }, f = k => path.join(opt.out, `${pre}card${i}-${k}.png`);
      await p.mouse.move(5, 5); await p.waitForTimeout(150); await p.screenshot({ path: f('rest'), clip });
      await p.mouse.move(at.x, at.y); await p.mouse.down(); await p.waitForTimeout(180); await p.screenshot({ path: f('down'), clip });
      await p.mouse.up(); await p.waitForTimeout(320); await p.screenshot({ path: f('after'), clip });
      await p.mouse.move(5, 5); await p.waitForTimeout(1300); await p.screenshot({ path: f('settled'), clip });
      shots.push({ i, tag, w: clip.width, files: ['rest', 'down', 'after', 'settled'].map(f) });
    }
  }
  report.shots = shots.length;
  if (!report.cards.length) console.error(`runtest: no card matched "${opt.sel}". Give each widget the class "w" (the kit's card class) or pass --sel with your card's selector.`);

  if (opt.phone) {
    // Use fresh state. A desktop screenshot cannot reveal shrunken controls on a phone.
    const phone = await b.newPage({ viewport:{width:390,height:844}, isMobile:true,
      hasTouch:true, reducedMotion:'reduce', deviceScaleFactor:1 });
    phone.on('pageerror', e => errors.push('phone: ' + e.message));
    await phone.goto(target);
    await phone.evaluate(() => document.fonts.ready);
    report.phone = [];
    for (const width of [390,320]) {
      await phone.setViewportSize({width,height:width === 320 ? 640 : 844});
      for (const [i,version] of passes.entries()) {
        if (version) await phone.locator('#vs [role=radio]').nth(i).click();
        await phone.waitForTimeout(200);
        const result = await phone.evaluate(({sel,CTRL,width}) => {
          const cards = Array.from(document.querySelectorAll(sel));
          const nav = document.querySelector('#vs');
          const issues = [], small = [];
          if (document.documentElement.scrollWidth > width) issues.push('page exceeds device width');
          for (const [i,c] of cards.entries()) {
            if (!c.getClientRects().length) continue;
            c.scrollIntoView({block:'start',behavior:'instant'});
            const r = c.getBoundingClientRect();
            if (r.left < -.5 || r.right > width + .5) issues.push('card '+i+' exceeds device width');
            if (nav) {
              const n = nav.getBoundingClientRect();
              if (n.bottom > r.top + 1 && n.top < r.bottom && n.right > r.left && n.left < r.right)
                issues.push('level selector overlaps card '+i);
            }
            for (const el of c.querySelectorAll(CTRL)) {
              if (!el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
              const box = el.getBoundingClientRect();
              if (Math.min(box.height,box.width) >= 44) continue;
              // Count a transparent halo only where a real pointer hits the control.
              el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
              const t = el.getBoundingClientRect(), x = t.x+t.width/2, y = t.y+t.height/2;
              const hit = (x,y) => el.contains(document.elementFromPoint(x,y));
              if (hit(x-21.5,y) && hit(x+21.5,y) && hit(x,y-21.5) && hit(x,y+21.5)) continue;
              small.push({card:i, el:(el.getAttribute('aria-label')||el.textContent||el.tagName).trim().slice(0,30),
                w:Math.round(t.width), h:Math.round(t.height)});
            }
          }
          return {issues,small};
        },{sel:opt.sel,CTRL,width});
        report.phone.push({width,version,issues:result.issues,smallTargets:result.small.length});
        errors.push(...result.issues.map(msg => width+'px '+version+' '+msg));
        report.smallTargets.push(...result.small.map(item => ({width,version,...item})));
      }
      await phone.reload();
      await phone.evaluate(() => document.fonts.ready);
      await phone.screenshot({path:path.join(opt.out,width===390?'phone.png':'phone-320.png'),fullPage:true});
    }
    await phone.close();
  }
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); await p.waitForTimeout(800); await p.screenshot({ path: path.join(opt.out, 'reduced-motion.png'), fullPage: true });

  fs.writeFileSync(path.join(opt.out, 'report.json'), JSON.stringify(report, null, 2));

  /* the contact sheet, every picture at its real size */
  const img = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const rows = shots.map(s => `<div class=r><b>${s.tag ? s.tag + '<br>' : ''}card ${s.i}</b>${s.files.map((f, k) => `<figure><img src="${img(f)}" style="width:${Math.round(s.w)}px"><figcaption>${['at rest', 'held down', 'after release', 'settled'][k]}</figcaption></figure>`).join('')}</div>`).join('');
  let ref = '';
  if (opt.ref) { const dim = await lab.evaluate(async src => { const im = new Image(); im.src = src; await im.decode(); return im.width; }, img(opt.ref));
    ref = `<div class=r><b>original</b><figure><img src="${img(opt.ref)}" style="width:${Math.round(dim / opt.refScale)}px"><figcaption>the image you started from, at the same scale</figcaption></figure></div>`; }
  const flag = (t, a) => a.length ? `<li><b>${t}</b>: ${a.map(x => JSON.stringify(x)).join(', ')}</li>` : '';
  const nflags = errors.length + report.smallText.length + report.lowContrast.length + report.smallTargets.length;
  const sheet = `<!DOCTYPE html><meta charset=utf-8><style>body{margin:0;padding:24px;background:#E9E9EB;font:14px/1.4 system-ui,sans-serif;color:#222}.r{display:flex;gap:16px;align-items:flex-start;margin-bottom:18px}.r b{width:80px;flex:none;padding-top:8px}figure{margin:0}img{display:block;border-radius:6px}figcaption{font-size:12px;opacity:.6;margin-top:4px}ul{margin:0 0 20px;padding-left:18px}</style>
<h2 style="margin:0 0 12px">Visual run test</h2><ul>${flag('no cards', report.cards.length ? [] : [`nothing matched ${opt.sel}`])}${flag('errors', errors)}${flag('text under 11px', report.smallText)}${flag('low contrast', report.lowContrast)}${flag('targets under 44px', report.smallTargets)}${nflags || !report.cards.length ? '' : '<li>No errors, no small text, contrast passes (paper included), every target is 44 px or more.</li>'}</ul>${ref}${rows}`;
  const sp = await b.newPage({ viewport: { width: 1200, height: 800 } }); await sp.setContent(sheet); await sp.waitForTimeout(300);
  await sp.screenshot({ path: path.join(opt.out, 'sheet.png'), fullPage: true });
  console.log(JSON.stringify({ out: opt.out, versions: versions.length ? versions : undefined, errors: errors.length, smallText: report.smallText.length, lowContrast: report.lowContrast.length, smallTargets: report.smallTargets.length, cards: report.cards.length, shots: shots.length }));
  await b.close(); if (server) server.srv.close();
})();
