import type { Meta, StoryObj } from '@storybook/react-vite';

import { Label } from '../../../shadcn/label';
import { Input } from '../Input';

const meta = { component: Label, title: 'ui/Label' } satisfies Meta<typeof Label>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithInput: Story = {
  render: () => (
    <div className='flex max-w-sm flex-col gap-2'>
      <Label htmlFor='email'>Email</Label>
      <Input id='email' placeholder='you@example.com' type='email' />
    </div>
  ),
};
