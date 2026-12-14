import type { ComponentProps, FC, ReactNode } from 'react';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SegmentedControl } from '../../../../src/components/input/segmented-control/SegmentedControl';
import { SegmentedControlButton } from '../../../../src/components/input/segmented-control/SegmentedControlButton';
import { SegmentedControlLink } from '../../../../src/components/input/segmented-control/SegmentedControlLink';

interface TestSegmentedControlProps {
  readonly children: ReactNode;
  readonly isDisabled?: boolean;
  readonly labels?: readonly string[];
  readonly onValueChange?: (value: string) => void;
  readonly segmentWidths?: 'equal' | 'natural' | 'optimized';
  readonly size?: ComponentProps<typeof SegmentedControl>['size'];
  readonly value?: string;
}

const TestSegmentedControl: FC<TestSegmentedControlProps> = ({ children, ...props }) => (
  <SegmentedControl {...props} aria-label='Items shown'>
    {children}
  </SegmentedControl>
);

const TestAllSegment: FC = () => <SegmentedControlButton label='All' value='all' />;

describe('SegmentedControl', () => {
  it('names the group and renders a link per segment that carries a destination', () => {
    render(
      <TestSegmentedControl value='all'>
        <SegmentedControlLink to='/items' value='all'>
          All
        </SegmentedControlLink>
        <SegmentedControlLink to='/items?scope=team' value='team'>
          My team
        </SegmentedControlLink>
      </TestSegmentedControl>,
    );
    const group = screen.getByRole('group', { name: 'Items shown' });
    expect(
      within(group)
        .getAllByRole('link')
        .map(link => link.textContent),
    ).toStrictEqual(['All', 'My team']);
  });

  it('marks the segment holding the control value current, and no other', () => {
    render(
      <TestSegmentedControl value='team'>
        <SegmentedControlLink to='/items' value='all'>
          All
        </SegmentedControlLink>
        <SegmentedControlLink to='/items?scope=team' value='team'>
          My team
        </SegmentedControlLink>
      </TestSegmentedControl>,
    );
    expect(screen.getByRole('link', { name: 'My team' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'All' })).not.toHaveAttribute('aria-current');
  });

  it('draws a selected button segment filled, in the foreground, and the others idle', () => {
    render(
      <TestSegmentedControl value='notes'>
        <SegmentedControlButton value='notes'>Notes</SegmentedControlButton>
        <SegmentedControlButton value='sessions'>Sessions</SegmentedControlButton>
      </TestSegmentedControl>,
    );
    expect(screen.getByRole('button', { name: 'Notes' })).toHaveClass(
      'bg-surface-raised-border',
      'text-foreground',
      'font-semibold',
    );
    expect(screen.getByRole('button', { name: 'Sessions' })).toHaveClass(
      'text-muted-foreground',
      'hover:text-foreground',
    );
    expect(screen.getByRole('button', { name: 'Sessions' })).not.toHaveClass(
      'bg-surface-raised-border',
    );
  });

  it('draws a selected link segment filled, in the foreground, and the others idle', () => {
    render(
      <TestSegmentedControl value='all'>
        <SegmentedControlLink to='/items' value='all'>
          All
        </SegmentedControlLink>
        <SegmentedControlLink to='/items?scope=team' value='team'>
          My team
        </SegmentedControlLink>
      </TestSegmentedControl>,
    );
    expect(screen.getByRole('link', { name: 'All' })).toHaveClass(
      'bg-surface-raised-border',
      'text-foreground',
    );
    expect(screen.getByRole('link', { name: 'My team' })).toHaveClass('text-muted-foreground');
  });

  it.each<[string, boolean]>([
    ['a segment switched off itself', false],
    ['a control switched off as a whole', true],
  ])('dims %s as withheld, with no fill and no hover lift', (_case, isControlDisabled) => {
    render(
      <TestSegmentedControl isDisabled={isControlDisabled} value='notes'>
        <SegmentedControlButton value='notes'>Notes</SegmentedControlButton>
        <SegmentedControlButton isDisabled value='sessions'>
          Sessions
        </SegmentedControlButton>
      </TestSegmentedControl>,
    );
    const withheld = screen.getByRole('button', { name: 'Sessions' });
    expect(withheld).toHaveClass('text-muted-foreground/50');
    expect(withheld).not.toHaveClass('bg-surface-raised-border');
    expect(withheld.className).not.toContain('hover:');
  });

  it.each<[string, boolean]>([
    ['button', true],
    ['link', false],
  ])('keeps a withheld %s segment that holds the value selected', (kind, isButton) => {
    render(
      <TestSegmentedControl value='notes'>
        {isButton ? (
          <SegmentedControlButton isDisabled value='notes'>
            Notes
          </SegmentedControlButton>
        ) : (
          <SegmentedControlLink isDisabled to='/notes' value='notes'>
            Notes
          </SegmentedControlLink>
        )}
      </TestSegmentedControl>,
    );
    const segment = screen.getByRole(kind, { name: 'Notes' });
    expect(segment).toHaveClass('bg-surface-raised-border', 'text-foreground');
    expect(segment).not.toHaveClass('text-muted-foreground/50');
    expect(segment).toHaveAttribute('aria-disabled', 'true');
  });

  it('presses a button segment and reports its value once', async () => {
    expect.hasAssertions();
    const onValueChange = vi.fn();
    render(
      <TestSegmentedControl onValueChange={onValueChange} value='notes'>
        <SegmentedControlButton value='notes'>Notes</SegmentedControlButton>
        <SegmentedControlButton value='sessions'>Sessions</SegmentedControlButton>
      </TestSegmentedControl>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Sessions', pressed: false }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('sessions');
  });

  it.each<[string, boolean]>([
    ['holds the width of two figures', true],
    ['takes the width of the digits it has', false],
  ])('draws a segment from a label and a count that %s', (_label, isWidthStabilizationEnabled) => {
    render(
      <TestSegmentedControl labels={['All', 'My team']} segmentWidths='optimized' value='all'>
        <SegmentedControlLink
          count={7}
          isWidthStabilizationEnabled={isWidthStabilizationEnabled}
          label='All'
          to='/items'
          value='all'
        />
        <SegmentedControlButton label='My team' value='team' />
      </TestSegmentedControl>,
    );
    expect(screen.getByRole('link', { name: 'All 7' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'My team' })).toBeInTheDocument();
  });

  it('marks the label and its count together as the part an icons layout hides', () => {
    render(
      <TestSegmentedControl value='all'>
        <SegmentedControlButton count={7} label='All' value='all' />
      </TestSegmentedControl>,
    );
    const wrapper = screen.getByText(
      (_content, element) => element?.hasAttribute('data-strip-label') === true,
    );
    expect(screen.getByText('All')).not.toHaveAttribute('data-strip-label');
    expect(wrapper).toContainElement(screen.getByText('All'));
    expect(wrapper).toContainElement(screen.getByText('7'));
  });

  it.each<[string, 'equal' | 'natural', boolean]>([
    ['fills its row with equal segments when widths are equal', 'equal', true],
    ['sizes to its segments otherwise', 'natural', false],
  ])('%s', (_label, segmentWidths, isEqual) => {
    render(
      <TestSegmentedControl segmentWidths={segmentWidths} value='all'>
        <SegmentedControlButton label='All' value='all' />
        <SegmentedControlButton label='My team' value='team' />
      </TestSegmentedControl>,
    );
    const group = screen.getByRole('group', { name: 'Items shown' });
    const segment = screen.getByRole('button', { name: 'My team' });
    expect(group.classList.contains('w-full')).toBe(isEqual);
    expect(group.classList.contains('inline-flex')).toBe(!isEqual);
    expect(segment.classList.contains('basis-0')).toBe(isEqual);
  });

  it('draws a segment icon beside its label', () => {
    render(
      <TestSegmentedControl value='all'>
        <SegmentedControlButton icon={<svg data-testid='segment-icon' />} label='All' value='all' />
      </TestSegmentedControl>,
    );
    expect(screen.getByRole('button', { name: 'All' })).toContainElement(
      screen.getByTestId('segment-icon'),
    );
  });

  it('pads a segment for its count alone while the control measures no labels', () => {
    render(
      <TestSegmentedControl value='all'>
        <SegmentedControlButton label='All' value='all' />
        <SegmentedControlButton count={4} label='My team' value='team' />
      </TestSegmentedControl>,
    );
    expect(screen.getByRole('button', { name: 'All' })).not.toHaveAttribute('style');
    expect(screen.getByRole('button', { name: 'My team 4' })).toHaveAttribute('style');
  });

  it('pads a segment the control cannot read from its children by the segment label', () => {
    render(
      <TestSegmentedControl labels={['All', 'My team']} segmentWidths='optimized' value='all'>
        <TestAllSegment />
        <SegmentedControlButton label='My team' value='team' />
      </TestSegmentedControl>,
    );
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('style');
  });

  it.each<[string, boolean, boolean]>([
    ['the whole control is switched off', true, false],
    ['the segment alone is switched off', false, true],
  ])('withholds a link segment while %s', (_label, isDisabled, isSegmentDisabled) => {
    render(
      <TestSegmentedControl isDisabled={isDisabled} value='all'>
        <SegmentedControlLink isDisabled={isSegmentDisabled} to='/items?scope=team' value='team'>
          My team
        </SegmentedControlLink>
      </TestSegmentedControl>,
    );
    const segment = screen.getByRole('link', { name: 'My team' });
    expect(segment).toHaveAttribute('aria-disabled', 'true');
    expect(segment).not.toHaveAttribute('href');
  });

  it('withholds a button segment rather than leaving it pressable', async () => {
    expect.hasAssertions();
    const onValueChange = vi.fn();
    render(
      <TestSegmentedControl onValueChange={onValueChange} value='notes'>
        <SegmentedControlButton isDisabled value='sessions'>
          Sessions
        </SegmentedControlButton>
      </TestSegmentedControl>,
    );
    const segment = screen.getByRole('button', { name: 'Sessions' });
    expect(segment).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(segment);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('marks the group disabled, so the state is announced once and not per segment', () => {
    render(
      <TestSegmentedControl isDisabled value='all'>
        <SegmentedControlLink to='/items' value='all'>
          All
        </SegmentedControlLink>
      </TestSegmentedControl>,
    );
    expect(screen.getByRole('group', { name: 'Items shown' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('sizes a segment at the small size with an outline edge and no border by default', () => {
    render(
      <TestSegmentedControl value='all'>
        <SegmentedControlButton label='All' value='all' />
      </TestSegmentedControl>,
    );
    const segment = screen.getByRole('button', { name: 'All' });
    expect(segment).toHaveClass(
      'h-control-sm',
      'py-control-inset-sm',
      'leading-control-sm',
      'pointer-coarse:h-control-lg',
      'outline-1',
      'outline-solid',
      'outline-offset-[-1px]',
      'outline-transparent',
    );
    expect(segment).not.toHaveClass('h-8');
    expect(segment).not.toHaveClass('pointer-coarse:h-10');
    expect(segment).not.toHaveClass('border');
  });

  it.each<[NonNullable<TestSegmentedControlProps['size']>, string]>([
    ['lg', 'pointer-coarse:h-control-xl'],
    ['md', 'pointer-coarse:h-control-xl'],
    ['sm', 'pointer-coarse:h-control-lg'],
    ['xl', 'pointer-coarse:h-control-xl'],
    ['xs', 'pointer-coarse:h-control-md'],
    ['xs-plus', 'pointer-coarse:h-control-lg'],
    ['xxs', 'pointer-coarse:h-control-sm'],
  ])('sizes a segment from the %s control size', (size, coarseClass) => {
    render(
      <TestSegmentedControl size={size} value='all'>
        <SegmentedControlButton label='All' value='all' />
      </TestSegmentedControl>,
    );
    expect(screen.getByRole('button', { name: 'All' })).toHaveClass(
      `h-control-${size}`,
      `py-control-inset-${size}`,
      `leading-control-${size}`,
      coarseClass,
    );
  });

  it('refuses a segment rendered outside a control, which is a wiring mistake', () => {
    expect(() => render(<SegmentedControlButton value='all'>All</SegmentedControlButton>)).toThrow(
      'A segment has to be rendered inside a SegmentedControl.',
    );
  });
});
