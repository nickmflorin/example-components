import type { Meta, StoryObj } from '@storybook/react-vite';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../shadcn/tabs';

const meta = { component: Tabs, title: 'ui/Tabs' } satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithCounts: Story = {
  render: () => (
    <Tabs className='w-[400px]' defaultValue='all'>
      <TabsList>
        <TabsTrigger value='all'>All (12)</TabsTrigger>
        <TabsTrigger value='docs'>Documents (7)</TabsTrigger>
        <TabsTrigger value='videos'>Videos (5)</TabsTrigger>
      </TabsList>
      <TabsContent value='all'>All items.</TabsContent>
      <TabsContent value='docs'>Document items.</TabsContent>
      <TabsContent value='videos'>Video items.</TabsContent>
    </Tabs>
  ),
};
