import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { LocaleOption } from '../../../src/components/localization';

import { LocaleLabel } from '../../../src/components/localization/LocaleLabel';

const arabic: LocaleOption = {
  code: 'AR',
  dir: 'rtl',
  englishName: 'Arabic',
  name: 'العربية',
  value: 'ar',
};

describe('LocaleLabel', () => {
  it("writes the name in the locale's direction and offers an English name to readers", () => {
    render(<LocaleLabel option={arabic} />);
    expect(screen.getByText('العربية')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText('Arabic')).toHaveClass('sr-only');
    expect(screen.getByText('Arabic')).toHaveAttribute('lang', 'en');
  });

  it('shows only the code and name for the current locale', () => {
    render(<LocaleLabel isCurrent option={arabic} />);
    expect(screen.getByText('العربية')).toHaveAttribute('dir', 'rtl');
    expect(screen.queryByText('Arabic')).not.toBeInTheDocument();
  });
});
