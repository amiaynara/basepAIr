import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:                '#0f1418',
        surface:           '#1b2024',
        'surface-low':     '#171c20',
        'surface-high':    '#252a2e',
        'surface-bright':  '#353a3e',
        primary:           '#b7c4ff',
        'primary-c':       '#003ec5',
        'on-primary':      '#001557',
        secondary:         '#cdbdff',
        'secondary-c':     '#5203d5',
        tertiary:          '#3cd7ff',
        'tertiary-c':      '#004e5f',
        outline:           '#8d9199',
        'outline-variant': '#434653',
        'on-surface':      '#e2e2e9',
        'on-surface-v':    '#c4c6d0',
        error:             '#ffb4ab',
        success:           '#6dd58c',
        warning:           '#ffb77c',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body:    ['Manrope', 'sans-serif'],
        label:   ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
