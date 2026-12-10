import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: 'rgb(var(--surface) / <alpha-value>)',
        'surface-dim': 'rgb(var(--surface-dim) / <alpha-value>)',
        'surface-bright': 'rgb(var(--surface-bright) / <alpha-value>)',
        'surface-container-lowest':
          'rgb(var(--surface-container-lowest) / <alpha-value>)',
        'surface-container-low':
          'rgb(var(--surface-container-low) / <alpha-value>)',
        'surface-container': 'rgb(var(--surface-container) / <alpha-value>)',
        'surface-container-high':
          'rgb(var(--surface-container-high) / <alpha-value>)',
        'surface-container-highest':
          'rgb(var(--surface-container-highest) / <alpha-value>)',
        'on-surface': 'rgb(var(--on-surface) / <alpha-value>)',
        'on-surface-variant':
          'rgb(var(--on-surface-variant) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        'primary-container':
          'rgb(var(--primary-container) / <alpha-value>)',
        'on-primary': 'rgb(var(--on-primary) / <alpha-value>)',
        'on-primary-container':
          'rgb(var(--on-primary-container) / <alpha-value>)',
        secondary: 'rgb(var(--secondary) / <alpha-value>)',
        'secondary-container':
          'rgb(var(--secondary-container) / <alpha-value>)',
        'on-secondary': 'rgb(var(--on-secondary) / <alpha-value>)',
        'on-secondary-container':
          'rgb(var(--on-secondary-container) / <alpha-value>)',
        tertiary: 'rgb(var(--tertiary) / <alpha-value>)',
        'tertiary-container':
          'rgb(var(--tertiary-container) / <alpha-value>)',
        'on-tertiary': 'rgb(var(--on-tertiary) / <alpha-value>)',
        'on-tertiary-container':
          'rgb(var(--on-tertiary-container) / <alpha-value>)',
        error: 'rgb(var(--error) / <alpha-value>)',
        'error-container': 'rgb(var(--error-container) / <alpha-value>)',
        'on-error': 'rgb(var(--on-error) / <alpha-value>)',
        'on-error-container':
          'rgb(var(--on-error-container) / <alpha-value>)',
        outline: 'rgb(var(--outline) / <alpha-value>)',
        'outline-variant':
          'rgb(var(--outline-variant) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['3.5rem', { lineHeight: '4rem', fontWeight: '800' }],
        'display-lg-mobile': [
          '2.25rem',
          { lineHeight: '2.75rem', fontWeight: '800' },
        ],
        'headline-xl': ['2.5rem', { lineHeight: '3rem', fontWeight: '800' }],
        'headline-xl-mobile': [
          '1.75rem',
          { lineHeight: '2.25rem', fontWeight: '700' },
        ],
        'headline-lg': ['2rem', { lineHeight: '2.5rem', fontWeight: '700' }],
        'headline-md': ['1.5rem', { lineHeight: '2rem', fontWeight: '700' }],
        'headline-sm': [
          '1.25rem',
          { lineHeight: '1.75rem', fontWeight: '600' },
        ],
        'body-lg': ['1.125rem', { lineHeight: '1.75rem', fontWeight: '400' }],
        'body-md': ['1rem', { lineHeight: '1.5rem', fontWeight: '400' }],
        'body-sm': ['0.875rem', { lineHeight: '1.25rem', fontWeight: '400' }],
        'label-lg': ['1rem', { lineHeight: '1.5rem', fontWeight: '600' }],
        'label-md': [
          '0.875rem',
          { lineHeight: '1.25rem', fontWeight: '600' },
        ],
        'label-sm': ['0.75rem', { lineHeight: '1rem', fontWeight: '700' }],
        caption: ['0.75rem', { lineHeight: '1rem', fontWeight: '500' }],
      },
      spacing: {
        'margin-mobile': '1rem',
        margin: '2rem',
        'gutter-mobile': '1rem',
        gutter: '1.5rem',
        'space-xs': '0.25rem',
        'space-sm': '0.5rem',
        'space-md': '1rem',
        'space-lg': '1.5rem',
        'space-xl': '2.5rem',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        lg: '0.5rem',
        xl: '0.75rem',
      },
    },
  },
  plugins: [],
};

export default config;