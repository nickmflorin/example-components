import type { FC } from 'react';
import { useState } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type { ControlsProps } from '../../../src/components/controls/Controls';
import type { Actions } from '../../../src/components/controls/types';

import { ControlsOrientation } from '../../../src/components/controls/constants';
import { Controls } from '../../../src/components/controls/Controls';

const TestCounter: FC = () => {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(curr => curr + 1)} type='button'>
      {`Count ${count}`}
    </button>
  );
};

describe('Controls', () => {
  it('draws every control in one evenly spaced line, in the order given', () => {
    render(
      <Controls
        controls={[
          { content: <span>Subscribed</span> },
          { content: <button type='button'>Make default</button> },
          <button key='remove' type='button'>
            Remove
          </button>,
          'Beta',
        ]}
        data-testid='controls'
      />,
    );
    expect(screen.getByTestId('controls')).toHaveClass('flex', 'items-center', 'gap-2');
    expect(screen.getByTestId('controls')).toHaveAttribute('data-slot', 'controls');
    expect(screen.getByTestId('controls')).toHaveTextContent(
      /Subscribed.*Make default.*Remove.*Beta/u,
    );
  });

  it('draws the controls of a single node, reading through a fragment', () => {
    render(
      <Controls
        controls={
          <>
            <span>Subscribed</span>
            <button type='button'>Remove</button>
          </>
        }
        data-testid='controls'
      />,
    );
    expect(screen.getByTestId('controls')).toHaveTextContent(/Subscribed.*Remove/u);
  });

  it('draws its children, dropping the entries that are absent', () => {
    render(
      <Controls data-testid='controls'>
        {[null, <span key='badge'>Subscribed</span>, undefined]}
      </Controls>,
    );
    expect(screen.getByTestId('controls')).toHaveTextContent('Subscribed');
  });

  it('draws a single child', () => {
    render(
      <Controls data-testid='controls'>
        <span>Subscribed</span>
      </Controls>,
    );
    expect(screen.getByTestId('controls')).toHaveTextContent('Subscribed');
  });

  it('merges controlClassName onto each element control after its own className', () => {
    render(
      <Controls
        controlClassName='h-full px-4'
        controls={[
          <button className='px-2 text-sm' data-testid='first' key='first' type='button'>
            First
          </button>,
          { content: <button data-testid='second' type='button' /> },
        ]}
      />,
    );
    expect(screen.getByTestId('first')).toHaveClass('h-full', 'px-4', 'text-sm');
    expect(screen.getByTestId('first')).not.toHaveClass('px-2');
    expect(screen.getByTestId('second')).toHaveClass('h-full', 'px-4');
  });

  it('leaves a text control as it was given', () => {
    render(<Controls controlClassName='h-full' controls={['Beta']} data-testid='controls' />);
    expect(screen.getByTestId('controls')).toHaveTextContent('Beta');
    expect(screen.getByTestId('controls')).not.toHaveClass('h-full');
  });

  it('does not apply controlClassName to the contents of a fragment control', () => {
    render(
      <Controls controlClassName='h-full'>
        <>
          <button data-testid='inner' type='button' />
          <button data-testid='sibling' type='button' />
        </>
      </Controls>,
    );
    expect(screen.getByTestId('inner')).not.toHaveClass('h-full');
    expect(screen.getByTestId('sibling')).not.toHaveClass('h-full');
  });

  it('leaves every control as passed when no controlClassName is given', () => {
    render(<Controls controls={[<button data-testid='only' key='only' type='button' />]} />);
    expect(screen.getByTestId('only')).not.toHaveAttribute('class');
  });

  it('withholds a control explicitly marked hidden', () => {
    render(
      <Controls
        controls={[
          { content: <button type='button'>Add to team</button>, isVisible: false },
          { content: <button type='button'>Remove</button>, isVisible: true },
        ]}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Add to team' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
  });

  it('merges className onto the line', () => {
    render(<Controls className='z-10' controls={<span>Subscribed</span>} data-testid='controls' />);
    expect(screen.getByTestId('controls')).toHaveClass('gap-2', 'z-10');
  });

  it.each<[string, Actions]>([
    ['no controls are passed', undefined],
    ['the list is empty', []],
    ['every control is hidden', [{ content: <span>Subscribed</span>, isVisible: false }]],
    ['no control renders anything', [{ content: null }, null, false, '  ']],
    [
      'the only control is a fragment of nothing',
      [
        {
          content: (
            <>
              {null}
              {false}
            </>
          ),
        },
      ],
    ],
    ['the node is a boolean', false],
  ])('renders nothing when %s', (_label, controls) => {
    render(<Controls controls={controls} data-testid='controls' />);
    expect(screen.queryByTestId('controls')).not.toBeInTheDocument();
  });

  it('renders nothing when every child is absent', () => {
    render(<Controls data-testid='controls'>{[null, undefined]}</Controls>);
    expect(screen.queryByTestId('controls')).not.toBeInTheDocument();
  });

  it.each<[string, `${number}px` | number]>([
    ['a number of pixels', 32],
    ['a pixel length', '32px'],
  ])('holds the line and every control inside it to a height given as %s', (_label, height) => {
    render(<Controls controls={<span>Subscribed</span>} data-testid='controls' height={height} />);
    expect(screen.getByTestId('controls')).toHaveStyle({ height: '32px' });
    expect(screen.getByTestId('controls')).toHaveClass('*:max-h-full');
  });

  it('leaves the controls uncapped when no height is given', () => {
    render(<Controls controls={<span>Subscribed</span>} data-testid='controls' />);
    expect(screen.getByTestId('controls')).not.toHaveClass('*:max-h-full');
  });

  it('lays the line out horizontally by default', () => {
    render(<Controls controls={<span>Subscribed</span>} data-testid='controls' />);
    expect(screen.getByTestId('controls')).toHaveAttribute('data-orientation', 'horizontal');
    expect(screen.getByTestId('controls')).not.toHaveClass('flex-col');
  });

  it('stacks the controls in a column when the orientation is vertical', () => {
    render(
      <Controls
        controls={<span>Subscribed</span>}
        data-testid='controls'
        orientation={ControlsOrientation.Vertical}
      />,
    );
    expect(screen.getByTestId('controls')).toHaveAttribute('data-orientation', 'vertical');
    expect(screen.getByTestId('controls')).toHaveClass('flex-col');
  });

  it('keeps a control mounted when one listed ahead of it is hidden', () => {
    const { rerender } = render(
      <Controls controls={[{ content: <span>Subscribed</span> }, { content: <TestCounter /> }]} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Count 0' }));
    rerender(
      <Controls
        controls={[
          { content: <span>Subscribed</span>, isVisible: false },
          { content: <TestCounter /> },
        ]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Count 1' })).toBeInTheDocument();
  });

  it('keeps a keyed control mounted when its position changes', () => {
    const { rerender } = render(<Controls controls={[<TestCounter key='counter' />]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Count 0' }));
    rerender(
      <Controls controls={[<span key='badge'>Subscribed</span>, <TestCounter key='counter' />]} />,
    );
    expect(screen.getByRole('button', { name: 'Count 1' })).toBeInTheDocument();
  });

  it('refuses a fixed height on a vertical line and admits one on a horizontal line', () => {
    expectTypeOf<{
      readonly height: number;
      readonly orientation: 'vertical';
    }>().not.toExtend<ControlsProps>();
    expectTypeOf<{
      readonly height: `${number}px`;
      readonly orientation: 'vertical';
    }>().not.toExtend<ControlsProps>();
    expectTypeOf<{
      readonly height: number;
      readonly orientation: 'horizontal';
    }>().toExtend<ControlsProps>();
    expectTypeOf<{ readonly height: number }>().toExtend<ControlsProps>();
    expectTypeOf<{ readonly orientation: 'vertical' }>().toExtend<ControlsProps>();
  });
});
