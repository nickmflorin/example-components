import type { ComponentProps, FC } from 'react';

import { cn } from '../../../../lib';
import { SidebarInput as GeneratedSidebarInput } from '../../../../shadcn/sidebar';

export const SidebarInput: FC<ComponentProps<typeof GeneratedSidebarInput>> = ({
  className,
  ...props
}) => <GeneratedSidebarInput {...props} className={cn('dark:bg-background', className)} />;
