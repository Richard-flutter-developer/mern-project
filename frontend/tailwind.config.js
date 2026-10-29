/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#111111',
          50: '#f6f6f6',
          100: '#e7e7e7',
          800: '#222222',
          900: '#111111',
          950: '#0a0a0a',
        },
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb', // Royal Blue primary
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        slate: {
          850: '#151f32',
          900: '#0f172a',
          950: '#090d16',
        },
        pastel: {
          blue: '#edf5ff',
          'blue-border': '#d8e6fd',
          amber: '#fff7ed',
          'amber-border': '#ffedd5',
          green: '#f0fdf4',
          'green-border': '#dcfce7',
          purple: '#faf5ff',
          'purple-border': '#f3e8ff',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      spacing: {
        '4.5': '1.125rem', // 18px
        '8.5': '2.125rem', // 34px
        '9.5': '2.375rem', // 38px
      },
      boxShadow: {
        'xs': '0 1px 2px 0 rgba(15, 23, 42, 0.04)',
        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.03)',
        'card-clean': '0 2px 14px -2px rgba(0, 0, 0, 0.03)',
        'card-hover': '0 8px 24px -4px rgba(0, 0, 0, 0.07)',
        'canvas': '0 25px 70px -15px rgba(0, 0, 0, 0.07)',
        'dropdown': '0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.06)',
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        'canvas': '2rem',
      },
    },
  },
  plugins: [],
}
