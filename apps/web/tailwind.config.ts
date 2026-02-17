
import type { Config } from "tailwindcss";
import daisyui from "daisyui";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/features/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Poppins"', '"Montserrat"', 'sans-serif'],
        playball: ['"Playball"', 'cursive'],
      },
      colors: {
        "trip-beige": "#F5F1E8",        // Light warm beige background
        "trip-cream": "#FAF8F5",        // Light cream background
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(0, 0, 0, 0.05)",
      },
      borderRadius: {
        xl: "var(--rounded-box, 1rem)",
        "2xl": "1rem",
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        sltour: {
          "primary": "#0e4d64",
          "secondary": "#f4a261",
          "accent": "#2a9d8f",
          "neutral": "#212529",
          "base-100": "#f8f9fa",
          "base-200": "#ffffff",
          "base-300": "#e5e7eb",
          "base-content": "#212529",

          "--rounded-box": "1rem",
          "--rounded-btn": "0.5rem",
        },
        "sltour-dark": {
          "primary": "hsl(197 75% 30%)",
          "secondary": "hsl(30 89% 67%)",
          "accent": "hsl(173 58% 39%)",
          "neutral": "hsl(210 11% 85%)",
          "base-100": "hsl(210 11% 10%)",
          "base-200": "hsl(210 11% 15%)",
          "base-300": "hsl(210 11% 20%)",
          "base-content": "hsl(210 20% 98%)",

          "--rounded-box": "1rem",
          "--rounded-btn": "0.5rem",
        },
      },
    ],
  },
};

export default config;
