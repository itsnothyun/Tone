# Changelog

## 3.0.0

Breaking: every pre-Tone compatibility name is removed. Only the Tone names remain.

- CLI: `tone-icons` is the only command.
- React: `ToneIcon`, `useToneIcon` and `ToneIconProps` are the only exports; the older aliases are gone.
- Browser bundle: the only API global is `window.ToneIcons`.
- Demo pages: the mute choice is read from `tone-muted` only.
- Legacy root scripts: data globals are now `TONE_CATALOG` and `TONE_ARCHETYPES`.
- The pencil filter id is now `tone-boil` (was `ui-boil`).
