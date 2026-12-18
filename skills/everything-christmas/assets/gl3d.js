/* gl3d.js: the painted-3D option of the everything-christmas skill (see references/three.md).
   Use:  <div class="w fx" data-g3="kettle">...</div>   and   GL3D.R3.kettle = card => GL3D.stage(card, heroEl, { build(C) {...} })
   Twenty worked recipes follow the kit below (aq, dwn, spl, sav, met, dor, pod, plt, slp, rdg, qot, coc, inb, snw, pik, frs, flt, bud, pet, ktl):
   read them for technique; they only run on a card whose data-g3 names them.

   Originally: real three.js objects for the best twenty festive widgets.

   Each festive card's hero art (an SVG) is stood in for by a small lit 3D scene, drawn by the one shared
   WebGL context in shade.js into a canvas over the same box. The SVG stays in place, invisible, so every
   click and key still lands where it did; if WebGL is missing the SVG simply stays visible.

   Nothing here is plastic on purpose: every surface uses paint(), a standard material with a gouache
   finish laid over it in the shader: brush mottling fixed to the object, light gathered into soft bands
   like poster paint, a warm ink rim at the silhouette and a grain of paper. Light comes from a small
   painted room (a warm window, a fire glow, a cool pane) rather than a studio. Needs three.min.js,
   shade.js and craft.js. */
(function () {
  const S = window.Shade, T = S && S.T;
  if (!T) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const quiet = card => RM || card.classList.contains('vm-off');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b) => a + Math.random() * (b - a);
  let seed = 7; const srnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * ((seed - 1) / 2147483646); };

  document.head.insertAdjacentHTML('beforeend', '<style>.g3-hide{opacity:0!important;filter:none!important}.g3-c{z-index:0}</style>');

  /* ---------------- the painted finish ---------------- */
  const NOISE = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn3(p);p=p*2.07+11.7;a*=.5;}return s;}
`;
  const PAINT = `
  { vec3 c = gl_FragColor.rgb;
    float n = fb3(vOP * uBrush), n2 = vn3(vOP * uBrush * 5.3 + 3.1);
    c *= 1. + ((n - .5) * .9 + (n2 - .5) * .4) * uMott;
    float L = max(dot(c, vec3(.299, .587, .114)), 1e-4), f = L * 4.5;
    float q = (floor(f) + smoothstep(.22, .78, fract(f))) / 4.5;
    c *= mix(1., q / L, uPost);
    float fr = 1. - abs(dot(normalize(normal), normalize(vViewPosition)));
    c = mix(c, c * uInkC, smoothstep(.5, .97, fr) * uInk);
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .035;
    gl_FragColor.rgb = clamp(c, 0., 1.); }
