/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#e6002d', // HH.ru red with AA contrast for white text
          dark: '#c80028',
        },
        secondary: {
          DEFAULT: '#2c3e50',
          light: '#34495e',
        }
      }
    },
  },
  plugins: [],
}
