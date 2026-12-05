import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  root: "labs/vite",
  envDir: "../..",
  plugins: [react()],

  // Alias para simplificar las importaciones
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },

  build: { outDir: "../../dist", emptyOutDir: true },
});
