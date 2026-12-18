# Festivity levels

Three levels, so the person can choose how much Christmas they want. All three keep the widget's layout, sizes and data.

## Low: nice touches on top

Start from the **minimal** card. Do not repaint anything and do not add objects.

1. **Recolour the one main mark** (the progress, the bar, the ring, the active state, the accent) with a Christmas colour. Use the variables `Craft.level` sets on the card: `var(--vf-accent)` red, `var(--vf-accent2)` green, `var(--vf-gold)`. They are already adjusted for light and dark cards. Colour one thing, two at most. Text stays as it was.
2. **Give that mark one small motion**: a glow that breathes, a 2 px bob, a slow twinkle.
3. Call `Craft.level(card, 'low')`. It adds four slow snowflakes, a soft glint that crosses the card every ten seconds, and sparks where the card is touched.

```css
.steps.vf-low .progress{stroke:var(--vf-accent2)}                 /* the ring turns pine green */
.sleep.vf-low .bar.on{background:var(--vf-accent2)}
.timer.vf-low .level{background:var(--vf-accent)}                 /* the level turns red */
```

Charts read for exact values keep their colours even at Low; they get only the generic touches.

## Medium: the storybook version

The method in SKILL.md: one repainted part, quiet motion, a reply of its own. `Craft.level(card, 'medium')` clears any other level; wrap.js, when loaded, also gives a Medium card a faint card-stock grain (`.w.fx`, `Craft.stock`) so it does not read as plastic.

## Very festive: bold Christmas colours

Start from the **Medium** card, then change the card itself.

1. Call `Craft.level(card, 'high', { wrap: 'velvet' })` with one of the papers in `assets/wrap.js` (stripe, velvet, tartan, pines, midnight, snow, kraft, linen, knit, gingham, gilt, lino, music, marble...). Each sets its own `--vf-*` inks, so text and marks follow; check kraft and linen especially, whose inks are dark. The older `{ theme }` with `'red'`, `'green'` or `'snow'` still works. It gives the card a material (deep red wrapping paper with tonal diagonal stripes and a gold foil hairline, pine-green tartan, or white snow-print paper with two soft drifts and a candy-cane edge), sits snow on its top edge, hangs a holly sprig on the top right corner (both outside the card, so they never cover content), adds snowfall inside, and makes touches throw sparks and shake snow off the cap. It returns the theme it used.
2. **Choose the theme per card**, so a set shows all three. Dark cards take red or green; light cards take snow. Pick the colour the painted part reads best on: a green wreath goes on red, a red fire on green.
3. **Make the widget's own colours follow.** The theme sets these variables on the card; write the widget with them and it follows by itself:

| Variable | Red / green card | Snow card |
|---|---|---|
| `--vf-ink` | white | deep red `#7A0F1A` |
| `--vf-mute` | white at 75% | grey-green `#5E7A6C` |
| `--vf-track` | a darker shade of the card | pale blue-grey `#E6EDF7` |
| `--vf-accent` | gold `#FFD45E` | red `#D4222E` |
| `--vf-accent2` | white | green `#17805A` |

```css
.card{background:var(--vf-bg,#0E0E0F);color:var(--vf-ink,#fff)}
.card .label{color:var(--vf-mute,#66666D)}
.card .track{background:var(--vf-track,#2C2C30)}
```

4. **Check contrast after the change.** Greys chosen for a black card disappear on red. Anything red on a red card or green on a green card needs to become white or gold (a red "December", a green chart line).

Options: `{ snow: 10 }` number of flakes, `{ cap: false }`, `{ sprig: false }`, `{ sheen: false }`. The holly sprig sits on the top right corner; when a button already holds that corner, wrap.js leaves the sprig off and keeps only the snow cap, so the button stays clear. Move the button, or accept the cap alone.

## Controls at each level

At Low, keep the widget's own plain buttons and toggles: recolour them, and give each a small festive reply (a few sparks, a ripple) from `references/motion.md`. Kit controls belong to Medium and Very festive. If a Low card does hold kit controls, set `data-vc-level="low"` on it and they drop their painted trim.

The crafted controls follow the nearest ancestor that carries `data-vc-level`:

- `data-vc-level="low"`: the painted trim comes off (no snow on the button, no night sky in the switch; the switch turns pine green), while the spring, the sparks and the colour stay.
- no attribute: Medium, as built.
- `data-vc-level="high"`: candy stripes (the switch track, the slider fill, a stripe across the button) and deeper snow on the button. Inside a red card buttons turn green and inside a green card they turn red, so the main action never disappears into the card.

Set it on the page, a section or a single card: `section.dataset.vcLevel = 'high'`.

## A switch on the page

```html
<div role="group" aria-label="How festive">
  <button data-l="low">Low</button><button data-l="medium" aria-pressed="true">Medium</button><button data-l="high">Very festive</button>
</div>
```

Low starts from the plain widget and the other two from the storybook one, so build two cards per widget (a plain one and a storybook one) and show one of them:

```js
function setLevel(lv) {
  for (const w of widgets) {
    w.plain.classList.toggle('off', lv !== 'low'); w.story.classList.toggle('off', lv === 'low');
    Craft.level(w.plain, lv === 'low' ? 'low' : 'medium');
    Craft.level(w.story, lv === 'high' ? 'high' : 'medium', { theme: w.theme });
  }
}
```

`Craft.level` can be called again at any time; it removes what the last call added.

