import type { FC } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { ErrorBoundary } from '../ErrorBoundary';

const TestBrokenPanel: FC = () => {
  throw new Error('The panel could not render.');
};

const meta = { component: ErrorBoundary, title: 'ui/ErrorBoundary' } satisfies Meta;
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <ErrorBoundary
      boundaryName='story-panel'
      description='Something went wrong while loading this panel.'
      retryLabel='Try again'
      title='This panel is unavailable'
    >
      <TestBrokenPanel />
    </ErrorBoundary>
  ),
};

export const FullView: Story = {
  render: () => (
    <div className='h-96'>
      <ErrorBoundary
        description='Something went wrong while loading this panel.'
        isFullView
        retryLabel='Try again'
        title='This panel is unavailable'
        variant='ghost'
      >
        <TestBrokenPanel />
      </ErrorBoundary>
    </div>
  ),
};

export const CustomFallback: Story = {
  render: () => (
    <ErrorBoundary
      renderFallback={({ reset }) => <button onClick={reset}>Reconnect</button>}
      retryLabel='Try again'
      title='This panel is unavailable'
    >
      <TestBrokenPanel />
    </ErrorBoundary>
  ),
};
