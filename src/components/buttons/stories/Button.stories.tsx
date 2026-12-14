import { Mail } from 'lucide-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../legacy/Button';

const meta = {
  component: Button,
  title: 'ui/Button',
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Variants: Story = {
  render: () => (
    <div className='flex flex-wrap items-center gap-3'>
      <Button>Primary</Button>
      <Button variant='secondary'>Secondary</Button>
      <Button variant='destructive'>Destructive</Button>
      <Button variant='outline'>Outline</Button>
      <Button variant='ghost'>Ghost</Button>
      <Button variant='link'>Link</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className='flex flex-wrap items-center gap-3'>
      <Button size='xs'>XS</Button>
      <Button size='sm'>Small</Button>
      <Button>Default</Button>
      <Button size='lg'>Large</Button>
      <Button aria-label='Mail' size='icon'>
        <Mail />
      </Button>
    </div>
  ),
};

export const HeroPill: Story = {
  name: 'Hero pill (rounded-full via className)',
  render: () => (
    <Button className='rounded-full px-8 font-semibold' size='lg'>
      Get early access
    </Button>
  ),
};

export const Disabled: Story = {
  render: () => <Button disabled>Disabled</Button>,
};
