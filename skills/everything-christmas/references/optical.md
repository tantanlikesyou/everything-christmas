# Optical

## Composition

Start with the information. Mark the rectangles occupied by the longest value, labels and all control states. Leave breathing room through the entire swing or page turn. Design the illustration in the remaining area. Fill an empty corner only when it clarifies the interaction.

- Start with 16 px padding at 170–240 px, 20–24 px on a wider tile. Use 4–8 px between related lines, 12 px between controls, 16–24 px between groups. Keep at least a 44 px hit area behind a smaller mark. In galleries use 16–24 px gutters and a neutral gray ground. Preserve intentional source spacing.
- Use the original face in Original and Medium. Allo in Festive can take a 32–56 px primary value at weight 650–740 with 0 to 0.01em tracking, 14–17 px labels at 500–610, 12–14 px details. Start Allo labels and controls at 0.012em tracking. Check adjacent round letters and digits at actual size. If a line runs long, adjust size or padding before tightening the letters. Use tabular digits and a stable decimal point. Check the widest value and descenders on the fallback face. Keep 4.5:1 for body text, 3:1 for large type and essential graphics.
- Pair black ink with pink, golden yellow or ice. Pair warm white with pine, cobalt, navy or berry. Red and hot pink are useful accents. Sample any new pair. Preserve data colors and their legends where they carry meaning. Place patterns inside shapes, away from labels. Use one primary pattern, a supporting flat shape, and limited fine detail. Try projected checks on a round form, ribbon stripes inside a parcel, or small beads along a curved route. Reserve metallic ramps for a glass edge or polished object. Avoid identical decoration across unrelated tiles.
- Let the object do the work. A switch can light the actual wick. An adjustable value could wind a spool. A chart retains its exact samples, axis, endpoints and range. Give a point, thumb or selected interval the interactive response. For a text-heavy design simplify to an illustrated numeral or control. Favor an original silhouette over imitating reference artwork.

## Full phone screens

Use `<body class="eco-board eco-phones">` with the level selector followed by `<main class="eco-grid">`. Each article is an inline-size container. Set `--eco-source-width` on the card if the source differs from 393px. Set the card height, then use container queries on its descendants for shorter lines, smaller gutters and reflow. Scale the map or illustration inside its own viewport. Keep controls at least 44 × 44 CSS px. Use a real scrolling region for long content. Check the last row, longest names and open sheets on a 320px screen. Preserve a route or chart's coordinate system by drawing the data and art in the same viewBox.

In Original compare the full screen side by side, including the top bar. Confirm the browser actually draws each layer with getComputedStyle. Put a solid fallback underneath gradients with a separate background-color, or in the final layer. In Medium change one control. In Festive build a scene around that control with ornaments and supporting artwork. On a dense screen reserve a 110–150px wide corner or a 60–80px high strip for the subject. Leave a clear gap between it and the longest label. A mascot can react to a value or action even when it lives in a different part of the screen. Keep the original state legible while the art moves. Avoid repeating the same gift on every control.

Run the visual test with `--phone` and inspect both widths and every level. Compare taps against the final rendered bounds, including any invisible padding. Check that the primary action changes both the data and the illustration. Keep the illustration's resting state meaningful when motion is reduced.

## Festive decorations

Use the existing header, a shelf beneath the content or a free side of a panel. Try three to seven ornaments of different lengths and sizes, a few sprigs and a second scene such as cottages in the snow. On a tiny control, a pair of pendants may be all that fits. If the status bar is crowded, hang the ornaments from the content below it. Keep decorations within the interface and off the level selector.

Load `decor.js` after `art.js` and `motion.js`, with `theme.css`. Place the slot in a positioned host. Set its width and offsets in the host stylesheet. With the showcase, mount once inside the card, outside the element that redraws the main illustration. The theme hides it in Original and Medium. Call `swing` once from the control's action when Festive is active.

| Free space | Starting composition | Protect |
| --- | --- | --- |
| Header or shelf | Drape a garland between the controls. Stagger the thread lengths. | Clock, battery, camera cutout and action buttons |
| Tall margin beside a menu | Call `decor.cluster(host)` for four pendants under a pine bow, 96 × 168. | Longest menu item and badges |
| Footer or lower edge of a landscape | Call `decor.village(host)` for snowy cottages and firs, 240 × 64. | Chart lines, axis labels and navigation |
| Space that can fill with data | Place a parcel in a free date cell or a small illustration beside a keypad. | Hide the parcel when the cell gains an event. Leave room for the delete key when digits appear. |

