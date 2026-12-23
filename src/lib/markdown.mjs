import { parse } from "node:path"
import { h } from "hastscript"
import { toString } from "mdast-util-to-string"
import { SKIP, visit } from "unist-util-visit"

// Select prose so code fences, headings and image captions stay out of previews.
export function remarkExcerpt() {
  return (tree, file) => {
    const text = tree.children
      .filter(node => node.type === "paragraph")
      .map(node =>
        toString(node, { includeImageAlt: false, includeHtml: false }),
      )
      .join(" ")
      .replace(/\s+/g, " ")
      .trim()
    const limit = 140
    const end = text.lastIndexOf(" ", limit)
    file.data.astro.frontmatter.excerpt =
      text.length > limit
        ? text.slice(0, end > 0 ? end : limit).replace(/[.,;:]+$/, "") + "…"
        : text
  }
}

// Run after Prism so the preview contains the original highlighted code.
export function rehypeCode() {
  return (tree, file) => {
    let example = 0
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName === "pre") {
        const lines = toString(node).trimEnd().split("\n").length
        if (lines > 30) {
          const id = `code-example-${++example}`
          node.properties.id = id
          parent.children[index] = h("div.collapsible-code", [
            h("input.sr-only", {
              type: "checkbox",
              id: `${id}-toggle`,
              ariaControls: id,
              ariaLabel: `Show all ${lines} lines of code example ${example}`,
            }),
            node,
            h("label", { htmlFor: `${id}-toggle` }, [
              h("span.more", "Show More ▾"),
              h("span.less", "Show Less ▴"),
            ]),
          ])
        }
        return SKIP
      }

      if (node.tagName !== "code") return
      const video = /^youtube:\s*([\w-]{11})$/.exec(toString(node))
      if (video) {
        parent.children[index] = h("iframe.youtube", {
          src: `https://www.youtube-nocookie.com/embed/${video[1]}`,
          title: `Video for ${file.data.astro.frontmatter.title}`,
          loading: "lazy",
          allowFullScreen: true,
        })
      } else {
        node.properties.className = ["language-text"]
      }
    })
  }
}

// Keep src at full resolution for the link and use srcset for the article column.
export function rehypeImages() {
  return tree => {
    visit(tree, { type: "element", tagName: "img" }, node => {
      const { src } = node.properties
      if (src.startsWith("/") || URL.canParse(src)) return
      node.properties.widths = [320, 540, 1080]
      node.properties.sizes = "(max-width: 572px) calc(100vw - 32px), 540px"
      if (src.endsWith(".gif")) return
      node.properties["data-full-size"] = ""
      // Archived image-only links used the title or filename as their label.
      node.properties.alt ||=
        node.properties.title || parse(src).name.replace(/[_-]+/g, " ")
    })
  }
}
