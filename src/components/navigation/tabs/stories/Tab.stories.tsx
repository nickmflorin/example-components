import { Bookmark, BookOpen, FileText, Sparkles } from 'lucide-react';

import type { TabDefinitions } from '../types';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Tab } from '../Tab';
import { Tabs } from '../Tabs';

const LibrarySections: TabDefinitions = [
  { count: 12, href: '#saved', icon: Bookmark, label: 'Saved', value: 'saved' },
  { count: 4, href: '#reading', icon: BookOpen, label: 'Reading', value: 'reading' },
  { count: 7, href: '#artifacts', icon: Sparkles, label: 'Artifacts', value: 'artifacts' },
  { count: 3, href: '#documents', icon: FileText, label: 'Documents', value: 'documents' },
];

const meta = { component: Tabs, title: 'navigation/Tabs' } satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sections: Story = {
  args: { 'aria-label': 'Library sections', tabs: LibrarySections },
};

export const Compact: Story = {
  args: { 'aria-label': 'Library sections', isCompact: true, tabs: LibrarySections },
};

export const Composed: Story = {
  args: {
    'aria-label': 'Library sections',
    children: (
      <>
        <Tab icon={Bookmark} label='Overview' onSelect={() => undefined} value='overview' />
        <Tab icon={BookOpen} label='Transcript' onSelect={() => undefined} value='transcript' />
      </>
    ),
    defaultValue: 'overview',
  },
};
