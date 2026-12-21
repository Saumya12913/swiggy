/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FFF4EB',
          100: '#FFE6D1',
          200: '#FFCAA0',
          300: '#FFA966',
          400: '#FF9038',
          500: '#FC8019',
          600: '#E96B0C',
          700: '#C45306',
          800: '#9B4008',
          900: '#7D350C',
        },
        cream: '#FFF9F4',
        ink: '#202124',
        muted: '#777777',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px rgba(32, 33, 36, 0.05)',
        card: '0 8px 30px rgba(32, 33, 36, 0.06)',
        brand: '0 8px 20px rgba(252, 128, 25, 0.25)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
