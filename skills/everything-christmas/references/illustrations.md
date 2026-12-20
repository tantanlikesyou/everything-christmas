# Optical illustrations

Use [the catalog](../assets/optical/catalog.html) locally. It provides 116 distinct subjects. The [index](../assets/optical/catalog.js) is also readable as text. Each row has a key, label and use cases separated by pipes. Category lines start with #. These are the same drawings available in the SVG exporter. The larger scenes and specialized parts in [Optical](optical.md) are separate.

## Selection

1. Name the action, available width and background. Search one or two words, e.g. `voice recording`, `favorite`, `lap`, `billing`, `delivery`, `reading` or `time`. Try a shorter term if needed. Check both object and character choices. Pick a subject the interaction explains.
2. Choose one lead subject per dense screen. At 64–95 CSS px start with a compact mark such as a receipt, battery, mic, heart tag or magnifier. Reserve about 120–180 px for characters and narrative art. For a smaller slot simplify to part of the silhouette or keep the native control. Never cover faces, product photos, prices, map labels or charts. Preserve native buttons, focus, labels and tap bounds.
3. Give the silhouette two dominant inks and a smaller accent. Keep a strong light/dark boundary against its surroundings. Use peppermint spirals for a reel, checks for knit or paper, straight bands on edges and curved bands on round forms. Let some areas stay solid. Start with saturated ink on light paper, or milk and gold on deep blue. For a set vary silhouette and pattern, even when two actions are similar.
4. Keep Original faithful. In Medium use one compact cue. In Festive expand that idea with [hanging ornaments and supporting illustrations](optical.md#festive-decorations). Pick details that belong together, like a pair of bells over the song list and a garland above the cassette. Pair static pieces with the host's existing feedback. Use an interactive piece for stateful illustration. Keep numbers, selected status and errors visible in the UI. Never imply delivery, payment, recording or success until the host reports that state.

## Use cases

| App surface | Object or character | Placement |
| --- | --- | --- |
| Greetings and group invitations | santa, reindeerTeam | Leave room for the waving mitten and antlers. |
| Wishlists and delivery | santaMail, santaSack, chimney, santaSleigh | Use the sleigh at 180 px or wider. |
| Voice chooser or audio | microphone, radio, cassette, bear | Keep the voice name and Start button separate. The playback art can sit above Play. |
| Shopping or saved rooms | bag, cart, tag, key, robin | Anchor the charm at the save action. Let the photo remain visible. |
| Task list | gingerbread, hare, fir | Use unused space below the active list. Never push the primary action offscreen. |
| Clip editor | clapper, scissors, filmstrip, camera | Use a tool preview or export result. Keep the edit surface and actual frames clear. |
| Messages and mail | letter, stamp, pillar, phone, messages | Prefer empty inbox, composer header or a single confirmation. |
| Menu, checkout or delivery | pie, cocoa, basket, carton, chef | Keep real food images and prices. Editing a note is independent of order progress. |
| Activity and travel | gondola, stag, map, compass | Reflect selected lap or route position outside the data plot. |
| Settings and finance | filter, cog, wallet, receipt, latch | Preserve icons, currency and privacy. Pass only a fraction to the latch. |

## API

Load classic scripts from `assets/optical/` in this order.

- `art.js` supplies the geometry. `theme.css` sizes decorative SVGs and provides Allo. If you skip the theme, size the SVG to the host yourself.
- `motion.js` is optional for action feedback. Load it before the interactive modules. Include `extra.css` for playback.
- `decor.js` builds Festive garlands, pendants, greenery, parcels and cottages. Load it after `art.js` and include `motion.js` for the pendulum response. Keep the decoration separate from the slot that redraws the main subject.
- `library.js` provides 19 interactive drawings described in [Optical](optical.md). `extra.js` provides the ten below. `prints.js` provides 87 decorative illustrations. All three modules support optional motion.
- `catalog.js` follows all three drawing modules for discovery. In production copy just the base and the selected module plus any motion support needed. No network calls are required.

```js
const O = ChristmasOptical;
const matches = O.catalog.search('voice recording');
// Each result contains key, label, category, uses, source, interactive,
// suggested width in CSS px, sample fraction and dark-paper preference.
slot.innerHTML = O.catalog.draw(matches[0].key);
slot.innerHTML = O.prints.draw('microphone'); // Equivalent direct call
```

`catalog.draw(key, fraction)` returns an SVG string. Omitting the fraction gives a preview state. Pass the real state explicitly in production. Keep the decorative slot separate from the button label. The SVG has a transparent 200 × 150 viewBox and scoped paint IDs. Render a new instance for each mount. For a list with no DOM, require art.js, library.js, extra.js, prints.js and catalog.js in Node, then read globalThis.ChristmasOptical.catalog.items.

```js
function updateProgress(completed, total, userAction) {
  const fraction = total > 0 ? completed / total : 0;
  ChristmasOptical.extra.paint(slot, 'hare', fraction, userAction);
}
```

`extra.paint(slot, key, fraction, userAction = false, playing = false)` preserves the slot and replaces its drawing. Use true for userAction only after an interaction. Supply the playing flag to the audio subjects. `extra.draw(key, fraction, playing)` returns markup without binding motion. The two-argument static export uses the paused state.

| Keys | Fraction and response |
| --- | --- |
| cassette, bear | Elapsed divided by duration. Playing turns the reels or nods the bear. Pause when hidden. |
| gingerbread, hare | Completed divided by total. Light windows and a heart or stack presents in three steps. |
| key, robin | 0 unsaved, 1 saved. The tag gains a heart or the robin returns. |
| gondola, stag | Selected index divided by count minus one. Use zero for fewer than two entries. The stag has five positions. |
| carton, chef | 0 no note, 0.5 editing, 1 saved. The note or covered dish responds. |

Use fractions in [0, 1]. With reduced motion, update the final state immediately. For additional motion, animate an inner SVG group within a fixed host. Keep placement transforms intact. Test static silhouettes first, then reduced motion, keyboard operation, quick reversals and level changes.

Run `node scripts/export-optical.js /path/to/output` from the skill folder to export SVGs. Use a new output directory. The catalog and guide are development references. Keep their controls and copy out of the three-level showcase.

## Motion

Open any drawing in the offline catalog and press Play. Use Change for the 29 stateful drawings. All 116 subjects have individual timing and return to their starting pose. Use the mouse for skating, the squirrel for saving an item and the owl for a study break. The receipt unrolls without asserting that payment succeeded. The snow cloud represents a snowy forecast.

Load `art.js`, the selected drawing module (`prints.js`, `library.js` or `extra.js`), then `performance.js` in a browser. Call the following once in a dedicated illustration slot. Bind playback to an existing action. Keep the slot fixed with enough space around the SVG for movement.

```js
const O = globalThis.ChristmasOptical;
slot.innerHTML = O.prints.draw('squirrel');
const motion = O.performance.mount(slot, 'squirrel');
motion.play();
```

`play()` honors reduced motion and ignores repeat triggers until the action ends. Only use `play(1, true)` for an explicit Play control. Call `stop()` to restore the original SVG and `destroy()` before replacing it. For a state change destroy the old player, render the next value with `library.draw` or `extra.draw`, then mount and play the new SVG. Choose one motion handler per drawing. Avoid running `library.respond`, `extra.paint` or a CSS loop on top of the same action. Respect reduced motion for automatic playback. For manual scrubbing call `stop()` followed by `seek(fraction)`, in the range 0–1. Keep a small clear margin around the slot and set `overflow:visible` on the SVG for fine tips at the edge. The standalone SVG exports stay still. Never substitute animation for state, sound, or feedback in the host UI.
