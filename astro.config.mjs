import { defineConfig } from "astro/config"
import { unified } from "@astrojs/markdown-remark"
import { remarkExcerpt, rehypeImages, rehypeCode } from "./src/lib/markdown.mjs"

export default defineConfig({
  site: "https://chrisgriffing.com",
  output: "static",
  publicDir: "./static",
  markdown: {
    processor: unified({
      smartypants: false,
      remarkPlugins: [remarkExcerpt],
      rehypePlugins: [rehypeImages, rehypeCode],
    }),
    syntaxHighlight: "prism",
  },
})
