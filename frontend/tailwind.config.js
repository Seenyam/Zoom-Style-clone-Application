/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        mist: "#f6f7fb",
        ocean: "#2563eb",
        spruce: "#0f766e",
        coral: "#f97373"
      },
      boxShadow: {
        soft: "0 20px 70px rgba(17, 24, 39, 0.10)"
      }
    }
  },
  plugins: []
};
