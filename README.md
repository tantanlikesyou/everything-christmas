# Everything Christmas

Turn a screenshot or working interface into an interactive Christmas version. The default Optical style uses original SVG illustrations and Allo. Each level shares the same controls and state.

| Level | Treatment |
| --- | --- |
| Original | Preserve the source layout, type, colors, values and behavior. |
| Medium | Illustrate one working control. |
| Festive | Frame the main illustration with swinging ornaments, greenery and small winter scenes where space allows. |

[Interactive demo](https://everythingchristmas.vercel.app/) · [116 illustrations](https://everythingchristmas.vercel.app/skills/everything-christmas/assets/optical/catalog.html) · [Motion gallery](https://everythingchristmas.vercel.app/examples/motion.html) · [App redesigns](https://everythingchristmas.vercel.app/examples/apps/index.html) · [Interactive samples](https://everythingchristmas.vercel.app/site/library.html) · [Showcase template](https://everythingchristmas.vercel.app/skills/everything-christmas/assets/showcase.html) · [Optical guide](skills/everything-christmas/references/optical.md) · [Painted and 3D options](skills/everything-christmas/references/storybook-workflow.md)

## Install

### Claude Code plugin

Run these commands in your terminal.

```sh
claude plugin marketplace add tantanlikesyou/everything-christmas
claude plugin install everything-christmas@everything-christmas
```

### Agent skill

For Codex, Claude Code or another supported agent, run this in your project and select your agent.

```sh
npx skills add tantanlikesyou/everything-christmas
```

### ZIP install

Download [everything-christmas.zip](https://github.com/tantanlikesyou/everything-christmas/releases/latest/download/everything-christmas.zip). For folder installs, keep `SKILL.md` directly inside `everything-christmas/`.

- **Claude** — Enable code execution in Settings → Capabilities. Upload the ZIP in Customize → Skills.
- **ChatGPT** — If [Skills](https://help.openai.com/en/articles/20001066-skills-in-chatgpt) is available in your workspace, select Add → Upload from your computer and choose the ZIP.
- **Claude Code** — Extract into `.claude/skills/` in the project.
- **Codex** — Extract into `.agents/skills/` in the project.
- **Other agents** — Place the extracted folder in the directory your agent uses for Agent Skills.

Tag Everything Christmas and attach a screenshot. No extra prompt is needed. The preview opens on Original. Use the single selector above the interface to switch levels without losing your changes. Screenshots supply visible content. The agent simulates missing interactions locally.

For phone layouts, the [Optical guide](skills/everything-christmas/references/optical.md) covers responsive screen sizing and animated parts for quantities, messages and charts.

## Illustrations

Search the [offline catalog](https://everythingchristmas.vercel.app/skills/everything-christmas/assets/optical/catalog.html) by subject or task. The catalog has 87 decorative drawings and 29 stateful ones. Open any of the 116 drawings and press Play to preview its motion. Use Change on a stateful drawing to try another value. Open a drawing to copy its key or save its transparent SVG. The [usage guide](skills/everything-christmas/references/illustrations.md) covers state mapping, scale and code examples.

## License

You may install and use the plugin or skill. All other rights in the original work are reserved. See the [license](LICENSE).

[Allo license](skills/everything-christmas/assets/optical/Allo-OFL.txt). `three.min.js` is a subset of [three.js](https://threejs.org) r187, MIT License, © 2010–2026 three.js authors.
