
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
        sans: ['var(--font-inter)', '"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-poppins)', 'var(--font-montserrat)', '"Poppins"', '"Montserrat"', 'sans-serif'],
        playball: ['var(--font-playball)', '"Playball"', 'cursive'],
      },
      colors: {
        "trip-beige": "#F5F1E8",        // Light warm beige background
        "trip-cream": "#FAF8F5",        // Light cream background
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(0, 0, 0, 0.05)",
        card: "0 10px 30px -5px rgba(0, 0, 0, 0.08)",
        float: "0 20px 40px -5px rgba(0, 0, 0, 0.1)",
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
        "3xl": "24px",
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'fade-in-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.5s ease-out both',
      },
      transitionDuration: {
        DEFAULT: '200ms',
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
          "--rounded-btn": "9999px",
        },
        "sltour-dark": {
          "primary": "hsl(197 62% 40%)",
          "primary-content": "hsl(0 0% 100%)",
          "secondary": "hsl(30 78% 58%)",
          "secondary-content": "hsl(210 24% 8%)",
          "accent": "hsl(173 50% 45%)",
          "accent-content": "hsl(0 0% 100%)",
          "neutral": "hsl(210 10% 70%)",
          "base-100": "hsl(210 18% 7%)",
          "base-200": "hsl(210 17% 13%)",
          "base-300": "hsl(210 16% 22%)",
          "base-content": "hsl(210 20% 96%)",

          "--rounded-box": "1rem",
          "--rounded-btn": "9999px",
        },
      },
    ],
  },
};

export default config;
