/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
      colors: {
        brand: {
          50:'#f0fdf9', 100:'#ccfbee', 200:'#99f6dd', 300:'#5eead4',
          400:'#2dd4bf', 500:'#14b8a6', 600:'#0d9488', 700:'#0f766e',
          800:'#115e59', 900:'#134e4a', 950:'#042f2e',
        },
        accent: { 400:'#f472b6', 500:'#ec4899', 600:'#db2777' }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
      },
      keyframes: {
        fadeIn: { from:{opacity:0}, to:{opacity:1} },
        slideUp: { from:{opacity:0,transform:'translateY(16px)'}, to:{opacity:1,transform:'translateY(0)'} },
      }
    }
  },
  plugins: [],
}
