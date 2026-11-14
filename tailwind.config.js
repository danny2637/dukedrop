import { fileURLToPath } from 'node:url';

/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
export default {
  content: [fileURLToPath(new URL('./index.html', import.meta.url)), fileURLToPath(new URL('./src', import.meta.url)) + '/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        surface: v('surface'),
        surface2: v('surface2'),
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
        primary: v('primary'),
        onprimary: v('onprimary'),
        lav: v('lav'),
        gold: v('gold'),
        good: v('good'),
        danger: v('danger'),
        jmu: '#450084',
      },
      fontFamily: {
        sans: ['Nunito', 'ui-rounded', 'system-ui', 'sans-serif'],
        pixel: ['"Pixelify Sans"', 'Nunito', 'monospace'],
        display: ['Fredoka', 'Nunito', 'sans-serif'],
      },
      borderRadius: { '2xl': '1.25rem', '3xl': '1.75rem' },
      boxShadow: {
        card: '0 2px 0 rgb(var(--line)), 0 8px 24px -12px rgb(var(--shadow) / 0.35)',
        soft: '0 6px 20px -10px rgb(var(--shadow) / 0.45)',
      },
      keyframes: {
        pageIn: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
        dropIn: { from: { transform: 'translateY(-120%)' }, to: { transform: 'none' } },
        toastIn: { from: { opacity: 0, transform: 'translateY(12px) scale(.96)' }, to: { opacity: 1, transform: 'none' } },
        pop: { '0%': { transform: 'scale(.6)', opacity: 0 }, '60%': { transform: 'scale(1.08)', opacity: 1 }, '100%': { transform: 'scale(1)' } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-4px)' } },
        shimmer: { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
        twinkle: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.35 } },
      },
      animation: {
        pageIn: 'pageIn .32s ease-out backwards',
        dropIn: 'dropIn .45s cubic-bezier(.2,.9,.3,1.2) both',
        toastIn: 'toastIn .25s ease-out both',
        pop: 'pop .5s ease-out both',
        floaty: 'floaty 3s ease-in-out infinite',
        shimmer: 'shimmer 1.4s linear infinite',
        twinkle: 'twinkle 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
