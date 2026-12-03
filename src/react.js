import { createElement, useCallback, useEffect, useRef, useState } from 'react';
import { svg } from './core.js';
import { soundMeta } from './audio.js';
import { animate } from './motion.js';

export function useUniqueIcon(name, options = {}) {
  const ref = useRef(null);
  const [meta, setMeta] = useState(() => soundMeta(name));

  useEffect(() => {
    setMeta(soundMeta(name, options.overrides));
  }, [name, options.overrides]);

  const trigger = useCallback((strength = 0.85) => {
    if (!ref.current) return null;
    return animate(ref.current, name, { strength, overrides: options.overrides });
  }, [name, options.overrides]);

  return {
    ref,
    meta,
    trigger,
    markup: svg(name, { size: options.size || 24, pencil: Boolean(options.pencil) })
  };
}

export function UniqueIcon({
  name,
  size = 24,
  pencil = false,
  sound = false,
  strength = 0.85,
  overrides,
  className,
  style,
  ...rest
}) {
  const icon = useUniqueIcon(name, { size, pencil, overrides });
  const handlers = sound
    ? {
        onPointerEnter: () => icon.trigger(strength * 0.2),
        onClick: () => icon.trigger(strength)
      }
    : {};

  return createElement('span', {
    ...rest,
    ...handlers,
    ref: icon.ref,
    className,
    style: { display: 'inline-flex', width: size, height: size, ...style },
    dangerouslySetInnerHTML: { __html: icon.markup }
  });
}
