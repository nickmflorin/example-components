import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SelectPanelFooter } from '../../../../../src/components/input/select/panel/SelectPanelFooter';

describe('SelectPanelFooter', () => {
  it('renders its children in a footer slot', () => {
    render(<SelectPanelFooter data-testid='footer'>Done</SelectPanelFooter>);
    const footer = screen.getByTestId('footer');
    expect(footer).toHaveAttribute('data-slot', 'select-panel-footer');
    expect(footer).toHaveTextContent('Done');
  });

  it('keeps a caller className beside its own classes', () => {
    render(
      <SelectPanelFooter className='custom-footer' data-testid='footer'>
        Done
      </SelectPanelFooter>,
    );
    expect(screen.getByTestId('footer')).toHaveClass('border-t', 'custom-footer');
  });
});
