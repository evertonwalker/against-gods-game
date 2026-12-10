import { defineConfig } from "vite";

export default defineConfig({
  // Caminhos relativos: o build funciona em qualquer subpasta e dentro do Capacitor.
  base: "./",
  build: {
    chunkSizeWarningLimit: 1600,
  },
});
