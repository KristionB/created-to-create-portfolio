// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// TODO(domain): kristionbivens.pages.dev is the live address; kristionbivens.dev may replace it via GitHub Student
// Developer Pack (Name.com). Until it is registered and DNS points at the
// host, this URL is a placeholder used for canonical/OG/sitemap generation.
// Update it if the final domain differs (e.g. kristionbivens.com).
export default defineConfig({
  site: "https://kristionbivens.pages.dev",
  output: "static",
  integrations: [sitemap()],
  build: {
    inlineStylesheets: "auto",
  },
});
