import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { TanStackRouterVite } from "@tanstack/router-vite-plugin";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), TanStackRouterVite()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src/"),

      routes: `${path.resolve(__dirname, "./src/routes/")}`,

      services: `${path.resolve(__dirname, "./src/services/")}`,

      utils: `${path.resolve(__dirname, "./src/utils/")}`,

      pages: `${path.resolve(__dirname, "./src/pages/")}`,

      // Expose theme CSS from puck-config (package does not export deep paths)
      "puck-theme-css": path.resolve(
        __dirname,
        "./node_modules/puck-config/dist/assets/index.css"
      ),
      "puck-theme-skin": path.resolve(
        __dirname,
        "./node_modules/puck-config/dist/assets/skin.css"
      ),
    },
  },
  define: { global: "window" },
});
