import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FileSizeText } from '../FileSizeText';

describe('FileSizeText', () => {
  it('renders the size at the largest unit it fills, in the locale it resolves', () => {
    render(<FileSizeText size={{ unit: 'b', value: 1_572_864 }} />);
    expect(screen.getByText('1.5 MB')).toBeInTheDocument();
  });

  it("quotes the size in the unit it is given, at that unit's decimals", () => {
    render(<FileSizeText displayUnit='kb' size={{ unit: 'mb', value: 2 }} />);
    expect(screen.getByText('2,048 kB')).toBeInTheDocument();
  });

  it("carries the decimals it is given, over the display unit's own", () => {
    render(<FileSizeText displayUnit='gb' precision={1} size={{ unit: 'mb', value: 1_536 }} />);
    expect(screen.getByText('1.5 GB')).toBeInTheDocument();
  });

  it('passes the rest of its props onto the element', () => {
    render(
      <FileSizeText className='text-xs' data-testid='size' size={{ unit: 'b', value: 512 }} />,
    );
    expect(screen.getByTestId('size')).toHaveClass('text-xs');
  });
});
