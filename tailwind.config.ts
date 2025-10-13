import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/phx-react/dist/**/*.{js,ts}",
  ],
  theme: {
    extend: {
      colors: {
        indigo: {
          50: "#e7e7e7",
          100: "#d2d2d2",
          200: "#c1c1c1",
          300: "#aeaeae",
          400: "#9a9a9a",
          500: "#818181",
          600: "#606060",
          700: "#414141",
          800: "#2e2e2e",
          900: "#1a1a1a",
        },
        link: {
          500: "#6A52FA",
          600: "#4E11E2",
        },
        gray: {
          950: "#030712",
        },
        bgcl: {
          50: "#f1f1f1",
          100: "#ebebeb",
        },
      },
      fontSize: {
        xs: [
          "0.8125rem",
          {
            lineHeight: "1.125rem",
          },
        ],
      },
    },
  },
  plugins: [forms],
} satisfies Config;
