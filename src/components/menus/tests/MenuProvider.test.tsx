import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { MenuProviderProps } from '../providers/MenuProvider';

import { useMenu } from '../hooks/use-menu';
import { MenuProvider } from '../providers/MenuProvider';

type TestMenuProps = Omit<MenuProviderProps, 'children'>;

const SelectionReadout: FC = () => {
  const menu = useMenu();
  return (
    <button onClick={() => menu.select('jordan')} type='button'>
      {menu.value ?? 'none'}
    </button>
  );
};

const TestMenu: FC<TestMenuProps> = props => (
  <MenuProvider {...props}>
    <SelectionReadout />
  </MenuProvider>
);

const QueryReadout: FC = () => {
  const menu = useMenu();
  return (
    <>
      <input
        aria-label='query'
        onChange={event => menu.setQuery(event.target.value)}
        value={menu.query}
      />
      <p>{menu.normalizedQuery}</p>
    </>
  );
};

const TestQueryMenu: FC = () => (
  <MenuProvider>
    <QueryReadout />
  </MenuProvider>
);

describe('MenuProvider', () => {
  it('opens an uncontrolled menu on the default value it was given', () => {
    render(<TestMenu defaultValue='andrew' />);
    expect(screen.getByRole('button')).toHaveTextContent('andrew');
  });

  it('opens an uncontrolled menu on no selection when it was given no default value', () => {
    render(<TestMenu />);
    expect(screen.getByRole('button')).toHaveTextContent('none');
  });

  it('holds its own selection once an uncontrolled menu is selected from', () => {
    render(<TestMenu defaultValue='andrew' />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('jordan');
  });

  it('renders the caller value rather than the default value once a value is passed', () => {
    render(<TestMenu defaultValue='andrew' value='simone' />);
    expect(screen.getByRole('button')).toHaveTextContent('simone');
  });

  it('leaves a controlled menu where the caller put it when a selection is made', () => {
    render(<TestMenu value='simone' />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('simone');
  });

  it.each<[string, TestMenuProps]>([
    ['an uncontrolled', { defaultValue: 'andrew' }],
    ['a controlled', { value: 'simone' }],
    ['a controlled and optimistic', { isOptimistic: true, value: 'simone' }],
  ])('reports the selection made on %s menu through onChange', (_case, props) => {
    const onChange = vi.fn();
    render(<TestMenu {...props} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onChange).toHaveBeenCalledWith('jordan');
  });

  it('shows an optimistic selection before the controlled value has caught up with it', () => {
    render(<TestMenu isOptimistic value='simone' />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('jordan');
  });

  it.each<[string, string]>([
    ['confirms it', 'jordan'],
    ['answers with something else entirely', 'andrew'],
  ])('retires the optimistic selection once the caller %s', (_case, answer) => {
    const { rerender } = render(<TestMenu isOptimistic value='simone' />);
    fireEvent.click(screen.getByRole('button'));
    rerender(<TestMenu isOptimistic value={answer} />);
    expect(screen.getByRole('button')).toHaveTextContent(answer);
  });

  it('normalizes the query it reports for filtering, and keeps the query as typed', () => {
    render(<TestQueryMenu />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '  Andrew B  ' } });
    expect(screen.getByRole('textbox')).toHaveValue('  Andrew B  ');
    expect(screen.getByText('andrew b')).toBeInTheDocument();
  });
});
