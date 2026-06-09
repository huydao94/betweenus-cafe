import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        yellow: {
          DEFAULT: "#FFD600",
          50: "#FFFBCC",
          100: "#FFF599",
          200: "#FFE733",
          300: "#FFD600",
          400: "#E6C000",
          500: "#CCAA00",
        },
        ink: {
          DEFAULT: "#0D0D0D",
          50: "#F5F5F5",
          100: "#E8E8E8",
          200: "#D0D0D0",
          500: "#666666",
          700: "#333333",
          900: "#0D0D0D",
        },
        cream: "#F0EFED",
        red: {
          DEFAULT: "#E63329",
          50: "#FDECEA",
          100: "#FBCFCC",
          500: "#E63329",
        },
      },
      fontFamily: {
        mono: ["'Space Mono'", "monospace"],
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
