/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],

  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        surface: "var(--surface)",
        primary: "var(--primary)",
        primaryLight: "var(--primary-light)",
        secondary: "var(--secondary)",
        accent: "var(--accent)",
        textPrimary: "var(--text-primary)",
        textMuted: "var(--text-muted)",
        border: "var(--border)",
        success: "var(--success)",
        error: "var(--error)",
        warning: "var(--warning)",
      },

      fontFamily: {
        heading: ["System"],
        body: ["System"],
      },
      borderRadius: {
        "2xl": "20px",
      },
    },
  },
  plugins: [],
};
