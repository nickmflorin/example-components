import { describe, expect, it } from 'vitest';

import type { SidebarItemForm } from '../types';

import {
  sidebarItemFormHasPart,
  SidebarItemForms,
  SidebarItemOrientation,
  SidebarItemPart,
} from '../types';

const VerticalForm: SidebarItemForm = {
  orientation: SidebarItemOrientation.Vertical,
  parts: [SidebarItemPart.Icon, SidebarItemPart.Label],
};

describe('sidebarItemFormHasPart', () => {
  it.each<[string, SidebarItemForm, SidebarItemPart, boolean]>([
    [
      'the expanded form as rendering the icon',
      SidebarItemForms.Expanded,
      SidebarItemPart.Icon,
      true,
    ],
    [
      'the expanded form as rendering the label',
      SidebarItemForms.Expanded,
      SidebarItemPart.Label,
      true,
    ],
    [
      'the expanded form as rendering the description',
      SidebarItemForms.Expanded,
      SidebarItemPart.Description,
      true,
    ],
    ['a vertical form as rendering the icon', VerticalForm, SidebarItemPart.Icon, true],
    ['a vertical form as rendering the label', VerticalForm, SidebarItemPart.Label, true],
    [
      'a vertical form as omitting the description',
      VerticalForm,
      SidebarItemPart.Description,
      false,
    ],
    ['the slim form as rendering the icon', SidebarItemForms.Slim, SidebarItemPart.Icon, true],
    ['the slim form as omitting the label', SidebarItemForms.Slim, SidebarItemPart.Label, false],
    [
      'the slim form as omitting the description',
      SidebarItemForms.Slim,
      SidebarItemPart.Description,
      false,
    ],
  ])('reports %s', (_label, form, part, expected) => {
    expect(sidebarItemFormHasPart(form, part)).toBe(expected);
  });
});
