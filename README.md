# Tone

Icons that move, sound and mean something. 450 pencil-drawn glyphs (440 from
[Matita](https://github.com/matita-dev/icons), 10 originals), each with a purpose-driven spatial
sound, a spring motion and four finishes in colour or mono.

Formerly **Unique Icons**. The old names still work (see [Renamed](#renamed)).

```sh
npm i tone-icons
```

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

## Renamed

| Before | Now |
| --- | --- |
| `unique-icons` package | `tone-icons` |
| `unique-icons` command | `tone-icons` (old command still works, prints a note) |
| `UniqueIcon`, `useUniqueIcon` | `ToneIcon`, `useToneIcon` (old names are aliases) |
| `window.UniqueIcons` | `window.ToneIcons` (old global kept) |
| `dist/unique-icons.js` | `dist/tone.js` |
| MCP server `unique-icons` | `tone` |

## Credits

Glyph shapes from Matita icons (MIT), sound engine @foleyjs/core (MIT), roughjs (MIT) for the
sketch build. Full notices in [NOTICE](NOTICE).
