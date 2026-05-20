import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shell: "#070a0d",
        panel: "#10161b",
        panel2: "#151d23",
        line: "#24313a",
        mint: "#76f7c7",
        cyan: "#66d9ff",
        text: "#f3f7f8",
        muted: "#90a1aa"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "SFMono-Regular", "Menlo", "monospace"]
      },
      borderRadius: {
        ui: "8px"
      }
    }
  },
  plugins: []
} satisfies Config;
