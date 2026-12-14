import { createContext } from 'react';

/**
 * Defines whether the enclosing button is reporting work, so an icon placed anywhere in the
 * caller's markup can swap itself for the spinner without the button having to find it.
 *
 * A button cannot introspect its own children for the icon it should replace: a fragment, a
 * conditional or a wrapper component all hide it, and `asChild` puts it inside markup the button
 * never renders. Reading the state downward is the one direction that holds for every shape the
 * caller can write.
 *
 * The default is false so an icon rendered outside any button degrades to showing its icon rather
 * than throwing.
 *
 * @deprecated
 *   Use {@link Button} or {@link IconButton} from 'example-components/components/buttons', which take
 *   `isLoading` directly.
 */
export const ButtonLoadingContext = createContext(false);
