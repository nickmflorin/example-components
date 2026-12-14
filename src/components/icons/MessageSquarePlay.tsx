import type { ComponentProps, FC } from 'react';

export const MessageSquarePlay: FC<ComponentProps<'svg'>> = props => (
  <svg
    aria-hidden
    fill='none'
    height={24}
    stroke='currentColor'
    strokeLinecap='round'
    strokeLinejoin='round'
    strokeWidth={2}
    viewBox='0 0 24 24'
    width={24}
    xmlns='http://www.w3.org/2000/svg'
    {...props}
  >
    <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
    <path d='M10 7v6l5-3z' />
  </svg>
);
