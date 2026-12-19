# Painting in the storybook style

The style is a children's-book night: deep blue skies, soft periwinkle snow, small candy-coloured houses with warm yellow windows, pines with rounded tiers, and light that glows. Edges wobble slightly, as if cut from painted paper. Nothing has an outline.

## Palette (`Village.PAL`)

| Use | Colours |
|---|---|
| Night sky | `sky0 #080D2E`, `sky1 #111A58`, `sky2 #2638A0` |
| Snow | `snow #EEF0FF`, shadow `snowSh #B9C2F3`, hills `hillA #6F7FD6`, `hillB #8E9CEA`, `hillC #B3BCF5` |
| Houses | `pink #F58DB0`, `yellow #F7CF63`, `mint #8FD6E6`, `coral #EE7B5E`, `cream #FBEBC2`, `lilac #C9A8EE` |
| Greens and wood | `pine #1E5F6E`, `pine2 #2E8388`, `trunk #5B3A2E`, `brick #C4563C`, `door #B8432E` |
| Light | `glow #FFD45E`, `glowHot #FFB03A`, `butter #FFF1C9`; window glass runs `#FFF7D6` to `#F6A93A` |
| Bulbs and fireworks | `fwPink #FF8FB8`, `fwGold #FFD25E`, `fwCyan #7FE0FF`, `fwMint #9CF2C8` (`Village.BULBS`) |
| Reds for ribbon, berries, gifts | `#E8476A`, `#D93A5C`, `#E2382F` |

On a white card, light needs to be darker to read: use `#F2A41E` for gold stars, `#F0598F`, `#2BA6D6` and `#35B487` for coloured ones.

## The two layers

Everything painted has two layers, and keeping them apart is what makes it work:

1. **The painting**: flat shapes inside a group with the brush filter, `filter="url(#vbrush)"` (or `#vbrushS`, a finer brush, for anything under about 32 px). It never moves.
2. **The overlay**: unfiltered, on top. Everything that changes or glows lives here: lit windows, halos, flames, stars, fireworks.

Glows are radial gradients, already defined: `url(#vhalo)` warm gold, `url(#vhalo2)` white, `url(#vh0)` to `url(#vh3)` in the four bulb colours, `url(#vwin)` for lit glass.

## Painting your own piece

Most widgets need a piece the kit does not have (a mug, a ribbon, a bell, a sled). Paint it like this:

```html
<svg viewBox="0 0 72 86" style="overflow:visible" aria-hidden="true">
  <g filter="url(#vbrushS)">           <!-- the still painting -->
    <path d="…" fill="#EEF0FF"/>        <!-- 2 to 5 flat shapes, no strokes for outlines -->
    <path d="…" fill="#B9C2F3"/>        <!-- one shadow shape, one highlight -->
  </g>
  <g class="lit">…</g>                 <!-- unfiltered: glow, flame, anything that moves -->
</svg>
```

- Build from a few flat shapes: a base colour, one darker side, one highlight, a cap of snow.
- Round everything. Let lines be slightly off straight; the filter does the rest.
- Snow sits on top edges, with a `snowSh` shadow line under it.
- Give it a light of its own if it can have one (a window, a flame, a glint) and put that in the overlay.
- Size it to the part it replaces.

## The scene painter

For parts that are a small scene (cover art, a tile, a chart turned into a street):

```js
const sc = Village.Scene(170, 170, 11)          // width, height, seed
  .sky()                                         // only when replacing art; never behind a whole card
  .hill([[0,150],[85,142],[170,152]], C.snow)    // points left to right; fills below
  .pine(40, 150, 30, { bulbs: 4, g: 't' })       // x, ground y, height; bulbs are light groups t0..t3 and tstar
  .house(90, 150, 30, 20, C.pink, { g: 'h' })    // front-left corner on the ground, width, height
  .rowhouse(10, 150, 20, 60, C.mint, { rows: 4, g: 'd0' })
  .lamp(140, 150, 40, { g: 'l0' })
  .candle(20, 150, 30, { g: 'c', dish: true })
  .hearth(100, 150, 41, 44);                     // its fire is light group 'fire'
const m = Craft.mount(el, sc);                   // el needs class "sc" (it fills its parent)
m.lt('h').classList.add('on');                   // light a group; remove 'on' to put it out
Craft.stars(m.sts, [[150, 22, 3], [130, 60, 2, C.glow]]);
```

`{ allOn: true }` as a second argument to `mount` starts everything lit. Houses with chimneys smoke while lit (pass `{ smoke: false }` or `{ chimney: false }` to stop that). Push raw SVG into `sc.p` for your own painted shapes inside the same brush.

Loose pieces, each returning an SVG string: `Village.snowcap(w, h, seed, {shade})` for snow on a top edge, `Village.sprig(w, h)`, `Village.garland(w, h, seed, {swags})`, `Village.gift(size, colour)`, `Village.sparkle(x, y, size, colour)` for a four-point star path. `Craft.snow(el, n, width)` adds slow snowfall; use it only when snow is the widget's subject (weather).

## Things that spoil it

- A scene behind the whole card.
- Outlines, or pure black anywhere in the painting.
- Animating inside the filtered group.
- Glow with nothing causing it. Every glow has a source: a window, a bulb, a flame, a star.
- The same three props on every widget.
