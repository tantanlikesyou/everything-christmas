/* shade.js: small three.js shader layers for widget cards. Needs three.min.js (a global THREE).

   One WebGL context serves every card on the page. Each layer is a plain 2D canvas inside the card;
   the shared renderer draws a card's shader and the result is copied across, so eighty cards cost
   one context, and nothing is drawn for a card that is off screen or has nothing moving.

     const sh = Shade.mount(card, {
       layers: [{ fragment: BACK }, { fragment: FRONT, after: artElement }],   // under everything, or just after an element
       uniforms: { uHeat: 0 },          // your own numbers, shared by the layers; vec2 as [x, y]
       live: () => heat > 0,            // return true while the shader has motion of its own
       parallax: 1.5                    // optional: sets --shx / --shy on the card in px for a little depth
     });
     sh.set('uHeat', .6);  sh.tap(x, y);  sh.poke();  sh.destroy();

   Every fragment shader gets:  vec2 px (card pixels, y down)  through  SHADE_PX,  and the uniforms
     uTime (s)  uSize (card px)  uPtr (pointer, card px, on a spring)  uVel (px/s)  uHover (0..1)
     uTap (card px)  uTapT (seconds since the last tap)  uPar (the parallax shift in px)
   plus hash21(), vnoise(), fbm(), over() for building up premultiplied colour, and grain() to finish with.
   Returns null when WebGL is not there, so keep whatever the card showed before as the fallback. */