Hide the unused card with a class, not `hidden` or `display:none`: painted pieces on the page share gradients, and a card that is not rendered can take the fills away from the visible one. Give the rule two classes so it beats the card's own size rule:

```css
.w.off{visibility:hidden;position:absolute;width:0;height:0;padding:0;overflow:hidden}
```

The level's snow and glint clip themselves to the card's rounded corners, so the card does not need `overflow:hidden`; the snow cap and sprig of Very festive sit outside it on purpose.

## Changing level in front of someone

When the level changes while the widget is on screen, the widget should **morph**: stay where it is and turn into its other self. The owner has rejected two other approaches, so do not use them:

- A wipe, stripe or sweep of light across the card. It reads as a filter passing over a picture.
- Parts flying or popping in one after another. It is disruptive; the eye loses the widget for a moment.

`Craft.morph(list, apply)` does the morph. Stack the old and new card in the same place and call it with a function that does the switch:

```js
Craft.morph(widgets.map(w => ({ from: w.cardNow, to: w.cardNext })), () => {
  for (const w of widgets) { w.cardNow.classList.remove('cur'); w.cardNext.classList.add('cur'); }
});
```

What it does, and what to keep if you write your own:

- Parts both cards share (title, number, button) do not move. They cross-fade in place, so a colour change is all you see.
- A part that was replaced morphs: the plain ring grows into the wreath, the glass into the mug, from the old one's place and size to the new one's, on a soft spring with almost no overshoot.
- The card surface cross-fades from plain to paper or tartan. Nothing slides.
- Decorations that exist only in the new card (snow cap, sprig) grow in quietly after the rest, and ones that are leaving shrink away.
- Several widgets start about 60 ms apart. No bursts of sparks or snow on a level change; keep those for touches on the widget itself.
- It uses the View Transitions API and names parts for you by their first class, so keep the first class of a part the same in the plain and storybook card. Without the API, or with reduced motion, it falls back to a short cross-fade or an instant switch.
- Build the plain card so its parts sit where the storybook ones will. A plain icon in the corner where the painted object will stand, or a plain answer in the same box that becomes the postcard, turns into the other on the spot. If the plain part is across the card from its painted self, one fades out here while the other fades in there, and it reads as a swap.
- Give text the same width at every level. If the painted object takes the right third of the storybook card, wrap the plain card's text at that width too; otherwise the line breaks move during the morph and the sentence is briefly there twice.
- Keep a button the same size at every level. Dress it with colour, trim or something hanging from it, not with extra height or padding: a pill two pixels taller moves its label, and the label is briefly there twice.
- Give an icon slot the same box at every level too. A seven pixel dot that becomes a ten pixel star pushes the label beside it three pixels, and the label doubles in the morph. Draw both inside one ten pixel box.
- A widget that counts down on its own should set off when its row is first seen, not when the page loads, or people arrive to find it finished. Start every copy from the same event (watch the row, not the card, because a hidden copy never reports itself seen) and tick on shared boundaries measured from that start, so no two copies ever show different numbers.
- Keep every part's drawing inside its own box. During the morph each part is lifted out of the card and is no longer clipped by the card's rounded corners, so a drift or a post that overhangs its SVG (`overflow:visible`) shows outside the card for the length of the transition. Size the SVG to what it draws, and round its own corners where it meets the card's.
- A control inside a part needs a class of its own (`spl-up`, not a bare `<button>`), or a replayed tap cannot find its twin in the other copies.
- If a slider drives the level, change when the thumb crosses the halfway point between two stops.
- Keep each level's copy of the widget in the same state. If the levels are separate cards, replay a tap on one to the others.
- State that moves by itself (a countdown, a robot working across a room, a call timer) runs on the clock in every copy, shown or hidden. Pause only the decoration when a card is off screen; if the state pauses too, the copies drift apart and the widget jumps when the level changes.
- Pause idle motion on the copies that are not showing (`animation-play-state:paused`), or three cards' worth of snow and sway keeps running behind the one in view.

For the morph the hidden cards must keep their layout, so hide them with `visibility:hidden` at full size (stacked with `position:absolute`), not with the zero-size rule above.

## Backgrounds are materials

A flat colour or a soft gradient is what every festive mock-up already does, so the themes avoid it. Each one is a paper or cloth, drawn with layered CSS gradients so it costs nothing: striped wrapping paper, tartan, snow-print paper. If you add a theme of your own, pick another material (kraft paper with twine, knitted wool, frosted glass, foil) and keep its pattern within about 8% of the base lightness so text stays clean on top of it. Put a dark or light disc behind any dial, ring or clock face that has to sit on a busy pattern.

## Measuring contrast

Run this in the page at each level and fix whatever it lists. It walks the text in every card and compares its colour with the nearest solid background.

```js
const P = c => c.match(/[\d.]+/g).map(Number), L = ([r, g, b]) => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
for (const card of document.querySelectorAll('.card')) {            // your card selector
  const base = P(getComputedStyle(card).backgroundColor);          // a themed card reports its pattern's base colour here
  for (const el of card.querySelectorAll('*')) {
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const cs = getComputedStyle(el), a = L(P(cs.color)), b = L(base), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), big = parseFloat(cs.fontSize) >= 24;
    if (r < (big ? 3 : 4.5)) console.log(el.textContent.trim().slice(0, 20), r.toFixed(1));
  }
}
```
