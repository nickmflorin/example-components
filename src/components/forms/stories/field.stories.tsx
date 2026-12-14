import type { Meta, StoryObj } from '@storybook/react-vite';

import { Input } from '../../input/Input';
import { FieldContainer } from '../FieldContainer';
import { FieldDescription } from '../FieldDescription';
import { FieldError } from '../FieldError';
import { FieldLabel } from '../FieldLabel';

const meta = { component: FieldContainer, title: 'ui/Field' } satisfies Meta<typeof FieldContainer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithError: Story = {
  render: () => (
    <FieldContainer className='max-w-sm' isInvalid>
      <FieldLabel htmlFor='handle'>Handle</FieldLabel>
      <Input aria-invalid='true' defaultValue='not valid!' id='handle' />
      <FieldDescription>Lowercase letters and dashes only.</FieldDescription>
      <FieldError errors={[{ message: 'Handle contains invalid characters.' }]} />
    </FieldContainer>
  ),
};
