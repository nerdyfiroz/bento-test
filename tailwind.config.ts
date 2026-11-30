import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#252433",
        muted: "#92919f",
        violet: {
          50: "#f5f1ff",
          100: "#eee7ff",
          500: "#8b5cf6",
          600: "#7442e8",
          700: "#6335d1"
        }
      },
      boxShadow: {
        panel: "0 8px 30px rgba(34, 25, 68, 0.045)",
        soft: "0 3px 14px rgba(33, 25, 66, 0.06)"
      }
    }
  },
  plugins: []
};

export default config;
