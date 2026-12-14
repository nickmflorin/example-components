import type { CSSProperties } from 'react';

export type CardStyle = CSSProperties & Record<`--${string}`, string>;

export const toLength = (value: number | string): string =>
  typeof value === 'number' ? `${value}px` : value;
