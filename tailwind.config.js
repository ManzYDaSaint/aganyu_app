/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#059669",
          "primary-dark": "#10b981",
          secondary: "#4f46e5",
          "secondary-dark": "#6366f1",
          warning: "#d97706",
          "warning-dark": "#f59e0b",
          danger: "#e11d48",
          "danger-dark": "#f43f5e",
        },
        surface: {
          light: "#f8fafc",
          dark: "#0f172a",
          card: "#ffffff",
          "card-dark": "#1e293b",
          border: "#e2e8f0",
          "border-dark": "#334155",
        },
      },
    },
  },
  plugins: [],
};
