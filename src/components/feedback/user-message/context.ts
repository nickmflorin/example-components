import { createContext } from 'react';

import type { UserMessageAlignment, UserMessageDensity } from './types';
import type { Status } from '../../../appearance/enums';

export interface UserMessageAppearance {
  readonly alignment: UserMessageAlignment;
  readonly density: UserMessageDensity;
  /**
   * Whether the parts wear the colour of {@link UserMessageAppearance.status}.
   */
  readonly isTinted: boolean;
  readonly status?: `${Status}`;
  /**
   * The id the message's title carries, which the message names itself by, or absent for a title
   * rendered outside any message.
   */
  readonly titleId?: string;
}

/**
 * Defines the layout and colouring a {@link UserMessage} hands down to its parts.
 *
 * A caller may pass a part it built itself, which the frame renders as it stands rather than
 * re-rendering with props of its own, so the part reads the message's appearance from above. A part
 * rendered outside any message takes the centred layout at the medium size and no status colour.
 */
export const UserMessageContext = createContext<UserMessageAppearance>({
  alignment: 'center',
  density: 'md',
  isTinted: true,
});
