import type { FC, ReactNode } from 'react';
import { useRef } from 'react';

import type { ButtonProps } from '../buttons/Button';

import { nodeHasRenderableContent } from '../../lib';
import { Button } from '../buttons/Button';
import { UserMessage } from '../feedback/user-message/UserMessage';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './AlertDialog';

export interface ConfirmDialogProps {
  readonly cancelLabel: ReactNode;
  readonly children?: ReactNode;
  readonly confirmColor?: ButtonProps['color'];
  readonly confirmLabel: ReactNode;
  readonly description: ReactNode;
  readonly error?: ReactNode;
  readonly isConfirmDisabled?: boolean;
  readonly isOpen: boolean;
  readonly isPending: boolean;
  readonly onConfirm: () => void;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: ReactNode;
}

export const ConfirmDialog: FC<ConfirmDialogProps> = ({
  cancelLabel,
  children,
  confirmColor = 'error',
  confirmLabel,
  description,
  error,
  isConfirmDisabled,
  isOpen,
  isPending,
  onConfirm,
  onOpenChange,
  title,
}) => {
  const openerRef = useRef<Element | null>(null);

  const handleOpenChange = (isNextOpen: boolean): void => {
    if (!isPending) {
      onOpenChange(isNextOpen);
    }
  };
  return (
    <AlertDialog onOpenChange={handleOpenChange} open={isOpen}>
      <AlertDialogContent
        className='top-[15vh] translate-y-0'
        onCloseAutoFocus={event => {
          event.preventDefault();
          if (openerRef.current instanceof HTMLElement && openerRef.current.isConnected) {
            openerRef.current.focus();
          }
        }}
        onOpenAutoFocus={() => {
          openerRef.current = document.activeElement;
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending} type='button'>
            {cancelLabel}
          </AlertDialogCancel>
          <Button
            color={confirmColor}
            disabled={isConfirmDisabled}
            isLoading={isPending}
            onClick={onConfirm}
            type='button'
          >
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
        {nodeHasRenderableContent(error) ? <UserMessage status='error'>{error}</UserMessage> : null}
      </AlertDialogContent>
    </AlertDialog>
  );
};
