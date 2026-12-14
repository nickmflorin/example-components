import type { Meta, StoryObj } from '@storybook/react-vite';

import { GlassPanel } from '../GlassPanel';

const meta = {
  component: GlassPanel,
  title: 'structural/GlassPanel',
} satisfies Meta<typeof GlassPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

const Bio =
  'Dr. Andrew Breck spent two decades leading product research groups. He items on ' +
  'decision-making under uncertainty, honest experimentation, and building teams that survive ' +
  'their founders.';

export const Default: Story = {
  render: () => <GlassPanel>{Bio}</GlassPanel>,
};

export const Scrolling: Story = {
  render: () => (
    <GlassPanel className='max-h-24 overflow-y-auto'>
      {Bio} {Bio}
    </GlassPanel>
  ),
};

export const WithStyledChild: Story = {
  render: () => (
    <GlassPanel>
      <p className='text-base font-semibold'>{Bio}</p>
    </GlassPanel>
  ),
};
