import { use } from 'react';

import type { UserMessageAppearance } from '../context';
import type { UserMessageLayoutProps } from '../types';

import { UserMessageContext } from '../context';

export const useUserMessageLayout = ({
  alignment,
  density,
}: UserMessageLayoutProps): UserMessageAppearance => {
  const appearance = use(UserMessageContext);
  return {
    ...appearance,
    alignment: alignment ?? appearance.alignment,
    density: density ?? appearance.density,
  };
};
