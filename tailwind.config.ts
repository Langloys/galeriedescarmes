import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        wall: "#F1F0EA", // mur de galerie, blanc plâtre légèrement froid
        ink: "#191A16", // encre presque noire, teinte verte très sourde
        patina: {
          DEFAULT: "#5C6B4C", // bronze oxydé / patine — clin d'œil à la sculpture
          dark: "#3F4A34",
          light: "#8A9A78",
        },
        label: "#A63A2E", // rouge cartel, utilisé avec parcimonie
        line: "#D9D6CB", // filets / séparateurs
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      letterSpacing: {
        label: "0.14em",
      },
    },
  },
  plugins: [],
};
export default config;
