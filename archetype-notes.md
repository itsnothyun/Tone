# Sound archetype mapping notes

## Rules

The sound follows the real-world object or action named by the icon, not a generic
material family. I read each name together with its keywords and picked the archetype
whose described sound best matches the object/action itself.

- **Directional and motion icons** use motion archetypes: `arrow-up`/`upload`/`rocket`
  -> `lift`, `arrow-down`/`download`/`trash` -> `fall`, horizontal and outbound arrows,
  `send`, `share`, `plane`, `wind` -> `whoosh`, panels/drawers/sidebar/cloche -> `swoosh`,
  refresh/rotate/undo/repeat/orbit/spinner -> `spin`.
- **Communications** are split by medium: `phone` and `mail` use `ring` (ring cadence),
  chat bubbles use `ring` as arrival pings, while read/opened letters, envelopes and
  documents use `paper`. `search`, `filter`, `qr-code`, `scan-line`, `crosshair`,
  `target`, `x-ray` and file/folder search use `scan` (sonar ping).
- **State and feedback**: ticks/checks (including check-forms of calendar, mail, file,
  user, badge and lists) -> `success`; x/cross/ban/deletion -> `error`; warnings and
  hazards (`triangle-alert`, `shield-exclamation-point`, `radiation`, `life-buoy`,
  `virus`) -> `alert`; locks, keys, toggles, checkboxes, padlocks and access actions
  -> `latch`. `circle-alert` follows the enum's explicit `alert-circle` example and is
  `error`, whereas `triangle-alert` is the caution/danger `alert`.
- **Physical objects** follow their material or action: pencil/brush/eraser/pen-nib ->
  `scrape`; files, books, notes, money bills, receipts and menus -> `paper`; home,
  doors, furniture, beds, wooden rulers and boxes -> `wood`; fabric items (umbrella,
  bandage, mask, briefcase, wallet, tent, cap) -> `cloth`; glassware, crystals,
  snowflake and gem -> `glass`; metal tools and objects (wrench, coins, anchor,
  cutlery, shield, cloche-adjacent scales) -> `clang`; hammer -> `strike`; bone ->
  `knock` (hollow).
- **Nature** splits by the salient property: leaf/flower/wheat/vegan/salad -> `rustle`;
  tree and mountain -> `wood`; cloud/rain/waves/water/liquid foods -> `water`;
  flag -> `flutter` (waving fabric); star/sparkles/sun/lightning/fire/lightbulb ->
  `spark`.
- **Devices** with running mechanisms (settings, gear, cpu, printer, hard drive, bot,
  brain-circuit, vehicles) -> `motor`; passive electronics and signals (battery, plug,
  monitor, wifi, radio, database, server, brain, audio icons) -> `hum`; siren-like
  things (ambulance, insect/bug, megaphone, angry face) -> `buzz`.
- **Glyphs and text** (letters including all Greek letters, formatting, code, terminal,
  math symbols) -> `type`, with plain UI buttons and small controls defaulting to
  `click` and timing devices to `tick`. A few playful/soft items use `pop` (balloon,
  egg, popcorn, soft foods) or `thump` (heart, map-pin drop, footsteps, paw-print).

I used every archetype where the kit had a plausible object for it; `sprout` and
`bounce` ended up unused because no icon depicts growth from seed or an elastic
bouncing ball, and I did not want to force them just to fill the distribution.

## Ambiguous icons

- `circle-alert` vs `triangle-alert`: both are warning glyphs; I followed the enum's
  examples and treated the circled one as `error` and the triangle as `alert`.
- `mail` vs `mail-open` vs `mail-check`: notification ring vs paper letter vs
  confirmation; mail-check could equally be `ring`.
- `square-check` vs `circle-check`: checkbox (`latch`) vs confirmation (`success`).
- `flag`: listed under both `cloth` and `flutter` in the enum; chose `flutter` for the
  waving motion.
- `tree`: listed under both `wood` and `rustle`; chose `wood` for the trunk.
- `cloud-lightning`: could be `water` (cloud family) or `spark` (bolt); chose `strike`
  for the thunderclap.
- `mountain`: no rock/landform archetype; `wood` as the best natural-material fit.
- `globe`: `spin` (rotating earth) vs `water` (oceans) vs `hum` (internet).
- `volume`, `volume-1`, `volume-2`, `mic`, `headphones`, `audio-lines`, `audio-waveform`:
  `hum` for the device/signal; `buzz` was the other candidate.
- `bug`: `buzz` (insect) vs `error` (defect) — chose the literal insect.
- `bell-off` and `star-off`: "off" states have no silence archetype, so they use `click`
  for the toggle action; `star-off` could be `error`.
- `cloche`: metal dome (`clang`) vs lifting the cover (`swoosh`) — chose `swoosh`.
- `scissors` and `magnet`: `snap` for the snip/attachment action, though metal would
  also allow `clang`.
- Emoji faces (`smile`, `meh`, `frown`, `laugh`, `angry`, `surprised`) and gender
  symbols (`mars`, `venus`) have no expression/gender archetype, so I assigned the
  nearest emotional or UI sound; `user`/`users`/`user-circle` use `click`.
- All 48 Greek letter icons are `type`; they are glyphs, not distinct sound sources.
- `slash`, `percent`, `at-sign`, `hash`, `square-root`, `plus-minus` are typographic
  symbols assigned `type`; `percent` is `paper` as a printed price/sale mark.
