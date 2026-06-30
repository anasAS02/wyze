/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3F32A3',
          50:  '#EEEDF9',
          100: '#D5D2F1',
          200: '#B3AEEA',
          400: '#6B60C9',
          500: '#3F32A3',
          600: '#352A8A',
          700: '#2A2271',
        },
        accent: {
          DEFAULT: '#00B259',
          light:   '#E6F8EE',
          dark:    '#007A3D',
        },
        'bg-base':   '#F3F6FC',
        'bg-card':   '#FFFFFF',
        muted:       '#6B7280',
        subtle:      '#9CA3AF',
        'border-base':     '#E5E7EB',
        'border-selected': '#3F32A3',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card:          '0 1px 4px 0 rgba(0,0,0,0.06)',
        'card-hover':  '0 4px 12px 0 rgba(0,0,0,0.10)',
        'card-sel':    '0 0 0 2px #3F32A3, 0 4px 12px 0 rgba(63,50,163,0.12)',
        review:        '0 4px 32px -4px rgba(63,50,163,0.12)',
        modal:         '0 20px 60px -8px rgba(0,0,0,0.30)',
      },
      keyframes: {
        'slide-up': {
          from: { transform: 'translateY(12px)', opacity: '0' },
          to:   { transform: 'translateY(0)',    opacity: '1' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        'scale-in': {
          from: { transform: 'scale(0.95)', opacity: '0' },
          to:   { transform: 'scale(1)',    opacity: '1' },
        },
      },
      animation: {
        'slide-up': 'slide-up 0.25s ease-out',
        'fade-in':  'fade-in  0.20s ease-out',
        'scale-in': 'scale-in 0.20s ease-out',
      },
    },
  },
  plugins: [],
}
