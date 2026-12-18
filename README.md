# everything-christmas

A Claude skill that turns any widget into a Christmas one.

Drop in an image of a widget, a card, a control or a whole screen. Claude analyses it, rebuilds it, runs a visual test, improves it, makes it festive and puts it in a showcase website. The festive version keeps your layout, type and data. One part of it is repainted in a storybook style, it moves a little while it waits, and it answers a touch in its own way.

![Twenty widgets before and after, with the painted 3D option](docs/before-after-3d.jpg)

## Three levels of festive

| Level | What changes |
|---|---|
| **Low** | Your widget as it is, with Christmas colour on its main mark, a breath of snow and a spark where you touch it. |
| **Medium** | One part is repainted as a small storybook scene. A progress ring becomes a wreath, a bar becomes a paper chain, a kettle icon becomes a kettle. It has quiet motion and a touch reply of its own. |
| **Very festive** | The card itself is wrapped in painted paper or cloth (velvet, tartan, kraft, knit, gilt and more), with snow on its edge and a sprig on its corner. |

Contrast is checked at every level.

## What it does with an image

1. **Analyse** the image: the widgets in it, their sizes, type, colours and data, and the one part that carries the meaning.
2. **Rebuild** each widget exactly, then **run the visual test**. A script presses every card and photographs it at rest, held down and after release. It also checks text size, contrast and touch targets, and lays it all out beside your original image.
3. **Improve** the plain version with care: spacing, hierarchy, contrast, missing states. It keeps what makes the design yours.
4. **Make it festive** at the level you ask for, or all three.
5. **Test again.**
6. **Showcase**: a page that shows three widgets at a time on a plain grey ground, with a bar from Low to Very festive. Moving the bar morphs every widget into its other self on a spring.

There is also a **painted 3D option**. The repainted part becomes a real lit three.js object, given a gouache finish so it looks made rather than plastic. Every 3D object answers a touch with its own flourish: snow from the cold ones, coins from the money ones, notes from the musical ones, confetti, marshmallows, sparks.

![Each widget answers a touch in its own way](docs/touch.jpg)

## Install

### Claude Code

Inside a Claude Code session:

```
/plugin marketplace add tantannguyenai/everything-christmas
/plugin install everything-christmas@everything-christmas
```

Or from a terminal:

```
claude plugin marketplace add tantannguyenai/everything-christmas
claude plugin install everything-christmas@everything-christmas
```

Then start a new session.

You can also copy `skills/everything-christmas` into `~/.claude/skills/` (just for you) or into `.claude/skills/` of a project (for everyone working in it). If you open a session in a clone of this repository, the skill is already there.

### Claude apps (web and desktop)

Download [`everything-christmas.zip`](everything-christmas.zip). In Claude, open Customize, then Skills, and upload it (code execution must be on in Settings, Capabilities). Then start a new chat.

## Try it

Start a new session and drop in a screenshot of any widget:

> Make this a Christmas widget

> Turn these into festive widgets at all three levels and put them in a showcase

> Make this music player festive, Very festive, with the 3D option

The skill also triggers on "make it festive", "holiday version", "add some magic" and similar requests, and works on single controls: buttons, switches, sliders, steppers.

## What's inside

```
skills/everything-christmas/
  SKILL.md              the method, the rules and the workflow from image to showcase
  references/           painting, motion, controls, levels, widget sizes, 3D, 87 worked examples
  assets/
    village.js          the storybook painter (brush filter, scenes, pieces)
    craft.js            38 hand-finished controls, idle motions, touch flourishes, levels, the morph
    wrap.js, tex/       the Very festive papers and cloth
    showcase.html       the showcase website template
    example.html        a small starter page
    three.min.js, shade.js, gl3d.js   the painted-3D option, with 20 worked recipes
  scripts/runtest.js    the visual run test (Playwright)
```

The visual test needs Node and Playwright with Chromium (`npm i playwright && npx playwright install chromium`, if they are not already there).

## Credits

`three.min.js` is a subset of [three.js](https://threejs.org) r187, MIT License, © 2010–2026 three.js authors.
