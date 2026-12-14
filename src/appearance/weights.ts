import { FontWeight } from './enums';

export const WeightClasses = {
  [FontWeight.Bold]: 'font-bold',
  [FontWeight.Medium]: 'font-medium',
  [FontWeight.Regular]: 'font-normal',
  [FontWeight.Semibold]: 'font-semibold',
} as const satisfies Record<`${FontWeight}`, string>;
