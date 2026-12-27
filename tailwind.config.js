/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: {
        ink: '#141920',
        mist: '#E6E9EF',
        blush: '#F4EAE6',
        canvas: '#F7F8FA',
      },
    },
  },
  plugins: [],
};
