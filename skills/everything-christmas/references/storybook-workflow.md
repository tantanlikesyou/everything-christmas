# Painted storybook workflow

Paths in this guide are relative to the skill root. Use only for the painted style.

Use the same preview rules as SKILL.md. Keep the page to the widgets and one selector labeled **Original**, **Medium**, **Festive**. Open on Original.

## From an image to a showcase

1. Measure the source at its original scale. Identify each widget's data, controls and the part that carries its meaning. Record any inferred states separately.
2. Rebuild Original faithfully. Run `node scripts/runtest.js page.html --ref the-image.png --ref-scale 2 --out runtest` using the actual pixel ratio. Compare the sheet to the source and correct drift. Report any problems in the supplied UI separately.
3. Copy `assets/storybook.html` with the kit files next to it. Replace the sample styles and entries in `WIDGETS`. Supply each widget's `original` and `festive` markup, its Festive paper (`wrap`) and a `build()` function. Store changing values in shared `state` and call `changed()` after edits. Scope sizes and type to the widget's own class so sample defaults never win.
4. Test the whole showcase with `node scripts/runtest.js page.html --phone`. Include `--gl` for painted 3D. Check geometry, touch feedback and contrast at each level, then switch modes with edited data.

## Three versions

| Version | What changes | What stays |
|---|---|---|
| **Original** | Nothing. Preserve the source without extra effects. | Everything. |
| **Medium** | Repaint one meaningful element. Give it a quiet idle motion and a response to touch. | Card, colours, type, data and footprint. |
| **Festive** | Add a patterned paper or cloth surface to Medium with coordinated colours and seasonal trim. | Layout, sizes, data and legibility. |

Apply `Craft.level(card, 'high', { wrap: 'velvet' })` only to the Festive copy. Medium uses the painted part alone. Original gets no Craft effects. Step 3 below describes Medium. Festive also changes the card surface.

**Check contrast at every level.** Festive colour is where legibility is lost. Body and secondary text must reach 4.5:1 against the card, and large numerals 3:1. The usual failures are the grey secondary text designers pick by eye (`#8A8A8E` on white is 3.4:1; use about `#66666D` on light cards and `#A9A9AF` on dark), white text on a bright red (keep the red at `#B41A26` or deeper), and a red or green mark left on a card that has turned the same colour (turn it white or gold, or put a dark disc behind it). Measure it in the browser instead of judging by eye; `references/levels.md` has a snippet. A field is two surfaces, not one: resting it sits on the card, focused it turns white. Check the placeholder and the typed text against both, at every level; on a red or green Festive card the light ink that reads at rest disappears the moment the field is focused unless you switch it back to dark there.

## The method

Work through these in order. Most of the quality comes from steps 1 to 3, before you write any code.

### 1. Build Original first

If the user gave you a design (a screenshot, code, a description), reproduce it faithfully: same size, margins, type sizes, weights, colours, button sizes. Measure, don't estimate. If they only named a kind of widget, design a good plain one (read `references/widget-design.md` for sizes and type).

The festive version starts as a **copy of the original markup and CSS**. This is what stops you redrawing their layout by accident. Everything you do next is a change to that copy.

### 2. Find the one part that carries the meaning

Look for the part of the widget that *shows the data*: the progress ring, the bar, the chart line, the scale, the checkbox, the cover art, the big numeral. That is the part to repaint. Ask: what would this be in a snowy village at Christmas?

| The widget has | It could become |
|---|---|
| a progress ring | a wreath that grows round |
| a scale of ticks | a string of bulbs, one per step |
| a progress bar | a ribbon running out, its tail hanging loose |
| checkboxes | ornaments that fill and swing |
| a level or a glass | a candle burning down, a mug of cocoa filling |
| day cells | advent windows that light |
| bars in a chart | townhouses of different heights |
| a route or a path | an arc of stars |
| stops along a line | street lamps along a snowy road |
| cover art or a photo | the same scene, repainted at night in snow |
| a countdown | a gift with a light inside that grows |
| on/off tiles | the thing itself, lit or dark |
| only text | nothing added: snow settles on the numerals, or one word glows |

These are examples of the thinking, not a menu. **Paint something that belongs to this widget.** If you reach for a house, two pines and a pine sprig every time, the results all look the same; the house and pines are in the kit for scenes that need a village, not as a default garnish.

