import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// GitHub Pages project sites are served from https://<user>.github.io/<repo>/ —
// set VITE_BASE_PATH="/<repo>/" at build time (the GitHub Actions workflow does
// this). Defaults to "/" for local dev and custom-domain / user-site deploys.
export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  server: {
    port: 5173,
  },
});
