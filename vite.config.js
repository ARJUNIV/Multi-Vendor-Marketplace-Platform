import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      "/api": {
        target: "https://iqraastore.vercel.app",
        changeOrigin: true,
        secure: true,

        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader(
              "Origin",
              "https://iqraastore.vercel.app"
            );

            proxyReq.setHeader(
              "Referer",
              "https://iqraastore.vercel.app/"
            );
          });
        },
      },
    },
  },
});