import { createContext } from 'react';

import type { UserMessageStore } from '../user-message-store';

/**
 * Defines the context a {@link UserMessageQueueProvider} publishes its store through, holding null
 * outside every provider.
 */
export const UserMessageQueueContext = createContext<null | UserMessageStore>(null);