The two scene helpers return separate slots. Pick the ones that fit. Position each relative to the panel it belongs to so it follows the panel when it scrolls. For example, a menu with an empty right margin can use `.eco-cluster { width: min(24%, 96px); top: 0; right: 8px }`. A reserved footer can use `.eco-village { width: min(100%, 240px); bottom: 0; left: 0 }`. Check these dimensions against the actual content at 320 px. For a custom header, set `.my-holly { width: 160px; top: 0; right: 8px }` and draw the garland below.

```js
const {decor, palette: ink} = ChristmasOptical;
const swag = decor.garland(160, 12, [
  [25, 18, 9, 'star', ink.gold, ink.red],
  [77, 30, 15, 3, ink.red, ink.milk],
  [130, 22, 12, 'flake', ink.pine, ink.milk]
], {cord: ink.pine, beads: [ink.red, ink.green, ink.gold]});
const slot = decor.mount(card, 'my-holly', swag, 160, 60);
button.addEventListener('click', () => {
  if (card.dataset.level === 'festive') decor.swing(slot, 8);
});
```

Each garland item supplies the horizontal position, thread length to the center, radius, shape and two inks. Shapes 0–5 match `globe`. Other options are `star`, `bell`, `flake`, `drop` and `finial`. For a single ornament use `decor.pendant(x, y, length, radius, kind, a, b, thread)`. Leave space for the full swing on both sides. With an eight-degree swing, allow an extra 14% of the thread length.

For a scene, combine SVG fragments before passing them to `decor.mount`. Use `branch(x,y,scale,angle)` or `spray(x,y,scale,angle)` for evergreen, `parcel(x,y,width,height,paper,tape)` and `cottage(x,y,scale,wall,roof)` for gifts and buildings anchored at the bottom center. Use `ribbon(color,light)` at a knot and `flake(x,y,radius,color)` in the sky. Decorative slots ignore pointer events and stay out of the accessibility tree. Place them beside live text and keep them out of labels, keyboard focus rings and open dialogs.

## Files and coordinates

Use `assets/optical/art.js` as a classic script. Load optional `motion.js` and `levels.js` after it. All three extend one global, `ChristmasOptical`. Use theme.css for Allo, defaults and idle movement. Include the font license when distributing the fonts. Use your own CSS for production components as needed.

```js
const O = ChristmasOptical.create({blue:'#1937dd'});
const {gold, red, milk} = O.palette;
const charm = O.hanging(55,86,31,O.cap + O.globe(red,milk,3),0);
slot.innerHTML = O.svg(charm + O.shine(94,46,8,gold),110,130);
button.addEventListener('click', () => {
  ChristmasOptical.motion.swing(slot.querySelector('.eco-suspended'),24,1500);
});
```

The slot has an explicit size. The button retains its own label, state and handler. SVG is decorative. Use trusted paths, colors and numeric values in drawing helpers. Put user strings in textContent. Each call to `O.svg(body,width=200,height=200)` scopes its paint IDs and prefixes group classes with eco-. Generate each instance separately. Set --eco-paper for cutouts and keep UI text in HTML. Draw groups from back to front.

- Geometry returns SVG fragments. `path(d,fill)`, `line(d,color,width)`, `dot(x,y,r,c)`, `oval(x,y,rx,ry,c)`, `rect(x,y,w,h,c,radius)`, `star(x,y,r,c,points,innerRatio)`, `shine(x,y,r,c)`. Place with `at(fragment,x,y,scale,angle)`. Repeat with `times(n,index=>fragment)` or radial `spin(n,index=>fragment)`.
- `globe(a,b,k)` has radius 50. k 0–5 selects projected checks, curved bands, offset circles, pinwheel, dots or petals. `jewel(x,y,r,a,b,k,angle,loop)`, `drop(a,b,k)`, `tie(a,b)`, `flower(x,y,r,a,b)`, `beads(x,y,width,sag,count)`, `trees(x,y,height,c)` and `sprig(x,y,scale,angle)` can be recombined. `fill(name)` selects check, fir, tab, mint, bar, zig, dots, pine, hot, cord, foil, brass, prism, sky, haze or firlight.
- Compose in local coordinates. Use `at(anim(piece,'spindle'),x,y)` then rotate .eco-spindle around 0 0. Keep placement and movement on different groups. `ChristmasOptical.motion` exposes swing(node,degrees,ms,delay), rotate(node,angles,ms,pivot,delay), pop(node,scale,delay) and play(node,keyframes,ms,pivot,delay). It cancels prior movement on that node and honors reduced motion. Move the object, keep the hit box fixed. Prefer 180–350 ms direct feedback, 400–800 ms for a state transition and 1–2 seconds for a damped swing. Keep feedback legible without motion and make sound opt-in.

