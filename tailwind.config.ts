import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#09090b",
        surface: "#18181b",
        border: "#27272a",
        "text-primary": "#f4f4f5",
        "text-secondary": "#a1a1aa",
        accent: "#f97316",
        "accent-hover": "#fb923c",
      },
    },
  },
  plugins: [],
};
export default config;
