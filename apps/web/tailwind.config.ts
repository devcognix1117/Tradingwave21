import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        surface: v("surface"),
        raised: v("raised"),
        line: v("line"),
        fg: v("fg"),
        muted: v("muted"),
        subtle: v("subtle"),
        accent: v("accent"),
        accent2: v("accent-2"),
        brand: v("brand"),
        ink: v("ink"),
        cream: v("cream"),
        up: v("up"),
        down: v("down"),
        warn: v("warn"),
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-sans-ext)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Arial", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: { md: "3px", lg: "4px", xl: "4px", "2xl": "6px", "3xl": "6px" },
      fontSize: {
        "display": ["clamp(2rem, 3.6vw, 3rem)", { lineHeight: "1.04", letterSpacing: "-0.035em" }],
        "mega": ["clamp(2.9rem, 7.4vw, 7.25rem)", { lineHeight: "0.95", letterSpacing: "-0.045em" }],
      },
      boxShadow: {
        glass: "0 8px 24px -12px rgb(var(--shadow) / 0.25)",
        glow: "none",
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "pulse-dot": { "0%,100%": { opacity: "1", boxShadow: "0 0 0 0 rgb(var(--up) / 0.6)" }, "50%": { opacity: "0.7", boxShadow: "0 0 0 4px rgb(var(--up) / 0)" } },
        "fade-up": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        "border-spin": { to: { "--angle": "360deg" } },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
        marquee: "marquee var(--marquee-duration, 60s) linear infinite",
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
        "fade-up": "fade-up .5s cubic-bezier(.22,1,.36,1) both",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
