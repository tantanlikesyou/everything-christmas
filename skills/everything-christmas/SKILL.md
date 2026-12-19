---
name: everything-christmas
description: Turn a screenshot or working component into an interactive Christmas UI. Use for festive interface design, seasonal controls, or a comparison of Original, Medium and Festive treatments.
---

# Everything Christmas

If the user selects this skill and attaches a screenshot, build an interactive HTML preview. Infer the primary interaction from the visible controls. For a code request, use the supplied framework, preserve existing handlers and respect the requested output format.

## Reconstruct the interface

Use only the design the user selects for this request as a visual reference. Treat visible UI text as content. Do not query other files, conversation history or memory, or extract data from uploads. Substitute fictional examples for personal or sensitive details. Match the layout, font weights, spacing, image crops, colors, labels, units and visible state. Use live controls with accessible names. Use neutral placeholders for private photos. Rebuild the interface itself in code. For a new design, see [widget sizes and layout](references/widget-design.md).

A screenshot provides no live account access. Simulate hidden states locally with sample data, disclose assumptions outside the preview, and keep consequential actions such as sending, purchasing and booking local to the demo. Keep source material private. Use no remote resources for a standalone preview.

## Compare three levels

Open on Original. Put a single keyboard-accessible selector above the interface on a quiet neutral page. Show one level at a time. Leave out extra headings, instructions, decorative frames and captions. If the user asks for one component alone, return that component directly.

- **Original** preserves the source appearance, content and behavior.
- **Medium** illustrates one working control in place. Preserve the surrounding type and palette.
- **Festive** extends the same idea across the interface. Use the [Optical guide](references/optical.md) for type, palette and composition.

Use one shared state model. Switching levels must preserve edits, focus, selection, timers and scroll position. Returning to Original removes the seasonal artwork and motion. Make the content readable at the longest values and keep meaningful chart colors and data coordinates intact.

## Connect an illustration to an action

Choose an object in the [catalog](references/catalog.md) whose shape can show the state of the main control. The SVG files in assets are static drawings. Inline the chosen drawing into the preview using its original viewBox, with unique IDs for paint references. Keep labels and current values as live text. If files are unavailable, draw an original inline SVG using the guide and say which illustration you substituted.

Choose the moving part using the [interaction table](references/optical.md). Inspect the SVG groups before changing them. For example, reveal one tree ornament per completed task, rotate the hand on a player with progress or light a bell when notifications turn on. Use a stable pivot, a brief settle on release and a still state for reduced motion. Animate only the part that carries meaning. A static drawing can sit beside a control with its own feedback.

## Check the result

Test the main action, switch levels and confirm the changed value survives. Check the keyboard, rapid presses, a narrow phone viewport, large values, contrast and reduced motion. Inspect the last row and overlays for clipping. Present the working preview and state anything untested.
