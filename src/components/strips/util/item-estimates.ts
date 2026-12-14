import type { ReactNode } from 'react';
import { Children, isValidElement } from 'react';

import { pruneObject } from '@example/lib/primitives';

import type { StripItemEstimate } from './estimate';

export interface StripItemProps {
  readonly count?: unknown;
  readonly icon?: unknown;
  readonly label?: unknown;
  readonly value?: unknown;
}

interface StripItemLabelsOptions {
  readonly labels: readonly string[];
}

const stripItemLabel = (item: StripItemProps, listed: string | undefined): string | undefined => {
  if (listed !== undefined) {
    return listed;
  }
  return typeof item.label === 'string' ? item.label : undefined;
};

export const stripItemPropsOf = (children: ReactNode): readonly StripItemProps[] =>
  Children.toArray(children).flatMap(child =>
    isValidElement<StripItemProps>(child) ? [child.props] : [],
  );

export const stripItemEstimates = (
  items: readonly StripItemProps[],
  { labels }: StripItemLabelsOptions,
): readonly StripItemEstimate[] =>
  items.map((item, index) =>
    pruneObject({
      hasCount: item.count !== undefined,
      hasIcon: item.icon !== undefined,
      labelLength: stripItemLabel(item, labels.at(index))?.length ?? 0,
      value: typeof item.value === 'string' ? item.value : undefined,
    }),
  );

export const stripItemLabels = (
  items: readonly StripItemProps[],
  { labels }: StripItemLabelsOptions,
): ReadonlyMap<string, string> =>
  new Map(
    items.flatMap((item, index) => {
      const label = stripItemLabel(item, labels.at(index));
      return typeof item.value === 'string' && label !== undefined
        ? [[item.value, label] as const]
        : [];
    }),
  );
