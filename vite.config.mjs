import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" makes the built asset paths relative, which is required so the app
// works both when hosted (web/PWA) and when loaded from disk inside Electron (file://).
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: { outDir: "dist" },
});
