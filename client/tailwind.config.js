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
          DEFAULT: '#ff0032', // HH.ru red
          dark: '#e6002d',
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
