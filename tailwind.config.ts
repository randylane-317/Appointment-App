import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./emails/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Amber brand palette — #D4792A base
        brand: {
          50: "#fdf6ee",
          100: "#fbecd8",
          200: "#f7d4a8",
          300: "#f2b672",
          400: "#e9943d",
          500: "#D4792A",
          600: "#bf6820",
          700: "#9e5318",
          800: "#7c3f14",
          900: "#5c2e0d",
          950: "#3a1c07",
        },
        surface: {
          DEFAULT: "#ffffff",
          muted: "#F8F5F0",
          subtle: "#f3ede6",
        },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(28,20,16,0.06), 0 1px 2px -1px rgba(28,20,16,0.04)",
        "card-hover": "0 6px 16px -2px rgba(28,20,16,0.1), 0 2px 6px -2px rgba(28,20,16,0.06)",
        "card-lg": "0 12px 24px -4px rgba(28,20,16,0.1), 0 4px 8px -4px rgba(28,20,16,0.06)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
        "pulse-subtle": "pulseSubtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
