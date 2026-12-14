import React from 'react';

import type { Preview } from '@storybook/react-vite';

import { TooltipProvider } from '../src/components/floating/TooltipProvider';

import './preview.css';

const preview: Preview = {
  decorators: [
    (Story, context) =>
      React.createElement(
        'div',
        {
          className:
            (context.globals.theme === 'dark' ? 'dark ' : '') +
            'min-h-screen bg-background p-8 text-foreground',
        },
        React.createElement(TooltipProvider, null, React.createElement(Story)),
      ),
  ],
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        dynamicTitle: true,
        icon: 'mirror',
        items: ['light', 'dark'],
        title: 'Theme',
      },
    },
  },
  initialGlobals: { theme: 'dark' },
};

export default preview;
