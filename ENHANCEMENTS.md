# Tone (formerly Unique Icons): state of the kit and ranked enhancements

Written 2026-12-03 after reading every source file, running the tests, building the bundles and
opening all four pages in headless Chrome. The product was renamed from Unique Icons to **Tone**
during this pass (npm name `tone-icons`); old names are kept as aliases (see "Rename" below).

## 1. Current state

### What exists

| Area | Files | Notes |
| --- | --- | --- |
| Icon data | `catalog.json`, `src/catalog.js`, `icons/matita/{ink,pencil,exact}` (440 SVG each), `icons/extra/*.svg` (10 originals), `src/extra.js` | 440 glyphs vendored from Matita (MIT) + 10 original drawings. `npm run build:data` regenerates the JS mirrors. |
| Core API | `src/core.js`, `src/colors.js`, `src/hash.js` | `search`, `svg`, `resolve`, `hasIcon`, `describe`; four finishes (ink, solid, duotone, glass) coloured from a 10-entry palette chosen by FNV hash of the name. |
| Sound | `src/audio.js`, `src/recipes.js`, `src/spec.js`, `archetypes.json` | 39 archetype recipes; per-icon spec derived from the name hash and keywords, played through `@foleyjs/core` with HRTF placement. |
| Motion | `src/motion.js` | `MotionBus` (contact/peak/settle/end) drives draw-in, bounce and the two sound strikes; honours `prefers-reduced-motion`. |
| React | `src/react.js`, `types/react.d.ts` | `useUniqueIcon` hook and `UniqueIcon` component. |
| CLI / MCP | `bin/cli.mjs`, `mcp/server.mjs` | list, search, show, add, sound, archetypes; stdio JSON-RPC MCP server with 6 tools. |
| Pages | `index.html`, `showcase.html`, `gallery.html`, `designer.html`, `success.html`, `site.css` | Landing page, finish library, sound + motion gallery, cue designer. Browser bundle `dist/unique-icons.js` (IIFE, 324 KB). |
| Store | `server/polar.mjs`, `server/verify.mjs`, `server/store.mjs` | Static server + Polar checkout, Standard-Webhooks verification, JSON-file entitlement store. |
| Legacy | `kit.js`, `anim.js`, `engine.js`, `bell.js`, `bell-sketch.js` (root) | v1 globals. No page loads them; only `npm run check` touches them. |

### What works (verified)

- `npm ci`, `npm test` (14/14 pass), `npm run check`, `npm run build` (byte-identical output, so the
  committed `dist/` is reproducible).
- All four pages render and run in headless Chrome with no console errors; search, finish
  switching, sound unlock after a gesture and the cue designer all work.
- Webhook signature verification is constant-time, checks the 5-minute timestamp window and is
  covered by tests.

### What is rough or broken (evidence)

1. **React hook re-render loop.** `src/react.js:10` runs `setMeta(soundMeta(...))` in an effect keyed
   on `options.overrides`. Passing overrides inline (`<UniqueIcon overrides={{ pitch: 1.1 }} />`)
   makes a new object every render, so the effect sets new state every render: an infinite loop.
   The initial state also ignores `overrides`.
2. **Icons have no accessible name option in React.** `UniqueIcon` renders a bare `<span>` with the
   SVG; no `title`/`aria-label` prop, and the 10 original glyphs (`src/core.js:36`) ignore
   `title`, `color` and `strokeWidth` and are not `aria-hidden` when decorative (Matita glyphs are).
3. **Search is unranked.** `search('arrow')` (`src/core.js:12`) returns `filter` before
   `arrow-up-left` because results keep catalog order; there is no exact/prefix boost and aliases
   (`house`, `cog`) are not searchable or describable (`describe('house')` returns `null` while
   `hasIcon('house')` is `true`).
4. **Store server serves 404 at `/`.** The allow-list regex in `server/polar.mjs:64` has no `/`
   route, so `npm run serve` then opening `http://localhost:3000/` shows `{"error":"not found"}`.
