/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#faf8f3',
          dark: '#f3efe5',
          light: '#fdfcf8',
        },
        charcoal: {
          DEFAULT: '#2d2a28',
          light: '#4a4744',
          muted: '#7a7672',
        },
        purple: {
          DEFAULT: '#7c3aed',
          light: '#a78bfa',
          dark: '#6d28d9',
          lighter: '#ede9fe',
          lightest: '#f5f3ff',
        },
      },
      fontFamily: {
        heading: ['Fredoka', 'sans-serif'],
        body: ['Poppins', 'sans-serif'],
        handwritten: ['Caveat', 'cursive'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite',
        'bounce-soft': 'bounceSoft 2s ease-in-out infinite',
        'spin-slow': 'spin 2s linear infinite',
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(45, 42, 40, 0.06)',
        'soft-lg': '0 4px 16px rgba(45, 42, 40, 0.08)',
        'purple': '0 4px 14px rgba(124, 58, 237, 0.15)',
        'purple-lg': '0 8px 24px rgba(124, 58, 237, 0.2)',
      },
    },
  },
  plugins: [],
};
