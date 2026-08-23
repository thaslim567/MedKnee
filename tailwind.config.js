/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        med: {
          primary: "#1A3C5E",       // Deep Medical Blue
          "primary-light": "#2E6DA4", // Steel Blue
          secondary: "#0F9B8E",     // Soft Teal
          accent: "#F5A623",        // Clinical Amber
          bg: "#F4F6F9",            // Off-White
          surface: "#FFFFFF",       // White
          text: "#1C2B3A",          // Charcoal
          "text-muted": "#6B7A8D",   // Cool Gray
          pacs: "#0D1117",          // PACS Viewer Dark
          error: "#D94F4F",         // Muted Red
          success: "#2E9C6A",       // Soft Green
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      }
    },
  },
  plugins: [],
}
