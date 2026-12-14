import type { FC, ReactNode } from 'react';
import { useContext } from 'react';

import { LoaderCircle } from 'lucide-react';

import type { IconSource } from '../../../lib/icons';

import { Icon } from '../../icons/Icon';

import { ButtonLoadingContext } from './button-loading-context';

/**
 * Defines an icon inside a button, given either as the icon itself or as the markup standing in its
 * place. The two are exclusive: an icon that arrived both ways would leave the swap with two things
 * to replace and one place to put the spinner.
 *
 * @deprecated
 *   Use the `icon` prop of {@link Button} or {@link IconButton} from 'example-components/components/buttons'.
 */
export type ButtonIconProps =
  | { readonly children: ReactNode; readonly icon?: never }
  | { readonly children?: never; readonly icon: IconSource };

/**
 * Renders a button's icon, and the spinner in its place while the button reports work.
 *
 * The `data-slot` marker is read back by the button's own class list as `[data-slot=button-icon]`,
 * which is how the fallback spinner stands down for a caller that placed an icon in this component.
 * The marker is written as a literal on both sides because Tailwind extracts class names from
 * source text and cannot read a constant.
 *
 * @deprecated
 *   Use the `icon` prop of {@link Button} or {@link IconButton} from 'example-components/components/buttons'.
 */
export const ButtonIcon: FC<ButtonIconProps> = ({ children, icon }) => {
  /* eslint-disable-next-line @eslint-react/no-use-context -- React 18 exports no `use`, and the
     sign-in theme compiles this module under React 18; remove once the theme moves to React 19. */
  const isLoading = useContext(ButtonLoadingContext);
  if (isLoading) {
    return <LoaderCircle aria-hidden className='animate-spin' data-slot='button-icon' />;
  }
  return <Icon data-slot='button-icon' icon={icon === undefined ? children : icon} />;
};
