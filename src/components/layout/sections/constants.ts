import { SectionGap } from './types';

/**
 * Defines the class that sets the `--section-gap` custom property for each step of the
 * {@link SectionGap} scale.
 */
export const SectionGapVariableClasses = {
  [SectionGap.Default]: '[--section-gap:--spacing(3)]',
  [SectionGap.Intermediate]: '[--section-gap:--spacing(4.5)]',
  [SectionGap.Loose]: '[--section-gap:--spacing(6)]',
  [SectionGap.Tight]: '[--section-gap:--spacing(2.5)]',
} as const satisfies Record<SectionGap, string>;
