import type { ChangeEvent, ComponentProps, FC, ReactNode } from 'react';
import { useId, useState } from 'react';

import { cn } from '../../lib';

export interface DropzoneProps extends Omit<
  ComponentProps<'label'>,
  'htmlFor' | 'onDragEnter' | 'onDragLeave' | 'onDragOver' | 'onDrop'
> {
  /**
   * The filter for what the browse dialog offers, in the `accept` attribute's own comma-separated
   * form.
   *
   * The filter reaches the dialog only. A dragged file arrives whatever its type, so the caller
   * still decides what it will send.
   */
  readonly accept?: string;
  readonly children?: ReactNode;
  /**
   * Whether the dropzone is switched off.
   *
   * @default false
   */
  readonly isDisabled?: boolean;
  readonly onFilesSelected: (files: readonly File[]) => void;
}

/**
 * Clears the `value` of a file input's {@link ChangeEvent} so that picking the same file again
 * after a failure re-fires `change`.
 */
const clearChangeEvent = (event: ChangeEvent<HTMLInputElement>) => {
  event.currentTarget.value = '';
};

export const Dropzone: FC<DropzoneProps> = ({
  accept,
  children,
  isDisabled = false,
  onFilesSelected,
  ...props
}) => {
  const inputId = useId();
  const [isDraggedOver, setIsDraggedOver] = useState(false);
  return (
    <div
      className='contents'
      onDragEnter={event => {
        event.preventDefault();
        setIsDraggedOver(true);
      }}
      onDragLeave={event => {
        event.preventDefault();
        setIsDraggedOver(false);
      }}
      onDragOver={event => event.preventDefault()}
      onDrop={event => {
        event.preventDefault();
        setIsDraggedOver(false);
        onFilesSelected(Array.from(event.dataTransfer.files));
      }}
      role='presentation'
    >
      <label
        {...props}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg p-3',
          'border border-dashed border-foreground/25 text-center text-sm text-muted-foreground',
          'bg-surface-raised transition-colors hover:border-primary/55',
          'hover:bg-surface-raised-inset-hover',
          'has-focus-visible:ring-2 has-focus-visible:ring-ring',
          { 'border-primary bg-surface-raised-inset': isDraggedOver },
          { 'pointer-events-none opacity-60': isDisabled },
          props.className,
        )}
        htmlFor={inputId}
      >
        <span className='pointer-events-none flex w-full flex-col items-center gap-2'>
          {children}
        </span>
        <input
          accept={accept}
          className='sr-only'
          disabled={isDisabled}
          id={inputId}
          multiple
          onChange={event => {
            onFilesSelected(Array.from(event.currentTarget.files ?? []));
            clearChangeEvent(event);
          }}
          type='file'
        />
      </label>
    </div>
  );
};
