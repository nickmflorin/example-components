import { createContext, use } from 'react';

import type { ConsumerLinkComponent } from '../types/links';

export const ConsumerLinkContext = createContext<ConsumerLinkComponent | null>(null);

/**
 * Returns the link implementation the consuming application declared, or null where it declared
 * none.
 *
 * The null return is deliberate where the house rule otherwise has a context hook throw outside its
 * provider: this package carries no router, so a consumer that has not declared one (or has no
 * router at all) is a supported state rather than a wiring mistake, and {@link Link} falls back to
 * a plain anchor.
 *
 * The `use` hook is React 19 and does not exist in React 18, while the package peer stays
 * `react: ">=18"` for an app pinned to React 18, so what keeps the two apart is that
 * no subpath `auth` imports reaches this module, which a barrel is enough to break: `auth` imports
 * `./button`, so a module behind that subpath importing `./context` rather than the one context it
 * uses pulls this file into a React 18 program. The `auth` workspace pins its own `@types/react` at
 * 18 through its tsconfig `paths`, so its typecheck reports the missing export rather than
 * resolving it against the hoisted 19.
 */
export const useConsumerLink = (): ConsumerLinkComponent | null => use(ConsumerLinkContext);
