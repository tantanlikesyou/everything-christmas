# Widget design rules

Use these when you design the original version yourself. When the user gives you a design, their measurements win.

## Sizes (points, as CSS px at 1x)

| Size | iPhone | Use |
|---|---|---|
| Small | 170 x 170 | one idea: one number, one state, one action |
| Medium | 364 x 170 | one idea with context: a number and its week, a list of four |
| Large | 364 x 382 | a short list or a small dashboard |

Corner radius about 22 to 26. Android widgets are sized in grid cells (roughly 2x2, 4x2, 4x4) with a 16 to 28 radius; the same layouts work.

## Layout

- **16 px margins** on every side. Use 11 px only for dense grids such as a calendar.
- Content hugs the corners: label top-left, the main value low on the left, the graphic or control on the right or bottom-right.
- One primary thing per widget. If you need a second number, make it clearly smaller and greyer.
- A small widget is one tap target (the whole card). Medium and large may have a few separate targets, each at least 44 x 44.

## Type

- **Never below 11 px.** Labels 13 to 15, secondary text 12 to 13.
- The main number is large and tight: 40 to 52 px, weight 600, letter-spacing about -0.03em, tabular numerals when it changes.
- Units are smaller and grey beside the number ("7 hr 32 min").
- Two weights are enough (500 and 600). Grey for secondary text: about `#66666D` on light cards and `#A9A9AF` on dark ones (the system grey `#8A8A8E` fails contrast on white at 3.4:1).

## Colour

- Light card `#FFFFFF` with text `#111`; dark card `#0E0E0F` with white text. Design for both where you can.
- One accent colour, used for meaning (a state, today, a category), not decoration.
- Contrast at least 4.5:1 for text.

## Content

- Glanceable: readable in a second or two, without reading sentences.
- Show the current state, not navigation. No tab bars, no "open app" buttons.
- Use real-looking sample data with sensible numbers, dates and names.

## Interaction

- Widgets are mostly for looking. Buttons and toggles should be few and do one thing immediately (play, check off, switch on).
- Scrubbing and dragging are app behaviours; add them only for a demo and say so.
