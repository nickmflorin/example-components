import { describe, expect, it } from 'vitest';

import {
  ListItem,
  ListItemActions,
  ListItemContent,
  ListItemDescription,
  ListItemFooter,
  ListItemHeader,
  ListItemIndicator,
  ListItemTitle,
} from '../../src/components/lists';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemHeader,
  ItemMedia,
  ItemTitle,
} from '../../src/shadcn/item';

describe('shadcn/item placeholder', () => {
  it.each<[string, unknown, unknown]>([
    ['Item', Item, ListItem],
    ['ItemActions', ItemActions, ListItemActions],
    ['ItemContent', ItemContent, ListItemContent],
    ['ItemDescription', ItemDescription, ListItemDescription],
    ['ItemFooter', ItemFooter, ListItemFooter],
    ['ItemHeader', ItemHeader, ListItemHeader],
    ['ItemMedia', ItemMedia, ListItemIndicator],
    ['ItemTitle', ItemTitle, ListItemTitle],
  ])('exports the owned part as the registry name %s', (_label, registryExport, ownedPart) => {
    expect(registryExport).toBe(ownedPart);
  });
});