(function (root) {
  const D = root.document, T = root.THREE;
  const RM = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const HEAD = `varying vec2 vUv;
uniform float uTime,uHover,uTapT;uniform vec2 uSize,uPtr,uVel,uTap,uPar;
#define SHADE_PX (vec2(vUv.x,1.-vUv.y)*uSize)
float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
/* lays a colour over what is there; both stay premultiplied */
void over(inout vec4 acc,vec3 c,float a){a=clamp(a,0.,1.);acc=vec4(acc.rgb*(1.-a)+c*a,acc.a*(1.-a)+a);}
/* a grain of noise in the last bit, so soft light does not show as rings */
vec4 grain(vec4 acc){float n=(hash21(gl_FragCoord.xy)-.5)*(1.8/255.);float a=clamp(acc.a+n*step(.002,acc.a),0.,1.);return vec4(acc.rgb*(a/max(acc.a,1e-4)),a);}
`;
  let R = null, scene, cam, quad, dead = false, lost = false, raf = 0, slow = 0, last = 0, RW = 0, RH = 0;
  const all = new Set();

  function boot() {
    if (R || dead) return R;
    if (!T) { dead = true; return null; }
    try {
      /* ask quietly first, so a browser without WebGL is not sent an error by three.js */
      const probe = D.createElement('canvas'), g = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!g) { dead = true; return null; }
      const lose = g.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      const c = D.createElement('canvas');
      R = new T.WebGLRenderer({ canvas: c, alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' });
      R.setPixelRatio(1); R.setClearColor(0x000000, 0); R.setScissorTest(true);
      /* 3D layers: soft, colour-true tone mapping, so reds stay red and gold stays gold */
      R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1;
      scene = new T.Scene(); cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
      c.addEventListener('webglcontextrestored', () => { lost = false; for (const s of all) s.poke(); });
    } catch (e) { R = null; dead = true; }
    return R;
  }
  const zoomOf = el => { if (el.currentCSSZoom) return el.currentCSSZoom; let z = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const v = parseFloat(root.getComputedStyle(n).zoom); if (v && v !== 1) z *= v; } return z; };

  const shown = el => el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : root.getComputedStyle(el).visibility !== 'hidden';
  function draw(s, now) {
    const card = s.card, w = card.clientWidth, h = card.clientHeight; if (!w || !h) return;
    if (now - s.zt > 700) { s.zt = now; s.z = zoomOf(card); }
    const k0 = Math.min(2, Math.max(1, (root.devicePixelRatio || 1) * s.z));
    s.U.uSize.value.set(w, h);
    for (const L of s.layers) {
      /* a layer can cover just a box of the card (3D layers sit over the art they stand in for) */
      let lw = w, lh = h;
      if (L.box) { const b = L.box(); if (!b) continue; const key = b.map(v => v.toFixed(1)).join();
        if (key !== L.bk) { L.bk = key; Object.assign(L.cv.style, { left: b[0] + 'px', top: b[1] + 'px', width: b[2] + 'px', height: b[3] + 'px' }); }
        lw = b[2]; lh = b[3]; }
      const k = L.render ? Math.min(2.5, k0 * (L.ss || 1)) : k0, bw = Math.round(lw * k), bh = Math.round(lh * k);
      if (bw > RW || bh > RH) { RW = Math.max(RW, bw); RH = Math.max(RH, bh); R.setSize(RW, RH, false); }
      if (L.cv.width !== bw || L.cv.height !== bh) { L.cv.width = bw; L.cv.height = bh; }
      R.setViewport(0, 0, bw, bh); R.setScissor(0, 0, bw, bh); R.clear();
      if (L.render) L.render(R, lw, lh, s.U, s.dt || .016); else { quad.material = L.mat; R.render(scene, cam); }
      L.ctx.clearRect(0, 0, bw, bh); L.ctx.drawImage(R.domElement, 0, RH - bh, bw, bh, 0, 0, bw, bh);
    }
  }

  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let again = false, later = false;
    if (R && !lost && !D.hidden) for (const s of all) {
      if (!s.seen || s.card.classList.contains('vm-off')) continue;
      const still = RM(), live = !still && s.live && s.live();
      if (!live && now > s.until && !s.dirty) continue;
      /* motion of its own runs at half rate; anything the hand is doing gets every frame */
      if (live && now > s.until && !s.dirty && now - s.drawn < 30) { again = true; continue; }
      /* a card that is laid out but hidden (another coat of the same widget, say) is kept roughly up to date at a few frames a second */
      if (!shown(s.card)) { if (now - s.drawn < 240) { later = true; continue; } s.p.x = s.p.tx; s.p.y = s.p.ty; s.p.vx = s.p.vy = 0; s.p.h = s.p.th; }
      /* the pointer rides a spring, so light and steam follow the hand a moment late and settle */
      const U = s.U, P = s.p;
      if (still) { P.x = P.tx; P.y = P.ty; P.vx = P.vy = 0; P.h = P.th; }
      else {
        for (let i = 0, n = 2; i < n; i++) { const d = dt / n;
          P.vx += (-(P.x - P.tx) * 150 - P.vx * 17) * d; P.vy += (-(P.y - P.ty) * 150 - P.vy * 17) * d; P.x += P.vx * d; P.y += P.vy * d; }
        P.h += (P.th - P.h) * Math.min(1, dt * 7);
      }
      U.uPtr.value.set(P.x, P.y); U.uVel.value.set(P.vx, P.vy); U.uHover.value = P.h;
      U.uTime.value = still ? 0 : (now - s.t0) / 1000; U.uTapT.value = still ? 99 : (now - s.tapAt) / 1000;
      if (s.par) { const w = s.card.clientWidth || 1, h = s.card.clientHeight || 1, ox = (P.x / w - .5) * 2 * s.par * P.h, oy = (P.y / h - .5) * 2 * s.par * P.h;
        U.uPar.value.set(ox, oy); const a = ox.toFixed(2), b = oy.toFixed(2); if (a !== s.pa || b !== s.pb) { s.pa = a; s.pb = b; s.card.style.setProperty('--shx', a); s.card.style.setProperty('--shy', b); } }
      if (s.tick) s.tick(dt, U); s.dt = dt;
      draw(s, now); s.dirty = false; s.drawn = now;
      if (live || now < s.until) again = true;
    }
    if (again) kick(); else if (later && !slow) slow = root.setTimeout(() => { slow = 0; kick(); }, 130);
  }
  function kick() { if (!raf) raf = root.requestAnimationFrame(frame); }

  function mount(card, o = {}) {
    if (!boot()) return null;
    const U = { uTime: { value: 0 }, uSize: { value: new T.Vector2(1, 1) }, uPtr: { value: new T.Vector2() }, uVel: { value: new T.Vector2() }, uHover: { value: 0 }, uTap: { value: new T.Vector2(-999, -999) }, uTapT: { value: 99 }, uPar: { value: new T.Vector2() } };
    for (const k in (o.uniforms || {})) { const v = o.uniforms[k]; U[k] = { value: Array.isArray(v) ? (v.length === 2 ? new T.Vector2(...v) : v.length === 3 ? new T.Vector3(...v) : new T.Vector4(...v)) : v }; }
    const rest = o.rest || [.28, .16];
    const s = { card, U, layers: [], live: o.live, tick: o.tick, par: o.parallax || 0, seen: !root.IntersectionObserver, until: 0, dirty: true, drawn: -1e9, t0: root.performance.now(), tapAt: -1e9, z: 1, zt: -1e9,
      p: { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, h: 0, th: 0 } };
    const home = () => { s.p.tx = card.clientWidth * rest[0]; s.p.ty = card.clientHeight * rest[1]; };
    home(); s.p.x = s.p.tx; s.p.y = s.p.ty;
    if (root.getComputedStyle(card).position === 'static') card.style.position = 'relative';
    for (const l of (o.layers || [])) {
      const cv = D.createElement('canvas'); cv.className = 'sh-c' + (l.after ? ' sh-f' : ' sh-b'); cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;' + (l.box ? '' : 'border-radius:inherit;') + (l.style || '');
      if (l.before && l.before.parentNode) l.before.parentNode.insertBefore(cv, l.before);
      else if (l.after && l.after.parentNode) l.after.parentNode.insertBefore(cv, l.after.nextSibling); else card.insertBefore(cv, card.firstChild);
      const mat = l.render ? null : new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: HEAD + l.fragment, uniforms: U, depthTest: false, depthWrite: false, blending: T.NoBlending });
      s.layers.push({ cv, ctx: cv.getContext('2d'), mat, box: l.box, render: l.render, ss: l.ss });
    }
    const at = e => { const r = card.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * card.clientWidth, (e.clientY - r.top) / r.height * card.clientHeight]; };
    const on = (t, f) => card.addEventListener(t, f, { passive: true });
    on('pointerenter', e => { const [x, y] = at(e); s.p.tx = x; s.p.ty = y; s.p.th = 1; s.poke(1600); });
    on('pointermove', e => { const [x, y] = at(e); s.p.tx = x; s.p.ty = y; s.p.th = 1; s.poke(1600); });
    const out = () => { s.p.th = 0; home(); s.poke(1800); };
    on('pointerleave', out); on('pointercancel', out);
    on('pointerdown', e => { const [x, y] = at(e); s.tap(x, y); });
    on('pointerup', e => { if (e.pointerType !== 'mouse') out(); });
    s.poke = ms => { s.dirty = true; s.until = Math.max(s.until, root.performance.now() + (ms || 400)); kick(); };
    s.set = (k, v) => { if (!U[k]) return; if (typeof v === 'number') { if (U[k].value !== v) { U[k].value = v; s.poke(); } } else { U[k].value.set(...v); s.poke(); } };
    s.get = k => U[k] && U[k].value;
    s.tap = (x, y) => { U.uTap.value.set(x, y); s.tapAt = root.performance.now(); s.poke(1200); };
    s.destroy = () => { all.delete(s); if (s.io) s.io.disconnect(); for (const L of s.layers) { L.cv.remove(); if (L.mat) L.mat.dispose(); } };
    if (root.IntersectionObserver) { s.io = new IntersectionObserver(es => { for (const e of es) { s.seen = e.isIntersecting; if (s.seen) s.poke(); } }, { rootMargin: '60px' }); s.io.observe(card); }
    all.add(s); s.poke();
    return s;
  }
  root.addEventListener('resize', () => { for (const s of all) { s.zt = -1e9; s.poke(); } });
  D.addEventListener('visibilitychange', () => { if (!D.hidden) for (const s of all) s.poke(); });
  root.Shade = { mount, T, get ok() { return !!boot(); }, get renderer() { return boot(); }, get count() { return all.size; } };
})(window);
