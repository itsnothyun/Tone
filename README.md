<p align="center">
  <img src="docs/brand/header.png" width="640" alt="Tone: icon and dot-matrix name">
</p>

<p align="center">Icons that move, sound and mean something.</p>

<p align="center">
  <img src="docs/screenshots/index.png" width="820" alt="Tone landing page: Icons that move, sound and mean something, with bell, heart, rocket and other glyph tiles">
</p>

## What it is

Tone is an icon kit with 450 pencil-drawn glyphs (440 from [Matita](https://github.com/matita-dev/icons)
and 10 originals). Every icon also has:

- **a sound**: a short synthesized cue chosen from 39 sound archetypes by the icon's name and
  meaning, placed in stereo or 3D (HRTF) space, played with [@foleyjs/core](https://github.com/eakbulut/foley);
- **a motion**: a draw-in and spring bounce, timed so the sound lands on contact; it honours
  `prefers-reduced-motion`;
- **four finishes** (ink, solid, duotone, glass) plus a pencil-stroke style, in colour or mono.

It ships as an ES module with TypeScript types, a React component, a browser bundle, a CLI and an
MCP server for coding agents, plus four demo pages (landing, library, sound and motion gallery, cue
designer).

Tone was formerly called **Unique Icons**; the old names still work (see [Renamed](#renamed)).

## Install

Tone is not published to npm yet. Install it from GitHub:

```sh
npm i github:itsnothyun/Tone
```

The package name is `tone-icons`, so imports read `from 'tone-icons'`.

## Use

```js
import { svg, search, play, motion } from 'tone-icons';

search('arrow up')[0].name;                       // 'arrow-up' (ranked; aliases like 'house' work)
svg('bell', { size: 24 });                        // ink, currentColor, aria-hidden
svg('bell', { title: 'Notifications' });          // role="img" with an accessible name
svg('bell', { style: 'glass', tone: 'mono' });    // finish in shades of currentColor
svg('bell', { style: 'duotone' });                // finish in the name's colour

button.addEventListener('click', () => motion.animate(button, 'bell')); // draw-in + bounce + sound
```

Finishes: `ink`, `pencil`, `solid`, `duotone`, `glass`. Tone: `colour` (default) or `mono`.

### React

```jsx
import { ToneIcon, useToneIcon } from 'tone-icons/react';

<ToneIcon name="bell" size={24} sound title="Notifications" />
<ToneIcon name="heart" finish="glass" tone="mono" overrides={{ pitch: 1.1 }} />
```

### Browser bundle

```html
<script src="node_modules/tone-icons/dist/tone.js"></script>
<script>ToneIcons.svg('bell')</script>
```

The global is `ToneIcons` (`window.Tone` belongs to Tone.js).

### CLI

```sh
tone-icons search bell
tone-icons show house --finish glass --mono
tone-icons add bell --out ./icons
tone-icons sound bell --json
tone-icons mcp            # stdio MCP server for coding agents
```

MCP tools: `search_icons`, `get_icon`, `describe_icon`, `get_sound_spec`, `list_archetypes`,
`export_icon` (writes only inside the working directory).

## Develop

```sh
npm ci
npm test            # Node API, CLI, MCP, React (happy-dom), store server
npm run build       # data mirrors + dist/tone.js + dist/designer.js
npm run serve       # pages + Polar store on http://localhost:3000
```

Pages: `/` landing, `/showcase.html` library (`?finish=glass&tone=mono&q=bell`),
`/gallery.html` sound + motion, `/designer.html` cue designer. Copy `.env.example` to `.env`
for Polar checkout; entitlements are stored in `data/` (or `TONE_DATA_DIR`).

## Structure

| Path | What it holds |
|---|---|
| `src/` | The library: `core.js` (search, svg, finishes), `audio.js`, `recipes.js`, `spec.js` (sound), `motion.js`, `react.js`, `browser-entry.js`, `designer.js` |
| `icons/` | `matita/{ink,pencil,exact}/` (440 vendored glyphs each) and `extra/` (10 originals) |
| `catalog.json`, `archetypes.json`, `extra.json` | Icon catalog, sound archetypes and search keywords for the original glyphs |
| `types/` | TypeScript declarations for the main and React entry points |
| `dist/` | Built browser bundles (`tone.js`, `designer.js`) and the asset archive |
| `bin/`, `mcp/` | CLI and stdio MCP server |
| `server/` | Static server with Polar checkout, webhook verification and a JSON entitlement store |
| `*.html`, `site.css`, `site.js` | Demo pages |
| `vendor/` | Vendored Matita renderer and Foley, each with its licence |
| `scripts/` | Data, catalog, sketch and bundle build scripts |
| `tests/` | `node --test` suites |
| `research_notes/`, `reports/` | Our research notes on icon sound design |
| `kit.js`, `anim.js`, `engine.js`, `bell.js`, `bell-sketch.js` | Version 1 globals, kept for reference; no page loads them |
| `docs/brand/` | Icon masters (`symbol.svg`, `icon.svg`, `icon-full-bleed.svg`), `icon.png`, `header.png`, web icons, and `concepts.png` |
| `ENHANCEMENTS.md` | Current state, ranked improvements and what was built |

## Renamed

| Before | Now |
| --- | --- |
| `unique-icons` package | `tone-icons` |
| `unique-icons` command | `tone-icons` (old command still works, prints a note) |
| `UniqueIcon`, `useUniqueIcon` | `ToneIcon`, `useToneIcon` (old names are aliases) |
| `window.UniqueIcons` | `window.ToneIcons` (old global kept) |
| `dist/unique-icons.js` | `dist/tone.js` |
| MCP server `unique-icons` | `tone` |

## Credits and licences

- **Licence**: Tone's own code, catalog, sound mapping and original glyphs are MIT licensed (see
  [LICENSE](LICENSE)).
- **Matita icons** v0.7.0 (MIT, Copyright (c) 2026 matita.dev): the 440 vendored glyphs and the
  renderer in `vendor/matita/`.
- **@foleyjs/core** v2.9.0 (MIT, Copyright (c) 2026 eakbulut and Foley contributors): the sound
  engine in `vendor/foley/`.
- **roughjs** (MIT): a development dependency used only by `scripts/sketchify.mjs`.
- Full third-party notices: [NOTICE](NOTICE).
- The icon is our own dot-matrix drawing, built as SVG following the
  [logo-design skill](https://github.com/kaankiziltug/logo-design-skill) (MIT); see `docs/brand/`.
