/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        tally: {
          navy: '#0a2540',
          'navy-dark': '#061727',
          'navy-light': '#143c66',
          blue: '#0066cc',
          'blue-hover': '#0052a3',
          teal: '#005c53',
          'teal-dark': '#042f2e',
          amber: '#f59e0b',
          yellow: '#fef08a',
          bg: '#f8fafc',
          border: '#cbd5e1',
          classicHeader: '#004d40',
          classicYellow: '#fbc02d',
          classicBorder: '#00332c',
          classicRowEven: '#f1f8e9',
          classicRowOdd: '#ffffff',
        },
      },
      fontFamily: {
        mono: ['"Consolas"', '"Courier New"', 'monospace'],
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
