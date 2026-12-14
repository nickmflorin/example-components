import type { FC } from 'react';

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../src/shadcn/table';

const TestTable: FC = () => (
  <Table>
    <TableCaption>A list of recent sessions.</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Item</TableHead>
        <TableHead>Date</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>Ada</TableCell>
        <TableCell>2026-07-10</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell>Total</TableCell>
        <TableCell>1</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
);

const TestSlottedTable: FC = () => (
  <Table>
    <TableCaption className='caption-class' data-testid='caption'>
      Caption
    </TableCaption>
    <TableHeader className='header-class' data-testid='header'>
      <TableRow className='row-class' data-testid='row'>
        <TableHead className='head-class' data-testid='head'>
          H
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody className='body-class' data-testid='body'>
      <TableRow>
        <TableCell className='cell-class' data-testid='cell'>
          C
        </TableCell>
      </TableRow>
    </TableBody>
    <TableFooter className='footer-class' data-testid='footer'>
      <TableRow>
        <TableCell>F</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
);

describe('Table', () => {
  it('renders a table with its caption and footer row', () => {
    render(<TestTable />);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('A list of recent sessions.')).toBeInTheDocument();
    expect(screen.getByText('Total')).toBeInTheDocument();
  });

  it('renders the head and body rows', () => {
    render(<TestTable />);
    expect(screen.getByRole('columnheader', { name: 'Item' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Date' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Ada' })).toBeInTheDocument();
  });

  it('wraps the table in a scrollable container with data-slot="table-container"', () => {
    render(
      <div data-testid='host'>
        <TestTable />
      </div>,
    );
    const frame = within(screen.getByTestId('host')).getAllByRole('generic').at(0);
    expect(frame).toHaveAttribute('data-slot', 'table-container');
    expect(screen.getByRole('table')).toHaveAttribute('data-slot', 'table');
  });

  it('applies a custom className to Table', () => {
    render(<Table className='table-class' />);
    expect(screen.getByRole('table')).toHaveClass('table-class');
  });

  it.each([
    ['header', 'table-header'],
    ['body', 'table-body'],
    ['footer', 'table-footer'],
    ['row', 'table-row'],
    ['head', 'table-head'],
    ['cell', 'table-cell'],
    ['caption', 'table-caption'],
  ])('marks the %s with data-slot="%s" and keeps its className', (part, slot) => {
    render(<TestSlottedTable />);
    expect(screen.getByTestId(part)).toHaveAttribute('data-slot', slot);
    expect(screen.getByTestId(part)).toHaveClass(`${part}-class`);
  });
});
