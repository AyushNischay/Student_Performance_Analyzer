import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const backend = process.env.BACKEND_URL;
  const proxy = backend
    ? {
        "/api": {
          target: backend,
          changeOrigin: true,
        },
      }
    : undefined;

  return {
    server: {
      host: "::",
      // No fixed port: Vite will pick an available one (starts at 5173 and increments if occupied)
      proxy,
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
