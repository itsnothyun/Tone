export interface IconEntry {
  name: string;
  keywords: string[];
}

export interface SoundOverrides {
  level?: number;
  spread?: number;
  pitch?: number;
  brightness?: number;
  decay?: number;
  attack?: number;
  send?: number;
}

export interface SoundMeta {
  name: string;
  archetype: string;
  duration: number;
  layers: number;
  seed: number;
  keywords: string[];
}

export interface MotionSignature {
  direction: 1 | -1;
  angle: number;
  scale: number;
  squish: number;
  lift: number;
  duration: number;
}

export interface SvgOptions {
  size?: number | string;
  strokeWidth?: number;
  pencil?: boolean;
  color?: string;
  title?: string;
  style?: Finish;
  /** 'mono' keeps solid, duotone and glass on currentColor; default is the colour palette. */
  tone?: Tone;
  class?: string;
}

export type Finish = 'ink' | 'pencil' | 'outline' | 'solid' | 'duotone' | 'glass';
export type Tone = 'colour' | 'mono';

export interface IconDescription {
  name: string;
  keywords: string[];
  aliases: string[];
  summary: string;
}

export interface IconColor {
  key: string;
  ink: string;
  accent: string;
  tint: string;
}

export const PALETTE: readonly IconColor[];
export function colorFor(name: string): IconColor;
export function styleSvg(markup: string, style: string | undefined, name: string, tone?: Tone): string;
export const TONES: readonly Tone[];

export type SoundLayer = Record<string, unknown>;

export const VERSION: string;
/** Display name, "Tone". */
export const NAME: string;
/** npm package name, "tone-icons". */
export const PACKAGE: string;
export const ICONS: readonly IconEntry[];
export const ICON_NAMES: readonly string[];
export const icons: readonly IconEntry[];
export const names: readonly string[];
/** Alternate name to the glyph it draws, e.g. house -> home. */
export const ALIASES: Readonly<Record<string, string>>;
export const KEYWORDS: Readonly<Record<string, string[]>>;
export const ARCHETYPES: Readonly<Record<string, string>>;
export const ARCHETYPE_NAMES: readonly string[];

export function hash(text: string): number;
/** Every term must match; results are ranked by relevance (exact, alias, prefix, keyword). */
export function search(query: string): IconEntry[];
export function resolve(name: string): string;
export function hasIcon(name: string): boolean;
export function svg(name: string, options?: SvgOptions): string;
export function describe(name: string): IconDescription | null;

export function specFor(name: string, overrides?: SoundOverrides): SoundLayer[];
export function soundMeta(name: string, overrides?: SoundOverrides): SoundMeta;
export function play(name: string, element?: Element | null, strength?: number, overrides?: SoundOverrides): unknown;
export function configure(options: Record<string, unknown>): Record<string, unknown>;
export function audioState(): Record<string, unknown>;
export function analyser(): AnalyserNode | null;
export function renderWav(name: string, overrides?: SoundOverrides): Promise<Blob | null>;
export function positionFor(element: Element, width?: number, height?: number): [number, number, number];
export function normalizeSpec(spec: unknown): SoundLayer[];

export class MotionBus {
  constructor(duration: number);
  duration: number;
  running: boolean;
  on(event: string, callback: (detail: Record<string, unknown>) => void): () => void;
  emit(event: string, detail?: Record<string, unknown>): void;
  start(): this;
  stop(): void;
}

export function signature(name: string): MotionSignature;
export function drawIn(svg: Element | null, duration: number): void;
export function startBoil(card: Element): void;
export function stopBoil(): void;
export function entrance(cards: ArrayLike<Element>): void;
export function animate(
  card: Element,
  name: string,
  options?: { strength?: number; overrides?: SoundOverrides }
): MotionBus | null;

export const motion: {
  signature: typeof signature;
  MotionBus: typeof MotionBus;
  drawIn: typeof drawIn;
  startBoil: typeof startBoil;
  stopBoil: typeof stopBoil;
  entrance: typeof entrance;
  animate: typeof animate;
};
