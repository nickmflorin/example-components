import type { Meta, StoryObj } from '@storybook/react-vite';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../../../../shadcn/card';
import { Button } from '../../../buttons/legacy/Button';

const meta = { component: Card, title: 'ui/Card' } satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className='max-w-sm'>
      <CardHeader>
        <CardTitle>Session summary</CardTitle>
        <CardDescription>What you covered with your item.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className='text-sm'>Three takeaways and a follow-up plan.</p>
      </CardContent>
      <CardFooter>
        <Button size='sm'>Review</Button>
      </CardFooter>
    </Card>
  ),
};
