import { Toaster as Sonner } from 'sonner';

import type { ToasterProps } from 'sonner';

/* The stock shadcn wrapper reads the theme from next-themes, which this repo does not use, so
   consumers pass it as a prop. */
const Toaster = ({ theme = 'system', ...props }: ToasterProps) => (
  <Sonner
    className='toaster group'
    style={
      {
        '--normal-bg': 'var(--popover)',
        '--normal-border': 'var(--border)',
        '--normal-text': 'var(--popover-foreground)',
      } as React.CSSProperties
    }
    theme={theme}
    {...props}
  />
);

export { Toaster };
export { toast } from 'sonner';
