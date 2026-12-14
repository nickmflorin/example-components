import { cn } from '../../../lib';
import { FocusOutline } from '../../../style/focus';
import { PressableClasses } from '../../buttons/style';

const TabTransitionClasses = cn(
  'transition-[color,transform] duration-150',
  'data-[state=inactive]:transition-[color,background-color,transform]',
);

const tabPaddingYClasses = (isCompact: boolean): string => (isCompact ? 'py-1' : 'py-1.5');

const TabFocusClasses = cn(
  'outline-1 outline-offset-[-1px] outline-transparent outline-solid',
  FocusOutline,
  'aria-expanded:outline-2 aria-expanded:outline-ring',
);

const TabDividerClasses = cn(
  "before:pointer-events-none before:absolute before:content-['']",
  'before:top-1/2 before:-left-[3px] before:h-[55%] before:w-px before:-translate-y-1/2',
  'before:bg-border',
  'hover:before:hidden data-[state=active]:before:hidden',
);

interface TabClassesOptions {
  readonly isCompact: boolean;
  readonly isEqual: boolean;
}

export const tabClasses = ({ isCompact, isEqual }: TabClassesOptions): string =>
  cn(
    'group relative z-1 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap',
    'rounded-[7px] border',
    PressableClasses,
    TabTransitionClasses,
    TabFocusClasses,
    TabDividerClasses,
    isCompact ? 'px-3' : 'px-4',
    tabPaddingYClasses(isCompact),
    { 'flex-1 basis-0 justify-center': isEqual },
  );
