/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0E0D0B',
        primary: '#FF6B35',
        danger: '#FF453A',
        surface: '#1A1917',
        surfaceLight: '#2A2927'
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        condensed: ['Barlow Condensed', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } }
      },
      animation: {
        fadeUp: 'fadeUp .3s cubic-bezier(.4,0,.2,1) both'
      }
    },
  },
  plugins: [],
}
