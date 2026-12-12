/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bobby: {
          orange: '#FF7A59',
          purple: '#7C3AED',
          sky: '#0EA5E9',
          mint: '#10B981',
          yellow: '#FFD166',
          cream: '#FFF8F2',
        },
      },
    },
  },
  plugins: [],
};
