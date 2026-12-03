import { createElement, useCallback, useMemo, useRef } from 'react';
import { svg } from './core.js';
import { soundMeta } from './audio.js';
import { animate } from './motion.js';

// Inline objects (`overrides={{ pitch: 1.1 }}`) are new on every render; key them by value
// so memoised values only change when the numbers do.
function useStableOverrides(overrides) {
  const key = overrides ? JSON.stringify(overrides) : '';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => overrides, [key]);
}

export function useToneIcon(name, options = {}) {
  const ref = useRef(null);
  const overrides = useStableOverrides(options.overrides);
  const meta = useMemo(() => soundMeta(name, overrides), [name, overrides]);
  const markup = useMemo(
    () => svg(name, {
      size: options.size || 24,
      pencil: Boolean(options.pencil),
      style: options.finish,
      tone: options.tone,
      title: options.title
    }),
    [name, options.size, options.pencil, options.finish, options.tone, options.title]
  );

  const trigger = useCallback((strength = 0.85) => {
    if (!ref.current) return null;
    return animate(ref.current, name, { strength, overrides });
  }, [name, overrides]);

  return { ref, meta, trigger, markup };
}

export function ToneIcon({
  name,
  size = 24,
  pencil = false,
  finish,
  tone,
  title,
  sound = false,
  strength = 0.85,
  overrides,
  className,
  style,
  ...rest
}) {
  const icon = useToneIcon(name, { size, pencil, finish, tone, title, overrides });
  const handlers = sound
    ? {
        onPointerEnter: () => icon.trigger(strength * 0.2),
        onClick: () => icon.trigger(strength)
      }
    : {};
  const label = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };

  return createElement('span', {
    ...label,
    ...rest,
    ...handlers,
    ref: icon.ref,
    className,
    style: { display: 'inline-flex', width: size, height: size, ...style },
    dangerouslySetInnerHTML: { __html: icon.markup }
  });
}

/** @deprecated Use useToneIcon. Kept from Unique Icons 2.0. */
export const useUniqueIcon = useToneIcon;
/** @deprecated Use ToneIcon. Kept from Unique Icons 2.0. */
export const UniqueIcon = ToneIcon;
