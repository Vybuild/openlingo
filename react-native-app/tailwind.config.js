/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Primary brand colors (Duolingo-inspired)
        primary: {
          DEFAULT: '#58CC02',
          50: '#EFFFF0',
          100: '#DFFFDB',
          200: '#BFFFB8',
          300: '#9FFF94',
          400: '#7FEF71',
          500: '#58CC02',
          600: '#4AAD00',
          700: '#3C8E00',
          800: '#2E6F00',
          900: '#205000',
        },
        // Secondary colors
        secondary: {
          DEFAULT: '#1CB0F6',
          50: '#E8F7FE',
          100: '#D1EFFD',
          200: '#A3DFFB',
          300: '#75CFF9',
          400: '#47BFF7',
          500: '#1CB0F6',
          600: '#0D8DC7',
          700: '#0A6A95',
          800: '#074763',
          900: '#032431',
        },
        // Hearts/Danger
        danger: {
          DEFAULT: '#FF4B4B',
          500: '#FF4B4B',
          600: '#E04141',
        },
        // XP/Gold
        gold: {
          DEFAULT: '#FFC800',
          500: '#FFC800',
        },
        // Backgrounds
        background: {
          DEFAULT: '#131F24',
          paper: '#1A2C32',
          elevated: '#233B43',
        },
        // Surface colors
        surface: {
          DEFAULT: '#37464F',
          light: '#4B5C66',
        },
        // Text
        text: {
          primary: '#FFFFFF',
          secondary: '#AFAFAF',
          muted: '#777777',
        },
      },
      fontFamily: {
        sans: ['System', 'sans-serif'],
        mono: ['Menlo', 'monospace'],
      },
      borderRadius: {
        'xl': '16px',
        '2xl': '24px',
        '3xl': '32px',
      },
    },
  },
  plugins: [],
}
