import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  server: {
    // `npm run dev` here, with the API on :3000, so /health works from the page.
    proxy: { "/health": "http://localhost:3000", "/api": "http://localhost:3000" },
  },
});
