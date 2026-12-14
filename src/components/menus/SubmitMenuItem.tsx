import type { FC, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { DropdownMenuItemProps } from './DropdownMenuItem';

import { DropdownMenuItem } from './DropdownMenuItem';

export interface SubmitMenuItemProps extends Omit<
  DropdownMenuItemProps,
  'children' | 'description' | 'icon' | 'onSelect' | 'title' | 'trailing'
> {
  readonly action: string;
  readonly icon?: ReactNode;
  readonly label: string;
}

/**
 * Renders a menu item that submits a native POST form to an address, and disables itself once it
 * has.
 *
 * Selecting the item keeps the menu open and submits the form itself, because a menu that closes on
 * select unmounts its content, and the form with it, before the browser has run the submission.
 */
export const SubmitMenuItem: FC<SubmitMenuItemProps> = ({
  action,
  disabled,
  icon,
  label,
  ...rest
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* A page restored from the back/forward cache keeps its state, so a submission that was
     cancelled or navigated back from would otherwise leave the item disabled. */
  useEffect(() => {
    const clear = () => setIsSubmitting(false);
    window.addEventListener('pageshow', clear);
    return () => window.removeEventListener('pageshow', clear);
  }, []);
  return (
    <form
      action={action}
      method='post'
      onSubmit={() => setIsSubmitting(true)}
      ref={formRef}
      role='none'
    >
      <DropdownMenuItem
        {...rest}
        disabled={disabled === true || isSubmitting}
        icon={icon}
        onSelect={event => {
          event.preventDefault();
          formRef.current?.requestSubmit();
        }}
        title={label}
      />
    </form>
  );
};
