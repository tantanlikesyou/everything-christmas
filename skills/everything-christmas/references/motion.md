# Motion

Motion is what makes the painted part feel alive, and too much of it is what makes a widget feel cheap. The aim is that someone glancing at the card sees a still, calm picture, and someone who looks for two seconds notices that it is breathing.

## Rules

1. **One or two idle motions per widget.** Pick the ones that come from what the thing is.
2. **Small and slow.** Sway up to 2.5 degrees. Bob up to 2 px. Glows fall to about 55 to 60 percent, never to zero. Periods between 4 and 11 seconds.
3. **Never in step.** Give neighbours different periods (primes work well: 4.3 s, 5.3 s, 6.1 s, 7.3 s) and negative delays so they start mid-cycle.
4. **Rest is part of the motion.** A hop or a shiver should sit still for most of its cycle (`vm-hop` and `vm-shiver` rest for about 85 percent).
5. **Transform and opacity only.** Never animate layout, filters or shadows in a loop.
6. **Keep the brush still.** The brush filter redraws anything inside it, so do not animate *inside* a filtered group on a large scene. Either animate a wrapper around a small filtered piece (a bauble, a sprig, a gift), or put the moving thing in the unfiltered overlay.
7. **Stop when unseen.** Call `Craft.watch(cards)` once; it pauses idle motion for cards off screen.
8. **Reduced motion.** The kit turns its loops off under `prefers-reduced-motion`. Your own loops must do the same, and state changes should still happen (as a plain fade or an instant change).

## Idle motion classes

Add the class; tune with custom properties in `style`.

| Class | What it does | Tune with | Good for |
|---|---|---|---|
| `vm-sway` | hangs and swings from a pivot | `--a` angle (2deg), `--d` period, `--dl` delay, `--ox --oy` pivot | baubles, a sprig, a ribbon tail, a hanging sign |
| `vm-bob` | floats up and down | `--y` distance (-1.5px), `--d` | things on water, marshmallows, a plane |
| `vm-breathe` | a glow that rises and falls | `--lo` lowest opacity (.6), `--d` | halos, lit windows, a lantern |
| `vm-hop` | rests, then one small hop | `--d` | a parcel waiting, something eager |
| `vm-shiver` | rests, then a small shake | `--d` (shorter means more impatient) | a gift about to open, a bell |
| `vm-chase` | lights taking turns | `--i` index in the row, `--lo` | bulbs on a string or a wreath |
| `vm-smoke` | a puff rising (an HTML `<i>`) | `--dx` drift | add with `Craft.smoke(host, x, y)` |
| `vm-ember` | a spark rising | `--dx` | add with `Craft.embers(host, x, y)` |
| `vm-glint` | a tiny star that blinks on a surface | `--s` size, `--d`, `--dl` | snow, glass, metal |

Already built into the painter, with no class needed: stars twinkle (`.st`), flames flicker (`.flm`), lit windows breathe, and any painted house with a chimney smokes while its windows are lit.

Inside an SVG, `vm-sway`, `vm-bob`, `vm-hop` and `vm-shiver` use the element's own box, so set the pivot with `--ox` and `--oy` or with `transform-origin` in user units.

## One-shot flourishes

Each takes a host element (it is made `position: relative` if it is static) and a point inside it, in pixels.

| Call | What you see | Use it for |
|---|---|---|
| `Craft.sparks(host, x, y, {n, spread, colors, from, to, fall, delay, slow, min, max})` | small four-point stars thrown outward that slow and drift down. `from`/`to` are angles in radians for a fan instead of a full circle; a negative `fall` makes them rise | something lit, something finished, embers (warm colours, rising) |
| `Craft.flakes(host, x, y, {n, w, drop, wind, delay})` | snow knocked loose along a width `w`, hanging for a beat and then falling with weight (white: on a light card use `Craft.sparks` with pale blue colours instead) | pressing, shaking, dismissing, cooling |
| `Craft.ring(host, x, y, {r, color, dur, op, delay})` | a ring of light that opens and fades | switching on, arriving, a chime |
| `Craft.swing(el, deg, {dur, swings, dir, delay})` | a pendulum that settles; set `transform-origin` to the hook | anything hanging that was touched |
| `Craft.wave(els, {scale, gap, delay})` | a ripple of lift through a row | a string of bulbs, stars along a path |
| `Craft.roll(el, text, dir)` | the number rolls up (1) or down (-1) to its new value; 0 crossfades in place, for a value that ticks by itself. The old value stays in the element for under half a second, so read the value from your own state, not from the element's text | any counter the user changes |
| `Craft.puff(host, x, y, {n})` | a few puffs of smoke | a candle going out, a chimney waking |
| `Village.burst(g, x, y, r, {colors})` | one firework in an SVG overlay group | rarely: one widget in a set at most |

## Springs

`Craft.spring(stiffness, damping)` gives a sampled damped spring as `{ easing, duration }`, ready to spread into `element.animate(keyframes, { ...Craft.spring(190, 12.5) })`. Use it whenever something arrives, lands or is let go; keep plain easing for fades and for things that leave. `Craft.morph` (see `levels.md`) uses a heavily damped one to turn one card into another.

## Building a reply

A good reply has three beats, and they are not simultaneous:

1. **The press** (under 100 ms): the thing gives. It squashes, dips, or the snow on it compresses.
2. **The release** (400 to 700 ms, on a spring): it comes back past its rest position and settles. Use `var(--v-spring)` for bouncy things and `var(--v-soft)` for heavier ones.
3. **The answer** (starting 150 to 300 ms after the press): light arrives. A glow blooms, stars leave, a neighbour reacts.

Stagger things that happen in a row by 50 to 90 ms each. Let the last beat be the quietest.

## Finales

When a goal is met, the widget may celebrate once, for about two seconds, and then return to calm. The celebration should be something only this object could do:

- a string of lights: a chase runs down it twice
- a wreath: the bow ties and the whole wreath swings on its nail
- a tree: it shakes its snow off and the star lights
- a row of baubles: the new one swings hard and the swing passes down the row, fading
- a parcel: the house lights, the chimney starts, the parcel settles on the step
- a gift: the lid lifts and stars float up out of it
- a mug: a candy cane hooks over the rim
- a ribbon: it ties itself in a bow

If two widgets on the same page would celebrate the same way, change one.
