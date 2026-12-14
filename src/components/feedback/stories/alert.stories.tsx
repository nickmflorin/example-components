import { CircleAlert, Sparkles } from 'lucide-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Alert, AlertDescription, AlertTitle } from '../../../shadcn/alert';

const meta = { component: Alert, title: 'ui/Alert' } satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Alert className='max-w-md'>
      <Sparkles />
      <AlertTitle>Session saved</AlertTitle>
      <AlertDescription>Your notes are available in the summary.</AlertDescription>
    </Alert>
  ),
};

export const Destructive: Story = {
  render: () => (
    <Alert className='max-w-md' variant='destructive'>
      <CircleAlert />
      <AlertTitle>Connection lost</AlertTitle>
      <AlertDescription>Reconnect to continue the session.</AlertDescription>
    </Alert>
  ),
};
