import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("@mysten/dapp-kit") || id.includes("@mysten/sui")) return "sui";
          if (id.includes("@xyflow/react") || id.includes("@xyflow/system") || id.includes("d3-")) return "flow";
          if (id.includes("framer-motion") || id.includes("lucide-react")) return "motion";
          return undefined;
        }
      }
    }
  },
  server: {
    port: 5173
  }
});
