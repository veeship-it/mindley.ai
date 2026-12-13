import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'deep-pink': {
          DEFAULT: '#C2185B',
          hover: '#A8134E',
        },
        berry: {
          DEFAULT: '#8E174D',
          dark: '#630E35',
          light: '#A92460',
        },
        'hot-rose': {
          DEFAULT: '#E83E8C',
          soft: '#F472B6',
        },
        blush: {
          DEFAULT: '#FCE4EC',
          deep: '#F8C6D7',
        },
        'pale-rose': '#FFF3F6',
        ivory: {
          DEFAULT: '#FFFAF8',
          warm: '#FBF2F5',
          deep: '#F2E4E9',
        },
        charcoal: {
          DEFAULT: '#241A20',
          light: '#3B2C35',
        },
        mauve: {
          DEFAULT: '#987D8B',
          dark: '#6E5562',
          light: '#C4AEB9',
        },
        ink: {
          DEFAULT: '#241A20',
          muted: '#5A4651',
          subtle: '#987D8B',
        },
      },
      fontFamily: {
        serif: ['"Fraunces"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        atlas: '1.375rem',
      },
      boxShadow: {
        atlas: '0 18px 45px -20px rgba(36, 26, 32, 0.14)',
        'atlas-soft': '0 6px 24px -10px rgba(142, 23, 77, 0.1)',
        'pink-glow': '0 10px 28px -10px rgba(194, 24, 91, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;
