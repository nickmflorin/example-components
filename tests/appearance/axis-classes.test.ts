import { describe, expect, it } from 'vitest';

import { axisClasses } from '@/appearance/precedence';

const Classes = { round: 'rounded-full', square: 'rounded-md' } as const;

describe('axisClasses', () => {
  it('returns the fallback classes as the default when no value is passed', () => {
    expect(axisClasses(Classes, undefined, 'square')).toStrictEqual({
      after: null,
      before: 'rounded-md',
    });
  });

  it('returns the passed value classes as the override', () => {
    expect(axisClasses(Classes, 'round', 'square')).toStrictEqual({
      after: 'rounded-full',
      before: null,
    });
  });
});