### 3. Hold yourself to these limits

Each of these was a real failure in testing.

- **One change.** Repaint the one part. Do not also add falling snow, a sprig in the corner, twinkling stars and a garland. If the card feels bare, the repainted part is not good enough yet; improve it instead of adding a second thing.
- **Same footprint, same weight.** The painted part takes the space and the visual weight of what it replaces. A 2 px chart line becomes a 2 px line, not a 6 px snow ridge. A 20 px checkbox becomes a 20 px ornament. A 44 px button stays 44 px. Check by flipping between Original and Medium: only the one part should seem to change.
- **Keep the card.** The card's background, corner radius, type and colours stay. Never swap the background for a scene.
- **Data stays exact.** A chart that people read numbers from must keep its line, scale and colours. Then the festive touch moves to the points on it (see the Stock example in `references/examples.md`).
- **Text-only cards get nothing pasted on.** Work on the type itself: snow settled on the tops of numerals or capitals (they share a height, lowercase does not), or one key word lit like a window. See the Alarm example.
- **Keep the interactions it had.** Do not invent new gestures. Change *how the widget answers* the ones it already has. A widget with no interaction can have one: a tap that replays or advances it.
- **Legibility wins.** Text stays at least 11 px, contrast stays, nothing painted sits under text.

### 4. Give it quiet motion

Read `references/motion.md`. In short: one or two idle motions per widget, small and slow (a sway of 2 degrees, a 1.5 px bob, a glow breathing), neighbours never in step, transform and opacity only, paused off screen, and switched off for reduced motion. Motion should come from what the thing is: baubles sway, flames flicker, chimneys smoke, a waiting parcel hops, a gift shivers.

### 5. Make the touch reply unique

Every widget and control needs its **own** answer to a press, and its own **finale** when a goal is met. Do not default to fireworks; in a set of widgets, at most one may use them. Derive the reply from the object: a full string of lights runs a chase, a finished wreath swings on its nail, a completed list shakes the snow off the tree, a delivered parcel wakes the house and its chimney starts to smoke, a filled mug gets a candy cane hooked on the rim. `references/motion.md` lists the flourishes in the kit (sparks, flakes, ring, swing, wave, roll, puff) and how to combine them.

### 6. Finish the controls by hand

Buttons, switches, sliders, steppers, checkboxes, tabs and fields are where people's fingers go, so they get the most care. Read `references/controls.md` before building any control. The kit has thirty-eight finished ones; use them, or build new ones to the same standard (rest, hover, pressed, focus, disabled, on and off states; a spring on release; depth from light and shadow; a 44 px target; a reply that belongs to that control alone).

### 7. Check it in a browser

Open the page, press everything, and look at a zoomed screenshot mid-press. Compare Original and Festive side by side for size drift. Test at a phone width and with reduced motion. Fix what you see before you show it.

Check more than one engine when you can; Chromium alone hides real faults. Four that this kit was caught by, so you do not repeat them (and a fifth that every engine agrees on):

- **Placing an effect on a scaled card.** `getBoundingClientRect()` returns zoomed pixels in every engine, but only Chromium has `currentCSSZoom`, so dividing by `el.currentCSSZoom || 1` puts sparks in the wrong place in Safari whenever an ancestor uses CSS `zoom`. Use `Craft.zoom(card)` (or `Craft.centre(el, card)`, which already does), which falls back to multiplying `zoom` up the tree.
- **Clipping text with a tight line height.** Firefox draws descenders outside a `line-height:1` box, so `overflow:hidden` on a label shaves the bottom of every p, g and y. Clip with `clip-path:inset(-.22em 0)` instead, as `.vc-roll` does; it clips the sides and leaves layout alone.
- **A bare number in `calc()` for a stroke.** `stroke-dashoffset:calc(163*(1 - var(--p)))` works in Chromium and WebKit, but Firefox rejects it and draws every ring and gauge full. Give the number a unit: `calc(163px*(1 - var(--p)))`.
- **A line of text that only just fits.** A title that fills 97% of its line wraps the day the web font fails to load and the fallback is a few percent wider, and one extra line pushes everything below it out of the card. Leave room, or set `white-space:nowrap;overflow:hidden;text-overflow:ellipsis` on single-line titles. Test it: block the font request and look for anything that wrapped.
- **A CSS transform on an SVG group that already has a `transform` attribute.** The CSS rule replaces the attribute, in every engine, so a biscuit placed with `transform="translate(63 49)"` jumps to the corner the moment a class gives it `transform:scale(.4)` or a transition. Put the attribute on an inner group and the class on a plain group around it. `transform-box:fill-box` with a `transform-origin` moves the attribute's pivot too: a `rotate(a x y)` attribute on such an element turns about the wrong point. Keep both on separate groups as well.

