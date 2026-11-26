import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Exact Brand Colour Palette
        medical: {
          darkTeal: "#0F3D46",    // Deep Medical Teal: Headers, sidebar accents, important sections
          primaryTeal: "#14B8A6", // Primary Teal: Primary buttons, active navigation, highlights
          softMint: "#E8F7F4",    // Soft Mint: Information panels, AI processing sections
          cloudWhite: "#F5F8FA",  // Cloud White: Main application background
          slateNavy: "#243B53",   // Slate Navy: Text, headings, navigation labels
          pureWhite: "#FFFFFF",   // Pure White: Cards, forms, modal backgrounds
        },
        brand: {
          darkTeal: "#0F3D46",
          primaryTeal: "#14B8A6",
          softMint: "#E8F7F4",
          cloudWhite: "#F5F8FA",
          slateNavy: "#243B53",
          pureWhite: "#FFFFFF",
          // Backward compatibility mappings
          dark: "#0F3D46",
          navy: "#243B53",
          blue: "#3B82F6",
          teal: "#14B8A6",
          cyan: "#14B8A6",
          light: "#F5F8FA",
          mint: "#E8F7F4",
          emerald: "#10B981",
          amber: "#F59E0B",
          rose: "#EF4444",
        },
        navy: {
          50: "#f0f4f8",
          100: "#d9e2ec",
          200: "#bcccdc",
          300: "#9fb3c8",
          400: "#829ab1",
          500: "#627d98",
          600: "#486581",
          700: "#334e68",
          800: "#243B53",
          900: "#0F3D46",
          950: "#082329",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
