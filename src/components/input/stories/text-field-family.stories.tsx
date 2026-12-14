import type { FC } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { cn } from '../../../lib';
import { Input } from '../Input';
import { Textarea } from '../text/textarea/Textarea';
import { TextareaGroup } from '../text/textarea/TextareaGroup';

interface TextFieldFamilyProps {
  readonly isDisabled?: boolean;
  readonly isInvalid?: boolean;
}

const TextFieldColumn: FC<TextFieldFamilyProps & { readonly isDark: boolean }> = ({
  isDark,
  isDisabled = false,
  isInvalid = false,
}) => (
  <div className={cn('flex w-80 flex-col gap-3 bg-background p-4', { dark: isDark })}>
    <Input aria-invalid={isInvalid} disabled={isDisabled} placeholder='Input' />
    <Textarea aria-invalid={isInvalid} disabled={isDisabled} placeholder='Textarea' />
    <TextareaGroup
      aria-invalid={isInvalid}
      disabled={isDisabled}
      maxRows={5}
      minRows={2}
      placeholder='Textarea group'
    >
      <span className='text-xs'>Toolbar</span>
    </TextareaGroup>
  </div>
);

const TextFieldFamily: FC<TextFieldFamilyProps> = props => (
  <div className='flex gap-4'>
    <TextFieldColumn {...props} isDark={false} />
    <TextFieldColumn {...props} isDark />
  </div>
);

/**
 * Defines the page that sets the input, the textarea and the textarea group side by side, in light
 * and dark, for comparing them by eye.
 *
 * The 16px type a coarse pointer gets does not show here, because a desktop browser reports a fine
 * pointer unless device emulation is turned on.
 */
const meta = {
  component: TextFieldFamily,
  title: 'ui/TextFieldFamily',
} satisfies Meta<typeof TextFieldFamily>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Rest: Story = {};

export const Hover: Story = {
  parameters: {
    pseudo: {
      hover: ['[data-slot="input"]', '[data-slot="textarea"]', '[data-slot="input-group"]'],
    },
  },
};

export const Focus: Story = {
  parameters: {
    pseudo: {
      focusVisible: [
        '[data-slot="input"]',
        '[data-slot="textarea"]',
        '[data-slot="input-group-control"]',
      ],
    },
  },
};

export const Invalid: Story = { args: { isInvalid: true } };

export const Disabled: Story = { args: { isDisabled: true } };
