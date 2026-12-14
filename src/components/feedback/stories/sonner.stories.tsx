import type { Meta, StoryObj } from '@storybook/react-vite';

import { toast, Toaster } from '../../../shadcn/sonner';
import { Button } from '../../buttons/legacy/Button';

const meta = { component: Toaster, title: 'ui/Toast' } satisfies Meta<typeof Toaster>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div>
      <Toaster position='bottom-right' />
      <div className='flex gap-3'>
        <Button onClick={() => toast('Session summary saved')}>Toast</Button>
        <Button onClick={() => toast.error('Connection lost')} variant='destructive'>
          Error toast
        </Button>
      </div>
    </div>
  ),
};
