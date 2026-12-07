import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the build work on Vercel and on any sub-path.
export default defineConfig({ plugins: [react()], base: "./", build: { outDir: "dist", sourcemap: false, chunkSizeWarningLimit: 900 } });
