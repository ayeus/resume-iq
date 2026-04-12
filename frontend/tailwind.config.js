/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        primary: "hsl(var(--primary))",
        accent: "hsl(var(--accent))",
        border: "hsl(var(--border))",
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        ink: "#F8FAFC",
        mist: "#111118",
        clay: "#0A0A0F",
        ember: "#F59E0B",
        pine: "#10B981",
        coral: "#F43F5E",
        gold: "#F59E0B",
        muted: "#A1A1AA",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Clash Display", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 24px 80px rgba(0, 0, 0, 0.35)",
        violet: "0 0 30px rgba(124,58,237,0.35), 0 0 80px rgba(124,58,237,0.1)",
        cyan: "0 0 30px rgba(6,182,212,0.35), 0 0 80px rgba(6,182,212,0.1)",
      },
      backgroundImage: {
        glow: "radial-gradient(ellipse at 20% 20%, rgba(124,58,237,0.24), transparent 38%), radial-gradient(ellipse at 80% 8%, rgba(6,182,212,0.18), transparent 36%), linear-gradient(180deg, #0A0A0F 0%, #08080D 100%)",
        "gradient-primary": "linear-gradient(135deg, #7C3AED, #06B6D4)",
        aurora:
          "radial-gradient(ellipse at 20% 50%, rgba(124,58,237,0.25) 0%, transparent 55%), radial-gradient(ellipse at 80% 20%, rgba(6,182,212,0.2) 0%, transparent 55%), radial-gradient(ellipse at 60% 90%, rgba(16,185,129,0.15) 0%, transparent 55%)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-18px)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(124,58,237,0.3)" },
          "50%": { boxShadow: "0 0 50px rgba(124,58,237,0.7)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "spin-slow": "spin-slow 18s linear infinite",
        "pulse-glow": "pulse-glow 2.8s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
      },
    },
  },
  plugins: [],
};
