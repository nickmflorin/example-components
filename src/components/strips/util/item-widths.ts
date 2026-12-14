import type { CSSProperties } from 'react';

export const StripItemWidth = Object.freeze({
  Equal: 'equal',
  Natural: 'natural',
  Optimized: 'optimized',
} as const);

export type StripItemWidth = (typeof StripItemWidth)[keyof typeof StripItemWidth];

const PaddingPerMissingCharCh = 0.125;

export const longestStripLabelLength = (labels: readonly string[]): number =>
  Math.max(0, ...labels.map(label => label.length));

interface OptimizedStripItemPaddingArgs {
  readonly labelLength: number;
  readonly leadingPx: number;
  readonly longestLabelLength: number;
  readonly trailingPx: number;
}

/**
 * Builds the padding that draws a shorter label toward the width of the longest one.
 */
export const optimizedStripItemPadding = ({
  labelLength,
  leadingPx,
  longestLabelLength,
  trailingPx,
}: OptimizedStripItemPaddingArgs): CSSProperties => {
  const missing = Math.max(0, longestLabelLength - labelLength);
  const optimization = `${String(missing * PaddingPerMissingCharCh)}ch`;
  return {
    paddingLeft: `calc(${String(leadingPx)}px + ${optimization})`,
    paddingRight: `calc(${String(trailingPx)}px + ${optimization})`,
  };
};
