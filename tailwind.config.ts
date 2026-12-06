import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        shield: {
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          ink: '#0F172A',
          muted: '#475569',
          primary: '#0F5132',
          accent: '#0B5ED7',
          safe: '#15803D',
          warn: '#B45309',
          danger: '#B91C1C',
        },
      },
    },
  },
  plugins: [],
};

export default config;
