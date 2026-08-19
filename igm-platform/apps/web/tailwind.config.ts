import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          950: '#0A0F1C',
          900: '#0F1729',
          800: '#16213B',
          700: '#1E2D4D',
          600: '#283A63',
          100: '#DCE3F0',
        },
        gold: {
          900: '#8A6C2E',
          700: '#B08D3E',
          600: '#C6A052',
          500: '#D4AF6A',
          400: '#E0C48C',
          100: '#F5EBD8',
        },
        neutral: {
          950: '#0D0D0D',
          800: '#25262B',
          600: '#5A5C66',
          400: '#9497A3',
          200: '#DCDEE4',
          100: '#EEF0F4',
          50: '#F8F9FB',
        },
        success: '#3D8361',
        warning: '#C99A2E',
        danger: '#B44242',
        info: '#3A6EA5',
        cream: '#FBF7F0',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        body: ['var(--font-inter)', 'sans-serif'],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(10,15,28,0.05)',
        sm: '0 2px 6px rgba(10,15,28,0.06)',
        md: '0 8px 20px rgba(10,15,28,0.08)',
        lg: '0 16px 40px rgba(10,15,28,0.12)',
        xl: '0 24px 64px rgba(10,15,28,0.18)',
        gold: '0 8px 24px rgba(212,175,106,0.28)',
      },
      spacing: {
        18: '4.5rem',
      },
    },
  },
  plugins: [],
};
export default config;