## Scene recipes

Start from a part or draw a fresh subject. Whole scenes below contain demonstration values. Replace those with real data or restrict the use to decorative art. When using a scene call `ChristmasOptical.motion.respond(slot,key,index,previous)` after painting on a user action. Keys that differ are in parentheses. In all cases the host component owns state.

| Drawing | State |
| --- | --- |
| baubles (air), carillon (bells), globeScene (globe), drummer (drum), fireplace (fire), cardinal (wind), fir (tree) | Indices from zero. Baubles, globe, bird and tree have three variants. Fireplace uses medium, high, low, off. Drum has four beats. |
| matches (screen) | Pass (index, seven nonnegative values), Monday at index 4. Send the same values as the fifth respond argument and the previous weekday 0–6 as the fourth. |
| brew (cups), kettle, cookie (bake), lights | Mug cycles nine fills starting at five. Kettle takes 0–3, cookie takes bites 0–4, lights takes a boolean. |
| wreath (lock), drifts (depth), sun, book (reading), parcel (budget), activity, todo (tasks), moon (sleep), post (mail), dial (clock), calendar | Lock and sunrise use 0 or 1. Parcels have three patterns, drifts and tasks four steps. Adapt the example clock hands and ring lengths. |
| nap, chorus (music), pony (advent) | Toggle eco-doze on a sleeping host. For the horse wrap pony() in anim with the name rocker, then center using at. |
| railway (train), flight (sleigh), sleighRide, cover, trim, weather(width,index), tiles | Use width 400 for wide art. Use `sleighRide()` for Santa and three reindeer or `flight()` for a single reindeer with gifts. For weather use motion key alps at width 400 or weather at 200. Trim and repeating tiles are static. |

## Reusable interactive parts

Load `components.js` after `art.js` and `motion.js` to get `ChristmasOptical.parts`. These helpers return a complete SVG, so insert them directly in an empty decorative slot. Place a separate real button or input over or beside the slot. Render on state change, then play the response. The caller owns the state, focus and accessible label.

```js
const parts = ChristmasOptical.parts;
function update(ratio) {
  slot.innerHTML = parts.garland(ratio);
  parts.respond(slot, 'garland');
}
```

| Function | Size and behavior |
| --- | --- |
| delivery(count) | 232 × 134 truck carrying a fir. Parcels load at one and two. Show the exact count separately. Pass the change in quantity to respond for wheel direction. |
| parcels(count) | 200 × 144. Two wrapped gifts with independently moving bows. Vary paper on quantity changes. Keep the actual count in HTML. |
| airmail(ready) | 200 × 102. The seal changes when text is present. Call respond with 0 to turn the seal or 1 to dispatch on send. |
| postbox(ready) | 200 × 102. Raise the flag on a new draft. Call respond with 1 after submission. |
| starTrail() | 100 × 44 comet for a night scene. Trigger on release, clear of axis labels and values. |
| mintDisc(active) | 48 × 48 peppermint selection ring. Center a short value in HTML. |
| token(front) | 200 × 200 two-sided illustrated coin. Use index 0 for the rocking horse and 1 for the cardinal response. |
| candles(values,selected) | 40 units per item × 144. Heights are proportional to nonnegative data. Pass a zero-based index to light one wick. Keep labels and values in HTML. |
| garland(fraction) | 320 × 45 movable ornament. Give the fraction in [0,1]. |
| snowDome(index) | 360 × 300 landscape with three colorways and a shake response. |
| chorusStrip() | 384 × 116. Place on dark paper. Birds sing on a change. |
| drummer(index) | 360 × 155. Draw on dark paper, then call respond on each beat with the beat index. |

Use `parts.respond(slot, name, index)` with the function name. Keep motion inside the art. Use only a part that fits the data and available space. The geometry helpers above can build fresh compositions.

## Art direction

- Start with the user's references. Identify the dominant silhouette, the area left quiet, the two largest ink colors and how the pattern bends. If the user requests research, look up each subject individually and inspect the actual images. Choose one useful detail per subject. Draw original paths. Leave reference images, board links and account details out of the shipped files.
- In a dense screen give the art a bounded slot away from data, system indicators, camera cutouts and tap targets. At 100–140 px, use two large masses and one recognizable detail such as the wax seal. Below 60 px simplify to one silhouette. Use one gesture tied to an action. Repaint on state changes, then animate the hinge or thread. Keep a clear still state with reduced motion.
- Across a set, vary the composition. Alternate a single oversized cutout on cream, a row of optical shapes on oxblood, a tiny cobalt night landscape and a framed olive or blush print. Pair tomato with pink or evergreen with mint. Limit yellow to small highlights. Reserve crops or dramatic scale changes for imagery. Keep real labels and prices entirely visible.
- Let pattern explain construction. Wrap checks over a curved surface, change direction at a fold, repeat a flower around a rim or thread an ornament from its cap. Avoid a repeated corner sprig or a generic snowflake stamped on every object. Compare at actual use size and remove details that blend into noise.

