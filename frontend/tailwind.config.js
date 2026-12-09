module.exports = {
  content: ["./src/**/*.{js,jsx}", "./index.html"],
  theme: {
    extend: {
      colors: {
        primary: "#6366F1",
        secondary: "#8B5CF6",
        accent: "#06B6D4",
        surface: "#0F0F1A",
        card: "#1A1A2E",
        border: "#2D2D4A",
        "text-primary": "#E2E8F0",
        muted: "#94A3B8",
        error: "#EF4444",
        success: "#22C55E",
        warning: "#F59E0B",
        info: "#06B6D4",
      },
      fontFamily: { sans: ["Inter", "sans-serif"] },
      animation: {
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 1.5s infinite",
        "count-up": "countUp 1.2s ease-out forwards",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0px)" }, "50%": { transform: "translateY(-20px)" } },
        shimmer: { "0%": { backgroundPosition: "200% 0" }, "100%": { backgroundPosition: "-200% 0" } },
      },
    },
  },
  plugins: [],
};
