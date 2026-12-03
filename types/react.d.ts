import type { ReactNode, CSSProperties, RefObject, ReactElement } from 'react';
import type { SoundMeta, SoundOverrides } from './index.js';

export function useUniqueIcon(
  name: string,
  options?: { size?: number; pencil?: boolean; overrides?: SoundOverrides }
): {
  ref: RefObject<HTMLElement>;
  meta: SoundMeta;
  trigger: (strength?: number) => unknown;
  markup: string;
};

export interface UniqueIconProps {
  name: string;
  size?: number;
  pencil?: boolean;
  sound?: boolean;
  strength?: number;
  overrides?: SoundOverrides;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function UniqueIcon(props: UniqueIconProps): ReactElement;
