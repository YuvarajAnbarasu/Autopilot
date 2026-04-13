import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#081226",
        mist: "#f4f7fb",
        teal: "#0b8b8c",
        mint: "#7be0b8",
        coral: "#ff7b6b",
        gold: "#ffcc66",
        sky: "#7cc8ff",
      },
      boxShadow: {
        panel: "0 18px 55px rgba(8, 18, 38, 0.08)",
      },
      backgroundImage: {
        grid: "radial-gradient(circle at 1px 1px, rgba(140, 162, 193, 0.2) 1px, transparent 0)",
      },
    },
  },
  plugins: [],
};

export default config;
