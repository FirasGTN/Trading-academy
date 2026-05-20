/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Space Grotesk", "sans-serif"],
      },
      colors: {
        brand: {
          bg: "#050A17",
          secbg: "#040b1a",
          card: "rgba(10, 20, 45, 0.55)",
          border: "rgba(112, 144, 198, 0.25)",
          muted: "#93A9C8",
          text: "#F5F8FF",
          emerald: "#22C55E",
          gold: "#D4AF37",
          softEmerald: "#62F5A2",
        },
      },
      boxShadow: {
        glow: "0 20px 60px rgba(34, 197, 94, 0.25)",
        card: "0 16px 40px rgba(2, 8, 23, 0.5)",
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at 20% 20%, rgba(34, 197, 94, 0.12), transparent 45%), radial-gradient(circle at 80% 0%, rgba(212, 175, 55, 0.12), transparent 30%), linear-gradient(130deg, #04070f 0%, #050A17 45%, #03060d 100%)",
      },
      borderRadius: {
        xl2: "1rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
