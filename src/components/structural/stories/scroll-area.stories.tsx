import type { Meta, StoryObj } from '@storybook/react-vite';

import { ScrollArea } from '../../../shadcn/scroll-area';
import { Separator } from '../../../shadcn/separator';

const meta = { component: ScrollArea, title: 'ui/ScrollArea' } satisfies Meta<typeof ScrollArea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ScrollArea className='h-48 w-64 rounded-md border'>
      <div className='p-4 text-sm'>
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i}>
            <p>Session note {i + 1}</p>
            {i < 19 ? <Separator className='my-2' /> : null}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
};
