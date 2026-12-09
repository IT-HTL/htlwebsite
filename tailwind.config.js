/** @type {import('tailwindcss').Config} */
/**
 * Paleta semántica vía CSS vars (`globals.css`). Modo claro/oscuro y acento coral/neon.
 * `onSurface`: overlays y bordes que se adaptan al tema.
 */
module.exports = {
  theme: {
    extend: {
      colors: {
        void: "var(--color-void)",
        night: "var(--color-night)",
        graphite: "var(--color-graphite)",
        mist: "var(--color-mist)",
        steel: "var(--color-steel)",
        frost: "var(--color-frost)",
        heading: "var(--color-heading)",
        muted: "var(--color-muted)",
        onSurface: "rgb(var(--on-surface-rgb) / <alpha-value>)",
        accent: {
          DEFAULT: "var(--accent)",
          dim: "var(--accent-dim)",
          glow: "var(--accent-glow)",
        },
        ember: "#ea580c",
        success: "#34d399",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(to right, rgb(var(--grid-line-rgb) / var(--grid-line-alpha)) 1px, transparent 1px), linear-gradient(to bottom, rgb(var(--grid-line-rgb) / var(--grid-line-alpha)) 1px, transparent 1px)",
        "glow-conic":
          "conic-gradient(from 180deg at 50% 50%, color-mix(in srgb, var(--accent) 14%, transparent), color-mix(in srgb, var(--accent-glow) 11%, transparent), color-mix(in srgb, var(--accent) 14%, transparent))",
      },
      backgroundSize: {
        grid: "48px 48px",
      },
      boxShadow: {
        glass: "var(--glass-shadow), inset 0 1px 0 var(--glass-inset)",
        "accent-glow":
          "0 0 28px rgb(var(--accent-rgb) / 0.4), 0 0 52px rgb(var(--accent-glow-rgb) / 0.12)",
      },
      fontFamily: {
        sans: ["var(--font-sora)", "system-ui", "sans-serif"],
        display: ["var(--font-sora)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      keyframes: {
        "collab-marquee": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "ec-logo-marquee": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "admin-robot-orbit": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "admin-robot-orbit-reverse": {
          "0%": { transform: "rotate(360deg)" },
          "100%": { transform: "rotate(0deg)" },
        },
        "admin-robot-scan": {
          "0%": { transform: "translateY(-120%)" },
          "100%": { transform: "translateY(320%)" },
        },
        "admin-bracket-pulse": {
          "0%, 100%": { opacity: "0.45", boxShadow: "0 0 0 0 rgb(var(--accent-rgb) / 0)" },
          "50%": {
            opacity: "1",
            boxShadow: "0 0 24px 2px rgb(var(--accent-rgb) / 0.18)",
          },
        },
      },
      animation: {
        "collab-marquee": "collab-marquee 38s linear infinite",
        "ec-logo-marquee-slow": "ec-logo-marquee 65s linear infinite",
        "ec-logo-marquee-mid": "ec-logo-marquee 52s linear infinite",
        "ec-logo-marquee-fast": "ec-logo-marquee 44s linear infinite",
        "admin-robot-orbit": "admin-robot-orbit 3s linear infinite",
        "admin-robot-orbit-reverse": "admin-robot-orbit-reverse 4.5s linear infinite",
        "admin-robot-scan": "admin-robot-scan 2.2s ease-in-out infinite",
        "admin-bracket-pulse": "admin-bracket-pulse 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
