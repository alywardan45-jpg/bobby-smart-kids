import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF7ED',
        sand: '#FFD9A0',
        brand: { DEFAULT: '#FF8A00', dark: '#E67700' },
        grape: '#7C3AED',
        leaf: '#16A34A',
        sky2: '#2563EB',
        berry: '#DB2777',
        ink: '#1F2430',
        badge: '#FEF3C7',
      },
      borderRadius: { '4xl': '2rem' },
      fontFamily: {
        sans: ['-ltr', 'system-ui', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
