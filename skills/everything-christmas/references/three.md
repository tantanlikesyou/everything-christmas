# The painted-3D option

Use this when the person wants depth: the repainted part becomes a real lit object (a kettle, a snow globe, a wreath, a drum) drawn by three.js. Without it, the SVG storybook painting is the default. Both follow every rule in SKILL.md: one part, same footprint, the card stays, legibility wins.

The danger with 3D is plastic: smooth gradients, perfect specular highlights, a studio look. Everything here exists to avoid that.

## Files

Load in this order, after `village.js` and `craft.js`:

```html
<script src="three.min.js"></script>   <!-- a subset of three.js r187, MIT licence -->
<script src="shade.js"></script>       <!-- one shared WebGL context for every card on the page -->
<script src="gl3d.js"></script>        <!-- the kit, and twenty worked recipes -->
```

`shade.js` keeps a single WebGL context and copies each card's frame into a 2D canvas, so forty cards cost one context. Cards off screen and with reduced motion do not animate.

## How a card opts in

Keep the SVG version in the card. The 3D canvas is laid over the same box and the SVG is made invisible (not removed), so every click, key and screen-reader label still lands where it did. If WebGL is missing, the SVG simply stays.

```html
<div class="w lt fx" data-g3="kettle"> … <div class="ktl-p"><svg>…</svg></div> … </div>
```

```js
GL3D.R3.kettle = card => {
  const el = card.querySelector('.ktl-p svg');
  const { T, paint, GOLD, shadow, spring } = GL3D;
  const lid = spring(0, 160, 11);
  const C = GL3D.stage(card, el, {
    pad: [8, 6],      // px of room around the element, for things that stick out
    rx: .18, ry: -.2, // resting tilt, radians
    tilt: .7,         // how much the pointer tilts it
    build(C) {
      const body = new T.Mesh(new T.LatheGeometry(profile, 64), paint({ physical: true, mat: { color: '#B42A22', roughness: .3, clearcoat: .8 }, post: .55, ink: .5 }));
      C.root.add(body);
      const sh = shadow(6, 2, .3); sh.position.y = -2.1; C.root.add(sh);
      return {
        live: () => lid.busy || card.classList.contains('heat'),   // keep drawing while something moves
        update(dt, t) { /* read the card's classes and CSS variables, move things */ }
      };
    }
  });
  if (C) new MutationObserver(() => C.poke(1200)).observe(card, { attributes: true });
};
GL3D.run();   // runs every recipe whose card is on the page (it also runs once on load)
```

One scene unit is 10 css px (`GL3D.PX`), so a 44 px mark is about 4.4 units across. The object must take the footprint of the part it replaces.

**Drive it from the widget's own state.** The recipe reads the classes and CSS variables the widget already sets (`.heat`, `--k`, `aria-pressed`, a count in the text) with a `MutationObserver`, and never owns the data. The 2D widget stays the source of truth.

## The painted finish

Every surface uses `paint()`: a standard or physical material with a gouache finish added in the shader.

```js
paint({ physical: false, mat: { color, roughness, map, … }, post: .55, ink: .5, inkc: '#3A0808', mott: .2, brush: 4 })
```

- `mott` and `brush`: brush mottling fixed to the object (it does not swim as it turns); the strength and the scale of the strokes.
- `post`: light gathered into soft bands, like poster paint. .4 to .6. Higher reads as cel shading; keep it soft.
- `ink` and `inkc`: a warm ink line at the silhouette. Use a dark tone of the object's own colour, never black.
- Paper grain is always on.

Light comes from `env()`, a small painted room (a warm window, a fire glow, a cool pane), not a studio. Tone mapping is neutral. Gold is `GOLD()`, brass is `BRASS()`; both are metals with the same finish.

Textures are drawn in a canvas with `ctex(w, h, draw)`: a knit band, page text with a red drop cap, a ticket with a name. Hand-drawn detail is what makes it look made, not modelled.

## The kit

| Helper | What it gives |
|---|---|
| `stage(card, el, o)` | the scene, camera, lights, pointer tilt and the shared touch; returns `C` with `root`, `poke(ms)` |
| `spring(x, k, d)` | a spring: set `.to`, call `.step(dt)`, read `.x`, check `.busy` |
| `paint(o)` | the painted material |
| `GOLD()`, `BRASS()` | metals |
| `ctex(w, h, draw)` | a canvas texture |
| `glow(color, size, op)` | an additive halo sprite, for flames, bulbs, stars |
| `shadow(w, d, op)` | a soft contact shadow on the floor |
| `firRing(R, r, n)` | a wreath of instanced fir needles |
| `berries(points, r, color)`, `hollyLeaf(len)`, `leafGeo(len, wid, curl, cup)` | greenery |
| `steam(w, h, s)`, `FLAME` | shader billboards for steam and a candle flame |
| `dotTex()`, `glowTex()`, `twinkleTex()` | sprite textures for snow and glints |

## The touch

`stage()` gives every 3D object the same body language: a press sinks it a little, the release springs it back past rest, and something lifts off it and fades. What lifts off is chosen per recipe in `GL3D.TOUCH[name]`, so each widget answers in its own way: snowflakes from the cold ones, coins from the money ones, notes from the musical ones, confetti from the ones that announce something, marshmallows from the cocoa, warm sparks from the kettle, gold glints by default. Give a new recipe a `TOUCH` entry that belongs to its object:

```js
GL3D.TOUCH.kettle = { ...GL3D.TOUCH.glint, pal: ['#FFB347', '#FF7A3A', '#F6D27A'], up: 1.3, g: .6 };
```

The widget's own reply (the lid rattles, the door swings open, the drum is struck) comes on top, from the recipe.

## Worked recipes

`gl3d.js` holds twenty, each a page or two: `aq` snow globe (shake to stir the snow, poor air fogs the glass), `dwn` paper chain filling link by link, `spl` Christmas pudding cut into as many wedges as people, `sav` fir wreath with bulbs that light by the amount saved, `met` toy drum with two sticks, `dor` red front door that swings open on a lit room, `pod` forest with fairy lights on the trees already played, `plt` poinsettia that droops when dry, `slp` music box with a turning angel, `rdg` open book with page turns, `qot` candle with a shader flame that is snuffed and relit, `coc` knit mug that fills with marshmallows, `inb` post box with its flag and letters, `snw` depth pole with a robin, `pik` raffle drum and ticket, `frs` snow ledge and melting icicles, `flt` little plane with a present, `bud` pie cut by category, `pet` glass treat jar, `ktl` enamel kettle on a glowing ring. Read the one nearest your object before writing a new one.

## Check it

Run `node scripts/runtest.js page.html --gl` (it turns on a software WebGL). Look at a zoomed shot: the object should read as painted, not rendered; if it looks like plastic, lower roughness contrast, raise `mott`, warm the ink. Then check it on a real phone; software rendering says nothing about speed.
