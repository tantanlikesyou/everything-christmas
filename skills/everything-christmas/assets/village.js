/* Christmas storybook: a small painter for a snowy village at night.
   Scene(w, h, seed) collects painted shapes (sky, hills, houses, pines) and returns:
     .svg()      the static painting, with a brush filter that wobbles every edge
                 ({ bare: true } leaves out the paper texture, for a piece with no sky behind it)
     .overlay()  an unfiltered layer for things that change: window light, bulbs, flames, stars, fireworks
   Loose pieces for dressing a widget: snowcap(), sprig(), garland(), gift().
   Keep anything that animates in the overlay. Filtered layers must stay still.
   Small pieces (under about 32px) are painted with a finer brush so they keep their shape. */
(function (root) {
  const PAL = {
    sky0: '#080D2E', sky1: '#111A58', sky2: '#2638A0',
    hillA: '#6F7FD6', hillB: '#8E9CEA', hillC: '#B3BCF5',
    snow: '#EEF0FF', snowSh: '#B9C2F3', blush: '#FBD9EA', butter: '#FFF1C9',
    pink: '#F58DB0', yellow: '#F7CF63', mint: '#8FD6E6', coral: '#EE7B5E', cream: '#FBEBC2', lilac: '#C9A8EE',
    pine: '#1E5F6E', pine2: '#2E8388', trunk: '#5B3A2E',
    glow: '#FFD45E', glowHot: '#FFB03A', door: '#B8432E', brick: '#C4563C', ink: '#141B4D', pane: '#252C6A',
    fwPink: '#FF8FB8', fwGold: '#FFD25E', fwCyan: '#7FE0FF', fwMint: '#9CF2C8'
  };
  const BULBS = [PAL.fwPink, PAL.fwGold, PAL.fwCyan, PAL.fwMint];

  const f = n => +(+n).toFixed(1), f2 = n => +(+n).toFixed(3);
  const lum = c => { const v = parseInt(c.slice(1), 16); return ((v >> 16) * .299 + ((v >> 8) & 255) * .587 + (v & 255) * .114) / 255; };
  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = s => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
    return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1);
  }
  function rng(a) {
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  const FILTERS =
    '<filter id="vbrushS" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.5" xChannelSelector="R" yChannelSelector="G"/></filter>' +
    '<filter id="vbrush" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>' +
    '<filter id="vstreak" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".014 .25" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.5 0 0 0 -.6"/></filter>' +
    '<filter id="vgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.2 0 0 0 -.55"/></filter>' +
    /* gouache on paper: a hand-cut edge, uneven pigment, and paper grain in light and dark specks */
    '<filter id="pGouache" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".1" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale=".9" xChannelSelector="R" yChannelSelector="G" result="g"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="11" result="m"/><feColorMatrix in="m" type="matrix" values="0 0 0 0 .28  0 0 0 0 .08  0 0 0 0 .12  .55 0 0 0 -.2" result="mm"/><feComposite in="mm" in2="g" operator="in" result="mc"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .84  .5 0 0 0 -.23" result="nl"/><feComposite in="nl" in2="g" operator="in" result="nc"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 .2  0 0 0 0 .08  0 0 0 0 .1  0 .42 0 0 -.2" result="nd"/><feComposite in="nd" in2="g" operator="in" result="ndc"/><feMerge><feMergeNode in="g"/><feMergeNode in="mc"/><feMergeNode in="nc"/><feMergeNode in="ndc"/></feMerge></filter>' +
    /* the same hand on pale paint (skin, cream, fur): the edge and a breath of uneven pigment, no specks */
    '<filter id="pGouacheL" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".1" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale=".9" xChannelSelector="R" yChannelSelector="G" result="g"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="3" seed="11" result="m"/><feColorMatrix in="m" type="matrix" values="0 0 0 0 .45  0 0 0 0 .25  0 0 0 0 .2  .32 0 0 0 -.13" result="mm"/><feComposite in="mm" in2="g" operator="in" result="mc"/><feMerge><feMergeNode in="g"/><feMergeNode in="mc"/></feMerge></filter>' +
    /* snow paint: the same wobbling edge, a cold blue mottle where pigment pools and a few bright crystals, never warm or grey */
    '<filter id="pSnow" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".1" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale=".9" xChannelSelector="R" yChannelSelector="G" result="g"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="21" result="m"/><feColorMatrix in="m" type="matrix" values="0 0 0 0 .55  0 0 0 0 .66  0 0 0 0 .86  .5 0 0 0 -.2" result="mm"/><feComposite in="mm" in2="g" operator="in" result="mc"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="13" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  3 0 0 0 -2.05" result="nl"/><feComposite in="nl" in2="g" operator="in" result="nc"/><feMerge><feMergeNode in="g"/><feMergeNode in="mc"/><feMergeNode in="nc"/></feMerge></filter>' +
    /* a dry brush: the stroke breaks up into bristle streaks, across (H) or down (V) */
    '<filter id="pDryH" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".06 .95" numOctaves="2" seed="8" result="s"/><feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -1.3" result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/></filter>' +
    '<filter id="pDryV" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".95 .06" numOctaves="2" seed="8" result="s"/><feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -1.3" result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/></filter>' +
    '<filter id="pSoft1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter><filter id="pSoft2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="pSoft4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.8"/></filter>';
  const halo = (id, c, a) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".2" stop-color="${c}" stop-opacity="${f2(a * .62)}"/><stop offset=".5" stop-color="${c}" stop-opacity="${f2(a * .2)}"/><stop offset=".78" stop-color="${c}" stop-opacity="${f2(a * .05)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const GLASS = '<radialGradient id="vwin" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#FFF7D6"/><stop offset=".5" stop-color="#FFDB72"/><stop offset="1" stop-color="#F6A93A"/></radialGradient>';
  const GRADS = halo('vhalo', PAL.glow, .7) + halo('vhalo2', '#FFFFFF', .6) + BULBS.map((c, i) => halo('vh' + i, c, .75)).join('') + GLASS;
  const defs = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${FILTERS}${GRADS}</defs></svg>`;

  function Scene(w, h, seed) {
    if (!(this instanceof Scene)) return new Scene(w, h, seed);
    this.w = w; this.h = h; this.rand = rng(seed || 7); this.p = []; this.lights = []; this.hn = 0;
    this.id = 'v' + (seed || 7) + 'x' + Math.round(w); this.gdefs = ''; this.ms = 1e9;
  }
  const S = Scene.prototype;
  S.note = function (n) { if (n < this.ms) this.ms = n; return this; };
  S.brush = function (o = {}) { return (o.fine ?? this.ms < 32) ? 'vbrushS' : 'vbrush'; };

  S.sky = function (o = {}) {
    const { w, h, id } = this, r = this.rand;
    this.gdefs += `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.top || PAL.sky0}"/><stop offset=".58" stop-color="${o.mid || PAL.sky1}"/><stop offset="1" stop-color="${o.low || PAL.sky2}"/></linearGradient>`;
    this.p.push(`<rect x="-8" y="-8" width="${w + 16}" height="${h + 16}" fill="url(#${id}s)"/>`);
    for (let i = 0; i < 6; i++) {
      const y = h * (.3 + .1 * i) + r() * 8;
      this.p.push(`<path d="M-10 ${f(y)} Q ${f(w * .3)} ${f(y - 5 - r() * 7)} ${f(w * .6)} ${f(y + 2)} T ${w + 10} ${f(y - 3)}" stroke="${PAL.sky2}" stroke-width="${f(5 + r() * 7)}" stroke-linecap="round" fill="none" opacity="${f(.06 + r() * .1)}"/>`);
    }
    return this;
  };

  /* pts: [[x,y],...] left to right. The hill fills everything below the line. */
  S.hill = function (pts, color, o = {}) {
    const { w, h } = this, r = this.rand, n = pts.length - 1, light = lum(color) > .85;
    let d = `M-10 ${f(pts[0][1])}`;
    for (let i = 0; i < n; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1]; d += ` Q ${f(a)} ${f(b)} ${f((a + c) / 2)} ${f((b + e) / 2)}`; }
    d += ` L ${w + 10} ${f(pts[n][1])}`;
    this.p.push(`<path d="${d} L ${w + 10} ${h + 10} L -10 ${h + 10} Z" fill="${color}"/>`);
    this.p.push(`<path d="${d}" transform="translate(0 2.4)" stroke="${o.rim || (light ? PAL.snowSh : mix(color, '#FFFFFF', .5))}" stroke-width="${o.rimW || 2.2}" fill="none" opacity="${o.rimOp ?? (light ? .55 : .7)}" stroke-linecap="round"/>`);
    const k = o.daubs ?? 5, cols = o.daubCols || [PAL.snowSh, PAL.blush, PAL.butter, '#FFFFFF'];
    for (let i = 0; i < k; i++) {
      const j = Math.floor(r() * n), [a, b] = pts[j], [c, e] = pts[j + 1], t = r();
      const x = a + (c - a) * t, yy = b + (e - b) * t + 7 + r() * 16;
      this.p.push(`<path d="M${f(x)} ${f(yy)} q ${f(7 + r() * 9)} ${f(-2 - r() * 3)} ${f(16 + r() * 14)} 1" stroke="${cols[Math.floor(r() * cols.length)]}" stroke-width="${f(1.8 + r() * 2.4)}" stroke-linecap="round" fill="none" opacity="${o.daubOp || .4}"/>`);
    }
    return this;
  };

  /* (x, y) is the front-left corner on the ground. g groups the windows so one house lights at once. */
  S.house = function (x, y, w, h, color, o = {}) {
    const P = this.p, s = o.side ?? w * .62, k = s * .2, gh = w * .5, dk = mix(color, PAL.ink, .3), snow = PAL.snow;
    const g = o.g ?? this.hn++;
    this.note(Math.max(w, h));
    P.push(`<path d="M${f(x)} ${f(y)} V${f(y - h)} L${f(x + w / 2)} ${f(y - h - gh)} L${f(x + w)} ${f(y - h)} V${f(y)} Z" fill="${color}"/>`);
    P.push(`<path d="M${f(x + w)} ${f(y)} V${f(y - h)} L${f(x + w + s)} ${f(y - h - k)} V${f(y - k)} Z" fill="${dk}"/>`);
    P.push(`<path d="M${f(x + 2)} ${f(y - h * .28)} h${f(w - 4)}" stroke="${mix(color, '#FFFFFF', .4)}" stroke-width="${f(h * .14)}" opacity=".4" stroke-linecap="round"/>`);
    P.push(`<path d="M${f(x + w / 2)} ${f(y - h - gh)} L${f(x + w / 2 + s)} ${f(y - h - gh - k)} L${f(x + w + s + 2)} ${f(y - h - k + 1)} L${f(x + w + 1)} ${f(y - h + 1)} Z" fill="${snow}"/>`);
    P.push(`<path d="M${f(x + w * .78)} ${f(y - h - gh * .45)} L${f(x + w * .78 + s)} ${f(y - h - gh * .45 - k)} L${f(x + w + s + 2)} ${f(y - h - k + 1)} L${f(x + w + 1)} ${f(y - h + 1)} Z" fill="${PAL.snowSh}" opacity=".8"/>`);
    if (o.chimney !== false) {
      const cx = x + w * .62 + s * .5, cy = y - h - gh * .62 - k * .5, cw = Math.max(3, w * .15), ch = w * .3;
      P.push(`<rect x="${f(cx)}" y="${f(cy - ch)}" width="${f(cw)}" height="${f(ch)}" fill="${PAL.brick}"/><ellipse cx="${f(cx + cw / 2)}" cy="${f(cy - ch)}" rx="${f(cw * .78)}" ry="${f(cw * .34)}" fill="${snow}"/>`);      if (o.smoke !== false) this.lights.push({ g: o.gs ? o.gs[0] : g, smoke: true, x: cx + cw / 2, y: cy - ch - cw * .5, r: Math.max(1.3, cw * .6), dy: Math.max(7, w * .5) });
    }
    P.push(`<path d="M${f(x - 2.5)} ${f(y - h + 2.5)} L${f(x + w / 2)} ${f(y - h - gh - 1)} L${f(x + w + 2)} ${f(y - h + 2.5)}" stroke="${snow}" stroke-width="${f(Math.max(2.4, w * .12))}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`);
    let wi = 0;
    const win = (wx, wy, ww, wh) => { P.push(`<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww)}" height="${f(wh)}" rx=".6" fill="${PAL.pane}"/>`); this.lights.push({ g: o.gs ? o.gs[wi++] : g, x: wx, y: wy, w: ww, h: wh }); };
    const ww = w * .24, wh = h * .42, wy = y - h * .82;
    if (o.door !== false) {
      const dw = w * .24, dh = h * .58, dx = x + w * .16;
      P.push(`<path d="M${f(dx)} ${f(y)} v${f(-dh + dw / 2)} a${f(dw / 2)} ${f(dw / 2)} 0 0 1 ${f(dw)} 0 V${f(y)} Z" fill="${PAL.door}"/>`);
      win(x + w * .58, wy, ww, wh);
    } else { win(x + w * .16, wy, ww, wh); win(x + w * .6, wy, ww, wh); }
    const aw = w * .17; win(x + w / 2 - aw / 2, y - h - gh * .45, aw, aw);
    if (s > 8) win(x + w + s * .32, wy - k * .45, s * .34, wh * .9);
    P.push(`<ellipse cx="${f(x + (w + s) / 2)}" cy="${f(y + 1)}" rx="${f((w + s) * .6)}" ry="${f(Math.max(2, h * .12))}" fill="${snow}" opacity=".92"/>`);
    /* the windows throw a pool of warm light on the snow in front */
    this.lights.push({ g: o.gs ? o.gs[0] : g, pool: true, x: x + w * .55, y: y + Math.max(2, h * .14), rx: (w + s) * .62, ry: Math.max(2.4, h * .2) });
    return this;
  };

  /* A tall narrow townhouse with rows of two windows, for bars and columns. (x, y) is the
     front-left corner on the ground. All its windows are one light group, so it lights at once. */
  S.rowhouse = function (x, y, w, h, color, o = {}) {
    const P = this.p, g = o.g ?? this.hn++, rows = Math.max(1, o.rows || 3), gh = w * .42, dk = mix(color, PAL.ink, .3), snow = PAL.snow;
    this.note(w);
    P.push(`<path d="M${f(x)} ${f(y)} V${f(y - h)} L${f(x + w / 2)} ${f(y - h - gh)} L${f(x + w)} ${f(y - h)} V${f(y)} Z" fill="${color}"/>`);
    P.push(`<path d="M${f(x + w)} ${f(y)} V${f(y - h)} L${f(x + w * .76)} ${f(y - h - gh * .48)} V${f(y)} Z" fill="${dk}" opacity=".5"/>`);
    if (o.chimney !== false) {
      const cw = Math.max(2.6, w * .16), cx = x + w * .66, cy = y - h - gh * .2, ch = w * .32;
      P.push(`<rect x="${f(cx)}" y="${f(cy - ch)}" width="${f(cw)}" height="${f(ch)}" fill="${PAL.brick}"/><ellipse cx="${f(cx + cw / 2)}" cy="${f(cy - ch)}" rx="${f(cw * .78)}" ry="${f(cw * .34)}" fill="${snow}"/>`);      if (o.smoke !== false) this.lights.push({ g: o.gs ? o.gs[0] : g, smoke: true, x: cx + cw / 2, y: cy - ch - cw * .5, r: Math.max(1.3, cw * .6), dy: Math.max(7, w * .5) });
    }
    P.push(`<path d="M${f(x - 2)} ${f(y - h + 2)} L${f(x + w / 2)} ${f(y - h - gh - 1)} L${f(x + w + 2)} ${f(y - h + 2)}" stroke="${snow}" stroke-width="${f(Math.max(2.2, w * .13))}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`);
    const dz = w * .36, dw = w * .26, ww = w * .24, pitch = (h - dz - w * .1) / rows, wh = Math.min(ww * 1.15, pitch * .62);
    P.push(`<path d="M${f(x + w / 2 - dw / 2)} ${f(y)} v${f(-dz + dw / 2 + 1)} a${f(dw / 2)} ${f(dw / 2)} 0 0 1 ${f(dw)} 0 V${f(y)} Z" fill="${PAL.door}"/>`);
    for (let r = 0; r < rows; r++) for (const wx of [x + w * .16, x + w * .6]) {
      const wy = y - h + w * .1 + r * pitch + (pitch - wh) / 2;
      P.push(`<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww)}" height="${f(wh)}" rx=".6" fill="${PAL.pane}"/>`);
      this.lights.push({ g, x: wx, y: wy, w: ww, h: wh, hr: ww * 1.7 });
    }
    P.push(`<ellipse cx="${f(x + w / 2)}" cy="${f(y + .8)}" rx="${f(w * .7)}" ry="${f(Math.max(1.6, w * .09))}" fill="${snow}" opacity=".92"/>`);
    this.lights.push({ g, pool: true, x: x + w / 2, y: y + 2, rx: w * .8, ry: Math.max(2.2, w * .14) });
    return this;
  };

  /* A small brick hearth. (x, y) is its bottom-left corner. The fire is one light group.
     Its flames sit in a .fgrow group, so a page can scale them: .fgrow{transform:scale(var(--f,1))} */
  S.hearth = function (x, y, w, h, o = {}) {
    const P = this.p, br = PAL.brick, m = w * .1, top = y - h * .86, ox = x + w * .2, ow = w * .6, oh = h * .56;
    this.note(w);
    P.push(`<rect x="${f(x - m * .6)}" y="${f(y - 1)}" width="${f(w + m * 1.2)}" height="${f(Math.max(2.4, h * .07))}" rx="1" fill="#B9A592"/>`);
    P.push(`<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(y - top)}" rx="1.5" fill="${br}"/>`);
    P.push(`<rect x="${f(x + w * .8)}" y="${f(top)}" width="${f(w * .2)}" height="${f(y - top)}" fill="${mix(br, PAL.ink, .4)}" opacity=".5"/>`);
    for (let i = 0; i < 3; i++) P.push(`<path d="M${f(x + w * (.04 + (i % 2) * .08))} ${f(top + (y - top) * (.2 + i * .28))} h${f(w * .13)}" stroke="${mix(br, '#FFFFFF', .4)}" stroke-width="${f(Math.max(1.2, h * .04))}" stroke-linecap="round" opacity=".5"/>`);
    P.push(`<path d="M${f(ox)} ${f(y)} V${f(y - oh + ow / 2)} a${f(ow / 2)} ${f(ow / 2)} 0 0 1 ${f(ow)} 0 V${f(y)} Z" fill="#1B1230"/>`);
    P.push(`<path d="M${f(ox + ow * .16)} ${f(y - 1.6)} L${f(ox + ow * .84)} ${f(y - 3.2)} M${f(ox + ow * .2)} ${f(y - 3.4)} L${f(ox + ow * .8)} ${f(y - 1.4)}" stroke="${PAL.trunk}" stroke-width="${f(Math.max(1.8, h * .06))}" stroke-linecap="round"/><circle cx="${f(ox + ow / 2)}" cy="${f(y - 3)}" r="${f(Math.max(1, w * .04))}" fill="${PAL.glowHot}" opacity=".7"/>`);
    P.push(`<rect x="${f(x - m)}" y="${f(top - h * .1)}" width="${f(w + m * 2)}" height="${f(h * .12)}" rx="1.5" fill="#7A4A32"/><path d="M${f(x - m + 1.5)} ${f(top - h * .1 + 1)} h${f(w + m * 2 - 3)}" stroke="#A9744E" stroke-width="1" stroke-linecap="round" opacity=".8"/>`);
    const gy = top - h * .1, r = this.rand;
    for (let i = 0; i < 9; i++) { const gx = x - m + 2 + (w + m * 2 - 4) * i / 8, a = (r() - .5) * 1.4; P.push(`<path d="M${f(gx)} ${f(gy)} l${f(Math.sin(a) * 4)} ${f(-Math.cos(a) * 3.4 - 1)}" stroke="${i % 2 ? PAL.pine2 : PAL.pine}" stroke-width="1.8" stroke-linecap="round"/>`); }
    for (const t of [.2, .5, .8]) P.push(`<circle cx="${f(x - m + (w + m * 2) * t)}" cy="${f(gy - .6)}" r="${f(Math.max(1.1, w * .035))}" fill="#E8476A"/>`);
    this.lights.push({ g: o.g ?? 'fire', fire: true, x: ox + ow / 2, y: y - 2.6, w: ow * .62, h: oh * .74, hr: h * .95 });
    return this;
  };

  S.pine = function (x, y, h, o = {}) {
    const P = this.p, c = o.color || PAL.pine, w = h * .64, r = this.rand, dk = mix(c, PAL.ink, .42);
    this.note(h);
    P.push(`<rect x="${f(x - h * .04)}" y="${f(y - h * .12)}" width="${f(h * .08)}" height="${f(h * .14)}" fill="${PAL.trunk}"/>`);
    const tiers = [[.56, .06, .5], [.8, .3, .39], [1, .56, .27]];
    for (const [a, b, hw0] of tiers) {
      const ay = y - h * a, by = y - h * b, hw = w * hw0, dy = by - ay, my = ay + dy * .56, sc = by + hw * .36, mid = by + hw * .1;
      P.push(`<path d="M${f(x)} ${f(ay)} Q${f(x - hw * .34)} ${f(my)} ${f(x - hw)} ${f(by)} Q${f(x - hw * .5)} ${f(sc)} ${f(x)} ${f(mid)} Q${f(x + hw * .5)} ${f(sc)} ${f(x + hw)} ${f(by)} Q${f(x + hw * .34)} ${f(my)} ${f(x)} ${f(ay)}Z" fill="${c}"/>`);
      P.push(`<path d="M${f(x)} ${f(ay)} Q${f(x + hw * .34)} ${f(my)} ${f(x + hw)} ${f(by)} Q${f(x + hw * .5)} ${f(sc)} ${f(x + hw * .08)} ${f(mid)}Z" fill="${dk}" opacity=".5"/>`);
      P.push(`<path d="M${f(x - hw * .05)} ${f(ay + dy * .14)} Q${f(x - hw * .36)} ${f(ay + dy * .5)} ${f(x - hw * .8)} ${f(ay + dy * .86)} Q${f(x - hw * .5)} ${f(ay + dy * .84)} ${f(x - hw * .3)} ${f(ay + dy * .62)} Q${f(x - hw * .12)} ${f(ay + dy * .42)} ${f(x - hw * .05)} ${f(ay + dy * .14)}Z" fill="#FFFFFF" opacity=".96"/>`);
      if (o.orn) P.push(`<circle cx="${f(x + (r() * .5 + .1) * hw)}" cy="${f(by - dy * .22)}" r="${f(Math.max(1, h * .045))}" fill="${[PAL.coral, PAL.glow, PAL.pink][Math.floor(r() * 3)]}"/>`);
    }
    P.push(`<circle cx="${f(x)}" cy="${f(y - h)}" r="${f(Math.max(1, h * .05))}" fill="#FFFFFF"/>`);
    if (o.bulbs) {
      /* bulbs: n fairy lights down the tree plus a star, each its own light group (g + index, g + 'star') */
      const gn = o.g ?? ('p' + this.hn++), nb = o.bulbs, rr = Math.max(1.3, h * .048), ss = Math.max(2.4, h * .09);
      for (let i = 0; i < nb; i++) {
        const t = (i + 1) / (nb + .6), fr = .94 - t * .78, hw = w * .5 * (1 - fr) * .78, xx = x + (i % 2 ? hw : -hw) * (.55 + .2 * (i % 3)), yy = y - h * fr;
        P.push(`<circle cx="${f(xx)}" cy="${f(yy)}" r="${f(rr)}" fill="${mix(BULBS[i % 4], c, .58)}"/>`);
        this.lights.push({ g: gn + i, x: xx - rr, y: yy - rr, w: rr * 2, h: rr * 2, round: true, ci: i % 4, hr: rr * 4 });
      }
      this.lights.push({ g: gn + 'star', x: x - ss, y: y - h - ss * .7, w: ss * 2, h: ss * 2, star: true });
    }
    return this;
  };

  S.lamp = function (x, y, h, o = {}) {
    const lc = o.color || PAL.ink, hw = Math.max(2.2, h * .11), hh = hw * 2.1, ty = y - h, dk = mix(lc, PAL.ink, .45);
    this.note(h);
    this.p.push(`<path d="M${f(x)} ${f(y)} V${f(ty + hh)}" stroke="${lc}" stroke-width="${f(Math.max(1.3, h * .06))}" stroke-linecap="round"/><path d="M${f(x - hw * .9)} ${f(y)} H${f(x + hw * .9)}" stroke="${lc}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M${f(x - hw * .7)} ${f(ty + hh)} L${f(x - hw)} ${f(ty + hh * .25)} H${f(x + hw)} L${f(x + hw * .7)} ${f(ty + hh)}Z" fill="${dk}"/>` +
      `<path d="M${f(x - hw * 1.3)} ${f(ty + hh * .27)} L${f(x)} ${f(ty - hh * .22)} L${f(x + hw * 1.3)} ${f(ty + hh * .27)}Z" fill="${lc}"/>` +
      `<path d="M${f(x - hw * .95)} ${f(ty + hh * .14)} L${f(x - hw * .1)} ${f(ty - hh * .14)}" stroke="#FFFFFF" stroke-width="${f(Math.max(1, hw * .42))}" stroke-linecap="round"/>`);
    const g = o.g ?? 'lamp';
    this.lights.push({ g, x: x - hw * .66, y: ty + hh * .34, w: hw * 1.32, h: hh * .58, hr: h * .5 });
    this.lights.push({ g, pool: true, x, y, rx: h * .42, ry: Math.max(2, h * .09) });
    return this;
  };

  S.gift = function (x, y, s, color) {
    this.p.push(`<rect x="${f(x)}" y="${f(y - s)}" width="${f(s)}" height="${f(s)}" fill="${color}"/><path d="M${f(x + s / 2)} ${f(y - s)} V${f(y)} M${f(x)} ${f(y - s * .55)} H${f(x + s)}" stroke="${PAL.butter}" stroke-width="${f(Math.max(1, s * .16))}"/><circle cx="${f(x + s / 2)}" cy="${f(y - s)}" r="${f(s * .2)}" fill="${PAL.butter}"/>`);
    return this;
  };

  /* A candle standing at (x, y). Its flame is a light, so it can be lit and put out. */
  S.candle = function (x, y, h, o = {}) {
    const P = this.p, bw = o.w || Math.max(4, h * .26), c = o.color || PAL.cream;
    this.note(h * 1.4);
    if (o.dish) P.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(bw * 1.05)}" ry="${f(Math.max(1.4, bw * .3))}" fill="#A9772E"/><ellipse cx="${f(x)}" cy="${f(y - .7)}" rx="${f(bw * .86)}" ry="${f(Math.max(1, bw * .2))}" fill="#D9A94E"/>`);
    P.push(`<rect x="${f(x - bw / 2)}" y="${f(y - h)}" width="${f(bw)}" height="${f(h)}" rx="${f(bw * .16)}" fill="${c}"/>`);
    P.push(`<rect x="${f(x + bw * .12)}" y="${f(y - h)}" width="${f(bw * .38)}" height="${f(h)}" fill="${mix(c, PAL.brick, .22)}" opacity=".6"/>`);
    P.push(`<ellipse cx="${f(x)}" cy="${f(y - h)}" rx="${f(bw / 2 + .5)}" ry="${f(bw * .17)}" fill="${PAL.butter}"/><rect x="${f(x - bw / 2 - .5)}" y="${f(y - h)}" width="${f(bw * .3)}" height="${f(h * .24)}" rx="${f(bw * .15)}" fill="${PAL.butter}"/>`);
    P.push(`<path d="M${f(x)} ${f(y - h)} v${f(-bw * .32)}" stroke="${PAL.trunk}" stroke-width="1" stroke-linecap="round"/>`);
    const fh = bw * 1.3, fw = bw * .52;
    this.lights.push({ g: o.g ?? 'candle', x: x - fw / 2, y: y - h - bw * .26 - fh, w: fw, h: fh, flame: true, hr: o.hr });
    return this;
  };

  S.svg = function (o = {}) {
    const { w, h } = this;
    return `<svg xmlns="http://www.w3.org/2000/svg" class="pt" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${o.par || 'xMinYMax slice'}" aria-hidden="true"><defs>${this.gdefs}${o.standalone ? FILTERS : ''}</defs><g filter="url(#${this.brush(o)})">${this.p.join('')}</g>${o.bare ? '' : `<rect width="${w}" height="${h}" filter="url(#vstreak)" opacity=".06"/><rect width="${w}" height="${h}" filter="url(#vgrain)" opacity=".14"/>`}</svg>`;
  };

  S.overlay = function (o = {}) {
    const { w, h } = this, groups = {};
    const special = l => {
      const cx = l.x + l.w / 2, cy = l.y + l.h / 2, m = Math.max(l.w, l.h);
      if (l.round) return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(l.hr || m * 1.9)}" fill="url(#vh${l.ci})"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(m / 2)}" fill="${mix(BULBS[l.ci], '#FFFFFF', .35)}"/>`;
      if (l.star) return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(l.hr || m * 1.7)}" fill="url(#vhalo)"/>` + sparkle(cx, cy, m / 2, PAL.glow, 'st');
      const y1 = l.y + l.h, k = l.w * .75, ym = l.y + l.h * .68;
      return `<circle cx="${f(cx)}" cy="${f(l.y + l.h * .55)}" r="${f(l.hr || l.h * 2)}" fill="url(#vhalo)"/><g class="flm"><path d="M${f(cx)} ${f(l.y)} Q${f(cx + k)} ${f(ym)} ${f(cx)} ${f(y1)} Q${f(cx - k)} ${f(ym)} ${f(cx)} ${f(l.y)}Z" fill="${PAL.glowHot}"/><path d="M${f(cx)} ${f(l.y + l.h * .42)} Q${f(cx + k * .5)} ${f(l.y + l.h * .78)} ${f(cx)} ${f(y1 - .4)} Q${f(cx - k * .5)} ${f(l.y + l.h * .78)} ${f(cx)} ${f(l.y + l.h * .42)}Z" fill="${PAL.butter}"/></g>`;
    };
    /* a lit window: a halo, then warm glass set a little inside the painted pane so the pane frames it */
    const glass = l => {
      const ix = l.w * .09, iy = l.h * .07, x = l.x + ix, y = l.y + iy, w = l.w - ix * 2, h = l.h - iy * 2;
      let t = `<circle cx="${f(l.x + l.w / 2)}" cy="${f(l.y + l.h / 2)}" r="${f(l.hr || Math.max(l.w, l.h) * 2.2)}" fill="url(#vhalo)"/><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(Math.min(1.2, w * .16))}" fill="url(#vwin)"/>`;
      if (l.w >= 5) t += `<path d="M${f(x + w / 2)} ${f(y)} v${f(h)} M${f(x)} ${f(y + h * .46)} h${f(w)}" stroke="#B8752A" stroke-width="${f(Math.max(.5, l.w * .08))}" opacity=".5"/>`;
      return t;
    };
    const flame = (cx, by, w, h, c) => `<path d="M${f(cx)} ${f(by - h)} Q${f(cx + w * .75)} ${f(by - h * .32)} ${f(cx)} ${f(by)} Q${f(cx - w * .75)} ${f(by - h * .32)} ${f(cx)} ${f(by - h)}Z" fill="${c}"/>`;
    const fire = l => `<circle cx="${f(l.x)}" cy="${f(l.y - l.h * .5)}" r="${f(l.hr || l.h * 1.7)}" fill="url(#vhalo)"/><g class="fgrow" style="transform-origin:${f(l.x)}px ${f(l.y)}px"><g class="flm">` +
      flame(l.x - l.w * .26, l.y, l.w * .6, l.h * .64, PAL.coral) + flame(l.x + l.w * .24, l.y, l.w * .55, l.h * .54, PAL.glowHot) + flame(l.x, l.y, l.w * .82, l.h, PAL.glowHot) + flame(l.x, l.y, l.w * .42, l.h * .56, PAL.butter) + '</g></g>';
    /* chimney smoke: three puffs that take turns, only while the house is lit */
    const smoke = l => [0, 1, 2].map(i => `<circle class="smk" cx="${f(l.x)}" cy="${f(l.y)}" r="${f(l.r * 2.1)}" fill="url(#vhalo2)" style="--dx:${f(l.dy * (.3 + i * .12))}px;--dy:${f(-l.dy)}px;--dl:${f(-i * 1.6)}s"/>`).join('');
    const pool = l => `<ellipse cx="${f(l.x)}" cy="${f(l.y)}" rx="${f(l.rx)}" ry="${f(l.ry)}" fill="url(#vhalo)" opacity=".55"/>`;
    for (const l of this.lights) (groups[l.g] = groups[l.g] || []).push(l);
    let s = '';
    for (const g in groups) {
      s += `<g class="wl${g === 'lamp' || o.allOn ? ' on' : ''}" data-g="${g}">` + groups[g].map(l => l.smoke ? smoke(l) : l.pool ? pool(l) : l.fire ? fire(l) : l.round || l.star || l.flame ? special(l) : glass(l)).join('') + '</g>';
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" class="ov" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${o.par || 'xMinYMax slice'}" aria-hidden="true"><g class="lts">${s}</g><g class="sts"></g><g class="fw"></g></svg>`;
  };

  /* One self-contained SVG: painting plus lit windows. For export to other tools. */
  S.flat = function (extra) {
    const { w, h } = this;
    const ov = this.overlay({ allOn: true }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 4}" height="${h * 4}"><defs>${this.gdefs}${FILTERS}${GRADS}</defs><g filter="url(#${this.brush()})">${this.p.join('')}</g><rect width="${w}" height="${h}" filter="url(#vstreak)" opacity=".06"/><rect width="${w}" height="${h}" filter="url(#vgrain)" opacity=".14"/>${ov}${extra || ''}</svg>`;
  };

  /* A four-point sparkle star, as an SVG string. */
  function sparkle(x, y, s, color, cls) {
    return `<path class="${cls || 'st'}" d="M${f(x)} ${f(y - s)} Q${f(x)} ${f(y)} ${f(x + s)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y + s)} Q${f(x)} ${f(y)} ${f(x - s)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y - s)} Z" fill="${color || '#FFFFFF'}"/>`;
  }

  /* One firework in an overlay <g>. Browser only. A streak rises, rays bloom and droop, tips linger. */
  function burst(g, x, y, r, o = {}) {
    const NS = 'http://www.w3.org/2000/svg', cols = o.colors || [PAL.fwGold, PAL.fwPink], n = o.rays || 14, sw = o.sw || 1.5;
    const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); g.appendChild(e); return e; };
    const delay = o.delay || 0, rise = o.launch === false ? 0 : 440;
    if (rise) {
      const l = mk('path', { d: `M${x + (o.dx ?? 5)} ${y + r * 2.4} Q ${x} ${y + r} ${x} ${y}`, stroke: cols[0], 'stroke-width': 1.1, 'stroke-linecap': 'round', fill: 'none', pathLength: 1, 'stroke-dasharray': '.3 1.4', opacity: 0 });
      l.animate([{ strokeDashoffset: .3, opacity: 0 }, { opacity: .9, offset: .2 }, { strokeDashoffset: -.75, opacity: .9, offset: .85 }, { strokeDashoffset: -1, opacity: 0 }], { duration: rise, delay, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }).onfinish = () => l.remove();
    }
    const fl = mk('circle', { cx: x, cy: y, r: r * 1.5, fill: 'url(#vhalo2)', opacity: 0 });
    fl.animate([{ opacity: 0 }, { opacity: .45, offset: .22 }, { opacity: 0 }], { duration: 1100, delay: delay + rise, easing: 'ease-out', fill: 'both' }).onfinish = () => fl.remove();
    const rot = o.rot ?? Math.random() * 6.28, inner = r >= 16 ? Math.round(n * .6) : 0;
    for (let i = 0; i < n + inner; i++) {
      const out = i < n, a = (out ? i / n : (i - n + .5) / inner) * Math.PI * 2 + rot;
      const rr = r * (out ? .72 + Math.random() * .36 : .42 + Math.random() * .16), c = out ? cols[i % cols.length] : cols[(i + 1) % cols.length];
      const ex = x + Math.cos(a) * rr, ey = y + Math.sin(a) * rr + rr * .24, cx = x + Math.cos(a) * rr * .6, cy = y + Math.sin(a) * rr * .6 - rr * .05;
      const p = mk('path', { d: `M${f(x)} ${f(y)} Q ${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`, stroke: c, 'stroke-width': sw, 'stroke-linecap': 'round', fill: 'none', pathLength: 1, 'stroke-dasharray': '.45 1.4', opacity: 0 });
      p.animate([{ strokeDashoffset: .45, opacity: 0 }, { opacity: 1, offset: .12 }, { strokeDashoffset: -.5, opacity: 1, offset: .6 }, { strokeDashoffset: -.62, opacity: 0 }], { duration: 1400, delay: delay + rise, easing: 'cubic-bezier(.16,.8,.3,1)', fill: 'both' }).onfinish = () => p.remove();
      const d = mk('circle', { cx: f(ex), cy: f(ey), r: sw * .85, fill: o.tip || '#FFFFFF', opacity: 0 });
      d.animate([{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1, offset: .58 }, { opacity: 0, transform: `translateY(${f(rr * .3)}px)` }], { duration: 1900, delay: delay + rise, easing: 'ease-out', fill: 'both' }).onfinish = () => d.remove();
    }
  }

  /* Lumpy snow that sits on a top edge: bumps above, a few drips below. Returns an SVG string. */
  function snowcap(w, h, seed, o = {}) {
    const r = rng(seed || 3), n = Math.max(2, Math.round(w / 13)), base = h * .6;
    let d = `M1.5 ${f(base)} Q0 ${f(h * .28)} ${f(w / n * .5)} ${f(h * (.16 + r() * .14))}`;
    for (let i = 1; i < n; i++) d += ` Q${f(w * i / n)} ${f(h * r() * .14)} ${f(w * (i + .5) / n)} ${f(h * (.12 + r() * .16))}`;
    d += ` Q${f(w)} ${f(h * .28)} ${f(w - 1.5)} ${f(base)}`;
    const m = Math.max(2, Math.round(w / 17));
    for (let i = m; i > 0; i--) { const x1 = w * i / m, x0 = w * (i - 1) / m, dip = base + h * (r() < .35 ? .7 : .14 + r() * .14); d += ` Q${f((x0 + x1) / 2)} ${f(dip)} ${f(i > 1 ? x0 : 1.5)} ${f(base)}`; }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible" aria-hidden="true"><g filter="url(#vbrush)"><path d="${d}Z" fill="${o.shade || PAL.snowSh}" transform="translate(0 1.6)"/><path d="${d}Z" fill="${o.fill || '#F7F8FF'}"/></g></svg>`;
  }

  /* A pine sprig with berries, to tuck on a corner. */
  function sprig(w = 56, h = 44, seed = 5) {
    const r = rng(seed); let s = '';
    const branch = (x0, y0, cx, cy, x1, y1) => {
      s += `<path d="M${f(x0)} ${f(y0)} Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" stroke="#3B6B4A" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      for (let i = 1; i <= 9; i++) {
        const t = i / 10, mt = 1 - t, px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1, py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
        const a = Math.atan2(2 * mt * (cy - y0) + 2 * t * (y1 - cy), 2 * mt * (cx - x0) + 2 * t * (x1 - cx)), L = 8 - t * 2.5;
        for (const sg of [-1, 1]) { const b = a + sg * (.75 + r() * .2); s += `<path d="M${f(px)} ${f(py)} L${f(px + Math.cos(b) * L)} ${f(py + Math.sin(b) * L)}" stroke="${sg < 0 ? PAL.pine2 : PAL.pine}" stroke-width="1.7" stroke-linecap="round"/>`; }
      }
    };
    branch(w * .5, h * .9, w * .3, h * .5, w * .06, h * .14);
    branch(w * .5, h * .9, w * .64, h * .45, w * .94, h * .22);
    branch(w * .5, h * .9, w * .5, h * .5, w * .56, h * .03);
    s += `<circle cx="${f(w * .5)}" cy="${f(h * .88)}" r="3.4" fill="#E8476A"/><circle cx="${f(w * .5 - 5.5)}" cy="${f(h * .82)}" r="2.9" fill="#D93A5C"/><circle cx="${f(w * .5 + 5)}" cy="${f(h * .83)}" r="2.7" fill="#F0607E"/><circle cx="${f(w * .5 - 1)}" cy="${f(h * .86)}" r=".9" fill="#FFFFFF" opacity=".8"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible" aria-hidden="true"><g filter="url(#vbrush)">${s}</g></svg>`;
  }

  /* A pine garland to hang across a top edge: swags of needles, with berries where they meet. */
  function garland(w, h = 20, seed = 9, o = {}) {
    const r = rng(seed), n = o.swags || 2, y0 = h * .2, cy = h * 1.5; let s = '';
    for (let k = 0; k < n; k++) {
      const x0 = w * k / n, x1 = w * (k + 1) / n, cx = (x0 + x1) / 2, m = Math.max(10, Math.round((x1 - x0) / 3.4));
      s += `<path d="M${f(x0)} ${f(y0)} Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y0)}" stroke="#3B6B4A" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
      for (let i = 0; i <= m; i++) {
        const t = i / m, mt = 1 - t, px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1, py = mt * mt * y0 + 2 * mt * t * cy + t * t * y0;
        const a = Math.atan2(2 * mt * (cy - y0) + 2 * t * (y0 - cy), 2 * mt * (cx - x0) + 2 * t * (x1 - cx));
        for (const sd of [1, -1]) {
          const b = a + Math.PI + sd * (.7 + r() * .55), L = 4.4 + r() * 2.8;
          s += `<path d="M${f(px)} ${f(py)} l${f(Math.cos(b) * L)} ${f(Math.sin(b) * L)}" stroke="${(i + (sd > 0 ? 1 : 0)) % 3 ? PAL.pine : PAL.pine2}" stroke-width="1.5" stroke-linecap="round"/>`;
        }
      }
    }
    for (let k = 0; k <= n; k++) { const x = w * k / n, y = y0 + 1; s += `<circle cx="${f(x)}" cy="${f(y + 1.5)}" r="2.8" fill="#E8476A"/><circle cx="${f(x - 4)}" cy="${f(y - .5)}" r="2.3" fill="#D93A5C"/><circle cx="${f(x + 3.6)}" cy="${f(y)}" r="2.1" fill="#F0607E"/>`; }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}" height="${h}" viewBox="0 0 ${f(w)} ${h}" style="overflow:visible" aria-hidden="true"><g filter="url(#vbrushS)">${s}</g></svg>`;
  }

  /* A small wrapped gift. */
  function gift(s = 16, color = '#E8476A') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 16 16" style="overflow:visible" aria-hidden="true"><g filter="url(#${s < 28 ? 'vbrushS' : 'vbrush'})"><rect x="1.5" y="5.5" width="13" height="9.5" rx="1" fill="${color}"/><rect x=".5" y="3.5" width="15" height="3.6" rx="1" fill="${mix(color, '#FFFFFF', .18)}"/><path d="M8 3.5V15" stroke="${PAL.glow}" stroke-width="2.2"/><path d="M8 3.6C5 .2 2.6 1.6 4.4 3.4M8 3.6C11 .2 13.4 1.6 11.6 3.4" stroke="${PAL.glow}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></svg>`;
  }

  const api = { PAL, BULBS, FILTERS, GRADS, defs, mix, rng, Scene, sparkle, burst, snowcap, sprig, garland, gift };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Village = api;
})(typeof window !== 'undefined' ? window : globalThis);
