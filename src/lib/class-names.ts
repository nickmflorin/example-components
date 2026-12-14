import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

import type { ClassValue } from 'clsx';

import { ControlSize, IconSize } from '../appearance/enums';

/**
 * Defines the font sizes declared outside Tailwind's own scale, so a merge reads a class naming one
 * as a size.
 *
 * The tailwind-merge package reads an unrecognised `text-*` as a colour. Without the list,
 * `text-conversation-wide` passed over a surface's own `text-base` keeps both, and which one
 * renders is decided by stylesheet order rather than by the caller. The list mirrors the font sizes
 * declared in `styles/theme/index.css` (`md` and `xs-plus`), `styles/typography.css`
 * (`conversation-wide`) and `styles/components/layout.css` (`page-description` and `page-title`),
 * whether as a `--text-*` token or a `text-*` utility, and a size added there is added here in the
 * same change.
 */
export const ThemeTextSizes = [
  'conversation-wide',
  'md',
  'page-description',
  'page-title',
  'xs-plus',
] as const;

/**
 * Defines the merge `cn` runs over its class names.
 *
 * Stock tailwind-merge reads `outline-interactive` and `outline-hover` as colours, so a resting
 * colour placed beside them is dropped, which is why the outline utilities register as groups of
 * their own.
 *
 * A custom utility that sets several properties stays out of every class group, because
 * tailwind-merge drops a conflicting class whole. A caller's padding class would otherwise remove
 * every other property the utility sets along with its padding.
 */
const merge = extendTailwindMerge<'outline-preset' | 'outline-system'>({
  extend: {
    classGroups: {
      'font-size': ['conversation-text'],
      'outline-preset': ['outline-hover', 'outline-focus', 'outline-press'],
      'outline-system': ['outline-interactive', 'outline-interactive-within'],
    },
    conflictingClassGroups: {
      'outline-preset': ['outline-w', 'outline-color', 'outline-style', 'outline-offset'],
    },
    theme: {
      leading: Object.values(ControlSize).map(size => `control-${size}`),
      spacing: [
        ...Object.values(ControlSize).map(size => `control-${size}`),
        ...Object.values(ControlSize).map(size => `control-inset-${size}`),
        ...Object.values(IconSize).map(size => `icon-${size}`),
      ],
      text: ThemeTextSizes,
    },
  },
});

export const cn = (...inputs: ClassValue[]): string => merge(clsx(inputs));