5. **Bad JSON returns 500 with a parser message** (`server/polar.mjs:99,181`), and request bodies are
   unbounded (`body()` reads everything).
6. **Entitlement store can lose writes.** `server/store.mjs` does read-modify-write with no lock,
   so two webhooks arriving together can overwrite each other; writes are not atomic (a crash
   mid-write corrupts the file) and the path is relative to the process cwd.
7. **MCP server rough edges.** Tool failures are JSON-RPC errors instead of `isError` tool results
   (the MCP spec's way, so the model sees the message); no `ping`; the "run directly" check
   (`mcp/server.mjs:149`) compares against an unencoded `file://` path, so it fails in folders with
   spaces; `export_icon` writes anywhere on disk.
8. **Gallery copy is stale and hover state leaks.** `gallery.html:48,66` say 440 glyphs/sounds
   (there are 450). The `pointerout` handler (`gallery.html:141`) returns early for the hovered
   card itself, so leaving a card never resets `lastHover`; moving back onto it plays nothing.
   Every keystroke re-renders all 450 SVGs and replays the entrance animation.
9. **Theme does not persist.** Each page toggles `data-theme` locally; navigating resets it, and
   `prefers-color-scheme` is ignored.
10. **Index checkout uses `window.prompt()`** (`index.html:193`) for the email.
11. **Cue designer bugs.** Reset sets Pan X/Y sliders to 0 while the state stays at 0.5
    (`src/designer.js:143`); Pan X/Y values leak into the copied JSON overrides; the Pan stat never
    updates; the scope uses a hard-coded amber line on a hard-coded near-black canvas; Copy JSON
    gives no feedback.
12. **Types drift.** `motion`, `icons`, `names` exports are missing from `types/index.d.ts`;
    `describe` is typed as `IconEntry` but returns `{ name, keywords, summary }`.
13. **Version is hard-coded in three places** (`src/index.js`, CLI help, MCP `serverInfo`).
14. **Claims the code does not back.** `index.html:51` lists Vue, SwiftUI, Flutter and Figma; only
    React (and plain ESM/IIFE) exists. FAQ mentions a competitor by name.
15. **Colour-only finishes.** The ten-hue palette (`src/colors.js`) is the only way to get
    duotone/glass/solid. There is no monochrome finish, which is what a "Tone" kit and the owner's
    Pulse look call for.

## 2. Ranked improvements

Score = value for effort. "Built" marks what this pass shipped.

| # | Improvement | Kind | Evidence | Status |
| - | --- | --- | --- | --- |
| 1 | Rename to Tone with backwards-compatible aliases | product | owner request | Built |
| 2 | Fix React hook loop, honour initial overrides, add `title` for an accessible name | correctness, a11y | rough #1, #2 | Built |
| 3 | Ranked search (exact > prefix > name word > keyword) + alias lookup in `search`/`describe` | correctness, DX | rough #3 | Built |
| 4 | Mono tone for every finish (`svg(name, { style, tone: 'mono' })`) using `currentColor`, with a Colour/Mono switch on the library page, remembered, and linkable (`showcase.html?finish=glass&tone=mono&q=bell`) | feature, brand | rough #15 | Built |
| 5 | Original glyphs honour `title`, `color`, `strokeWidth`, `class`, and are `aria-hidden` when decorative | a11y | rough #2 | Built |
| 6 | Store server: `/` serves the landing page, bad JSON is 400, 1 MB body cap, serialised atomic entitlement writes anchored to the project (`TONE_DATA_DIR` override) | correctness, security | rough #4-#6 | Built |
| 7 | MCP: `isError` tool results, `ping`, version from package.json, robust entry check, `export_icon` confined to the working directory | correctness, security | rough #7 | Built |
| 8 | Gallery: correct counts, fix hover reset, debounced search with no entrance replay on typing, quiet "copied" status | polish, perf | rough #8 | Built |
| 9 | Shared theme: persisted across pages, follows `prefers-color-scheme` until the user picks | polish | rough #9 | Built |
| 10 | Inline email field in pricing instead of `prompt()`; "Get full access" scrolls to it and focuses it; FAQ buttons expose `aria-expanded` | polish, a11y | rough #10 | Built |
| 11 | Cue designer fixes (reset, pan, JSON, themed scope, copy feedback) | correctness, polish | rough #11 | Built |
| 12 | Types complete (`motion`, `icons`, `names`, `describe`, new Tone names, `tone` option) | DX | rough #12 | Built |
| 13 | Single-source version (`src/version.js`, test-checked against package.json); CLI `--version`, `--finish`, `--mono`, multi-word search, quiet EPIPE | DX | rough #13 | Built |
| 14 | Visible keyboard focus rings on cards, pills and buttons | a11y | no `:focus-visible` rule for gallery buttons | Built |
| 15 | Honest "works with" line (ESM, React, browser bundle, CLI, MCP) | trust | rough #14 | Built (owner 2026-12-03) |
| 15b | Monochrome by default: mono finishes on every page, grey/ink accent replaces the blue `#0071fc`; Colour/Mono switch stays, defaulting to Mono | brand | rough #15, decisions 2 and 5 | Built (owner 2026-12-03) |
| 16 | Use `standard-webhooks` package instead of hand-rolled verify | maintenance | `server/verify.mjs` | Later: current code is tested and correct; swap if more webhook types are added |
| 16b | README with usage, rename table and dev commands (there was none) | docs | no README in repo | Built |
| 17 | Fuzzy search (typo tolerance) with uFuzzy | feature | `search('serch')` finds nothing | Later |
| 18 | SVGO pass on the 10 originals and a sprite build | perf | `icons/extra/*.svg` are hand-written, `icons/` is 5.4 MB with three variants | Later |
| 19 | Browser tests for the pages (happy-dom or Playwright) and axe-core audit in CI | quality | tests only cover Node API | Later |
| 20 | Use the official MCP TypeScript SDK (structured output, resources for SVGs) | feature | hand-rolled JSON-RPC in `mcp/server.mjs` | Later |
| 21 | Remove legacy root v1 files (`kit.js`, `anim.js`, `engine.js`, `bell*.js`) | cleanup | unreferenced | Owner decides |
| 22 | Vue / Svelte wrappers | feature | landing page no longer promises them | Later, only on demand |

## 3. Research: libraries and references

Checked with the GitHub API on 2026-12-03 (stars, licence, last push). All are permissive.

| Project | Stars | Licence | Last push | What it would give us |
| --- | --- | --- | --- | --- |
| [matita-dev/icons](https://github.com/matita-dev/icons) | 54 | MIT | 2026-11-26 | Our upstream. New glyphs and aliases land here; re-run `build:catalog` on upgrades. Keep NOTICE. |
| [eakbulut/foley](https://github.com/eakbulut/foley) | 124 | MIT | 2026-10-29 | Our sound engine; watch for new spec layer kinds we could expose in the designer. |
| [rough-stuff/rough](https://github.com/rough-stuff/rough) | 21.6k | MIT | 2024-07-28 | Already a dev dependency for sketchify. Stable but quiet; fine for a build-time tool. |
| [svg/svgo](https://github.com/svg/svgo) | 22.9k | MIT | 2026-11-08 | Optimise the original glyphs and build a sprite; shrink `icons/`. |
| [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | 26.2k | ISC | 2026-12-03 | Reference for package layout: per-framework packages, alias metadata, tree-shakable ESM per icon. Study only; no code copied. |
| [tabler/tabler-icons](https://github.com/tabler/tabler-icons) | 22.9k | MIT | 2026-12-01 | Reference for a filled/outline dual-style pipeline and an icon search site. |
| [iconify/iconify](https://github.com/iconify/iconify) | 6.4k | MIT | 2026-12-02 | Publishing Tone as an Iconify JSON set would make it usable in every Iconify-aware tool (Figma plugins, Astro, UnoCSS). |
| [leeoniya/uFuzzy](https://github.com/leeoniya/uFuzzy) | 3.0k | MIT | 2026-09-08 | Tiny, fast typo-tolerant search for the 450 names + keywords (item 17). |
| [krisk/Fuse](https://github.com/krisk/Fuse) | 20.5k | Apache-2.0 | 2026-11-24 | Alternative fuzzy search; heavier than uFuzzy. |
| [modelcontextprotocol/typescript-sdk](https://github.com/modelcontextprotocol/typescript-sdk) | 13.9k | MIT | 2026-11-30 | Official MCP SDK: protocol negotiation, structured tool output, resources (item 20). |
| [standard-webhooks/standard-webhooks](https://github.com/standard-webhooks/standard-webhooks) | 1.8k | Apache-2.0 | 2026-12-03 | Reference verifier for the scheme Polar uses (item 16). |
| [Tonejs/Tone.js](https://github.com/Tonejs/Tone.js) | 15.0k | MIT | 2026-12-02 | Not a dependency. Listed because it owns the npm name `tone` and the word in web-audio search results (see decisions). |
| [goldfire/howler.js](https://github.com/goldfire/howler.js) | 25.5k | MIT | 2025-11-23 | Reference for audio unlock and sprite playback patterns; not needed while Foley synthesises. |
| [joshwcomeau/use-sound](https://github.com/joshwcomeau/use-sound) | 3.2k | MIT | 2025-06-10 | Reference for a React sound hook API (`[play, { stop }]`, `soundEnabled`) to shape a future `useToneSound`. |
| [motiondivision/motion](https://github.com/motiondivision/motion) | 36.0k | MIT | 2026-12-03 | Spring maths reference if the WAAPI keyframes in `motion.js` ever need real springs. |
| [capricorn86/happy-dom](https://github.com/capricorn86/happy-dom) | 4.8k | MIT | 2026-12-02 | Fast DOM for testing the React hook and page scripts in `node --test`. |
| [dequelabs/axe-core](https://github.com/dequelabs/axe-core) | 8.0k | MPL-2.0 | 2026-12-03 | Accessibility audit of the pages. MPL-2.0 is fine as an unmodified dev tool; do not vendor modified copies. |

Papers and notes already in the repo (`reports/Icon sound design principles.md`,
`research_notes/`) cover perceptual duration, HRTF placement and sound design; the recipes follow
them. `polarsource/polar-js` is archived, so the hand-rolled `fetch` calls to the Polar API are the
right choice for now.

## 4. Rename

- Package `tone-icons` (npm `tone` is Tone.js), display name **Tone**, version 2.1.0.
- CLI: `tone-icons` (new); `unique-icons` still works and prints a one-line deprecation note.
- MCP server name `tone`; browser global `window.Tone` (`window.UniqueIcons` kept).
- React: `ToneIcon` / `useToneIcon` (new); `UniqueIcon` / `useUniqueIcon` kept as aliases.
- Pages, titles, help text, checkout metadata (`source: 'tone'`), WAV download names.
- NOTICE keeps the Matita, Foley and roughjs attributions unchanged.
- Internal ids (`ui-boil`) and the legacy `unique-icons-muted` localStorage key are still read so
  existing visitors keep their mute choice.

## 5. Decisions for the owner

1. **Name collision.** "Tone" sits next to Tone.js (15k stars, owns npm `tone`) in the same web-audio
   space. `tone-icons` is free on npm today. Keep, or pick a more distinct mark?
2. **Default finish tone.** Decided 2026-12-03: pages default to Mono (the library switch is
   remembered; `?tone=colour` still links to colour). The JS API default (`tone: 'colour'`) is unchanged.
3. **Landing claims.** Decided 2026-12-03: Vue, SwiftUI, Flutter and Figma removed; the line now reads
   "ES modules · React · Browser bundle · CLI · MCP".
4. **Legacy v1 files** at the root can be deleted.
5. **Accent colour.** Decided 2026-12-03: the accent is now the ink colour (`--accent`/`--on-accent`
   in `site.css`, per theme); the hero glow, badge dot and success page are monochrome too.