Text widths differ by a pixel or two between engines, so never size a box to fit one string exactly. Test with a finger as well as a mouse: emulate a phone, tap everything, drag every slider and check the page does not scroll under the drag (`touch-action:none` on the draggable part). A control drawn smaller than 44 px keeps a 44 px target with an invisible `::after{position:absolute;inset:-5px}`. On Linux, WebKitGTK with `WebKitWebDriver` and Firefox with `geckodriver` both speak WebDriver and need no display beyond `xvfb`; pressing every card and control and reading `window.onerror` takes a minute and catches most of it.

## The kit

Copy `assets/village.js` and `assets/craft.js` next to your page and load them in that order. You do not need to read them in full; the references describe everything in them.

```html
<script src="village.js"></script>
<script src="craft.js"></script>
<script>
  const V = Village, K = Craft;   // craft.js installs its CSS and the painter's filters by itself
  K.wire();                        // finishes every .vc-* control on the page
</script>
```

The kit's stylesheet is global. Its controls and levels are prefixed (`vc-`, `vm-`, `vf-`), but the painter's pieces use short names that carry styles of their own: `sc pp st wl sg flk flm fwl gust fgrow`. Do not reuse those as class names for your own elements; `pp`, for one, switches pointer events off, and `st` makes anything twinkle. `lt` and `dk` are the kit's light and dark card classes: put them on a card and nowhere else.

Give every `clipPath` and `mask` an id that is unique to its card (a counter in the id is enough). The same widget is often on the page more than once, as a plain and a festive copy or as stacked copies for each festivity level, and a reference to a repeated id resolves to the first one in the document. If that copy is hidden, whatever it clips disappears from the visible ones too.


- `assets/wrap.js` and `assets/tex/`: the Festive papers and cloth (stripe, velvet, tartan, pines, midnight, snow, kraft, linen, knit, gingham, gilt, lino, music, marble and more), painted as textures so the card reads as a material, not as plastic. Load after craft.js; then `Craft.level(card, 'high', { wrap: 'velvet' })`.
- `assets/storybook.html`: the showcase website (stage 6): the widgets and three words, nothing else. Replace its samples with yours.
- `scripts/runtest.js`: the visual run test (stages 2 and 5).
- `assets/three.min.js`, `assets/shade.js`, `assets/gl3d.js` and `references/three.md`: the painted-3D option, a real lit three.js object in place of the repainted part, finished in gouache so it does not look plastic. Read `references/three.md` before using it; use it only when the person wants depth or 3D.
- `references/painter.md`: painting in the storybook style (palette, brush filter, the scene painter, loose pieces, and how to paint a new piece of your own). Read it when you need to paint.
- `references/motion.md`: idle motion classes and one-shot flourishes. Read it for every widget.
- `references/controls.md`: the crafted controls and the standard for new ones. Read it when the UI has anything pressable.
- `references/widget-design.md`: sizes, margins and type for widgets, from Apple's and Android's guidance. Read it when you design the original version yourself.
- `references/levels.md`: the three festivity levels, how to build each, how to switch between them, and how a widget morphs from one level to the next (no wipes, no parts flying in). Read it whenever a level is mentioned.
- `references/examples.md`: eighty-seven worked widgets, each as one line of idea, idle motion, touch reply and finale. Skim it for the level of invention expected, then do something of your own.
- `assets/example.html`: one reading widget with a shared counter. Keep `optical/levels.js` and `optical/theme.css` alongside the painted kit for this example.

## What to hand back

Deliver the working showcase and keep comparisons and explanations in the reply. For a single requested component, return that component directly.
