// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// kristionbivens.pages.dev is the live address; kristionbivens.dev may replace
// it via the GitHub Student Developer Pack (Name.com) once claimed.
export default defineConfig({
  site: "https://kristionbivens.pages.dev",
  output: "static",
  integrations: [sitemap(), react()],
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    inlineStylesheets: "auto",
  },
});
