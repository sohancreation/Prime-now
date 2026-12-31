import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        prime: {
          purple: "#2500D8",
          electric: "#4100FF",
          lime: "#78FF38",
          dark: "#0D0924",
          card: "#151036",
          lavender: "#F5F3FF",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        bangla: ["var(--font-bangla)", "Hind Siliguri", "Noto Sans Bengali", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 36px rgba(65, 0, 255, 0.28)",
        limeglow: "0 0 28px rgba(120, 255, 56, 0.30)",
      },
    },
  },
  plugins: [],
};

export default config;
