import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { publishedMarkup } from "./src/integrations/markdown/markup.mjs";
import { codeBlocks } from "./src/integrations/markdown/code.mjs";
import { origin } from "./src/site/brand.mjs";

export default defineConfig({
  site: origin,
  publicDir: "./static",
  vite: { server: { strictPort: true } },
  markdown: {
    syntaxHighlight: false,
    processor: satteri({ hastPlugins: [publishedMarkup, codeBlocks] }),
  },
});
