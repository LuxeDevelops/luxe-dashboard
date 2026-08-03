import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink:    "var(--ink)",
        panel:  "var(--panel)",
        raised: "var(--raised)",
        line:   "var(--line)",
        text:   "var(--text)",
        muted:  "var(--muted)",
        amber:  "var(--amber)",
        steel:  "var(--steel)",
        good:   "var(--good)",
        warn:   "var(--warn)",
        bad:    "var(--bad)",
      },
      fontFamily: {
        sans:  ["var(--font-body)", "system-ui", "sans-serif"],
        label: ["var(--font-label)", "system-ui", "sans-serif"],
        mono:  ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: { none: "0", sm: "2px", DEFAULT: "3px" },
    },
  },
  plugins: [],
};
export default config;
