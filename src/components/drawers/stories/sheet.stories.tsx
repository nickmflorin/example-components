import type { Meta, StoryObj } from '@storybook/react-vite';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../../shadcn/sheet';
import { Button } from '../../buttons/legacy/Button';

const meta = {
  component: Sheet,
  title: 'ui/Sheet',
} satisfies Meta<typeof Sheet>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button>Open</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Sheet Title</SheetTitle>
          <SheetDescription>
            Make changes to your profile here. Click save when you are done.
          </SheetDescription>
        </SheetHeader>
        <div className='py-4'>Sheet content goes here.</div>
      </SheetContent>
    </Sheet>
  ),
};
