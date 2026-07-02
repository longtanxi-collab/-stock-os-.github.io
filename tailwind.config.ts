import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#16201f",
        mist: "#f5f7f4",
        line: "#dce4df",
        teal: "#0f766e",
        coral: "#c2410c",
      },
      boxShadow: {
        soft: "0 20px 45px rgba(22, 32, 31, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
