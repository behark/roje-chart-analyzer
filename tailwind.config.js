/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          900: '#0d1117',
          800: '#161b22',
          700: '#1c2333',
          600: '#252d3a',
        },
        accent: {
          green: '#00c853',
          red: '#ff1744',
          yellow: '#ffd600',
          blue: '#2979ff',
        },
      },
    },
  },
  plugins: [],
}
