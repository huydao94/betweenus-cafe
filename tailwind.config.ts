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
        primary: {
          DEFAULT: "#3d7a5e",
          50: "#f0f7f4",
          100: "#d9ede6",
          200: "#b4dace",
          300: "#82c0aa",
          400: "#4d9e82",
          500: "#3d7a5e",
          600: "#2d6249",
          700: "#254f3b",
          800: "#1f3f30",
          900: "#1a3328",
        },
        background: "#faf7f2",
        cream: "#faf7f2",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
