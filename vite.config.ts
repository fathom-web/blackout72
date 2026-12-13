import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
export default defineConfig({
  plugins: [
    react(),
    {
      name: "public-share-url",
      transformIndexHtml(html) {
        const site = process.env.SITE_URL;
        if (!site) return html;
        return html.replace(
          "https://fathom-web.github.io/blackout72/delen.jpg",
          new URL("delen.jpg", site).href,
        );
      },
    },
  ],
  base: process.env.DEPLOY_BASE || "./",
});
