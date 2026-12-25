/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Compass branding
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0369a1',
          600: '#0284c7',
          900: '#0c2d4f',
        },
        secondary: {
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
        },
        accent: {
          500: '#06b6d4',
          600: '#0891b2',
        },
      },
      fontFamily: {
        sans: ['system-ui', 'sans-serif'],
      },
      fontSize: {
        body: '16px',
      },
      lineHeight: {
        body: '1.6',
        heading: '1.5',
      },
    },
  },
  plugins: [],
}
