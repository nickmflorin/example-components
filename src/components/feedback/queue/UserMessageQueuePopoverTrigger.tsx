import type { FC } from 'react';
import { useState } from 'react';

import type { UserMessageQueueTriggerProps } from './UserMessageQueueTrigger';

import { Popover, PopoverContent, PopoverTrigger } from '../../../shadcn/popover';

import { useUserMessageQueueControl } from './hooks';
import { UserMessageQueueList } from './UserMessageQueueList';
import { VariantControls } from './variant-controls';

export const UserMessageQueuePopoverTrigger: FC<UserMessageQueueTriggerProps> = ({
  isShownWhenEmpty = false,
  labels,
  maxCount,
  queue,
  variant,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const {
    controlProps: { 'aria-label': ariaLabel, ...controlProps },
    entries,
  } = useUserMessageQueueControl({ labels, maxCount, queue });
  const Control = VariantControls[variant];
  if (entries.length === 0 && !isShownWhenEmpty && !isOpen) {
    return null;
  }
  return (
    <Popover onOpenChange={setIsOpen} open={isOpen}>
      <PopoverTrigger asChild>
        <Control aria-label={ariaLabel} {...props} {...controlProps} />
      </PopoverTrigger>
      <PopoverContent
        align='end'
        className='flex max-h-[min(32rem,70vh)] w-96 max-w-[calc(100vw-2rem)] flex-col p-0'
      >
        <UserMessageQueueList
          className='min-h-0 grow'
          entries={entries}
          labels={labels}
          onClose={() => setIsOpen(false)}
          queue={queue}
        />
      </PopoverContent>
    </Popover>
  );
};
