/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "#57534e",
        input: "#57534e",
        ring: "#ea580c",
        background: "#1c1917",
        foreground: "#fafaf9",
        primary: {
          DEFAULT: "#ea580c",
          foreground: "#fafaf9",
        },
        secondary: {
          DEFAULT: "#78716c",
          foreground: "#fafaf9",
        },
        destructive: {
          DEFAULT: "#dc2626",
          foreground: "#fafaf9",
        },
        muted: {
          DEFAULT: "#292524",
          foreground: "#a8a29e",
        },
        accent: {
          DEFAULT: "#44403c",
          foreground: "#fafaf9",
        },
        popover: {
          DEFAULT: "#292524",
          foreground: "#fafaf9",
        },
        card: {
          DEFAULT: "#292524",
          foreground: "#fafaf9",
        },
        success: "#65a30d",
        warning: "#d97706",
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.25rem",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}