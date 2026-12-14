import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

type ProgressBarBaseProps = Omit<
  ComponentProps<'div'>,
  'aria-hidden' | 'aria-label' | 'children' | 'role'
>;

export type ProgressBarProps = ProgressBarBaseProps &
  (
    | {
        readonly 'aria-hidden': true;
        readonly 'aria-label'?: never;
        readonly 'aria-labelledby'?: never;
      }
    | {
        readonly 'aria-hidden'?: never;
        readonly 'aria-label': string;
        readonly 'aria-labelledby'?: never;
      }
    | {
        readonly 'aria-hidden'?: never;
        readonly 'aria-label'?: never;
        readonly 'aria-labelledby': string;
      }
  ) & {
    readonly fraction: number;
    /**
     * The color the filled part takes.
     *
     * @default 'primary'
     */
    readonly tone?: ProgressBarTone;
  };

type ProgressBarTone = 'destructive' | 'primary' | 'success';

/**
 * Defines the fill each tone draws.
 *
 * Written out rather than assembled around the tone, because Tailwind extracts class names from
 * source text: a name built from the prop appears in no source file, so the utility behind it is
 * never generated and the bar fills with nothing at all.
 */
const ToneClasses: Record<ProgressBarTone, string> = {
  destructive: 'bg-destructive/80',
  primary: 'bg-primary',
  success: 'bg-success-indicator/80',
};

export const ProgressBar: FC<ProgressBarProps> = ({ fraction, tone = 'primary', ...props }) => {
  const filled = Math.min(Math.max(fraction, 0), 1);
  return (
    <div
      {...props}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(filled * 100)}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-muted', props.className)}
      role='progressbar'
    >
      <div
        className={cn(
          'h-full rounded-full',
          ToneClasses[tone],
          'motion-safe:transition-[width] motion-safe:duration-200',
        )}
        data-slot='progress-bar-fill'
        style={{ width: `${filled * 100}%` }}
      />
    </div>
  );
};
