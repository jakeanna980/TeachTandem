import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        ink: "#191B33",
        "ink-soft": "#4A4E6B",
        paper: "#F5F6FB",
        line: "#E6E8F2",
        brand: "#5B4BE6",
        "brand-dark": "#4636C9",
        gold: "#F5B400",
        unit1: "#6366F1",
        unit2: "#0EA5A4",
        unit3: "#F4708A",
      },
      boxShadow: {
        card: "0 1px 2px rgba(25,27,51,0.04), 0 8px 24px -12px rgba(25,27,51,0.12)",
        pop: "0 12px 40px -12px rgba(91,75,230,0.45)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
export default config;
