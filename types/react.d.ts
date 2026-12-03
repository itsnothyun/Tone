import type { ReactNode, CSSProperties, RefObject, ReactElement } from 'react';
import type { Finish, SoundMeta, SoundOverrides, Tone } from './index.js';

export interface ToneIconOptions {
  size?: number;
  pencil?: boolean;
  finish?: Finish;
  tone?: Tone;
  /** Accessible name; omit for decorative icons (they get aria-hidden). */
  title?: string;
  overrides?: SoundOverrides;
}

export function useToneIcon(
  name: string,
  options?: ToneIconOptions
): {
  ref: RefObject<HTMLElement>;
  meta: SoundMeta;
  trigger: (strength?: number) => unknown;
  markup: string;
};

export interface ToneIconProps extends ToneIconOptions {
  name: string;
  sound?: boolean;
  strength?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function ToneIcon(props: ToneIconProps): ReactElement;

/** @deprecated Use useToneIcon. */
export const useUniqueIcon: typeof useToneIcon;
/** @deprecated Use ToneIconProps. */
export type UniqueIconProps = ToneIconProps;
/** @deprecated Use ToneIcon. */
export const UniqueIcon: typeof ToneIcon;
