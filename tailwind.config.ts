import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#f6f7f9",
        card: "#ffffff",
        line: "#e6e8eb",
        ink: "#1a1d21",
        mut: "#6b7280",
        accent: "#1f5fad",
        accent2: "#0f6e56",
      },
    },
  },
  plugins: [],
};

export default config;
