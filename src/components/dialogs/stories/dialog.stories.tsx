import type { Meta, StoryObj } from '@storybook/react-vite';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../../shadcn/dialog';
import { Button } from '../../buttons/legacy/Button';

const meta = { component: Dialog, title: 'ui/Dialog' } satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button variant='outline'>Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>End session?</DialogTitle>
          <DialogDescription>Your transcript is saved automatically.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant='outline'>Cancel</Button>
          <Button>End session</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
