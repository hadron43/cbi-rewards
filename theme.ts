'use client';

import { createTheme } from '@mantine/core';

export const theme = createTheme({
  primaryColor: 'gold',
  colors: {
    gold: [
      '#FFF9E6',
      '#FFF0BF',
      '#FFE699',
      '#FFD966',
      '#FFCC33',
      '#E6B800',
      '#B38F00',
      '#806600',
      '#4D3D00',
      '#332900',
    ],
  },
  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  headings: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontWeight: '700',
  },
  defaultRadius: 'lg',
  cursorType: 'pointer',
});
