import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        aubergine: {
          DEFAULT: '#30243D',
          light: '#453556',
          dark: '#231A2D',
        },
        ivory: {
          DEFAULT: '#F8F5F0',
          warm: '#F2ECE3',
          deep: '#EAE2D5',
        },
        terracotta: {
          DEFAULT: '#C96E54',
          light: '#D98A73',
          dark: '#A8553D',
        },
        lilac: {
          DEFAULT: '#DCD2E8',
          soft: '#EDE8F4',
          muted: '#C3B4D6',
        },
        sage: {
          DEFAULT: '#A8B6A0',
          soft: '#DFE6DB',
          dark: '#798971',
        },
        ink: {
          DEFAULT: '#25212A',
          muted: '#57505E',
          subtle: '#766E7F',
        },
      },
      fontFamily: {
        serif: ['"Fraunces"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        atlas: '1.25rem',
      },
      boxShadow: {
        atlas: '0 10px 35px -15px rgba(48, 36, 61, 0.12)',
        'atlas-soft': '0 4px 20px -6px rgba(48, 36, 61, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
