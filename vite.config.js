import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";

function getProxyTarget(rawUrl) {
  const value = String(rawUrl || "http://localhost:3000").trim();
  return value
    .replace(/\/+$/, "")
    .replace(/\/api(?:\/(auth|character|reference))?$/i, "");
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget = getProxyTarget(env.VITE_API_URL || env.VITE_API_URL_DEV);

  return {
    plugins: [vue(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: "modern-compiler",
        },
      },
    },
    server: {
      watch: {
        usePolling: true,
      },
      proxy: {
        "/api": proxyTarget,
      },
    },
  };
});

