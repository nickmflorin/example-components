import type { ReactNode } from 'react';

import { useSelectRoot } from './context';

export const SelectValueLabel = (): ReactNode => {
  const { valueContent } = useSelectRoot();
  return valueContent;
};
