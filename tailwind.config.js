/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#7B6EF6',
          dark: '#5F52D9',
          300: '#9C92F8',
          200: '#C3BDFB',
          100: '#E4E1FD',
          50: '#EFEDFE',
        },
        yellow: {
          DEFAULT: '#FFC93C',
          light: '#FFD968',
          dark: '#E0A81F',
          deep: '#B98700',
          ink: '#6B4E00',
          pill: '#FFF3D1',
        },
        mint: {
          DEFAULT: '#6BCB77',
          bright: '#3FAE55',
          ink: '#2C7A3A',
          border: '#A9E0B0',
          bg: '#EAF9EC',
          panel: '#F0FAF1',
        },
        coral: {
          DEFAULT: '#FF6B6B',
          ink: '#B23B3B',
          border: '#F3B4B4',
          bg: '#FFF1F1',
        },
        ink: '#2E2E33',
        muted: {
          1: '#8A8A93',
          2: '#9C9CA5',
          3: '#A7A7AF',
          4: '#B4B4BC',
        },
        line: {
          DEFAULT: '#ECECF1',
          soft: '#EDEDF0',
        },
        paper: '#FAFAFA',
        disabled: {
          bg: '#ECECF1',
          text: '#B7B7BF',
        },
      },
      fontFamily: {
        nunito: ['Nunito', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 12px rgba(46,46,51,.07)',
        option: '0 3px 8px rgba(46,46,51,.06)',
        'node-primary': '0 5px 14px rgba(123,110,246,.30)',
        'node-yellow': '0 5px 14px rgba(224,168,31,.30)',
        'node-locked': '0 4px 10px rgba(46,46,51,.08)',
        'cta-yellow': '0 5px 14px rgba(224,168,31,.35)',
        'cta-mint': '0 5px 14px rgba(107,203,119,.35)',
      },
    },
  },
  plugins: [],
}
