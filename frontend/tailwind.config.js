/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ["'DM Mono'", "monospace"],
        display: ["'Syne'", "sans-serif"],
      },
      colors: {
        bg: "#0a0a0f",
        card: "#111118",
        input: "#16161f",
        border: "#1e1e2e",
        "border-hover": "#2a2a3e",
        accent: "#7c6af7",
        "accent-dim": "rgba(124,106,247,0.12)",
        "text-primary": "#e8e8f0",
        "text-secondary": "#6e6e88",
        "text-muted": "#3a3a52",
        danger: "#f76a6a",
      },
      animation: {
        "pulse-dot": "pulse-dot 2.5s ease-in-out infinite",
        float: "float 4s ease-in-out infinite",
        "listening-pulse": "listening-pulse 1.5s ease-in-out infinite",
        bounce1: "bounce-dot 1.2s ease-in-out infinite",
        bounce2: "bounce-dot 1.2s ease-in-out 0.2s infinite",
        bounce3: "bounce-dot 1.2s ease-in-out 0.4s infinite",
        "slide-up": "slideUp 0.25s ease",
        "fade-in": "fadeIn 0.5s ease",
        expand: "expand 1.5s ease-out infinite",
      },
      keyframes: {
        "pulse-dot": {
          "0%,100%": { opacity: 1, boxShadow: "0 0 8px rgba(124,106,247,0.25)" },
          "50%": { opacity: 0.5, boxShadow: "0 0 4px rgba(124,106,247,0.25)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "listening-pulse": {
          "0%,100%": { boxShadow: "0 0 0 3px rgba(247,106,106,0.2)" },
          "50%": { boxShadow: "0 0 0 6px rgba(247,106,106,0.08)" },
        },
        "bounce-dot": {
          "0%,80%,100%": { transform: "translateY(0)", opacity: 0.4 },
          "40%": { transform: "translateY(-6px)", opacity: 1 },
        },
        slideUp: {
          from: { opacity: 0, transform: "translateY(12px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        expand: {
          from: { opacity: 0.8, transform: "scale(1)" },
          to: { opacity: 0, transform: "scale(1.5)" },
        },
      },
    },
  },
  plugins: [],
};
