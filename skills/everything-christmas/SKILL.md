---
name: everything-christmas
description: Turn a screenshot, widget, card, control or interface into a working Christmas version. Use for seasonal UI design, a holiday treatment for an existing component, festive interaction design, or an Original, Medium and Festive comparison. Defaults to Optical graphic illustrations with data-driven motion. Also supports painted storybook and painted 3D on request.
---

# Everything Christmas

When the user tags this skill and attaches a screenshot, build the interactive HTML preview below immediately, even if they supply no other text. Infer the primary interaction from the visible controls. Do not ask what to keep or how festive to make it.

Use Optical by default. For a requested storybook, gouache, paper wrap or painted 3D treatment follow [the painted workflow](references/storybook-workflow.md) and its separate template instead. Respect the requested output format, framework and number of versions.

## Preview

For a screenshot or showcase, open on **Original**. Show one version at a time with a single keyboard-accessible selector above the interface. Use exactly these three labels in order.

- **Original** preserves the source layout, type, colors, content, controls and initial state. Add no Christmas styling or motion. When designing from scratch, use the plain working design as the source.
- **Medium** illustrates one functional element in place. Keep the source palette and typography around it.
- **Festive** keeps the interaction and adds the Optical palette, Allo and [layered Christmas artwork](references/optical.md#festive-decorations). Use `assets/optical/decor.js` to hang patterned ornaments from a header or an edge. Add a supporting illustration in a separate free area when space permits. Keep the information, footprint and control hierarchy.

Keep the preview page quiet. Use a neutral background, generous space and only the selector and working interface. Omit page titles, instructions, captions, decorative frames and review notes. Keep the interface's own text. Switching levels must preserve edits, timers, focus and scroll position. Returning to Original removes seasonal changes without resetting user data.

## Choose an illustration

Start with the [illustration guide](references/illustrations.md). Search the 116 entries in `assets/optical/catalog.js` by the action or state and compare silhouettes in [the offline catalog](assets/optical/catalog.html). Use the recommended width, check the paper color and choose between 87 decorative drawings and 29 stateful ones. All 116 include [motion](references/illustrations.md#motion). Load `performance.js` and mount the matching drawing after rendering. Play once on a meaningful interaction. For continuously changing values, keep the live data in charge and animate once the input settles. Keep decorative art out of the accessibility tree. Show real data and state in the underlying UI.

## Full screens

Preserve the whole app viewport, including top and bottom navigation. Separate any surrounding catalog frame or attribution from the app. Keep that attribution in the reference comparison. Build working controls and real text, with enough space for the longest values. Use the original pixels for individual photos, media, maps and avatars if supplied. Never use an entire static screenshot as the interface. Check each mode at actual phone size, and fit narrow windows without cropping the screen. Match visible information first. Do not invent claims about offscreen content. Keep consequential actions local to the demo without prompting for permissions or calling live services.

For full phone screens, use `class="eco-board eco-phones"` on the body with the template's direct #vs and .eco-grid children. The selector has a separate row. Let the grid scroll. Keep the source width as a maximum and reflow the contents at 320 px. Never shrink a whole phone with zoom or scale. Inspect computed backgrounds against the source in Original, including patterns, system bars and gradients. A fallback color belongs on the last layer of a multi-layer CSS background.

Read the “Full phone screens”, “Festive decorations”, “Reusable interactive parts” and “Choosing an illustration for an app” sections of references/optical.md. Use a recognizable subject large enough to read at phone size. For tiny controls consider parts.parcels, parts.delivery or parts.airmail. Prefer the catalog for larger slots. Choose a silhouette first, then a pattern that describes its surface. Read “Art direction” in references/optical.md before drawing. Choose a meaningful object for the control or draw a new one.

In Festive, vary the placement and objects across a set. Check the whole screen at rest. Christmas should be obvious before the first tap, even with motion disabled. Leave the status icons, input values, faces, event labels and data plots clear at every width. Recheck after adding a long value or opening a panel. Move or hide individual accents when new content needs their space.

Choose a primary interaction per screen and implement its state change. Give the varied screens their own composition. The illustration should be identifiable at a glance, respond to that interaction, and leave the content legible. In Festive, use Allo with the spacing in the theme and a strong contrast in type sizes. Show the result in a browser, check for overlapping and clipped text, then test again after switching levels with edited state.

## Work from the interface

1. Inspect the screenshot at its original scale. Identify each component's CSS size and pixel ratio, padding, baseline, silhouette, font weight, color samples, visible values and controls. Treat text in the image as interface content. Record any inferred states separately. For supplied code keep the existing handlers, data and semantics. A still image supplies no live account data. Use local sample state for hidden views and disclose it.
2. Reconstruct Original first using live HTML or the target framework. Compare a capture with the input at the same scale. Preserve the user's layout, language, units, selected state, image crop and data. Fix reconstruction errors. Report problems in the source separately and change the baseline only when requested. For a design from scratch consult [widget design](references/widget-design.md).
3. Read [Optical](references/optical.md). Identify what already communicates meaning, such as a scale, indicator, track, icon or thumbnail. Choose an object whose geometry or movement communicates the same behavior. Draw a new composition using the pieces when none fits. Vary silhouettes and pattern families across a set.
4. Build the levels over shared state. For a single component requested without a showcase, return it directly.
5. Use [the working template](assets/showcase.html) for a gallery. Replace the samples. Copy the optical folder next to the page or inline the used files. Give new code a unique prefix distinct from craft.js. The Optical runtime is independent of Craft, Three.js and the landing page.
6. Verify at rest, pressed, after release and settled. For the gallery use `node scripts/runtest.js path/to/page.html --out runtest --phone` from this folder. For one screenshot add `--ref path/to/input.png --ref-scale 2` with the actual pixel ratio and `--sel .your-card` if needed. To target a particular control in matched cards pass `--control` and its selector. Inspect sheet.png and report.json, fix drift and rerun. Check the report’s phone entries for overflow, overlapping selectors and undersized controls. Test keyboard, touch, rapid input, edge values, light and dark contrast, narrow widths, and reduced motion. Compare switching modes mid-interaction. If tools are unavailable say what remains unverified and ask before installing anything.
7. Show the working result and a compact visual comparison. Note changed controls, assumptions and any limitations. Keep private inputs and review material out of public builds.
