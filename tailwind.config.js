/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        logo: ['Kufam', 'sans-serif'],
        kulim: ['"Kulim Park"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
