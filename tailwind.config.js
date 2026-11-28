/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        harvest: {
          50: '#F1F8E9',
          100: '#DCEDC8',
          600: '#2E7D32',
          700: '#1B5E20',
          800: '#144D19',
          900: '#0D3311',
        },
        cream: {
          50: '#FFFDF7',
          100: '#FBF7EE',
          200: '#F3EBD8',
        },
        amberwarm: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
        },
      },
      fontFamily: {
        sans: [
          '"Noto Sans Devanagari"',
          '"Plus Jakarta Sans"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