For a new drawing, start with a related construction. Use parcels, ornaments and the tree for wrapping and repeats. Use the hearth and open book for framed scenes. Study the lock, skate, serving dome and record player for a moving part that makes a value visible. On the camera, curved peppermint stripes follow the iris while the case stays still.

## Choosing an illustration for an app

See [the illustration guide](illustrations.md) for the full catalog, the ten additional interactive subjects and the 87 decorative drawings. The original `assets/optical/library.js` provides nineteen responsive drawings. Load after art.js. Use [performance.js](illustrations.md#motion) for full one-shot playback or motion.js for short state transitions. These are pure SVGs with a 200 × 150 viewBox. Call `ChristmasOptical.library.draw(name, fraction)` with a number from 0 to 1. The illustration should complement the actual state. Reserve one slot and keep the data, accessible name, keyboard interaction and live region on the real control. No remote assets are required.

| Interaction | Drawing | State |
| --- | --- | --- |
| Decorate | fir | 0 bare to 1 fully decorated. Reveal six ornaments in order. |
| Ornament selection | ornaments | Tilt the five drops by selection fraction. Swing each from its own thread. Use dark paper. |
| Playback | festoon | On dark paper, move the star along the cord and light seven bulbs. Use parts.garland for a narrow slot. |
| Player | turntable | Fraction played moves the arm and turns the disc. Preserve album art. |
| Search | telescope | Aim low for nearby results, higher for a wider radius. |
| Date selection | chalet | One lit pane per booked night, up to four. Show the real date range separately. |
| Exercise | skate | Move along the ice with progress toward a goal. |
| Payment or confirmation | seal | 0 pending, 1 confirmed. Only show the check after confirmation. |
| Food order | pudding | 0 covered, 1 ready for pickup. Use parcels(count) for a cart. |
| Daily streak | hearth | Grow the flame toward a goal. Keep the count in text. |
| Save | stocking | 0 empty, 1 heart tucked into the stocking. |
| Weather | windsock | Wind speed raises the sock. Preserve units and wind direction in text. |
| Countdown | hourglass | Elapsed fraction moves the sand. Keep the remaining time visible. |
| Checklist | wreathCheck | 0 open, 1 completed. Use on the active row or list summary. |
| Notifications | chime | 0 muted, 1 enabled. |
| Camera | aperture | 0 for the smallest opening and 1 for the widest. Larger f-numbers mean smaller openings. Keep the f-number visible as the shutter moves. |
| Reading | bookmark | Move the ribbon by chapter or total progress. Leave body copy unobstructed. |
| Flight | plane | Progress from boarding to arrival. Keep codes, pass and time legible. |
| Six-step input | latch | Pass only the completed fraction. Never pass the user's input. The position does not indicate acceptance. |

```js
const {library} = ChristmasOptical;
function paint(elapsed, duration, userAction) {
  const fraction = duration > 0 ? elapsed / duration : 0;
  slot.innerHTML = library.draw('hourglass', fraction);
  if (userAction) library.respond(slot, 'hourglass');
}
```

For a slim surface, give the illustration a 72–104 px wide slot beside the summary. Use a wider slot only if it leaves space for real values. Do not replay action feedback on every timer tick. For a toggle, pose 0 and pose 1 must be visually different with animation disabled. If a helper is a poor semantic match, draw a new object from the geometry helpers.

## Static assets

Run `node scripts/export-optical.js output-directory` from the skill folder to write individual editable SVG files. Files starting with part- are the component examples. The exporter uses Node alone. The source palette and component helpers live in art.js. Use new scopes for multiple inline copies. An exported file includes its default paper, so remove the first background rectangle when transparent placement is appropriate and check the cutouts. The examples use demonstration data.

## Applying levels

Call `ChristmasOptical.showcase([mountA,mountB], 'original')` with the template's #vs and .eco-grid. Each mount receives an article and returns a paint(level) function. Build controls once. On a level change the wrapper sets `data-level` and calls `paint(level)` with `original`, `medium` or `festive`. Start with `original` and clear all seasonal layers when returning to it. Read the same state and repaint only the changed slots. Maintain focus and gesture continuity. Clip artwork inside its own slot. Avoid re-creating a running audio engine, timers or text inputs when switching levels. Keep screenshot comparisons outside the showcase.