`;
  const srgb = hex => { const c = new T.Color(hex); c.convertLinearToSRGB(); return c; };
  function paint(o = {}) {
    const M = o.physical ? T.MeshPhysicalMaterial : T.MeshStandardMaterial;
    const m = new M(Object.assign({ roughness: .66, metalness: 0, envMapIntensity: .85 }, o.mat || {}));
    const u = { uPost: { value: o.post ?? .5 }, uBrush: { value: o.brush ?? 2.2 }, uMott: { value: o.mott ?? .2 }, uInk: { value: o.ink ?? .4 }, uInkC: { value: srgb(o.inkc || '#5E3B28') } };
    m.userData.u = u;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'varying vec3 vOP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vOP = position;');
      sh.fragmentShader = 'varying vec3 vOP;\nuniform float uPost,uBrush,uMott,uInk;uniform vec3 uInkC;\n' + NOISE + sh.fragmentShader.replace('#include <dithering_fragment>', PAINT + '\n#include <dithering_fragment>');
    };
    m.customProgramCacheKey = () => 'paint' + (o.physical ? 'p' : 's');
    return m;
  }
  const GOLD = () => paint({ mat: { color: '#D9A441', metalness: 1, roughness: .34 }, post: .35, ink: .25, mott: .14, inkc: '#6B4A12' });
  const BRASS = () => paint({ mat: { color: '#C9953A', metalness: .9, roughness: .42 }, post: .35, ink: .3, mott: .2, inkc: '#5A3A10' });

  /* a canvas, painted by hand, as a texture */
  function ctex(w, h, draw, o = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = o.data ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = 4;
    if (o.wrap) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  let DOT = null; const dotTex = () => DOT || (DOT = ctex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }));
  /* a four-pointed glint with a soft heart, like light caught on foil */
  let TWK = null; const twinkleTex = () => TWK || (TWK = ctex(64, 64, (g, w) => { const c = w / 2; g.translate(c, c);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, c * .5); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-c, -c, w, w);
    g.fillStyle = '#fff'; for (const [a, l] of [[0, 1], [Math.PI / 2, 1], [Math.PI / 4, .5], [-Math.PI / 4, .5]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -c * .95 * l); g.quadraticCurveTo(c * .07, 0, 0, c * .95 * l); g.quadraticCurveTo(-c * .07, 0, 0, -c * .95 * l); g.fill(); g.restore(); } }));
  /* each widget's touch throws off something of its own: snow from the cold ones, coins from the money ones,
     notes from the musical ones, confetti from the ones that announce, warm puffs from the hot drinks */
  const tx = draw => { let t = null; return () => t || (t = ctex(64, 64, (g, w) => { g.translate(w / 2, w / 2); draw(g, w / 2); })); };
  const flakeTex = tx((g, c) => { g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 4.5; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -c * .9);
    g.moveTo(0, -c * .5); g.lineTo(c * .22, -c * .72); g.moveTo(0, -c * .5); g.lineTo(-c * .22, -c * .72); g.stroke(); g.restore(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, c * .14, 0, 7); g.fill(); });
  const coinTex = tx((g, c) => { const r = g.createRadialGradient(-c * .25, -c * .3, 0, 0, 0, c * .8); r.addColorStop(0, '#FFF6D0'); r.addColorStop(.45, '#F1C75A'); r.addColorStop(1, '#A86E1A'); g.fillStyle = r; g.beginPath(); g.ellipse(0, 0, c * .82, c * .62, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(110,64,10,.75)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, c * .62, c * .45, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(110,64,10,.8)'; g.font = `bold ${c * .62}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 0, 2); });
  const noteTex = tx((g, c) => { g.fillStyle = '#fff'; g.save(); g.rotate(-.35); g.beginPath(); g.ellipse(-c * .18, c * .45, c * .3, c * .21, 0, 0, 7); g.fill(); g.restore(); g.fillRect(c * .05, -c * .7, c * .11, c * 1.1);
    g.beginPath(); g.moveTo(c * .16, -c * .7); g.quadraticCurveTo(c * .7, -c * .45, c * .45, c * .05); g.quadraticCurveTo(c * .5, -c * .35, c * .16, -c * .4); g.fill(); });
  const confTex = tx((g, c) => { g.fillStyle = '#fff'; g.rotate(.5); g.beginPath(); g.roundRect(-c * .32, -c * .7, c * .64, c * 1.4, c * .12); g.fill(); });
  const puffTex = tx((g, c) => { const r = g.createRadialGradient(0, 0, 0, 0, 0, c); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.5, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, c, 0, 7); g.fill(); });
  const mallowTex = tx((g, c) => { g.rotate(.35); const r = g.createLinearGradient(-c * .5, -c * .5, c * .5, c * .5); r.addColorStop(0, '#FFFFFF'); r.addColorStop(1, '#EADBC8'); g.fillStyle = r; g.beginPath(); g.roundRect(-c * .5, -c * .5, c, c, c * .28); g.fill();
    g.strokeStyle = 'rgba(150,110,80,.45)'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-c * .18, -c * .2, c * .16, c * .08, -.6, 0, 7); g.fill(); });
  const T0 = { spread: 1, up: 1, g: 1.6, drag: 0, wob: 0, rate: 1.05, size: 1 };
  const TOUCH = {};
  TOUCH.glint = { ...T0, tex: () => twinkleTex(), pal: ['#E8A93A', '#F6D27A', '#C9362C', '#FFF4D6', '#D99A2B'] };
  const snow = { ...T0, tex: flakeTex, pal: ['#FFFFFF', '#CFE3F7', '#9FC3E8', '#FFFFFF', '#7FA8D8'], up: .7, g: -.2, drag: 1.4, wob: 1.6, rate: .7, size: .9 };
  const coins = { ...T0, tex: coinTex, pal: ['#FFFFFF', '#FFF1D0', '#FFE7B0'], up: 1.6, g: 6, rate: .95, size: .95 };
  const notes = { ...T0, tex: noteTex, pal: ['#F1C75A', '#E0574A', '#5FAF7A', '#FFF4D6'], spread: .6, up: .8, g: -.5, drag: .8, wob: 2.2, rate: .75, size: .95 };
  const conf = { ...T0, tex: confTex, pal: ['#C9362C', '#2E7D4F', '#F1C75A', '#FFF4D6', '#E07A5A'], up: 1.5, g: 4.2, drag: .9, wob: 2.6, rate: .85, size: .7 };
  const puff = { ...T0, tex: puffTex, pal: ['#E9C9A8', '#D9A97E', '#F2DCC4', '#C98E66'], spread: .45, up: .5, g: -1.2, drag: 1.2, wob: .8, rate: .8, size: 1.5 };
  for (const k of ['aq', 'snw']) TOUCH[k] = snow; TOUCH.frs = { ...snow, spread: 2.2, up: 1.6, drag: 1.8, rate: 1 }; for (const k of ['sav', 'bud', 'spl']) TOUCH[k] = coins; for (const k of ['met', 'slp', 'pod']) TOUCH[k] = notes;
  for (const k of ['pik', 'flt', 'inb']) TOUCH[k] = conf; TOUCH.coc = { ...T0, tex: mallowTex, pal: ['#FFFFFF', '#FFF0F2', '#FFFFFF', '#FFE6EA'], up: 1.4, g: 5, drag: .3, rate: .9, size: .8 };
  TOUCH.ktl = { ...TOUCH.glint, pal: ['#FFB347', '#FF7A3A', '#F6D27A', '#FFF4D6'], up: 1.3, g: .6, rate: 1.1 };
  let GLOW = null; const glowTex = () => GLOW || (GLOW = ctex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.2, 'rgba(255,255,255,.55)'); r.addColorStop(.5, 'rgba(255,255,255,.14)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }));
  const glow = (color, size, op = 1) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); m.scale.set(size, size, 1); return m; };
  /* a soft contact shadow, lying flat under an object */
  let SHD = null;
  const shadow = (w, d, op = .35) => { SHD = SHD || ctex(128, 128, (g, s) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(40,22,12,1)'); r.addColorStop(.55, 'rgba(40,22,12,.45)'); r.addColorStop(1, 'rgba(40,22,12,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: SHD, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; return m; };

  /* the room the objects stand in: it is what the gold and glass reflect */
  let ENV = null;
  function env() {
    if (ENV) return ENV; const R = S.renderer; if (!R) return null;
    const es = new T.Scene(), g = new T.SphereGeometry(10, 48, 24), pos = g.attributes.position, col = [];
    const top = new T.Color(1.12, 1.02, .9), hor = new T.Color(.62, .5, .42), flo = new T.Color(.16, .11, .09), c = new T.Color();
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 10; if (y > 0) c.copy(hor).lerp(top, Math.pow(y, .7)); else c.copy(hor).lerp(flo, Math.pow(-y, .6)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const panel = (w, h, x, y, z, cl) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: cl, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    panel(5, 3.4, -5, 6, 5, new T.Color(4.2, 3.9, 3.4));   /* the window the key light comes through */
    panel(3, 4, 7, 0, -2, new T.Color(3.2, 1.5, .6));       /* the fire */
    panel(4, 1.4, -3, -1, -8, new T.Color(.7, .9, 1.5));    /* a cold pane behind */
    panel(1.2, 1.2, 3, 7, 4, new T.Color(5, 4.6, 4));        /* a small hard catch-light */
    const pm = new T.PMREMGenerator(R); R.setScissorTest(false); ENV = pm.fromScene(es, .035).texture; R.setScissorTest(true); pm.dispose();
    return ENV;
  }

  /* a spring you can step: x follows to */
  const spring = (x = 0, k = 170, d = 13) => ({ x, v: 0, to: x, k, d, step(dt) { if (!dt) { this.x = this.to; this.v = 0; return; } const n = 3; for (let i = 0; i < n; i++) { const h = dt / n; this.v += (-(this.x - this.to) * this.k - this.v * this.d) * h; this.x += this.v * h; } return this.x; }, get busy() { return Math.abs(this.x - this.to) > .002 || Math.abs(this.v) > .004; } });

  /* ---------------- a stage: one 3D scene standing in for one element ---------------- */
  const PX = 10;   /* css pixels per scene unit */
  function stage(card, el, o) {
    if (!el || !S.ok) return null;
    const E = env(); if (!E) return null;
    const scene = new T.Scene(); scene.environment = E; scene.environmentIntensity = o.envI ?? 1;
    const hemi = new T.HemisphereLight(0xfff1de, 0x3a2a22, o.hemi ?? .55); scene.add(hemi);
    const key = new T.DirectionalLight(0xfff0dc, o.key ?? 2.1); key.position.set(-3, 5, 6); scene.add(key);
    const rim = new T.DirectionalLight(0xffc68c, o.rim ?? 1.3); rim.position.set(4, 2.5, -5); scene.add(rim);
    const cam = new T.PerspectiveCamera(o.fov || 24, 1, .1, 200);
    const root = new T.Group(); scene.add(root);
    const [px, py] = o.pad || [12, 12];
    const C = { T, root, scene, cam, key, rim, hemi, card, el, ptr: { x: 0, y: 0, h: 0 }, t: 0, dt: 0, quiet: () => quiet(card) };
    const api = o.build(C) || {};
    let b0 = null, cw = -1;
    /* the touch every 3D widget shares: a press sinks it a little, the release springs it back past rest,
       and a handful of gold glints lift off it and fade */
    const press = spring(0, 300, 15), GN = 20, gp = new Float32Array(GN * 3).fill(-999), gv = new Float32Array(GN * 3), ga = new Float32Array(GN);
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(gp, 3));
    const TK = TOUCH[card.dataset.g3k] || TOUCH.glint;
    const glints = new T.Points(gg, new T.PointsMaterial({ size: 1, map: TK.tex(), color: '#ffffff', vertexColors: true, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
    { const gc = new Float32Array(GN * 3), P = TK.pal.map(h => new T.Color(h)); for (let i = 0; i < GN; i++) P[i % P.length].toArray(gc, i * 3); gg.setAttribute('color', new T.BufferAttribute(gc, 3)); }
    glints.renderOrder = 9; scene.add(glints); let gLife = 0;
    const burst = () => { if (quiet(card) || !b0) return; const hw = b0[2] / 2 / PX, hh = b0[3] / 2 / PX, r = Math.min(hw, hh) * .85;
      for (let i = 0; i < GN; i++) { const a = rnd(0, Math.PI * 2), k = rnd(.55, 1.05); gp[i * 3] = Math.cos(a) * r * k; gp[i * 3 + 1] = Math.sin(a) * r * k * .8; gp[i * 3 + 2] = rnd(0, 1.5);
        gv[i * 3] = Math.cos(a) * rnd(.8, 2.2) * TK.spread; gv[i * 3 + 1] = Math.sin(a) * rnd(.6, 1.8) * TK.spread + rnd(1, 2.2) * TK.up; gv[i * 3 + 2] = rnd(-.3, .6); ga[i] = rnd(0, .25); }
      gLife = 1; gg.attributes.position.needsUpdate = true; };
    let down = false;
    card.addEventListener('pointerdown', () => { down = true; press.to = 1; C.poke && C.poke(1400); });
    const up = () => { if (!down) return; down = false; press.to = 0; press.v -= 4; burst(); C.poke && C.poke(1600); };
    card.addEventListener('pointerup', up); card.addEventListener('pointerleave', () => { if (down) { down = false; press.to = 0; } });
    card.addEventListener('keydown', e => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { press.v += 5; burst(); C.poke && C.poke(1600); } });
    const measure = () => { const cr = card.getBoundingClientRect(), er = el.getBoundingClientRect(); if (!cr.width || !er.width) return null; const s = card.clientWidth / cr.width; return [(er.left - cr.left) * s, (er.top - cr.top) * s, er.width * s, er.height * s]; };
    let top = el; while (top.parentNode && top.parentNode !== card) top = top.parentNode;
    const box = () => { if (!b0 || card.clientWidth !== cw) { const m = o.rect ? o.rect() : measure(); if (!m) return null; b0 = m; cw = card.clientWidth; } return [b0[0] - px, b0[1] - py, b0[2] + 2 * px, b0[3] + 2 * py]; };
    const sh = S.mount(card, {
      layers: [{ box, ss: o.ss || 1.3, before: o.before, after: o.before ? null : top, render: (R, lw, lh, U, dt) => {
        cam.aspect = lw / lh; const vh = lh / PX; cam.position.set(0, 0, vh / 2 / Math.tan(cam.fov * Math.PI / 360)); cam.near = cam.position.z * .3; cam.far = cam.position.z * 3; cam.updateProjectionMatrix();
        const cx = b0[0] + b0[2] / 2, cy = b0[1] + b0[3] / 2;
        C.ptr.x = clamp((U.uPtr.value.x - cx) / (card.clientWidth * .5), -1, 1); C.ptr.y = clamp((U.uPtr.value.y - cy) / (card.clientHeight * .5), -1, 1); C.ptr.h = U.uHover.value;
        C.dt = quiet(card) ? 0 : Math.min(dt, .05); C.t += C.dt;
        const tl = o.tilt ?? 1; root.rotation.y = (o.ry || 0) + C.ptr.x * C.ptr.h * .26 * tl; root.rotation.x = (o.rx || 0) + C.ptr.y * C.ptr.h * .16 * tl;
        key.position.set(-3 + C.ptr.x * C.ptr.h * 6, 5 - C.ptr.y * C.ptr.h * 3, 6);
        const pr = C.dt ? press.step(C.dt) : (press.step(0), press.x); root.scale.setScalar(1 - pr * .06); root.position.y = -pr * .12;
        if (gLife > 0 && C.dt) { gLife = Math.max(0, gLife - C.dt * TK.rate); for (let i = 0; i < GN; i++) { gv[i * 3 + 1] -= C.dt * TK.g; gv[i * 3] *= 1 - C.dt * TK.drag; gv[i * 3 + 1] *= 1 - C.dt * TK.drag; for (let j = 0; j < 3; j++) gp[i * 3 + j] += gv[i * 3 + j] * C.dt * (1 - ga[i]); gp[i * 3] += Math.sin(C.t * 5 + i * 1.7) * TK.wob * C.dt; }
          gg.attributes.position.needsUpdate = true; } glints.material.opacity = Math.min(1, gLife * 1.6) * .95; glints.visible = gLife > 0; glints.material.size = TK.size * (2.2 + 3.6 * Math.sin(Math.min(1, gLife) * Math.PI * .5 + .3)) * Math.tan(cam.fov * Math.PI / 360) * 4.5;
        if (api.update) api.update(C.dt, C.t, C);
        R.render(scene, cam);
      } }],
      live: () => !!(api.live && api.live()) || press.busy || gLife > 0,
      rest: [.5, .5]
    });
    if (!sh) return null;
    C.poke = ms => sh.poke(ms);
    for (const h of (o.hide || [el])) if (h) h.classList.add('g3-hide'); card.classList.add('g3-on');
    const cv = card.querySelector(':scope>canvas.sh-c:not(.g3-c)') ; if (cv) cv.classList.add('g3-c');
    return C;
  }
  /* each recipe runs once per festive card of its widget */
  const R3 = {};
  /* a card opts in with data-g3="<recipe name>"; its recipe is R3[name], and its touch is TOUCH[name] (or the gold glint) */
  const run = () => { for (const card of $$('[data-g3]')) { const k = card.dataset.g3; if (card.g3 || !R3[k]) continue; card.g3 = 1; card.dataset.g3k = k; try { R3[k](card); } catch (e) { console.warn('gl3d', k, e); } } };

  /* ---------------- shared makers ---------------- */
  /* a wreath of fir: a dark core, a few hundred needles swept one way round, and the odd tuft of a lighter green */
  function firRing(R0, r0, n, o = {}) {
    const g = new T.Group();
    const core = new T.Mesh(new T.TorusGeometry(R0, r0 * .85, 12, 64), paint({ mat: { color: '#183F2B', roughness: .9 }, post: .4, ink: .2 })); g.add(core);
    const ng = new T.ConeGeometry(r0 * .16, r0 * 1.25, 4); ng.translate(0, r0 * .62, 0);
    const mesh = new T.InstancedMesh(ng, paint({ mat: { color: '#ffffff', roughness: .72 }, post: .55, ink: .35, mott: .3, inkc: '#1E3020' }), n);
    const greens = ['#1F5A3C', '#2E6B45', '#3E7F52', '#24503A', '#4D8B58', '#2A6142', '#6A9E60'].map(h => new T.Color(h));
    const M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), p = new T.Vector3(), d = new T.Vector3(), s = new T.Vector3();
    for (let i = 0; i < n; i++) {
      const th = srnd(0, Math.PI * 2), ph = srnd(-.5, Math.PI + .5), cp = Math.cos(ph), sp = Math.sin(ph);
      const nx = cp * Math.cos(th), ny = cp * Math.sin(th), nz = sp, tx = -Math.sin(th), ty = Math.cos(th);
      p.set((R0 + r0 * .8 * cp) * Math.cos(th), (R0 + r0 * .8 * cp) * Math.sin(th), r0 * .8 * sp);
      d.set(nx * .6 + tx * .85 + srnd(-.3, .3), ny * .6 + ty * .85 + srnd(-.3, .3), nz * .6 + srnd(-.2, .3)).normalize();
      q.setFromUnitVectors(up, d); const k = srnd(.7, 1.25); s.set(k, k * srnd(.8, 1.2), k);
      M.compose(p, q, s); mesh.setMatrixAt(i, M); mesh.setColorAt(i, greens[(i * 7 + (i >> 3)) % greens.length]);
    }
    g.add(mesh); return g;
  }
  const berries = (pts, r, color = '#C9362C') => { const g = new T.Group(), m = paint({ physical: true, mat: { color, roughness: .32, clearcoat: .6, clearcoatRoughness: .3 }, post: .4, ink: .3, inkc: '#4A0E10' }), geo = new T.SphereGeometry(r, 16, 12); for (const p of pts) { const b = new T.Mesh(geo, m); b.position.set(...p); g.add(b); } return g; };
  function hollyLeaf(len, color = '#2E6B45') {
    const s = new T.Shape(), n = 5, w = len * .32; s.moveTo(0, 0);
    for (let i = 1; i <= n; i++) { const t = i / n, x = len * t, y = Math.sin(t * Math.PI) * w; s.quadraticCurveTo(x - len / n * .5, y * .55, x, y * (i % 2 ? 1.12 : .86)); }
    for (let i = n - 1; i >= 0; i--) { const t = i / n, x = len * t, y = -Math.sin(t * Math.PI) * w; s.quadraticCurveTo(x + len / n * .5, y * .55, x, y * (i % 2 ? 1.12 : .86)); }
    const g = new T.ExtrudeGeometry(s, { depth: len * .02, bevelEnabled: true, bevelSize: len * .02, bevelThickness: len * .02, bevelSegments: 2 });
    const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, pos.getZ(i) + Math.abs(y) / w * len * .1 - (x / len) * (x / len) * len * .12); }
    g.computeVertexNormals();
    return new T.Mesh(g, paint({ physical: true, mat: { color, roughness: .38, clearcoat: .7, clearcoatRoughness: .35 }, post: .45, ink: .35, inkc: '#16301E' }));
  }

  /* =====================================================================
     Air quality: a glass snow globe. Tap shakes it; poor air fogs the glass
     ===================================================================== */
  R3.aq = card => {
    const el = $('.glb', card); let flakes, pos, vel, rest, N = 120, fog = 0, wob = spring(0, 120, 7), wob2 = spring(0, 90, 6), stir = 0, fogM, glassM, rimM, interior;
    const C = stage(card, el, { pad: [10, 8], ry: 0, build: C => {
      const { root } = C, g = new T.Group(); root.add(g); C.g = g; g.position.y = .1;
      /* base: a turned red drum with a gold collar and a darker foot */
      const base = new T.Mesh(new T.CylinderGeometry(1.62, 2.08, 1.5, 64), paint({ mat: { color: '#B5362F', roughness: .55 }, post: .55, ink: .45, inkc: '#4A0E14' })); base.position.y = -2.35; g.add(base);
      const foot = new T.Mesh(new T.CylinderGeometry(2.1, 2.14, .24, 64), paint({ mat: { color: '#781B29', roughness: .6 } })); foot.position.y = -3.0; g.add(foot);
      const col = new T.Mesh(new T.TorusGeometry(1.66, .15, 14, 64), GOLD()); col.rotation.x = Math.PI / 2; col.position.y = -1.62; g.add(col);
      const band = new T.Mesh(new T.TorusGeometry(1.86, .045, 8, 64), GOLD()); band.rotation.x = Math.PI / 2; band.position.y = -2.15; g.add(band);
      const sh = shadow(5.4, 1.6, .3); sh.position.y = -3.12; g.add(sh);
      /* the night inside */
      const ig = new T.SphereGeometry(2.42, 40, 28), ip = ig.attributes.position, ic = [], c = new T.Color(), c1 = new T.Color('#4A64AE'), c2 = new T.Color('#141B44');
      for (let i = 0; i < ip.count; i++) { const t = clamp((ip.getY(i) / 2.42 * -.6 + ip.getX(i) / 2.42 * .5 + .6) * .8, 0, 1); c.copy(c1).lerp(c2, t); ic.push(c.r, c.g, c.b); }
      ig.setAttribute('color', new T.Float32BufferAttribute(ic, 3));
      interior = new T.Group(); interior.position.y = .5; g.add(interior);
      interior.add(new T.Mesh(ig, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
      /* a few stars on the back of the glass */
      const sg = new T.BufferGeometry(), sp = []; for (let i = 0; i < 26; i++) { const a = srnd(0, Math.PI * 2), y = srnd(-.1, 1); const r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 2.36, y * 2.36, -Math.abs(Math.sin(a) * r * 2.36)); }
      sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); interior.add(new T.Points(sg, new T.PointsMaterial({ size: .07, map: dotTex(), color: '#fff8e0', transparent: true, depthWrite: false, opacity: .8 })));
      /* the snowy ground: a bowl of snow and a soft mound on top */
      const snowM = paint({ mat: { color: '#F2F5FF', roughness: .9, emissive: '#9FB2E8', emissiveIntensity: .35 }, post: .55, ink: .3, inkc: '#8A9AC8', mott: .12 });
      const cap = new T.Mesh(new T.SphereGeometry(2.4, 48, 10, 0, Math.PI * 2, 2.25, Math.PI - 2.25), snowM); interior.add(cap);
      const mg = new T.CircleGeometry(1.86, 48, 0, Math.PI * 2); const mp = mg.attributes.position;
      mg.rotateX(-Math.PI / 2);
      for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), z = mp.getZ(i), r = Math.hypot(x, z) / 1.86; mp.setY(i, (1 - r * r) * (.22 + .1 * Math.sin(x * 2.3 + z * 1.7)) ); }
      mg.computeVertexNormals(); const mound = new T.Mesh(mg, snowM); mound.position.y = -1.5; interior.add(mound);
      /* the pine */
      const pine = new T.Group(); pine.position.set(.55, -1.3, -.3); interior.add(pine);
      const gm = paint({ mat: { color: '#2B6449', roughness: .7 }, post: .6, ink: .45, inkc: '#10261A', mott: .3 });
      [[1.0, .95, .55], [.78, .8, 1.05], [.55, .7, 1.5]].forEach(([r, h, y]) => { const cn = new T.Mesh(new T.ConeGeometry(r, h, 18), gm); cn.position.y = y; pine.add(cn); });
      const trunk = new T.Mesh(new T.CylinderGeometry(.1, .12, .4, 8), paint({ mat: { color: '#6B4226' } })); trunk.position.y = .1; pine.add(trunk);
      const star = new T.Mesh(new T.OctahedronGeometry(.16, 0), new T.MeshStandardMaterial({ color: '#FFD45E', emissive: '#FFB830', emissiveIntensity: 1.6, roughness: .3 })); star.position.y = 1.95; star.scale.set(1, 1.3, .5); pine.add(star); C.star = star;
      const sg2 = glow('#FFD27A', .9, .8); sg2.position.y = 1.95; pine.add(sg2); C.sg = sg2;
      pine.add(berries([[.35, .55, .55], [-.3, .9, .45], [.2, 1.25, .35], [-.15, .4, .7]], .07, '#D8584B'));
      pine.add(berries([[-.42, .5, .45], [.3, 1.0, .35], [0, 1.45, .3]], .065, '#E2B04A'));
      /* the cottage */
      const hs = new T.Group(); hs.position.set(-.95, -1.18, .15); hs.rotation.y = .45; interior.add(hs);
      const wall = new T.Mesh(new T.BoxGeometry(.9, .62, .65), paint({ mat: { color: '#F1E6CB' }, ink: .5 })); wall.position.y = .31; hs.add(wall);
      const rf = new T.CylinderGeometry(.56, .56, .8, 3, 1); rf.rotateZ(Math.PI / 2); rf.rotateX(Math.PI / 6 + Math.PI); const roof = new T.Mesh(rf, paint({ mat: { color: '#A52D2A' }, ink: .5 })); roof.position.y = .78; roof.scale.set(1.12, .62, 1); hs.add(roof);
      const rs = new T.Mesh(new T.CylinderGeometry(.5, .5, .84, 3, 1, false, 0, Math.PI * 2), snowM); rs.geometry.rotateZ(Math.PI / 2); rs.geometry.rotateX(Math.PI / 6 + Math.PI); rs.position.y = .86; rs.scale.set(1.08, .4, .9); hs.add(rs);
      const win = new T.Mesh(new T.PlaneGeometry(.22, .22), new T.MeshBasicMaterial({ color: '#FFD45E', toneMapped: false })); win.position.set(-.18, .32, .331); hs.add(win);
      const wg = glow('#FFC45E', .7, .55); wg.position.set(-.18, .32, .4); hs.add(wg);
      /* falling snow, simulated */
      const fg = new T.BufferGeometry(); pos = new Float32Array(N * 3); vel = new Float32Array(N * 3); rest = new Uint8Array(N);
      for (let i = 0; i < N; i++) { const a = rnd(0, 6.28), r = Math.sqrt(rnd(0, 1)) * 1.9, y = rnd(-.6, 2.1); pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * r; }
      fg.setAttribute('position', new T.BufferAttribute(pos, 3));
      flakes = new T.Points(fg, new T.PointsMaterial({ size: .17, map: dotTex(), color: '#ffffff', transparent: true, depthWrite: false })); interior.add(flakes);
      /* fog on the inside of the glass, then the glass itself, then a bright fresnel rim */
      fogM = new T.MeshBasicMaterial({ color: '#C9CEDC', transparent: true, opacity: 0, depthWrite: false });
      const fs = new T.Mesh(new T.SphereGeometry(2.46, 48, 32), fogM); fs.renderOrder = 2; interior.add(fs);
      glassM = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, metalness: 0, transparent: true, opacity: .16, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 2.2, depthWrite: false });
      const gl = new T.Mesh(new T.SphereGeometry(2.5, 64, 48), glassM); gl.renderOrder = 3; interior.add(gl);
      rimM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uF: { value: 0 } }, vertexShader: 'varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
        fragmentShader: 'uniform float uF;varying vec3 vN,vV;void main(){float f=1.-max(dot(vN,vV),0.);float a=pow(f,3.2)*.75+pow(f,9.)*.4;vec3 c=mix(vec3(.82,.88,1.),vec3(1.),f);gl_FragColor=vec4(c,a*(1.-uF*.4));}' });
      const rm = new T.Mesh(new T.SphereGeometry(2.51, 64, 48), rimM); rm.renderOrder = 4; interior.add(rm);
      return {
        live: () => stir > .01 || wob.busy || wob2.busy || C.ptr.h > .01,
        update(dt, t) {
          fog = mix(fog, parseFloat(card.style.getPropertyValue('--fog')) || 0, Math.min(1, dt * 3 || 1));
          fogM.opacity = fog * .85; glassM.roughness = .05 + fog * .4; rimM.uniforms.uF.value = fog;
          wob.step(dt); wob2.step(dt); g.rotation.z = wob.x * .22; g.rotation.x = wob2.x * .1;
          star.rotation.y = t * .8; C.sg.material.opacity = .55 + .3 * Math.sin(t * 2.3);
          /* the snow: a swirl that dies away, gravity, the glass wall, and the ground it settles on */
          stir *= Math.pow(.35, dt); let moving = 0;
          for (let i = 0; i < N; i++) {
            if (rest[i] && stir < .25) continue; const j = i * 3; rest[i] = 0;
            let x = pos[j], y = pos[j + 1], z = pos[j + 2];
            vel[j] += (-z * 1.6 * stir + Math.sin(t * 1.7 + i) * .05) * dt; vel[j + 2] += (x * 1.6 * stir + Math.cos(t * 1.3 + i * .7) * .05) * dt;
            vel[j + 1] += (-.55 + stir * 1.4 * Math.sin(t * 3 + i)) * dt;
            const dr = Math.pow(.25, dt); vel[j] *= dr; vel[j + 1] *= dr; vel[j + 2] *= dr;
            vel[j + 1] = Math.max(vel[j + 1], -.42 - stir);
            x += vel[j] * dt; y += vel[j + 1] * dt; z += vel[j + 2] * dt;
            const d = Math.hypot(x, y, z); if (d > 2.3) { x *= 2.3 / d; y *= 2.3 / d; z *= 2.3 / d; }
            const r = Math.hypot(x, z) / 1.86, floor = -1.5 + (r < 1 ? (1 - r * r) * (.22 + .1 * Math.sin(x * 2.3 + z * 1.7)) : 0) + .04;
            if (y < floor) { y = floor; if (stir < .2) { rest[i] = 1; vel[j] = vel[j + 1] = vel[j + 2] = 0; } else vel[j + 1] = Math.abs(vel[j + 1]) * .3; }
            pos[j] = x; pos[j + 1] = y; pos[j + 2] = z; moving++;
          }
          flakes.geometry.attributes.position.needsUpdate = true; C.moving = moving;
        }
      };
    } });
    if (!C) return;
    const shake = () => { stir = 1; for (let i = 0; i < N; i++) { rest[i] = 0; vel[i * 3] += rnd(-1, 1) * 1.6; vel[i * 3 + 1] += rnd(.6, 2.4); vel[i * 3 + 2] += rnd(-1, 1) * 1.6; } wob.v = (Math.random() < .5 ? -1 : 1) * 6; wob2.v = 3; C.poke(5200); };
    card.addEventListener('click', shake); card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') shake(); });
    /* on first sight, the last of the snow is still settling */
    stir = .35; C.poke(4200);
    const live = () => stir > .01 || C.moving; const poke = setInterval(() => { if (stir > .01) C.poke(300); else clearInterval(poke); }, 500);
  };

  /* =====================================================================
     Download: a paper chain; each tenth of the file is one more link coloured in
     ===================================================================== */
  R3.dwn = card => {
    const el = $('.dwn-b', card), N = 10, COLS = ['#C9362C', '#2E7D4F', '#D9A441', '#2F5FA8'].map(h => new T.Color(h)), PAPER = new T.Color('#EEE8DC');
    const links = [], fill = new Float32Array(N), pop = [...Array(N)].map(() => spring(0, 190, 11)); let p = 0, wave = 0, doneWave = spring(0, 60, 9), was = 0;
    const C = stage(card, el, { pad: [22, 16], tilt: .5, build: C => {
      const chain = new T.Group(); chain.rotation.x = .26; C.root.add(chain);
      /* the paper: a folded edge either side and a little fibre */
      const tex = ctex(256, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, 5, w, 2); g.fillRect(0, h - 7, w, 2); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 8, w, 1); g.fillRect(0, h - 5, w, 1);
        for (let i = 0; i < 380; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${rnd(.03, .09)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 9), 1); } }, { wrap: true });
      const geo = new T.CylinderGeometry(.8, .8, .62, 56, 1, true); geo.rotateX(Math.PI / 2);
      for (let i = 0; i < N; i++) {
        const m = paint({ mat: { color: PAPER.clone(), map: tex, roughness: .78, side: T.DoubleSide }, post: .5, ink: .35, mott: .28, brush: 3 });
        const l = new T.Mesh(geo, m), pv = new T.Group(); pv.position.x = (i - (N - 1) / 2) * 3.32; pv.add(l); l.scale.set(2.35, 1.05, 1);
        if (i % 2) l.rotation.x = 1.05; l.rotation.z = srnd(-.06, .06); chain.add(pv); links.push({ l, pv, m });
      }
      return {
        live: () => wave > .01 || doneWave.busy || pop.some(s => s.busy),
        update(dt, t) {
          const target = clamp(+el.getAttribute('aria-valuenow') || 0, 0, 100) / 10, on = /MB\/s/.test(($('.hd span:last-child', card) || {}).textContent || '');
          wave = mix(wave, on ? 1 : 0, Math.min(1, dt * 2 || 1)); doneWave.to = card.classList.contains('done') ? 1 : 0; doneWave.step(dt);
          for (let i = 0; i < N; i++) {
            const f = clamp(target - i, 0, 1); if (f >= 1 && fill[i] < 1 && t > .2) pop[i].v = 7; fill[i] = f;
            const k = pop[i].step(dt), L = links[i], c = L.m.color;
            c.copy(PAPER).lerp(COLS[i % 4], f < 1 ? f * .55 : 1);
            const sway = Math.sin(t * 2.4 - i * .7) * .14 * wave + Math.sin(t * 3 - i * .9) * .25 * doneWave.x;
            L.pv.position.y = sway - Math.sin((i + .5) / N * Math.PI) * .25; L.pv.rotation.x = Math.sin(t * 1.9 - i * .8) * .12 * wave + k * .5; L.pv.scale.setScalar(1 + k * .14);
          }
        }
      };
    } });
    if (C) { const go = $('.dwn-go', card); new MutationObserver(() => C.poke(1400)).observe(el, { attributes: true, attributeFilter: ['aria-valuenow'] }); if (go) go.addEventListener('click', () => C.poke(1500)); }
  };

  /* =====================================================================
     Split the bill: a Christmas pudding on a gold-rimmed plate, cut into one slice a head
     ===================================================================== */
  R3.spl = card => {
    const el = $('.spl-g', card); let n = 0, wedges = null, gap = spring(.06, 120, 9), lift = [], PM, CM, cutTex;
    const C = stage(card, el, { pad: [10, 18], rx: .68, tilt: .7, build: C => {
      const { root } = C; const g = new T.Group(); g.position.y = -.75; root.add(g);
      /* the plate: bone china, a gold line round the rim */
      const pts = [[0, 0], [3.1, 0], [3.4, .06], [4.25, .34], [4.75, .46], [4.86, .42], [4.7, .3], [4.0, .14], [3.3, -.08], [0, -.1]].map(([x, y]) => new T.Vector2(x, y));
      const plate = new T.Mesh(new T.LatheGeometry(pts, 96), paint({ physical: true, mat: { color: '#F8F2E4', roughness: .28, clearcoat: .8, clearcoatRoughness: .2 }, post: .4, ink: .25, inkc: '#A08A6A', mott: .08 })); g.add(plate);
      const rim = new T.Mesh(new T.TorusGeometry(4.76, .055, 8, 128), GOLD()); rim.rotation.x = Math.PI / 2; rim.position.y = .45; g.add(rim);
      const rim2 = new T.Mesh(new T.TorusGeometry(3.45, .03, 6, 128), GOLD()); rim2.rotation.x = Math.PI / 2; rim2.position.y = .08; g.add(rim2);
      PM = paint({ mat: { vertexColors: true, roughness: .62 }, post: .5, ink: .45, inkc: '#2A0E06', mott: .32, brush: 3 });
      cutTex = ctex(128, 128, (x, w, h) => { x.fillStyle = '#5A2C18'; x.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { const k = Math.random(); x.fillStyle = k < .45 ? '#2E120A' : k < .7 ? '#7A3A1E' : k < .82 ? '#B5362F' : k < .9 ? '#D9A441' : '#3E1A0E'; x.beginPath(); x.ellipse(rnd(0, w), rnd(0, h), rnd(1.5, 4.5), rnd(1, 3), rnd(0, 3), 0, 7); x.fill(); } });
      CM = paint({ mat: { map: cutTex, roughness: .7, side: T.DoubleSide }, post: .45, ink: .2, mott: .2, brush: 6 });
      C.pud = new T.Group(); C.pud.position.y = .08; g.add(C.pud);
      /* holly on top: two glossy leaves and three berries */
      const top = new T.Group(); top.position.y = 2.78; C.top = top; g.add(top);
      const l1 = hollyLeaf(1.5); l1.rotation.set(-1.25, 0, .35); l1.position.set(.05, .05, 0); top.add(l1);
      const l2 = hollyLeaf(1.4, '#3A7A50'); l2.rotation.set(-1.3, 0, Math.PI - .45); l2.position.set(-.05, .05, .05); top.add(l2);
      top.add(berries([[0, .2, .1], [.22, .17, -.08], [-.2, .16, -.1]], .17));
      const sh = shadow(7.6, 7.6, .22); sh.position.y = .1; g.add(sh);
      return {
        live: () => gap.busy || lift.some(s => s.busy),
        update(dt) {
          const want = parseInt(($('.spl-n', card) || {}).textContent) || 4; if (want !== n) { build(want); }
          gap.step(dt);
          const pa = Math.atan2(C.ptr.y, C.ptr.x), hov = C.ptr.h > .3 && Math.hypot(C.ptr.x, C.ptr.y) < .6;
          wedges.forEach((w, i) => { const mid = w.mid, s = lift[i];
            let dA = Math.atan2(Math.sin(pa - (Math.PI - mid)), Math.cos(pa - (Math.PI - mid))); s.to = hov && Math.abs(dA) < Math.PI / n ? 1 : 0; s.step(dt);
            const o = gap.x + s.x * .25; w.g.position.set(-Math.cos(mid) * o, s.x * .22, Math.sin(mid) * o); });
        }
      };
    } });
    if (!C) return;
    /* one wedge of pudding: the domed outside, custard poured over the top and running down, the two cut faces */
    function build(k) {
      if (wedges) for (const w of wedges) C.pud.remove(w.g);
      n = k; wedges = []; lift = []; const r = 2.95, sy = .92, step = Math.PI * 2 / k, c = new T.Color(), cu = new T.Color('#F7E2A4'), cu2 = new T.Color('#E2B65E'), pb = new T.Color('#4A1C10'), pb2 = new T.Color('#24100A');
      for (let i = 0; i < k; i++) {
        const a0 = i * step, g = new T.Group(), dome = new T.SphereGeometry(r, Math.max(8, Math.round(48 / k)), 22, a0, step, 0, Math.PI / 2), p = dome.attributes.position, cols = [];
        for (let j = 0; j < p.count; j++) {
          const x = p.getX(j), y = p.getY(j), z = p.getZ(j), ang = Math.atan2(z, -x), h = y / r;
          const drip = .74 - .13 * Math.pow(Math.max(0, Math.sin(ang * 6 + 1.3)), 6) - .1 * Math.pow(Math.max(0, Math.sin(ang * 11 + 4)), 10) - .05 * Math.sin(ang * 3);
          const bump = (Math.sin(x * 5.1 + z * 3.7) * Math.sin(z * 4.3 - y * 2.9)) * .035 * (h < drip ? 1 : .3);
          const len = Math.hypot(x, y, z) || 1; p.setXYZ(j, x * (1 + bump / len * 3), y * sy + (h > drip ? .06 * Math.min(1, (h - drip) * 8) : 0), z * (1 + bump / len * 3));
          if (h > drip) c.copy(cu).lerp(cu2, clamp((drip + .12 - h) * 5, 0, 1) * .5); else c.copy(pb).lerp(pb2, (Math.sin(x * 13 + z * 9) * .5 + .5) * .5);
          cols.push(c.r, c.g, c.b);
        }
        dome.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); dome.computeVertexNormals();
        g.add(new T.Mesh(dome, PM));
        for (const [a, flip] of [[a0, 1], [a0 + step, -1]]) {
          const f = new T.CircleGeometry(r * .995, 12, 0, Math.PI / 2); f.scale(1, sy, 1); const m = new T.Mesh(f, CM); m.rotation.y = Math.PI + a; if (flip < 0) m.scale.z = -1; g.add(m);
        }
        const mid = a0 + step / 2; C.pud.add(g); wedges.push({ g, mid }); lift.push(spring(0, 160, 14));
      }
      gap.x = n > 0 ? .55 : .06; gap.v = 0; gap.to = .07; C.poke(1800);
    }
  };

  /* =====================================================================
     Trip fund: a fir wreath; each tenth saved lights a bulb, and the goal ties the bow
     ===================================================================== */
  R3.sav = card => {
    const el = $('.wr', card); const bulbs = [], pops = [...Array(10)].map(() => spring(0, 200, 10)); let bow, bowS = spring(0, 150, 10), was = -1;
    const C = stage(card, el, { pad: [10, 10], before: $('.pct', card), tilt: .8, build: C => {
      const g = new T.Group(); g.position.y = .05; C.root.add(g); seed = 11;
      const W = firRing(2.72, .62, 340); g.add(W);
      const sp = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; for (const [dx, dy] of [[0, 0], [.2, .14], [-.12, .2]]) sp.push([Math.cos(a) * 2.72 + dx, Math.sin(a) * 2.72 + dy, .58]); }
      g.add(berries(sp, .14));
      /* ten bulbs round the front of the ring */
      const cols = ['#FFD27A', '#FF6B5A', '#7FE0A0', '#FFD27A', '#FF9A5A'];
      for (let i = 0; i < 10; i++) { const a = Math.PI / 2 - (i + .5) / 10 * Math.PI * 2, x = Math.cos(a) * 3.05, y = Math.sin(a) * 3.05, col = new T.Color(cols[i % 5]);
        const m = new T.MeshStandardMaterial({ color: '#3a2a22', emissive: col, emissiveIntensity: 0, roughness: .25, metalness: 0 }), b = new T.Mesh(new T.SphereGeometry(.19, 16, 12), m); b.scale.set(1, 1.25, 1); b.position.set(x, y, .55);
        const cap = new T.Mesh(new T.CylinderGeometry(.08, .08, .1, 8), GOLD()); cap.position.y = .24; b.add(cap); b.rotation.z = a - Math.PI / 2;
        const gl = glow(col, 1.25, 0); gl.position.set(x, y, .7); g.add(b, gl); bulbs.push({ b, m, gl, col }); }
      /* the bow: two loops, a knot, two tails */
      bow = new T.Group(); bow.position.set(0, 3.0, .7); g.add(bow);
      const rib = paint({ physical: true, mat: { color: '#B5362F', roughness: .4, sheen: 1, sheenColor: new T.Color('#FF9A8A'), sheenRoughness: .4 }, post: .5, ink: .45, inkc: '#3A0A0E' });
      for (const s of [1, -1]) { const lp = new T.Mesh(new T.TorusGeometry(.5, .17, 10, 32), rib); lp.scale.set(1.15, .7, .5); lp.position.set(s * .56, .12, 0); lp.rotation.z = s * .35; bow.add(lp);
        const tl = new T.Mesh(new T.BoxGeometry(.3, 1.1, .06), rib); tl.position.set(s * .3, -.55, 0); tl.rotation.z = s * .35; bow.add(tl); }
      const kn = new T.Mesh(new T.SphereGeometry(.22, 16, 12), rib); kn.scale.set(1, .9, .7); bow.add(kn);
      bow.scale.setScalar(.001);
      return {
        live: () => bowS.busy || pops.some(s => s.busy),
        update(dt, t) {
          const on = $$('.wr .by.on', card).length; let k = 0;
          for (let i = 0; i < 10; i++) { const B = bulbs[i], lit = i < on; if (lit && B.m.emissiveIntensity < .5 && t > .2) pops[i].v = 9;
            const fl = lit ? 2.2 + .35 * Math.sin(t * 3.1 + i * 1.7) : 0; B.m.emissiveIntensity = mix(B.m.emissiveIntensity, fl, Math.min(1, dt * 8 || 1)); B.m.color.set(lit ? '#ffffff' : '#3a2a22');
            B.gl.material.opacity = B.m.emissiveIntensity / 2.6 * .8; const s = 1 + pops[i].step(dt) * .25; B.b.scale.set(s, s * 1.25, s); }
          bowS.to = card.classList.contains('goal') ? 1 : 0; const b = bowS.step(dt); bow.scale.setScalar(Math.max(.001, b)); bow.rotation.z = (1 - Math.min(1, b)) * .6;
          g.rotation.z = Math.sin(t * .7) * .02;
        }
      };
    } });
    if (C) new MutationObserver(() => C.poke(1600)).observe(card, { attributes: true, attributeFilter: ['class', 'style'] });
  };

  /* =====================================================================
     Metronome: a toy drum; the sticks really strike, and the skin gives
     ===================================================================== */
  R3.met = card => {
    const el = $('.met-p', card); let skin, skinP, sticks = [], hits = [spring(0, 260, 16), spring(0, 260, 16)], dip = spring(0, 300, 9), studs = [], beatN = 0, lastK = -1, tass;
    const C = stage(card, el, { pad: [10, 8], rx: .38, tilt: .8, build: C => {
      const g = new T.Group(); g.position.y = -.55; C.root.add(g);
      const body = ctex(512, 128, (x, w, h) => { x.fillStyle = '#B5362F'; x.fillRect(0, 0, w, h);
        const n = 10, s = w / n; x.fillStyle = '#2B6449'; for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(i * s, 10); x.lineTo(i * s + s / 2, h - 12); x.lineTo(i * s + s, 10); x.closePath(); x.fill(); }
        x.strokeStyle = '#F4E7C6'; x.lineWidth = 5; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= n; i++) { x.lineTo(i * s, 14); if (i < n) x.lineTo(i * s + s / 2, h - 16); } x.stroke();
        x.fillStyle = '#E2B04A'; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(i * s + s / 2, 24, 4, 0, 7); x.fill(); } }, { wrap: true });
      const bm = paint({ mat: { map: body, roughness: .55 }, post: .5, ink: .45, inkc: '#3A0A0E', mott: .22 });
      const cyl = new T.Mesh(new T.CylinderGeometry(2.36, 2.36, 2.2, 72, 1, true), bm); g.add(cyl);
      const bot = new T.Mesh(new T.CircleGeometry(2.36, 48), bm); bot.rotation.x = Math.PI / 2; bot.position.y = -1.1; g.add(bot);
      for (const y of [1.1, -1.1]) { const h = new T.Mesh(new T.TorusGeometry(2.44, .17, 14, 80), GOLD()); h.rotation.x = Math.PI / 2; h.position.y = y; g.add(h); }
      /* the skin: a disc of rings, so it can be pressed in where the stick lands */
      const sg = new T.RingGeometry(0, 2.36, 64, 10); sg.rotateX(-Math.PI / 2); skinP = sg.attributes.position.array.slice();
      const st = ctex(256, 256, (x, w) => { x.fillStyle = '#F1E6CB'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(150,120,70,.35)'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, w / 2, w * .36, 0, 7); x.stroke(); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(120,90,50,${rnd(.02, .07)})`; x.fillRect(rnd(0, w), rnd(0, w), rnd(1, 4), 1); } });
      { const p = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 4.72 + .5, p.getZ(i) / 4.72 + .5); }
      skin = new T.Mesh(sg, paint({ mat: { map: st, roughness: .8 }, post: .45, ink: .2, mott: .12 })); skin.position.y = 1.12; g.add(skin);
      /* four studs on the lower hoop count the bar */
      for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 - .9 + i * .6, m = new T.MeshStandardMaterial({ color: '#E2B04A', metalness: 1, roughness: .3, emissive: '#FFC94A', emissiveIntensity: 0 }), s = new T.Mesh(new T.SphereGeometry(.17, 14, 10), m);
        s.position.set(Math.cos(a) * 2.5, -1.1, -Math.sin(a) * 2.5); g.add(s); const gl = glow('#FFD27A', .9, 0); gl.position.copy(s.position); gl.position.z += .2; g.add(gl); studs.push({ m, gl }); }
      /* a gold tassel hanging off the side */
      tass = new T.Group(); tass.position.set(2.45, -.9, .6); g.add(tass);
      const cord = new T.Mesh(new T.CylinderGeometry(.03, .03, .5, 6), GOLD()); cord.position.y = -.25; tass.add(cord);
      const tb = new T.Mesh(new T.ConeGeometry(.2, .6, 12), paint({ mat: { color: '#D9A441', roughness: .7 }, mott: .5, brush: 9 })); tb.position.y = -.7; tass.add(tb);
      /* the sticks pivot at the player's hands */
      const wood = paint({ mat: { color: '#E9D9A6', roughness: .6 }, post: .45, ink: .35 }), tipM = paint({ mat: { color: '#D9C08A', roughness: .55 } });
      for (const s of [1, -1]) { const pv = new T.Group(); pv.position.set(-3.5 * s, 2.0, .9); pv.scale.x = s; g.add(pv);
        const rod = new T.Mesh(new T.CylinderGeometry(.06, .09, 3.0, 10), wood); rod.rotation.z = -Math.PI / 2; rod.position.x = 1.5; pv.add(rod);
        const tip = new T.Mesh(new T.SphereGeometry(.17, 14, 10), tipM); tip.position.x = 3.0; pv.add(tip); sticks.push(pv); }
      return {
        live: () => hits.some(h => h.busy) || dip.busy,
        update(dt, t) {
          hits.forEach((h, i) => { h.step(dt); sticks[i].rotation.z = mix(.14, -.27, clamp(h.x, -.3, 1.1)); sticks[i].rotation.y = i ? -.25 : .25; });
          const d = dip.step(dt), a = skin.geometry.attributes.position, side = beatN % 2 ? 1 : -1;
          for (let i = 0; i < a.count; i++) { const x = skinP[i * 3], z = skinP[i * 3 + 2], r2 = (x * x + z * z) / 5.57, hx = x + side * .75, near = Math.exp(-(hx * hx + (z - .5) * (z - .5)) * .5);
            a.setY(i, -d * (1 - r2) * (.55 + .45 * near)); }
          a.needsUpdate = true; skin.geometry.computeVertexNormals();
          studs.forEach((s, i) => { const on = i === lastK ? 1 : 0; s.m.emissiveIntensity = mix(s.m.emissiveIntensity, on * 2.2, Math.min(1, dt * 12 || 1)); s.gl.material.opacity = s.m.emissiveIntensity / 2.2 * .7; });
          tass.rotation.z = Math.sin(t * 2.2) * .05 * C.ptr.h + (C.tz || 0); C.tz = (C.tz || 0) * Math.pow(.2, dt);
        }
      };
    } });
    if (!C) return;
    hits.forEach(h => { h.x = 0; });
    const dots = $$('.met-b', card);
    new MutationObserver(() => { const k = dots.findIndex(d => d.classList.contains('on')); if (k < 0) { lastK = -1; C.poke(600); return; } if (k === lastK && beatN) return;
      lastK = k; const side = beatN % 2; beatN++; const h = hits[side]; h.x = 0; h.v = 0; h.to = 0;
      /* down to the skin, then the bounce back */
      h.v = k === 0 ? 34 : 26; dip.v = k === 0 ? 5.5 : 3.6; if (k === 0) C.tz = .5; C.poke(700); }).observe(card, { subtree: true, attributes: true, attributeFilter: ['class'] });
  };

  /* =====================================================================
     Front door: a painted door in a snowy frame; unlocking swings it in on a warm room
     ===================================================================== */
  R3.dor = card => {
    const el = $('.dor-s', card); let hinge, open = spring(0, 70, 10), inside, lamp, spill, room;
    const C = stage(card, el, { pad: [12, 8], tilt: .7, ry: -.18, build: C => {
      const g = new T.Group(); C.root.add(g); g.position.y = -.1;
      const cream = paint({ mat: { color: '#EFE3CC', roughness: .7 }, post: .55, ink: .45 }), snow = paint({ mat: { color: '#F6F8FF', roughness: .9 }, post: .55, ink: .3, inkc: '#7F92C0', mott: .12 });
      const jl = new T.Mesh(new T.BoxGeometry(.42, 7.7, .6), cream); jl.position.set(-2.25, -.25, 0); const jr = jl.clone(); jr.position.x = 2.25; const hd = new T.Mesh(new T.BoxGeometry(5.0, .5, .7), cream); hd.position.set(0, 3.6, 0); g.add(jl, jr, hd);
      const ped = new T.Mesh(new T.BoxGeometry(5.6, .14, .9), cream); ped.position.set(0, 3.9, .05); g.add(ped);
      /* a cushion of snow on the hood, a few lumps and two drips */
      const sp = new T.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI * .55); const s1 = new T.Mesh(sp, snow); s1.scale.set(2.95, .7, .62); s1.position.set(0, 3.86, .06); g.add(s1);
      for (const [x, s] of [[-1.7, .45], [1.4, .5], [.3, .38]]) { const l = new T.Mesh(new T.SphereGeometry(s, 16, 10), snow); l.scale.y = .7; l.position.set(x, 4.1, .1); g.add(l); }
      for (const [x, h] of [[-1.2, .45], [1.9, .3]]) { const d = new T.Mesh(new T.CapsuleGeometry(.1, h, 4, 8), snow); d.position.set(x, 3.75 - h / 2, .42); g.add(d); }
      /* the room behind: dark until the door opens */
      room = new T.MeshBasicMaterial({ color: '#1E120C', toneMapped: false }); inside = new T.Mesh(new T.PlaneGeometry(4.1, 7.2), room); inside.position.set(0, -.25, -.4); g.add(inside);
      lamp = new T.PointLight('#FFB65C', 0, 9, 1.6); lamp.position.set(.4, 0, -.2); g.add(lamp);
      spill = glow('#FFB860', 6, 0); spill.position.set(.5, -.4, -.1); g.add(spill);
      /* the door, hung on the left */
      hinge = new T.Group(); hinge.position.set(-2.04, -.25, .02); g.add(hinge);
      const red = paint({ mat: { color: '#B42A22', roughness: .5 }, post: .55, ink: .5, inkc: '#3A0808', mott: .25 }), red2 = paint({ mat: { color: '#9E2018', roughness: .5 }, post: .55, ink: .5, inkc: '#3A0808' });
      const door = new T.Mesh(new T.BoxGeometry(4.06, 7.2, .2), red); door.position.x = 2.03; hinge.add(door);
      for (const [x, y, w, h] of [[1.1, 1.55, 1.35, 2.3], [2.96, 1.55, 1.35, 2.3], [1.1, -1.95, 1.35, 2.8], [2.96, -1.95, 1.35, 2.8]]) { const pn = new T.Mesh(new T.BoxGeometry(w, h, .1), red2); pn.position.set(x, y, .12); hinge.add(pn); const pn2 = new T.Mesh(new T.BoxGeometry(w - .3, h - .3, .08), red); pn2.position.set(x, y, .18); hinge.add(pn2); }
      const knob = new T.Mesh(new T.SphereGeometry(.18, 16, 12), GOLD()); knob.position.set(3.55, -.35, .3); hinge.add(knob);
      const slot = new T.Mesh(new T.BoxGeometry(1.2, .26, .08), GOLD()); slot.position.set(2.03, -.18, .16); hinge.add(slot);
      const kick = new T.Mesh(new T.BoxGeometry(3.8, .5, .06), BRASS()); kick.position.set(2.03, -3.45, .14); hinge.add(kick);
      /* a little wreath on the door */
      seed = 5; const wr = firRing(.78, .2, 120); wr.position.set(2.03, 1.6, .32); hinge.add(wr);
      wr.add(berries([[0, -.8, .2], [.16, -.74, .2], [-.15, -.76, .2]], .08));
      const bw = new T.Mesh(new T.TorusGeometry(.18, .07, 8, 20), paint({ mat: { color: '#C9362C', roughness: .45 } })); bw.scale.set(1.6, 1, .6); bw.position.set(0, .82, .2); wr.add(bw);
      return {
        live: () => open.busy,
        update(dt, t) {
          open.to = card.classList.contains('open') ? 1 : 0; const o = open.step(dt); hinge.rotation.y = o * 1.2;
          const w = clamp(o * 1.4, 0, 1); room.color.setRGB(mix(.12, 1.0, w), mix(.07, .62, w), mix(.05, .28, w)); lamp.intensity = w * 14; spill.material.opacity = w * .5;
        }
      };
    } });
    if (C) new MutationObserver(() => C.poke(2000)).observe(card, { attributes: true, attributeFilter: ['class'] });
  };

  /* ---------------- shared bits for the second set ---------------- */
  /* a leaf lying along +x, cupped across and curled down at the tip */
  function leafGeo(len, wid, curl = .25, cup = .12, seg = 10) {
    const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(len * .25, wid * 1.1, len * .7, wid * .7, len, 0); s.bezierCurveTo(len * .7, -wid * .7, len * .25, -wid * 1.1, 0, 0);
    const g = new T.ShapeGeometry(s, seg), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / len, y = p.getY(i) / wid; p.setZ(i, -x * x * curl * len + y * y * cup * wid); }
    g.computeVertexNormals(); return g;
  }
  /* a wisp of steam on a card that faces the camera */
  const STEAM = { vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uT,uA,uS;varying vec2 vUv;
      float h(float n){return fract(sin(n)*43758.5);}
      void main(){ float y=vUv.y; float x=vUv.x-.5-sin(y*5.5-uT*1.6+uS)*.16*y-sin(y*11.-uT*2.3+uS*2.)*.05*y;
        float w=mix(.05,.16,y); float a=smoothstep(w,0.,abs(x))*smoothstep(0.,.25,y)*smoothstep(1.,.45,y);
        gl_FragColor=vec4(vec3(1.,.97,.92),a*uA*.5);}` };
  const steam = (w, h, s) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial(Object.assign({ uniforms: { uT: { value: 0 }, uA: { value: 0 }, uS: { value: s } }, transparent: true, depthWrite: false }, STEAM))); m.geometry.translate(0, h / 2, 0); return m; };
  /* a candle flame: a teardrop of light that sways, blue at the root */
  const FLAME = { vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uT,uK;varying vec2 vUv;
      void main(){ float y=vUv.y/max(uK,.05); if(y>1.){discard;} float sw=sin(uT*7.+y*3.)*.05*y+sin(uT*13.7)*.015*y;
        float w=mix(.3,.015,pow(y,1.25))*(1.+.12*sin(uT*17.+y*7.)); float d=abs(vUv.x-.5-sw)/w;
        float body=smoothstep(1.,.45,d)*smoothstep(0.,.1,y)*smoothstep(1.,.7,y);
        float core=smoothstep(.65,.1,d)*smoothstep(.75,.25,y);
        vec3 c=mix(vec3(1.,.55,.15),vec3(1.,.86,.5),smoothstep(.2,.6,1.-d)); c=mix(c,vec3(1.,.98,.9),core);
        c=mix(vec3(.35,.5,1.),c,smoothstep(.0,.22,y)+ (1.-smoothstep(.3,.9,d))*.4);
        gl_FragColor=vec4(c*1.4,body*.95);}` };

  /* =====================================================================
     Podcast: the treeline in 3D; trees the episode has passed carry snow, and the star rides the one playing
     ===================================================================== */
  R3.pod = card => {
    const wv = $('.wv', card), svg = wv && $('svg', wv), N = 40; if (!svg) return;
    const amps = Array.from({ length: N }, (_, i) => .22 + .78 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53 + 1)));
    let k = -1, tiers = [], caps = [], sn = new Float32Array(N), star, sglow, starX = spring(0, 90, 13), flakes, fpos, play = 0;
    const C = stage(card, svg, { pad: [6, 22], rx: .07, tilt: .35, build: C => {
      const g = new T.Group(); g.position.y = -.05; C.root.add(g); seed = 21;
      const cone = new T.ConeGeometry(1, 1, 12), M = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
      const tm = paint({ mat: { color: '#ffffff', roughness: .75 }, post: .6, ink: .5, inkc: '#0E2216', mott: .3 }), sm = paint({ mat: { color: '#F7F9FF', roughness: .9, emissive: '#8FA2D8', emissiveIntensity: .2 }, post: .55, ink: .3, inkc: '#6A7DB0' });
      const greens = ['#1F5A3C', '#2B6B47', '#24503A', '#336F4C'].map(h => new T.Color(h));
      C.trees = [];
      for (let j = 0; j < 3; j++) { tiers.push(new T.InstancedMesh(cone, tm, N)); caps.push(new T.InstancedMesh(cone, sm, N)); g.add(tiers[j], caps[j]); }
      for (let i = 0; i < N; i++) { const h = (8 + amps[i] * 28) / 10, x = (4.15 + i * 8.3 - 166) / 10 + srnd(-.12, .12), z = srnd(-.7, .5), y0 = -1.9;
        C.trees.push({ h, x, z, y0 }); for (let j = 0; j < 3; j++) tiers[j].setColorAt(i, greens[(i + j) % 4]); }
      const ground = new T.Mesh(new T.BoxGeometry(35, .5, 2.6, 60, 1, 4), sm); { const p = ground.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, .25 + Math.sin(p.getX(i) * 1.3) * .06 + Math.sin(p.getX(i) * 3.1 + p.getZ(i)) * .03); ground.geometry.computeVertexNormals(); }
      ground.position.set(0, -2.15, -.1); g.add(ground);
      /* a misty second row behind, for depth */
      const back = new T.InstancedMesh(cone, new T.MeshBasicMaterial({ color: '#3C5A6E', transparent: true, opacity: .55, depthWrite: false }), 60);
      for (let i = 0; i < 60; i++) { const h = srnd(1.2, 2.6); M.compose(v.set(-17 + i * .58 + srnd(-.2, .2), -1.9 + h * .5, -1.8 - srnd(0, .5)), q.identity(), s.set(h * .32, h, h * .32)); back.setMatrixAt(i, M); }
      back.renderOrder = -1; g.add(back);
      /* fairy lights wound round the trees already played */
      const LN = N * 5; C.bulbs = new T.InstancedMesh(new T.SphereGeometry(.12, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), LN); C.bulbP = [];
      const warm = ['#FFD27A', '#FF8A5C', '#FFE9B0', '#9FE0FF', '#FF6B6B'].map(h => new T.Color(h));
      for (let i = 0; i < N; i++) for (let b = 0; b < 5; b++) { const T0 = C.trees[i], f = .15 + b * .15, a = b * 2.4 + i; C.bulbP.push({ i, f, a, c: warm[(i + b) % 5], ph: srnd(0, 6.28) }); C.bulbs.setColorAt(i * 5 + b, warm[(i + b) % 5]); }
      g.add(C.bulbs);
      star = new T.Mesh(new T.OctahedronGeometry(.32, 0), new T.MeshStandardMaterial({ color: '#FFD45E', emissive: '#FFB830', emissiveIntensity: 1.5, roughness: .3, metalness: .3 })); star.scale.set(1, 1.35, .55); g.add(star);
      sglow = glow('#FFD27A', 2.4, .8); g.add(sglow);
      const FN = 70, fg = new T.BufferGeometry(); fpos = new Float32Array(FN * 3); for (let i = 0; i < FN; i++) { fpos[i * 3] = rnd(-17, 17); fpos[i * 3 + 1] = rnd(-2, 4); fpos[i * 3 + 2] = rnd(-1, 1.2); }
      fg.setAttribute('position', new T.BufferAttribute(fpos, 3)); flakes = new T.Points(fg, new T.PointsMaterial({ size: .16, map: dotTex(), color: '#fff', transparent: true, opacity: 0, depthWrite: false })); g.add(flakes);
      return {
        live: () => true || [...sn].some((v, i) => Math.abs(v - (i <= k ? 1 : 0)) > .01),
        update(dt, t) {
          play = mix(play, $('.pb', card).getAttribute('aria-pressed') === 'true' ? 1 : 0, Math.min(1, dt * 2.5 || 1));
          for (let i = 0; i < N; i++) { const T0 = C.trees[i], on = i <= k ? 1 : 0; sn[i] = dt ? mix(sn[i], on, Math.min(1, dt * (on ? 3 : 6))) : on;
            const sway = Math.sin(t * 1.3 + i * .9) * .025 * (1 + play);
            for (let j = 0; j < 3; j++) { const r = T0.h * [.42, .33, .24][j], hh = T0.h * [.52, .44, .38][j], y = T0.y0 + T0.h * [.27, .52, .76][j];
              q.setFromAxisAngle(v.set(0, 0, 1), sway * (j + 1)); s.set(r, hh, r); M.compose(v.set(T0.x + sway * j * .5, y, T0.z), q, s); tiers[j].setMatrixAt(i, M);
              const c = sn[i] * .999 + .001; s.set(r * .62 * c, hh * .4 * c, r * .62 * c); M.compose(v.set(T0.x + sway * j * .5, y + hh * .31, T0.z), q, s); caps[j].setMatrixAt(i, M); }
            if (dt === 0 || i % 1 === 0) for (let j = 0; j < 3; j++) { const base = new T.Color(['#1F5A3C', '#2B6B47', '#24503A', '#336F4C'][(i + j) % 4]); tiers[j].setColorAt(i, base.multiplyScalar(.55 + .45 * Math.max(sn[i], .35))); } }
          const tw = new T.Color(); C.bulbP.forEach((B, j) => { const T0 = C.trees[B.i], on = sn[B.i], r = T0.h * (.44 - B.f * .4) * 1.02;
            const c = on > .02 ? on : .0001; M.compose(v.set(T0.x + Math.sin(B.a) * r, T0.y0 + T0.h * B.f + .1, T0.z + Math.cos(B.a) * r * .8 + .1), q.identity(), s.set(c, c, c)); C.bulbs.setMatrixAt(j, M);
            tw.copy(B.c).multiplyScalar(.55 + .45 * Math.max(0, Math.sin(t * (1.6 + play * 2) + B.ph))); C.bulbs.setColorAt(j, tw); });
          C.bulbs.instanceMatrix.needsUpdate = true; C.bulbs.instanceColor.needsUpdate = true;
          for (const m of [...tiers, ...caps]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
          const kk = Math.max(0, k), T1 = C.trees[kk]; starX.to = T1.x; const sx = starX.step(dt);
          star.position.set(sx, T1.y0 + T1.h + .55 + Math.sin(t * 2.2) * .08, T1.z + .2); star.rotation.y = t * (.6 + play * 1.8); sglow.position.copy(star.position); sglow.material.opacity = .6 + .25 * Math.sin(t * 3.1);
          flakes.material.opacity = play * .9; if (play > .01) { for (let i = 0; i < fpos.length; i += 3) { fpos[i + 1] -= dt * (.5 + (i % 7) * .05); fpos[i] += Math.sin(t + i) * dt * .1; if (fpos[i + 1] < -2) fpos[i + 1] = 4; } flakes.geometry.attributes.position.needsUpdate = true; }
        }
      };
    } });
    if (!C) return;
    const read = () => { const els = $$('.t', wv); let n = -1; els.forEach((e, i) => { if (e.classList.contains('on')) n = i; }); if (n !== k) { k = n; C.poke(1800); } };
    read(); new MutationObserver(read).observe(wv, { subtree: true, attributes: true, attributeFilter: ['class'] });
    new MutationObserver(() => C.poke(1200)).observe($('.pb', card), { attributes: true });
  };

  /* =====================================================================
     Hallway plant: a poinsettia in a glazed pot; thirsty, its bracts droop and fade; watered, they lift
     ===================================================================== */
  R3.plt = card => {
    const el = $('.plt-s', card); const whorls = [], perk = [spring(0, 60, 9), spring(0, 70, 9), spring(0, 80, 10), spring(0, 70, 10)]; let mats = [], dry = 1;
    const C = stage(card, el, { pad: [16, 26], rx: .3, tilt: .8, build: C => {
      const g = new T.Group(); g.position.set(0, .35, 0); g.scale.setScalar(1.22); C.root.add(g); seed = 31;
      const pts = [[0, -4.2], [1.32, -4.2], [1.4, -4.05], [1.86, -1.5], [2.02, -1.38], [2.02, -1.2], [1.86, -1.2], [1.7, -1.5], [0, -1.5]].map(([x, y]) => new T.Vector2(x, y));
      const pot = new T.Mesh(new T.LatheGeometry(pts, 64), paint({ physical: true, mat: { color: '#F4EBDA', roughness: .32, clearcoat: .7 }, post: .5, ink: .4, mott: .14 })); g.add(pot);
      const band = new T.Mesh(new T.CylinderGeometry(1.75, 1.6, .55, 64, 1, true), paint({ mat: { color: '#B42A22', roughness: .45, side: T.DoubleSide }, post: .5, ink: .4 })); band.position.y = -2.0; band.scale.setScalar(1.03); g.add(band);
      for (const y of [-1.75, -2.25]) { const r = new T.Mesh(new T.TorusGeometry(y > -2 ? 1.78 : 1.66, .035, 6, 64), GOLD()); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
      const soil = new T.Mesh(new T.CircleGeometry(1.72, 32), paint({ mat: { color: '#3A2416', roughness: 1 }, mott: .5, brush: 6 })); soil.rotation.x = -Math.PI / 2; soil.position.y = -1.42; g.add(soil);
      const sh = shadow(5.5, 2, .28); sh.position.y = -4.2; g.add(sh);
      const red = new T.Color('#C42A2A'), green = new T.Color('#2B6449');
      const mk = (len, wid, col, n, el0, off, lift, curl) => { const w = new T.Group(); w.position.y = lift; g.add(w); const m = paint({ mat: { color: col.clone(), roughness: .55, side: T.DoubleSide }, post: .55, ink: .5, inkc: '#3A0A0A', mott: .3, brush: 3 }); mats.push({ m, base: col.clone() });
        const geo = leafGeo(len, wid, curl, .14); const leaves = [];
        for (let i = 0; i < n; i++) { const az = new T.Group(); az.rotation.y = off + i / n * Math.PI * 2 + srnd(-.12, .12); const ev = new T.Group(); az.add(ev); const lf = new T.Mesh(geo, m); lf.rotation.x = -Math.PI / 2; ev.add(lf); w.add(az); leaves.push({ ev, e0: el0 + srnd(-.08, .08) }); }
        whorls.push(leaves); };
      mk(3.2, 1.05, green, 6, .02, .3, -.75, .3);
      mk(3.6, 1.0, red, 8, .3, 0, -.4, .26);
      mk(2.5, .78, red.clone().offsetHSL(0, 0, .04), 6, .58, .25, -.12, .2);
      mk(1.4, .5, red.clone().offsetHSL(0, 0, .06), 5, .9, .1, .05, .14);
      const stem = new T.Mesh(new T.CylinderGeometry(.08, .12, 1.4, 8), paint({ mat: { color: '#3E6B3A' } })); stem.position.y = -.9; g.add(stem);
      const cy = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; cy.push([Math.cos(a) * .22 * (i % 3 ? 1 : .4), .2 + (i % 2) * .05, Math.sin(a) * .22 * (i % 3 ? 1 : .4)]); }
      g.add(berries(cy, .08, '#D9B13A')); g.add(berries([[0, .28, 0], [.1, .24, .1]], .06, '#7BA33A'));
      return {
        live: () => perk.some(p => p.busy),
        update(dt, t) {
          dry = mix(dry, card.classList.contains('dry') ? 1 : 0, dt ? Math.min(1, dt * 1.5) : 1);
          whorls.forEach((L, j) => { const p = perk[j]; p.to = card.classList.contains('dry') ? 1 : 0; p.step(dt);
            L.forEach((l, i) => { l.ev.rotation.z = l.e0 - p.x * [.2, .38, .32, .22][j] + Math.sin(t * 1.1 + i + j) * .015; }); });
          mats.forEach(({ m, base }, j) => { m.color.copy(base).lerp(new T.Color(j ? '#8E4A3E' : '#6A7240'), dry * .55); });
        }
      };
    } });
    if (C) new MutationObserver(() => C.poke(2600)).observe(card, { attributes: true, attributeFilter: ['class'] });
  };

  /* =====================================================================
     Sleep sounds: a music box; set a timer and the angel turns, the drum turns, the key unwinds
     ===================================================================== */
  R3.slp = card => {
    const art = $('.slp-a', card), el = art && $('.slp-x', art); if (!el) return; let angel, drum, keyG, run = 0, spin = 0, wings = [];
    const C = stage(card, el, { pad: [10, 6], rx: .2, ry: -.32, tilt: .7, hide: [el, $('.slp-cy', art)], build: C => {
      const g = new T.Group(); g.position.y = -.9; g.scale.setScalar(1.3); C.root.add(g);
      const grn = paint({ mat: { color: '#1F5A3C', roughness: .5 }, post: .55, ink: .5, inkc: '#0A1E12', mott: .25 }), grn2 = paint({ mat: { color: '#174A31', roughness: .55 }, post: .55, ink: .5, inkc: '#0A1E12' });
      const body = new T.Mesh(new T.BoxGeometry(6.2, 2.4, 3.2), grn); body.position.y = -1.2; g.add(body);
      const lid = new T.Mesh(new T.BoxGeometry(6.55, .32, 3.5), grn2); lid.position.y = .1; g.add(lid);
      const plinth = new T.Mesh(new T.BoxGeometry(6.6, .3, 3.55), GOLD()); plinth.position.y = -2.5; g.add(plinth);
      for (const [y, w] of [[-.08, 6.3], [-2.32, 6.3]]) { const t = new T.Mesh(new T.BoxGeometry(w, .09, 3.28), GOLD()); t.position.y = y; g.add(t); }
      for (const x of [-3.05, 3.05]) for (const z of [-1.55, 1.55]) { const ft = new T.Mesh(new T.SphereGeometry(.2, 12, 8), GOLD()); ft.position.set(x, -2.72, z); g.add(ft); }
      /* the window on the front, with the comb and the pinned drum behind */
      const win = new T.Mesh(new T.CylinderGeometry(1, 1, .1, 40), new T.MeshStandardMaterial({ color: '#0E1A12', roughness: .9 })); win.rotation.x = Math.PI / 2; win.scale.set(1.75, 1, .62); win.position.set(0, -1.2, 1.58); g.add(win);
      const rim = new T.Mesh(new T.TorusGeometry(1, .08, 8, 48), GOLD()); rim.scale.set(1.75, .62, 1); rim.position.set(0, -1.2, 1.64); g.add(rim);
      drum = new T.Group(); drum.position.set(0, -1.2, 1.38); g.add(drum);
      const dc = new T.Mesh(new T.CylinderGeometry(.42, .42, 2.9, 24), BRASS()); dc.rotation.z = Math.PI / 2; drum.add(dc);
      const pins = new T.InstancedMesh(new T.SphereGeometry(.05, 6, 4), GOLD(), 60), M = new T.Matrix4(); for (let i = 0; i < 60; i++) { const a = srnd(0, 6.28), x = srnd(-1.4, 1.4); M.makeTranslation(x, Math.cos(a) * .44, Math.sin(a) * .44); pins.setMatrixAt(i, M); } drum.add(pins);
      for (let i = 0; i < 13; i++) { const tn = new T.Mesh(new T.BoxGeometry(.11, .5 + (i % 4) * .05, .04), GOLD()); tn.position.set(-1.35 + i * .225, -1.5, 1.6); g.add(tn); }
      /* the winding key on the right */
      keyG = new T.Group(); keyG.position.set(3.25, -1.2, 0); g.add(keyG);
      const sft = new T.Mesh(new T.CylinderGeometry(.08, .08, .6, 8), GOLD()); sft.rotation.z = Math.PI / 2; sft.position.x = .3; keyG.add(sft);
      for (const s of [1, -1]) { const lp = new T.Mesh(new T.TorusGeometry(.32, .08, 8, 20), GOLD()); lp.rotation.y = Math.PI / 2; lp.position.set(.62, s * .36, 0); keyG.add(lp); }
      /* the turntable and the angel */
      const tt = new T.Mesh(new T.CylinderGeometry(1.1, 1.2, .22, 40), GOLD()); tt.position.y = .38; g.add(tt);
      angel = new T.Group(); angel.position.y = .5; g.add(angel);
      const robe = paint({ mat: { color: '#F6EEDC', roughness: .6 }, post: .55, ink: .45, inkc: '#7A5A3A', mott: .16 });
      const dress = new T.Mesh(new T.ConeGeometry(.85, 2.1, 32, 1, true), robe); dress.position.y = 1.05; angel.add(dress);
      const hem = new T.Mesh(new T.TorusGeometry(.84, .05, 6, 40), GOLD()); hem.rotation.x = Math.PI / 2; hem.position.y = .04; angel.add(hem);
      const sash = new T.Mesh(new T.TorusGeometry(.36, .06, 6, 30), paint({ mat: { color: '#C9362C' } })); sash.rotation.x = Math.PI / 2; sash.position.y = 1.32; angel.add(sash);
      const head = new T.Mesh(new T.SphereGeometry(.36, 24, 16), paint({ mat: { color: '#F3D7BE', roughness: .7 }, ink: .3 })); head.position.y = 2.35; angel.add(head);
      const hair = new T.Mesh(new T.SphereGeometry(.39, 24, 16, 0, Math.PI * 2, 0, Math.PI * .55), paint({ mat: { color: '#D9A441', roughness: .6 }, mott: .4, brush: 7 })); hair.position.set(0, 2.38, -.04); angel.add(hair);
      const halo = new T.Mesh(new T.TorusGeometry(.3, .045, 8, 32), new T.MeshStandardMaterial({ color: '#FFD45E', emissive: '#FFC040', emissiveIntensity: 1.2, metalness: .6, roughness: .3 })); halo.rotation.x = Math.PI / 2 - .3; halo.position.y = 2.9; angel.add(halo);
      const hg = glow('#FFE2A0', 1.6, .6); hg.position.y = 2.85; angel.add(hg);
      for (const s of [1, -1]) { const w = new T.Mesh(new T.SphereGeometry(.6, 20, 14), paint({ mat: { color: '#FBF5EA', roughness: .5 }, post: .55, ink: .55, inkc: '#B08A4A' })); w.scale.set(.18, .95, .6); w.position.set(s * .38, 1.95, -.42); w.rotation.set(.3, s * .5, s * -.55); angel.add(w); wings.push(w); }
      for (const s of [1, -1]) { const a = new T.Mesh(new T.CapsuleGeometry(.09, .55, 4, 8), robe); a.position.set(s * .32, 1.7, .22); a.rotation.set(-.9, 0, s * .35); angel.add(a); }
      const star = new T.Mesh(new T.OctahedronGeometry(.13, 0), new T.MeshStandardMaterial({ color: '#FFD45E', emissive: '#FFB830', emissiveIntensity: 1.4 })); star.position.set(0, 1.55, .62); angel.add(star);
      const sh = shadow(8, 4.4, .35); sh.position.y = -2.85; g.add(sh);
      return {
        live: () => run > .01,
        update(dt, t) {
          run = mix(run, card.classList.contains('run') ? 1 : 0, dt ? Math.min(1, dt * 1.6) : 1); spin += dt * run * 1.1;
          angel.rotation.y = spin + (1 - run) * Math.sin(t * .6) * .05; angel.position.y = .5 + Math.sin(t * 2.2) * .05 * run;
          drum.rotation.x = spin * 2.2; keyG.rotation.x = -spin * .7; wings.forEach((w, i) => w.rotation.z = (i ? .55 : -.55) + Math.sin(t * 3) * .08 * run);
        }
      };
    } });
    if (C) new MutationObserver(() => C.poke(1800)).observe(card, { attributes: true, attributeFilter: ['class'] });
  };

  /* =====================================================================
     Reading: an open book; the page block shifts from right to left as you read, and a page turns on each tap
     ===================================================================== */
  R3.rdg = card => {
    const el = $('.rdg-b', card); let L, Rb, page, pageP, turn = null, kp = -1, txt, ribbon;
    const C = stage(card, el, { pad: [10, 14], rx: .82, tilt: .6, build: C => {
      const g = new T.Group(); g.position.set(-.45, .2, 0); g.scale.setScalar(.84); C.root.add(g);
      const cov = paint({ mat: { color: '#2E6B45', roughness: .55 }, post: .5, ink: .45, inkc: '#0A1E12', mott: .25 });
      for (const s of [1, -1]) { const c = new T.Mesh(new T.BoxGeometry(5.0, .14, 6.6), cov); c.position.set(s * 2.45, -.12, 0); c.rotation.z = s * .05; g.add(c);
        const tr = new T.Mesh(new T.BoxGeometry(4.96, .04, 6.56), GOLD()); tr.position.set(s * 2.45, -.21, 0); tr.rotation.z = s * .05; g.add(tr); }
      txt = ctex(256, 352, (x, w, h) => { x.fillStyle = '#F6EEDC'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,60,40,.55)'; x.lineWidth = 3; x.lineCap = 'round';
        for (let i = 0; i < 15; i++) { const y = 46 + i * 19, l = i === 14 ? .5 : rnd(.8, 1); x.beginPath(); let px = i < 3 ? 70 : 26; x.moveTo(px, y); while (px < 26 + (w - 52) * l) { const nx = px + rnd(10, 30); x.lineTo(nx, y + rnd(-.6, .6)); px = nx + rnd(5, 8); x.moveTo(px, y); } x.stroke(); }
        x.fillStyle = '#B5362F'; x.font = 'bold 54px Georgia'; x.fillText('M', 22, 92); x.fillStyle = '#2E6B45'; x.beginPath(); x.ellipse(w / 2 - 10, h - 24, 10, 4, .5, 0, 7); x.ellipse(w / 2 + 10, h - 24, 10, 4, -.5, 0, 7); x.fill(); x.fillStyle = '#C9362C'; x.beginPath(); x.arc(w / 2, h - 26, 4, 0, 7); x.fill(); });
      const pm = paint({ mat: { color: '#F6EEDC', roughness: .85 }, post: .45, ink: .35, mott: .12 }), tm = paint({ mat: { map: txt, roughness: .85, side: T.DoubleSide }, post: .4, ink: .25, mott: .1, brush: 3 });
      /* a page block is a cross-section rising off the spine, pulled along the height of the book */
      const block = s => { const m = new T.Group(); const top = new T.Mesh(new T.PlaneGeometry(4.6, 6.2, 24, 1), tm); top.rotation.x = -Math.PI / 2; m.add(top); const side = new T.Mesh(new T.BoxGeometry(4.6, 1, 6.2, 24, 1, 1), pm); m.add(side); m.userData = { top, side, s }; g.add(m); return m; };
      L = block(-1); Rb = block(1);
      page = new T.Mesh(new T.PlaneGeometry(4.6, 6.2, 24, 1), tm); page.visible = false; g.add(page); pageP = page.geometry.attributes.position.array.slice();
      ribbon = new T.Mesh(new T.BoxGeometry(.32, .03, 3.6), paint({ mat: { color: '#B5362F', roughness: .4 } })); ribbon.position.set(.15, .5, 1.8); ribbon.rotation.y = .12; g.add(ribbon);
      const sh = shadow(12, 9, .3); sh.position.y = -.3; g.add(sh);
      return {
        live: () => !!turn,
        update(dt, t) {
          const k = clamp(parseFloat(card.style.getPropertyValue('--k')) || 0, 0, 1);
          for (const B of [L, Rb]) { const s = B.userData.s, th = .14 + .55 * (s < 0 ? k : 1 - k), shp = x => th * (1 - Math.exp(-x * 4)) * (1 - .12 * x / 4.6) + .06 * Math.sin(x / 4.6 * Math.PI);
            if (B.userData.th === th) continue; B.userData.th = th;
            const tg = B.userData.top.geometry, sg = B.userData.side.geometry, tp = tg.attributes.position, sp = sg.attributes.position;
            tg.userData.p0 = tg.userData.p0 || tp.array.slice(); sg.userData.p0 = sg.userData.p0 || sp.array.slice(); const t0 = tg.userData.p0, s0 = sg.userData.p0;
            for (let i = 0; i < tp.count; i++) { const x0 = t0[i * 3] + 2.3; tp.setXYZ(i, s * x0, t0[i * 3 + 1], shp(x0)); }
            for (let i = 0; i < sp.count; i++) { const x0 = s0[i * 3] + 2.3; sp.setXYZ(i, s * x0, s0[i * 3 + 1] > 0 ? shp(x0) - .01 : -.05, s0[i * 3 + 2]); }
            tp.needsUpdate = sp.needsUpdate = true; tg.computeVertexNormals(); sg.computeVertexNormals(); }
          if (turn) { turn.t += dt / .75; const u = Math.min(1, turn.t), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, th = turn.dir > 0 ? e * Math.PI : Math.PI - e * Math.PI;
            const pp = page.geometry.attributes.position; page.visible = true;
            for (let i = 0; i < pp.count; i++) { const d = pageP[i * 3] + 2.3, zz = pageP[i * 3 + 1], a = th + Math.sin(th) * .55 * (d / 4.6) * (turn.dir > 0 ? 1 : -1); pp.setXYZ(i, Math.cos(a) * d, .45 + Math.sin(a) * d * .85, -zz); }
            pp.needsUpdate = true; page.geometry.computeVertexNormals(); if (u >= 1) { turn = null; page.visible = false; } }
          ribbon.rotation.y = .12 + Math.sin(t * 1.3) * .03 * C.ptr.h;
        }
      };
    } });
    if (!C) return;
    new MutationObserver(() => { const k = parseFloat(card.style.getPropertyValue('--k')) || 0; if (kp >= 0 && k !== kp) { turn = { t: 0, dir: k > kp ? 1 : -1 }; C.poke(1400); } kp = k; C.poke(400); }).observe(card, { attributes: true, attributeFilter: ['style'] });
    kp = parseFloat(card.style.getPropertyValue('--k')) || 0;
  };

  /* =====================================================================
     Quote of the day: a candle in a brass chamberstick, ringed with holly; a new quote snuffs and relights it
     ===================================================================== */
  R3.qot = card => {
    const el = $('.qot-a', card); let flame, fl, light, glw, smoke = [], snuff = spring(1, 60, 9), out = 0;
    const C = stage(card, el, { pad: [6, 6], rx: .22, tilt: .7, envI: .7, key: 1.2, hemi: .35, build: C => {
      const g = new T.Group(); g.position.y = -2.6; C.root.add(g); seed = 41;
      const dish = [[0, 0], [2.3, 0], [2.5, .08], [2.6, .3], [2.48, .34], [2.2, .16], [.7, .2], [.5, .5], [.62, .7], [.55, .8], [0, .8]].map(([x, y]) => new T.Vector2(x, y));
      const br = BRASS(); g.add(new T.Mesh(new T.LatheGeometry(dish, 64), br));
      const hd = new T.Mesh(new T.TorusGeometry(.45, .1, 10, 24, Math.PI * 1.3), br); hd.position.set(2.65, .35, 0); hd.rotation.set(Math.PI / 2, 0, -.6); g.add(hd);
      const wax = paint({ mat: { color: '#F7EEDB', roughness: .45, emissive: '#FFB45A', emissiveIntensity: 0 }, post: .45, ink: .3, inkc: '#9A7A4A', mott: .12 }); C.wax = wax;
      const cd = new T.Mesh(new T.CylinderGeometry(.46, .5, 3.0, 32), wax); cd.position.y = 2.3; g.add(cd);
      for (const [a, l] of [[.4, .8], [2.2, 1.2], [4.1, .6]]) { const d = new T.Mesh(new T.CapsuleGeometry(.09, l, 4, 8), wax); d.position.set(Math.cos(a) * .46, 3.75 - l / 2, Math.sin(a) * .46); g.add(d); }
      const pool = new T.Mesh(new T.CircleGeometry(.4, 24), paint({ mat: { color: '#FFF4DE', roughness: .2, emissive: '#FFB45A', emissiveIntensity: .25 } })); pool.rotation.x = -Math.PI / 2; pool.position.y = 3.79; g.add(pool);
      const wick = new T.Mesh(new T.CylinderGeometry(.025, .03, .25, 6), new T.MeshBasicMaterial({ color: '#2A1A10' })); wick.position.y = 3.9; g.add(wick);
      flame = new T.Mesh(new T.PlaneGeometry(.62, 1.5), new T.ShaderMaterial(Object.assign({ uniforms: { uT: { value: 0 }, uK: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending }, FLAME))); flame.geometry.translate(0, .75, 0); flame.position.y = 3.86; g.add(flame);
      glw = glow('#FFB860', 5.5, .55); glw.position.y = 4.45; g.add(glw);
      light = new T.PointLight('#FFB45A', 10, 12, 1.5); light.position.set(0, 4.6, .4); g.add(light);
      const ring = firRing(1.55, .35, 170); ring.rotation.x = Math.PI / 2; ring.position.y = .55; g.add(ring);
      const bp = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + .4; bp.push([Math.cos(a) * 1.55, .82, Math.sin(a) * 1.55]); } g.add(berries(bp, .14));
      for (let i = 0; i < 4; i++) { const s = glow('#D8D0C8', 1, 0); s.material.blending = T.NormalBlending; g.add(s); smoke.push(s); }
      const sh = shadow(7, 2.4, .35); sh.position.y = -.02; g.add(sh);
      return {
        live: () => true,
        update(dt, t) {
          snuff.step(dt); const k = clamp(snuff.x, 0, 1.15), fk = k * (.92 + .08 * Math.sin(t * 9) * Math.sin(t * 5.3));
          flame.material.uniforms.uT.value = t; flame.material.uniforms.uK.value = Math.max(.02, fk); flame.lookAt(C.cam.position.x, flame.position.y + g.position.y, C.cam.position.z);
          light.intensity = 10 * fk * (.9 + .1 * Math.sin(t * 11.3)); glw.material.opacity = .55 * fk; glw.scale.setScalar(5 + Math.sin(t * 7) * .2); wax.emissiveIntensity = .12 * fk;
          out = Math.max(0, out - dt); smoke.forEach((s, i) => { const u = (1.6 - out) / 1.6 - i * .12; const vis = out > 0 && u > 0 ? Math.sin(Math.min(1, u) * Math.PI) : 0; s.material.opacity = vis * .35; s.position.set(Math.sin(u * 6 + i) * .25, 4.2 + u * 2.4, 0); s.scale.setScalar(.6 + u * 1.4); });
        }
      };
    } });
    if (!C) return;
    new MutationObserver(() => { if (card.classList.contains('swap')) { snuff.to = 0; snuff.v = -2; out = 1.6; setTimeout(() => { snuff.to = 1; snuff.v = 3; }, 650); } }).observe(card, { attributes: true, attributeFilter: ['class'] });
  };

  /* =====================================================================
     Cups today: a knitted-jumper mug of cocoa; each cup drops a marshmallow in, and the last one gets cream
     ===================================================================== */
  R3.coc = card => {
    const el = $('.mug', card); const mallows = [], drops = [...Array(8)].map(() => spring(0, 120, 9)); let cream, creamS = spring(0, 110, 9), wisps = [], warm = 0, n = -1;
    const C = stage(card, el, { pad: [10, 22], rx: .42, ry: -.25, tilt: .7, build: C => {
      const g = new T.Group(); g.position.y = -1.4; C.root.add(g); seed = 51;
      const red = paint({ physical: true, mat: { color: '#B5362F', roughness: .35, clearcoat: .6 }, post: .5, ink: .45, inkc: '#3A0A0E', mott: .18 });
      const prof = [[0, 0], [1.95, 0], [2.08, .15], [2.15, 3.9], [2.2, 4.0], [2.05, 4.02], [1.95, 3.9], [1.9, .4], [0, .4]].map(([x, y]) => new T.Vector2(x, y));
      g.add(new T.Mesh(new T.LatheGeometry(prof, 72), red));
      const knit = ctex(512, 96, (x, w, h) => { x.fillStyle = '#F4EAD6'; x.fillRect(0, 0, w, h); const c = 8; for (let i = 0; i < w / c; i++) for (let j = 0; j < h / c; j++) { const tr = ((i % 12) - 6), row = j - 2, on = row >= 0 && row < 7 && Math.abs(tr) <= (6 - row) / 1.2 && (i % 12 > 0);
          x.fillStyle = on ? '#2B6449' : (j === 0 || j === h / c - 1) ? '#B5362F' : (j === 1 || j === h / c - 2) && i % 2 ? '#C9362C' : '#F4EAD6'; if (on || j < 2 || j > h / c - 3) { x.beginPath(); x.ellipse(i * c + c / 2, j * c + c / 2, c * .42, c * .55, 0, 0, 7); x.fill(); } }
        x.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < w; i += 4) x.fillRect(i, 0, 1, h); }, { wrap: true }); knit.repeat.set(2, 1);
      const band = new T.Mesh(new T.CylinderGeometry(2.15, 2.12, 1.5, 72, 1, true), paint({ mat: { map: knit, roughness: .9 }, post: .45, ink: .35, mott: .35, brush: 8 })); band.position.y = 2.05; g.add(band);
      const hdl = new T.Mesh(new T.TorusGeometry(.95, .24, 14, 30, Math.PI * 1.15), red); hdl.position.set(2.15, 2.05, 0); hdl.rotation.z = -Math.PI * .575; g.add(hdl);
      const coc = new T.Mesh(new T.CircleGeometry(1.92, 40), paint({ mat: { color: '#5A2E1A', roughness: .25 }, post: .5, ink: .1, mott: .3, brush: 2 })); coc.rotation.x = -Math.PI / 2; coc.position.y = 3.62; g.add(coc);
      const mm = paint({ mat: { color: '#FFF8F0', roughness: .8, emissive: '#FFE8D8', emissiveIntensity: .12 }, post: .55, ink: .35, inkc: '#B08A7A' }), mp = paint({ mat: { color: '#F7C9C4', roughness: .8 }, post: .55, ink: .35, inkc: '#B08A7A' });
      for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.CapsuleGeometry(.26, .22, 4, 10), i % 3 === 2 ? mp : mm); m.rotation.set(Math.PI / 2, srnd(0, 3), srnd(-.4, .4)); const a = i * 2.4, r = i ? .55 + (i % 3) * .38 : 0; m.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r, ph: srnd(0, 6) }; m.visible = false; g.add(m); mallows.push(m); }
      cream = new T.Group(); cream.position.y = 3.6; g.add(cream);
      const cm = paint({ mat: { color: '#FFFAF0', roughness: .6, emissive: '#FFF0DA', emissiveIntensity: .15 }, post: .55, ink: .35, inkc: '#B09A7A' });
      [[1.45, .45, .25], [1.1, .4, .62], [.72, .34, .95], [.36, .26, 1.2]].forEach(([r, tb, y]) => { const t = new T.Mesh(new T.TorusGeometry(r, tb, 12, 40), cm); t.rotation.x = Math.PI / 2; t.position.y = y; cream.add(t); });
      const tip = new T.Mesh(new T.ConeGeometry(.3, .5, 16), cm); tip.position.y = 1.45; cream.add(tip);
      cream.add(berries([[0, 1.75, 0]], .2));
      for (let i = 0; i < 3; i++) { const w = steam(1.3, 3.4, i * 2.1); w.position.set(-.7 + i * .7, 3.8, 0); g.add(w); wisps.push(w); }
      const sh = shadow(6.4, 2.6, .32); sh.position.y = .01; g.add(sh);
      return {
        live: () => warm > .02 || drops.some(d => d.busy) || creamS.busy,
        update(dt, t) {
          warm = mix(warm, card.classList.contains('warm') ? 1 : 0, dt ? Math.min(1, dt * 1.5) : 1);
          mallows.forEach((m, i) => { const d = drops[i]; d.to = i < n ? 1 : 0; d.step(dt); m.visible = d.x > .02; const u = m.userData; m.position.set(u.x, 3.72 + (1 - Math.min(1, d.x)) * 3 + Math.sin(t * 1.6 + u.ph) * .03, u.z); m.scale.setScalar(clamp(d.x, 0, 1.2)); });
          creamS.to = card.classList.contains('full') ? 1 : 0; const c = creamS.step(dt); cream.scale.set(Math.max(.001, c), Math.max(.001, c * (1 + (1 - Math.min(1, c)) * .3)), Math.max(.001, c)); cream.visible = c > .01;
          wisps.forEach((w, i) => { w.material.uniforms.uT.value = t; w.material.uniforms.uA.value = warm * (.75 + .25 * Math.sin(t * .8 + i * 2)); w.lookAt(C.cam.position.x, w.position.y + g.position.y, C.cam.position.z); });
        }
      };
    } });
    if (!C) return;
    const read = () => { const k = $$('.dots .on', card).length; if (k !== n) { n = k; C.poke(2200); } };
    read(); new MutationObserver(read).observe(card, { subtree: true, attributes: true, attributeFilter: ['class'] });
  };

  /* where an element sits in its card, in the card's own pixels */
  const relRect = (card, el) => { const cr = card.getBoundingClientRect(), er = el.getBoundingClientRect(); if (!cr.width || !er.width) return null; const s = card.clientWidth / cr.width; return [(er.left - cr.left) * s, (er.top - cr.top) * s, er.width * s, er.height * s]; };
  /* a bone-shaped biscuit */
  const bone = (m, s = 1) => { const g = new T.Group(); const b = new T.Mesh(new T.CapsuleGeometry(.16 * s, .9 * s, 4, 10), m); b.rotation.z = Math.PI / 2; g.add(b);
    for (const x of [-.55, .55]) for (const y of [-.15, .15]) { const k = new T.Mesh(new T.SphereGeometry(.2 * s, 12, 8), m); k.position.set(x * s, y * s, 0); g.add(k); } return g; };
  const envelope = () => { const g = new T.Group(); const e = new T.Mesh(new T.BoxGeometry(1.6, 1.05, .05), paint({ mat: { color: '#FBF4E6', roughness: .8 }, post: .5, ink: .45 })); g.add(e);
    const fl = new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-.8, .52), new T.Vector2(.8, .52), new T.Vector2(0, -.05)])), paint({ mat: { color: '#EFE3CC', side: T.DoubleSide } })); fl.position.z = .03; g.add(fl);
    const seal = new T.Mesh(new T.CylinderGeometry(.13, .13, .05, 16), paint({ mat: { color: '#B5362F', roughness: .4 } })); seal.rotation.x = Math.PI / 2; seal.position.set(0, -.04, .05); g.add(seal); return g; };

  /* =====================================================================
     Inbox: a red post box on a snowy post; the flag is up while there is mail, and letters wait at the slot
     ===================================================================== */
  R3.inb = card => {
    const el = $('.box', card); let flag, flagS = spring(0, 90, 9), lets = [], n = -1, ls = [...Array(4)].map(() => spring(0, 110, 10));
    const C = stage(card, el, { pad: [8, 6], hide: [el, ...$$('.let', card)], rect: () => { const r = relRect(card, el); return r && [r[0] - 36, r[1], r[2] + 36, r[3]]; }, ry: -.42, tilt: .7, build: C => {
      const g = new T.Group(); g.position.set(1.7, 0, 0); C.root.add(g);
      const wood = paint({ mat: { color: '#7A4A26', roughness: .8 }, mott: .45, brush: 4, ink: .45 }), red = paint({ mat: { color: '#B42A22', roughness: .45 }, post: .55, ink: .5, inkc: '#3A0808' }), snow = paint({ mat: { color: '#F6F8FF', roughness: .9, emissive: '#9FB2E8', emissiveIntensity: .12 }, post: .55, ink: .3, inkc: '#7F92C0', mott: .12 });
      const post = new T.Mesh(new T.BoxGeometry(.5, 5.2, .5), wood); post.position.y = -2.4; g.add(post);
      const bx = new T.Mesh(new T.BoxGeometry(2.3, 1.7, 3.0), red); bx.position.y = 1.0; g.add(bx);
      const top = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 3.0, 32, 1, false, 0, Math.PI), red); top.rotation.set(Math.PI / 2, 0, Math.PI / 2); top.position.y = 1.85; g.add(top);
      const door = new T.Mesh(new T.CircleGeometry(1.1, 32, 0, Math.PI), paint({ mat: { color: '#9E2018', roughness: .45 } })); door.position.set(0, 1.86, 1.51); g.add(door);
      const dr2 = new T.Mesh(new T.PlaneGeometry(2.2, 1.6), door.material); dr2.position.set(0, 1.05, 1.51); g.add(dr2);
      const slot = new T.Mesh(new T.BoxGeometry(1.2, .14, .06), new T.MeshStandardMaterial({ color: '#1A0A06' })); slot.position.set(0, 1.55, 1.53); g.add(slot);
      const sf = new T.Mesh(new T.BoxGeometry(1.4, .3, .05), GOLD()); sf.position.set(0, 1.55, 1.5); g.add(sf);
      const kn = new T.Mesh(new T.SphereGeometry(.12, 12, 8), GOLD()); kn.position.set(.7, .7, 1.56); g.add(kn);
      const cap = new T.Mesh(new T.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI * .5), snow); cap.scale.set(1.32, .55, 1.75); cap.position.y = 2.72; g.add(cap);
      for (const [z, s] of [[-.9, .5], [.7, .55], [1.3, .35]]) { const l = new T.Mesh(new T.SphereGeometry(s, 14, 10), snow); l.scale.y = .65; l.position.set(srnd(-.4, .4), 3.0, z); g.add(l); }
      flag = new T.Group(); flag.position.set(1.2, 1.2, -.9); g.add(flag);
      const arm = new T.Mesh(new T.BoxGeometry(.1, 1.6, .1), GOLD()); arm.position.y = .7; flag.add(arm);
      const fl = new T.Mesh(new T.BoxGeometry(.06, .55, .8), paint({ mat: { color: '#2E7D4F' } })); fl.position.set(0, 1.25, .38); flag.add(fl);
      for (let i = 0; i < 4; i++) { const e = envelope(); e.scale.setScalar(.8); g.add(e); lets.push(e); }
      const sh = shadow(5, 2, .3); sh.position.y = -5.0; g.add(sh);
      return {
        live: () => flagS.busy || ls.some(s => s.busy) || n > 0,
        update(dt, t) {
          flagS.to = card.classList.contains('has') ? 1 : 0; flag.rotation.x = -(1 - flagS.step(dt)) * 1.45;
          lets.forEach((e, i) => { const s = ls[i]; s.to = i < Math.min(n, 4) ? 1 : 0; const k = s.step(dt); e.visible = k > .02;
            e.position.set(-2.7 + i * .2 + (1 - Math.min(1, k)) * 1.6, -.3 + i * .75 + Math.sin(t * 1.7 + i * 1.3) * .08 * k + (1 - Math.min(1, k)) * 1.2, 1.4 + i * .1);
            e.rotation.set(Math.sin(t * 1.3 + i) * .08, .5, -.25 + i * .18 + Math.sin(t * 2 + i) * .05); e.scale.setScalar(.8 * clamp(k, 0, 1.1)); });
        }
      };
    } });
    if (!C) return;
    const read = () => { const k = parseInt($('.big', card).textContent) || 0; if (k !== n) { n = k; C.poke(1800); } };
    read(); new MutationObserver(read).observe(card, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  };

  /* =====================================================================
     Fresh snow: a striped depth pole with a robin on top; the drift rises to the reading, and it snows
     ===================================================================== */
  R3.snw = card => {
    const pole = $('.snw-p', card), gnd = $('.snw-s', card); let drift, dp0, k = 0, hop = spring(0, 160, 11), robin, flakes, fpos, kp = -1;
    const C = stage(card, pole, { pad: [0, 0], hide: [pole, gnd], tilt: .45, rect: () => { const r = relRect(card, gnd); return r && [0, 28, card.clientWidth, card.clientHeight - 28]; }, build: C => {
      const g = new T.Group(); C.root.add(g);
      const H = (card.clientHeight - 28) / PX, W = card.clientWidth / PX, bot = -H / 2, px = ((pole.getBoundingClientRect().left - card.getBoundingClientRect().left) * (card.clientWidth / card.getBoundingClientRect().width) + 18) / PX - W / 2;
      const stripes = ctex(64, 512, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#F4EAD6' : '#B42A22'; x.fillRect(0, i * h / 16, w, h / 16); } x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 32; i++) x.fillRect(0, i * h / 32, w * .35, 2); });
      const pl = new T.Mesh(new T.CylinderGeometry(.3, .3, 11, 20), paint({ mat: { map: stripes, roughness: .5 }, post: .5, ink: .45, mott: .15 })); pl.position.set(px, bot + 5.3, 0); g.add(pl);
      const capM = new T.Mesh(new T.SphereGeometry(.28, 16, 10), GOLD()); capM.position.set(px, bot + 10.85, 0); g.add(capM);
      /* the robin */
      robin = new T.Group(); robin.position.set(px, bot + 11.1, 0); g.add(robin);
      const brown = paint({ mat: { color: '#7A5234', roughness: .8 }, mott: .4, brush: 6, ink: .5 }), breast = paint({ mat: { color: '#E0662E', roughness: .8 }, mott: .3, brush: 6, ink: .4 });
      const bd = new T.Mesh(new T.SphereGeometry(.62, 20, 14), brown); bd.scale.set(1.1, .9, .9); bd.position.y = .5; robin.add(bd);
      const br = new T.Mesh(new T.SphereGeometry(.5, 20, 14), breast); br.position.set(.28, .42, .14); br.scale.set(.7, .9, .9); robin.add(br);
      const hd = new T.Mesh(new T.SphereGeometry(.38, 18, 12), brown); hd.position.set(.42, 1.05, 0); robin.add(hd);
      const fc = new T.Mesh(new T.SphereGeometry(.28, 16, 10), breast); fc.position.set(.6, .98, .05); robin.add(fc);
      const bk = new T.Mesh(new T.ConeGeometry(.08, .3, 8), paint({ mat: { color: '#3A2A1A' } })); bk.rotation.z = -Math.PI / 2; bk.position.set(.9, 1.05, 0); robin.add(bk);
      for (const z of [.2, -.2]) { const e = new T.Mesh(new T.SphereGeometry(.06, 8, 6), new T.MeshStandardMaterial({ color: '#111', roughness: .2 })); e.position.set(.65, 1.15, z * 1.2); robin.add(e); }
      const tl = new T.Mesh(new T.BoxGeometry(.7, .1, .35), brown); tl.position.set(-.75, .75, 0); tl.rotation.z = .5; robin.add(tl);
      robin.rotation.y = -.5; robin.scale.setScalar(1.25);
      /* the drift: a plane of snow whose middle rises with the depth, with a soft front bank */
      const dg = new T.PlaneGeometry(W + 2, 6, 60, 12); dg.rotateX(-Math.PI / 2); dp0 = dg.attributes.position.array.slice();
      drift = new T.Mesh(dg, paint({ mat: { color: '#F4F7FF', roughness: .9, emissive: '#A8BAEA', emissiveIntensity: .25 }, post: .55, ink: .3, inkc: '#7F92C0', mott: .14 })); drift.position.set(0, bot + .35, -1); g.add(drift);
      const FN = 90, fg = new T.BufferGeometry(); fpos = new Float32Array(FN * 3); for (let i = 0; i < FN; i++) { fpos[i * 3] = rnd(-W / 2, W / 2); fpos[i * 3 + 1] = rnd(bot, -bot); fpos[i * 3 + 2] = rnd(-2, 2); }
      fg.setAttribute('position', new T.BufferAttribute(fpos, 3)); flakes = new T.Points(fg, new T.PointsMaterial({ size: .18, map: dotTex(), color: '#fff', transparent: true, opacity: .85, depthWrite: false })); g.add(flakes);
      C.bot = bot; C.W = W;
      return {
        live: () => true,
        update(dt, t) {
          const kt = clamp(parseFloat(card.style.getPropertyValue('--k')) || 0, 0, 1); k = dt ? mix(k, kt, Math.min(1, dt * 2)) : kt;
          const p = drift.geometry.attributes.position;
          for (let i = 0; i < p.count; i++) { const x = dp0[i * 3], z = dp0[i * 3 + 2], front = clamp((z + 3) / 6, 0, 1), bank = Math.sin(front * Math.PI * .5) * (1 - Math.pow(front, 8));
            p.setY(i, (1.2 + k * 7) * bank * (1 + .08 * Math.sin(x * 1.1 + z) + .05 * Math.sin(x * 2.7)) - (z > 2.8 ? .3 : 0)); }
          p.needsUpdate = true; drift.geometry.computeVertexNormals();
          const h = hop.step(dt); robin.position.y = C.bot + 11.1 + Math.max(0, h) * .8; robin.rotation.z = Math.sin(t * 3) * .03 + h * .1;
          for (let i = 0; i < fpos.length; i += 3) { fpos[i + 1] -= dt * (.7 + (i % 5) * .12); fpos[i] += Math.sin(t * .8 + i) * dt * .25; if (fpos[i + 1] < C.bot + .3) { fpos[i + 1] = -C.bot; fpos[i] = rnd(-C.W / 2, C.W / 2); } }
          flakes.geometry.attributes.position.needsUpdate = true;
        }
      };
    } });
    if (!C) return;
    new MutationObserver(() => { const kk = parseFloat(card.style.getPropertyValue('--k')) || 0; if (kp >= 0 && kk !== kp) hop.v = 6; kp = kk; C.poke(1200); }).observe(card, { attributes: true, attributeFilter: ['style'] });
  };

  /* =====================================================================
     Name picker: a raffle drum on a gold stand; it spins while drawing, and the winning ticket pops out
     ===================================================================== */
  R3.pik = card => {
    const el = $('.pik-s', card); let drum, crank, spin = 0, vel = 0, ticket, tk = spring(0, 120, 10), tTex, tCtx, shown = '';
    const C = stage(card, el, { pad: [8, 12], ry: -.38, rx: .12, tilt: .7, build: C => {
      const g = new T.Group(); g.position.y = -.9; g.scale.setScalar(1.18); C.root.add(g);
      const red = paint({ mat: { color: '#B5362F', roughness: .45 }, post: .55, ink: .5, inkc: '#3A0808' }), gold = GOLD();
      drum = new T.Group(); drum.position.y = .6; g.add(drum);
      const hex = new T.Mesh(new T.CylinderGeometry(2.0, 2.0, 3.4, 6), red); hex.rotation.z = Math.PI / 2; drum.add(hex);
      for (const x of [-1.72, 1.72]) { const e = new T.Mesh(new T.CylinderGeometry(2.06, 2.06, .1, 6, 1, true), gold); e.rotation.z = Math.PI / 2; e.position.x = x; drum.add(e); }
      const sStar = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .3 : .7; sStar[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      for (const s of [1, -1]) { const st = new T.Mesh(new T.ExtrudeGeometry(sStar, { depth: .06, bevelEnabled: false }), new T.MeshStandardMaterial({ color: '#FFD45E', emissive: '#C98A20', emissiveIntensity: .5, metalness: .7, roughness: .3 })); st.rotation.y = s * Math.PI / 2; st.position.x = s * 1.78; drum.add(st); }
      const door = new T.Mesh(new T.BoxGeometry(1.6, .06, 1.0), gold); door.position.y = 1.74; drum.add(door);
      /* the stand and the crank */
      for (const x of [-1.95, 1.95]) { for (const s of [1, -1]) { const leg = new T.Mesh(new T.BoxGeometry(.16, 3.2, .16), gold); leg.position.set(x, -1.0, s * .7); leg.rotation.x = s * .38; g.add(leg); } const hub = new T.Mesh(new T.CylinderGeometry(.2, .2, .2, 16), gold); hub.rotation.z = Math.PI / 2; hub.position.set(x, .6, 0); g.add(hub); }
      const base = new T.Mesh(new T.BoxGeometry(4.6, .25, 2.4), paint({ mat: { color: '#5A3418', roughness: .7 }, mott: .4, ink: .4 })); base.position.y = -2.55; g.add(base);
      crank = new T.Group(); crank.position.set(2.15, .6, 0); g.add(crank);
      const ca = new T.Mesh(new T.BoxGeometry(.12, 1.1, .14), gold); ca.position.y = -.5; crank.add(ca);
      const ch = new T.Mesh(new T.CylinderGeometry(.11, .11, .5, 10), paint({ mat: { color: '#2E1A10' } })); ch.rotation.z = Math.PI / 2; ch.position.set(.3, -1.0, 0); crank.add(ch);
      /* the ticket */
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; tCtx = cv.getContext('2d'); tTex = new T.CanvasTexture(cv); tTex.colorSpace = T.SRGBColorSpace;
      ticket = new T.Mesh(new T.PlaneGeometry(2.4, 1.2), paint({ mat: { map: tTex, roughness: .8, side: T.DoubleSide }, post: .4, ink: .2, mott: .1 })); g.add(ticket);
      const sh = shadow(6, 3, .35); sh.position.y = -2.66; g.add(sh);
      return {
        live: () => Math.abs(vel) > .02 || tk.busy || card.classList.contains('spin'),
        update(dt, t) {
          const sp = card.classList.contains('spin'); vel = sp ? mix(vel, 9, Math.min(1, dt * 3)) : vel * Math.pow(.12, dt); spin += vel * dt;
          drum.rotation.x = spin; crank.rotation.x = spin;
          const up = card.classList.contains('up'); tk.to = up ? 1 : 0; const k = tk.step(dt);
          const name = ($('.big', card) || {}).textContent || ''; if (up && name !== shown) { shown = name; const x = tCtx; x.fillStyle = '#FBF2DE'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#B5362F'; x.setLineDash([6, 6]); x.lineWidth = 4; x.strokeRect(10, 10, 236, 108);
            x.fillStyle = '#B5362F'; x.font = 'italic bold 64px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, 128, 68); tTex.needsUpdate = true; }
          ticket.visible = k > .02; ticket.position.set(0, 2.2 + k * 1.9, .3); ticket.rotation.set(-.15, Math.sin(t * 1.6) * .12, Math.sin(t * 2.1) * .06 + (1 - Math.min(1, k)) * .8); ticket.scale.setScalar(clamp(k, 0, 1.15));
        }
      };
    } });
    if (C) new MutationObserver(() => C.poke(2400)).observe(card, { attributes: true, attributeFilter: ['class'] });
  };

  /* =====================================================================
     Promo code: the frosted pane gets a real snow ledge and a fringe of icicles that drip as it melts open
     ===================================================================== */
  R3.frs = card => {
    const win = $('.frs-w', card), sn = $('.frs-sn', card); let ices = [], drops, dpos, dv, melt = 0;
    const C = stage(card, win, { pad: [14, 16], hide: [sn], tilt: .3, build: C => {
      const g = new T.Group(); C.root.add(g); seed = 61;
      const W = win.clientWidth / PX, H = win.clientHeight / PX, snow = paint({ mat: { color: '#F6F8FF', roughness: .9, emissive: '#9FB2E8', emissiveIntensity: .2 }, post: .55, ink: .35, inkc: '#7F92C0', mott: .12 });
      const lg = new T.CapsuleGeometry(.48, W + .7, 6, 16); lg.rotateZ(Math.PI / 2); { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); if (y > 0) p.setY(i, y * (1.1 + .35 * Math.sin(x * 1.7) + .2 * Math.sin(x * 4.1))); } lg.computeVertexNormals(); }
      const ledge = new T.Mesh(lg, snow); ledge.position.set(0, H / 2 + .1, .25); ledge.scale.z = .9; g.add(ledge);
      const ice = new T.MeshPhysicalMaterial({ color: '#E6F2FF', roughness: .12, transmission: 0, transparent: true, opacity: .82, clearcoat: 1, envMapIntensity: 1.8 });
      for (let i = 0; i < 11; i++) { const L = srnd(.5, 1.4) * (i % 3 === 1 ? 1.45 : 1), m = new T.Mesh(new T.ConeGeometry(.12 + L * .06, L, 10), ice); m.rotation.x = Math.PI; m.position.set(-W / 2 + .3 + i * (W - .6) / 10 + srnd(-.1, .1), -H / 2 - .55 - L / 2, .3); m.userData.L = L; g.add(m); ices.push(m); }
      const DN = 24, dg = new T.BufferGeometry(); dpos = new Float32Array(DN * 3).fill(-99); dv = new Float32Array(DN); dg.setAttribute('position', new T.BufferAttribute(dpos, 3));
      drops = new T.Points(dg, new T.PointsMaterial({ size: .16, map: dotTex(), color: '#CFE6FF', transparent: true, depthWrite: false })); g.add(drops); C.H = H;
      return {
        live: () => melt > .01 && melt < .99 || dpos.some((v, i) => i % 3 === 1 && v > -90),
        update(dt, t) {
          const open = card.classList.contains('open'); melt = dt ? mix(melt, open ? 1 : 0, Math.min(1, dt * .8)) : (open ? 1 : 0);
          ices.forEach((m, i) => { const s = 1 - melt * .65; m.scale.set(1, s, 1); m.position.y = -C.H / 2 - .55 - m.userData.L * s / 2;
            if (open && dt && Math.random() < dt * 1.4) { const j = (Math.random() * 24) | 0; if (dpos[j * 3 + 1] < -90) { dpos[j * 3] = m.position.x; dpos[j * 3 + 1] = m.position.y - m.userData.L * s / 2; dpos[j * 3 + 2] = .3; dv[j] = 0; } } });
          for (let j = 0; j < 24; j++) { if (dpos[j * 3 + 1] < -90) continue; dv[j] += dt * 9; dpos[j * 3 + 1] -= dv[j] * dt; if (dpos[j * 3 + 1] < -C.H / 2 - 4) dpos[j * 3 + 1] = -99; }
          drops.geometry.attributes.position.needsUpdate = true;
        }
      };
    } });
    if (C) new MutationObserver(() => C.poke(3500)).observe(card, { attributes: true, attributeFilter: ['class'] });
  };

  /* =====================================================================
     Flight home: the little red plane, with the present strapped on, flies the route in 3D and banks as it climbs
     ===================================================================== */
  R3.flt = card => {
    const a = $('.flt-a', card), p = $('.flt-p', card), scn = $('.flt-s', card); if (!p || !scn) return; let plane, prop, trail, tpos, ti = 0, last = null;
    const C = stage(card, scn, { pad: [10, 10], hide: [p], tilt: .4, build: C => {
      const g = new T.Group(); C.root.add(g); plane = new T.Group(); g.add(plane);
      const red = paint({ mat: { color: '#B5362F', roughness: .45 }, post: .55, ink: .5, inkc: '#3A0808' }), cream = paint({ mat: { color: '#FFF6E6', roughness: .6 }, post: .5, ink: .45 });
      const body = new T.Mesh(new T.CapsuleGeometry(.36, 1.5, 6, 16), red); body.rotation.z = Math.PI / 2; plane.add(body);
      const nose = new T.Mesh(new T.SphereGeometry(.2, 12, 8), GOLD()); nose.position.x = 1.15; plane.add(nose);
      prop = new T.Mesh(new T.BoxGeometry(.06, 1.3, .14), paint({ mat: { color: '#6F7890' } })); prop.position.x = 1.25; plane.add(prop);
      const wing = new T.Mesh(new T.BoxGeometry(.7, .08, 3.0), cream); wing.position.set(.1, -.05, 0); plane.add(wing);
      for (const z of [1.3, -1.3]) { const tip = new T.Mesh(new T.BoxGeometry(.7, .09, .3), red); tip.position.set(.1, -.05, z); plane.add(tip); }
      const tw = new T.Mesh(new T.BoxGeometry(.4, .06, 1.2), cream); tw.position.set(-1.0, .05, 0); plane.add(tw);
      const fin = new T.Mesh(new T.BoxGeometry(.45, .6, .06), red); fin.position.set(-1.0, .35, 0); plane.add(fin);
      const win = new T.Mesh(new T.SphereGeometry(.24, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: '#BFE0FF', roughness: .1, clearcoat: 1, envMapIntensity: 2 })); win.position.set(.35, .3, 0); plane.add(win);
      const gift = new T.Mesh(new T.BoxGeometry(.55, .45, .55), paint({ mat: { color: '#2B6449' } })); gift.position.set(-.35, .52, 0); plane.add(gift);
      for (const r of [0, Math.PI / 2]) { const rb = new T.Mesh(new T.BoxGeometry(.58, .47, .1), GOLD()); rb.rotation.y = r; rb.position.copy(gift.position); plane.add(rb); }
      plane.scale.setScalar(.85);
      const TN = 40, tg = new T.BufferGeometry(); tpos = new Float32Array(TN * 3).fill(-99); tg.setAttribute('position', new T.BufferAttribute(tpos, 3));
      trail = new T.Points(tg, new T.PointsMaterial({ size: .2, map: dotTex(), color: '#FFE2A0', transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending })); g.add(trail);
      return {
        live: () => true,
        update(dt, t) {
          const cs = card.style, x = parseFloat(cs.getPropertyValue('--x')) || 0, y = parseFloat(cs.getPropertyValue('--y')) || 0, ang = parseFloat(cs.getPropertyValue('--ang')) || 0, land = card.classList.contains('land');
          const ux = (x - 60) / PX, uy = (55 - y) / PX; plane.position.set(ux, uy + (land ? 0 : Math.sin(t * 2) * .05), .4);
          plane.rotation.set((land ? 0 : Math.sin(t * 1.4) * .15) + .25, -.35, -ang * Math.PI / 180);
          prop.rotation.x = t * (land ? 4 : 40);
          if (!land && dt && (!last || Math.hypot(ux - last[0], uy - last[1]) > .05 || Math.random() < dt * 6)) { last = [ux, uy]; tpos[ti * 3] = ux - 1.1 + rnd(-.1, .1); tpos[ti * 3 + 1] = uy + rnd(-.1, .1); tpos[ti * 3 + 2] = .4; ti = (ti + 1) % 40; }
          for (let i = 0; i < 40; i++) { if (tpos[i * 3 + 1] < -90) continue; tpos[i * 3 + 1] -= dt * .25; tpos[i * 3] -= dt * .2; }
          trail.geometry.attributes.position.needsUpdate = true; trail.material.opacity = land ? mix(trail.material.opacity, 0, Math.min(1, dt * 2)) : .75;
        }
      };
    } });
  };

  /* =====================================================================
     Budget: a lattice-topped pie in a tin, cut by category; the slice you are looking at lifts out
     ===================================================================== */
  R3.bud = card => {
    const el = $('.bud-p svg', card); const DATA = [45, 30, 25]; let slices = [], lifts = DATA.map(() => spring(0, 130, 11));
    const C = stage(card, el, { pad: [10, 12], rx: .78, tilt: .6, build: C => {
      const g = new T.Group(); g.position.y = -.3; C.root.add(g);
      const tin = [[0, -.55], [2.9, -.55], [3.35, .2], [3.55, .25], [3.55, .3], [3.3, .3], [2.85, -.45], [0, -.45]].map(([x, y]) => new T.Vector2(x, y));
      g.add(new T.Mesh(new T.LatheGeometry(tin, 64), paint({ mat: { color: '#C9C2B4', metalness: .85, roughness: .35 }, post: .4, ink: .3, inkc: '#4A4030' })));
      const well = new T.Mesh(new T.CircleGeometry(2.9, 48), paint({ mat: { color: '#5A2A18', roughness: .8 }, mott: .5, brush: 5 })); well.rotation.x = -Math.PI / 2; well.position.y = -.44; g.add(well);
      const crustTex = ctex(256, 256, (x, w) => { x.fillStyle = '#D9A15A'; x.fillRect(0, 0, w, w); for (let i = 0; i < 600; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '140,80,30' : '250,220,160'},${rnd(.05, .18)})`; x.beginPath(); x.arc(rnd(0, w), rnd(0, w), rnd(1, 5), 0, 7); x.fill(); }
        x.fillStyle = '#8E1F2A'; const star = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); };
        star(128, 128, 18); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; star(128 + Math.cos(a) * 66, 128 + Math.sin(a) * 66, 10); } });
      const top = paint({ mat: { map: crustTex, roughness: .7 }, post: .5, ink: .4, inkc: '#5A3010', mott: .25 }), fill = paint({ mat: { color: '#8E1F2A', roughness: .35 }, post: .5, ink: .3, mott: .4, brush: 6 }), side = paint({ mat: { color: '#C98A44', roughness: .7 }, post: .5, ink: .35, mott: .3 });
      let a0 = Math.PI / 2;
      DATA.forEach((pc, i) => { const len = pc / 100 * Math.PI * 2, sg = new T.Group(), R = 2.95;
        const cyl = new T.Mesh(new T.CylinderGeometry(R, R, .6, 40, 1, false, a0, len), [side, top, side]); cyl.position.y = .05; sg.add(cyl);
        { const p = cyl.geometry.attributes.position, uv = cyl.geometry.attributes.uv; for (let j = 0; j < p.count; j++) if (p.getY(j) > .29) { uv.setXY(j, p.getX(j) / (2 * R) + .5, p.getZ(j) / (2 * R) + .5); const r = Math.hypot(p.getX(j), p.getZ(j)); p.setY(j, .3 + .12 * Math.sin(Math.min(1, r / R) * Math.PI)); } p.needsUpdate = true; cyl.geometry.computeVertexNormals(); }
        for (const a of [a0, a0 + len]) { const f = new T.Mesh(new T.PlaneGeometry(R, .6), fill); f.geometry.translate(R / 2, 0, 0); f.rotation.y = a - Math.PI / 2; f.position.y = .05; sg.add(f); }
        const crimp = new T.Mesh(new T.TorusGeometry(R - .05, .16, 8, 60, len), side); crimp.rotation.set(Math.PI / 2, 0, -a0 - len + Math.PI / 2 - Math.PI / 2); crimp.position.y = .38; crimp.rotation.z = Math.PI / 2 - a0 - len; sg.add(crimp);
        sg.userData.mid = a0 + len / 2; g.add(sg); slices.push(sg); a0 += len; });
      const sh = shadow(9, 9, .25); sh.position.y = -.56; g.add(sh);
      return {
        live: () => lifts.some(l => l.busy),
        update(dt) {
          C.cur = C.cur ?? 0;
          slices.forEach((s, i) => { lifts[i].to = i === C.cur ? 1 : 0; const k = lifts[i].step(dt), m = s.userData.mid; s.position.set(Math.sin(m) * k * 1.1, k * .45, Math.cos(m) * k * 1.1); s.rotation.set(Math.cos(m) * k * .12, 0, -Math.sin(m) * k * .12); });
        }
      };
    } });
    if (!C) return;
    const ws = $$('.bud-w', card);
    const read = () => { const i = ws.findIndex(w => w.classList.contains('on')); if (i >= 0 && i !== C.cur) { C.cur = i; C.poke(1600); } };
    read(); new MutationObserver(read).observe($('.bud-p', card), { subtree: true, attributes: true, attributeFilter: ['class'] });
  };

  /* =====================================================================
     Pet feeder: the biscuit jar is glass; the dog's biscuits really leave it, and the lid lifts at feeding time
     ===================================================================== */
  R3.pet = card => {
    const jar = $('.pet-jar', card); if (!jar) return; let lid, lidS = spring(0, 130, 10), bones = [], bS = [0, 1, 2].map(() => spring(1, 120, 10));
    const C = stage(card, jar, { pad: [10, 8], rx: .15, ry: -.3, tilt: .7, build: C => {
      const g = new T.Group(); g.position.y = -.35; C.root.add(g);
      const bm = paint({ mat: { color: '#E8C68A', roughness: .75 }, post: .5, ink: .45, inkc: '#7A5020', mott: .35, brush: 6 });
      for (let i = 0; i < 3; i++) { const b = bone(bm, .85); b.position.set([-.25, .35, -.05][i], [-1.3, -.85, -.35][i], [.1, -.1, .15][i]); b.rotation.set(.2, .3 * i, [-.2, .4, .1][i]); g.add(b); bones.push(b); }
      const glass = new T.MeshPhysicalMaterial({ color: '#E6F2FF', roughness: .06, transparent: true, opacity: .22, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false, side: T.DoubleSide });
      const body = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 3.6, 40, 1, true), glass); body.renderOrder = 2; g.add(body);
      const bot = new T.Mesh(new T.CircleGeometry(1.25, 32), glass); bot.rotation.x = -Math.PI / 2; bot.position.y = -1.8; g.add(bot);
      const rimM = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}', fragmentShader: 'varying vec3 vN,vV;void main(){float f=1.-abs(dot(vN,vV));gl_FragColor=vec4(.85,.92,1.,pow(f,2.5)*.8);}', side: T.DoubleSide });
      const rim = new T.Mesh(new T.CylinderGeometry(1.26, 1.26, 3.6, 40, 1, true), rimM); rim.renderOrder = 3; g.add(rim);
      const label = ctex(256, 128, (x, w, h) => { x.fillStyle = '#FFF6E6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#B5362F'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#B5362F'; x.font = 'italic bold 44px Georgia'; x.textAlign = 'center'; x.fillText('Treats', w / 2, h / 2 + 16); });
      const lb = new T.Mesh(new T.CylinderGeometry(1.27, 1.27, .9, 40, 1, true, -.7, 1.4), paint({ mat: { map: label, roughness: .8 }, post: .4, ink: .2, mott: .1 })); lb.position.y = .35; lb.rotation.y = 0; g.add(lb);
      lid = new T.Group(); lid.position.set(-1.1, 1.8, 0); g.add(lid);
      const red = paint({ mat: { color: '#B5362F', roughness: .45 }, post: .55, ink: .5, inkc: '#3A0808' });
      const lt = new T.Mesh(new T.CylinderGeometry(1.35, 1.35, .45, 40), red); lt.position.set(1.1, .2, 0); lid.add(lt);
      const kb = new T.Mesh(new T.SphereGeometry(.3, 16, 10), GOLD()); kb.position.set(1.1, .6, 0); lid.add(kb);
      const sh = shadow(4, 1.6, .3); sh.position.y = -1.82; g.add(sh);
      return {
        live: () => lidS.busy || bS.some(s => s.busy),
        update(dt) {
          const n = [0, 1, 2, 3].find(i => card.classList.contains('n' + i)) ?? 0, open = card.classList.contains('full') || card.classList.contains('wag') && !card.classList.contains('eat');
          lidS.to = open ? 1 : 0; const l = lidS.step(dt); lid.rotation.z = l * .42; lid.position.y = 1.8 + l * .1;
          bones.forEach((b, i) => { bS[i].to = i < 3 - n ? 1 : 0; const k = bS[i].step(dt); b.scale.setScalar(.001 + Math.max(0, k)); b.visible = k > .02; });
        }
      };
    } });
    if (C) new MutationObserver(() => C.poke(1600)).observe(card, { attributes: true, attributeFilter: ['class'] });
  };

  /* =====================================================================
     Kettle: an enamel kettle with a snowflake band on a stove ring that glows as it heats; it rattles near the boil
     ===================================================================== */
  R3.ktl = card => {
    const el = $('.ktl-p svg', card); let lid, ring, ringM, heat = 0, kett;
    const C = stage(card, el, { pad: [8, 6], rx: .18, ry: -.2, tilt: .7, build: C => {
      const g = new T.Group(); g.position.y = -.4; C.root.add(g); kett = new T.Group(); g.add(kett);
      const red = paint({ physical: true, mat: { color: '#B42A22', roughness: .3, clearcoat: .8 }, post: .55, ink: .5, inkc: '#3A0808', mott: .14 });
      const prof = [[0, -2.0], [1.9, -2.0], [2.35, -1.5], [2.5, -.5], [2.3, .5], [1.7, 1.15], [1.05, 1.35], [0, 1.35]].map(([x, y]) => new T.Vector2(x, y));
      kett.add(new T.Mesh(new T.LatheGeometry(prof, 64), red));
      const band = ctex(512, 64, (x, w, h) => { x.fillStyle = '#F4EAD6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#B42A22'; x.lineWidth = 3; for (let i = 0; i < 10; i++) { const cx = i * w / 10 + w / 20, cy = h / 2; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; x.beginPath(); x.moveTo(cx - Math.cos(a) * 16, cy - Math.sin(a) * 16); x.lineTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16); x.stroke(); } }
        x.fillStyle = '#2B6449'; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5); }, { wrap: true });
      const bd = new T.Mesh(new T.CylinderGeometry(2.49, 2.44, .8, 64, 1, true), paint({ mat: { map: band, roughness: .4 }, post: .45, ink: .3, mott: .12 })); bd.position.y = -.65; kett.add(bd);
      lid = new T.Group(); lid.position.y = 1.35; kett.add(lid);
      const ld = new T.Mesh(new T.SphereGeometry(1.1, 32, 12, 0, Math.PI * 2, 0, Math.PI * .4), red); ld.scale.y = .6; lid.add(ld);
      const kn = new T.Mesh(new T.SphereGeometry(.28, 16, 10), paint({ mat: { color: '#1E1410', roughness: .4 } })); kn.position.y = .72; lid.add(kn);
      const sp = new T.CatmullRomCurve3([new T.Vector3(1.9, -.9, 0), new T.Vector3(2.9, -.4, 0), new T.Vector3(3.4, .5, 0), new T.Vector3(3.7, .9, 0)]);
      kett.add(new T.Mesh(new T.TubeGeometry(sp, 20, .26, 12), red));
      const hc = new T.CatmullRomCurve3([new T.Vector3(-1.4, 1.0, 0), new T.Vector3(-1.2, 2.5, 0), new T.Vector3(0, 3.0, 0), new T.Vector3(1.2, 2.5, 0), new T.Vector3(1.4, 1.0, 0)]);
      kett.add(new T.Mesh(new T.TubeGeometry(hc, 30, .16, 10), paint({ mat: { color: '#1E1410', roughness: .4 }, ink: .3 })));
      const wd = new T.Mesh(new T.CapsuleGeometry(.24, 1.4, 4, 12), paint({ mat: { color: '#7A4A26', roughness: .6 }, mott: .5, brush: 5 })); wd.rotation.z = Math.PI / 2; wd.position.y = 2.95; kett.add(wd);
      /* the stove ring underneath */
      ringM = new T.MeshStandardMaterial({ color: '#2A2420', emissive: '#FF5A1E', emissiveIntensity: 0, roughness: .6, metalness: .4 });
      ring = new T.Mesh(new T.TorusGeometry(1.7, .14, 8, 48), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = -2.1; g.add(ring);
      C.rg = glow('#FF7A2E', 5, 0); C.rg.position.y = -2.0; g.add(C.rg);
      const sh = shadow(6, 2, .3); sh.position.y = -2.15; g.add(sh);
      return {
        live: () => heat > .01,
        update(dt, t) {
          const k = clamp(parseFloat(card.style.getPropertyValue('--k')) || 0, 0, 1), on = card.classList.contains('heat'); heat = mix(heat, on ? .4 + k * .6 : 0, dt ? Math.min(1, dt * 2) : 1);
          ringM.emissiveIntensity = heat * 2.4 * (.9 + .1 * Math.sin(t * 7)); C.rg.material.opacity = heat * .55;
          const rat = on && k > .78 ? (k - .78) / .22 : 0; lid.rotation.z = Math.sin(t * 38) * .05 * rat; lid.position.y = 1.35 + Math.abs(Math.sin(t * 31)) * .08 * rat; kett.rotation.z = Math.sin(t * 27) * .012 * rat;
        }
      };
    } });
    if (C) new MutationObserver(() => C.poke(1200)).observe(card, { attributes: true, attributeFilter: ['class'] });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(run, 0)); else setTimeout(run, 0);
  window.GL3D = { T, run, R3, TOUCH, paint, stage, spring, env, GOLD, BRASS, ctex, dotTex, glowTex, twinkleTex, glow, shadow, firRing, berries, hollyLeaf, leafGeo, steam, FLAME,
    clamp, mix, rnd, srnd: (a, b) => srnd(a, b), reseed: n => { seed = n; }, PX, quiet };
})();
