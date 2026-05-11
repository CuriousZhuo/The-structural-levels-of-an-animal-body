import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/The-structural-levels-of-an-animal-body/",
  plugins: [react()],
  server: {
    port: 5174,
    fs: { allow: [".."] },
  },
});
