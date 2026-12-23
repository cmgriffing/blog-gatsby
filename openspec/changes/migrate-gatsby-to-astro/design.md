## Context

The site is generated from 38 posts and eight projects. A Gatsby query selects five recent posts for the homepage, a separate list for the sidebar and local images for responsive display and social sharing. Six blog filenames differ from public slugs. The streaming page derives three counters from a monthly Twitch export. The deployed portrait predates the PNG in this checkout.

## Goals / Non-Goals

Keep published URLs, content, responsive layout, sharing metadata and streaming behavior. Repair the 14 misdirected Vercel rules. Redesign, new project navigation, editing historical articles and publishing to production are outside this change.

## Decisions

- Use static Astro pages, shared layouts and CSS. No page needs per-request rendering, and only the counters require client-side scripting.
- Load the existing Markdown directories with typed content collections. Route by frontmatter slug, validate covers, and sort ISO publication dates explicitly. Filename-based routing would break existing links.
- Use Astro's image pipeline for covers, social images, inline media and the portrait. Keep the public assets under `static/` to preserve existing paths.
- Use build-time Markdown transforms for the existing video syntax, excerpts and collapsible code, preserving the Prism theme. This avoids changing archived content or adding client-side highlighting.
- Calculate metrics from CSV headers during the build. Enhance the rendered numbers with a small animation that respects reduced motion.
- Keep redirects in `vercel.json` so requests receive permanent HTTP redirects. Each existing source maps directly to its matching article.

## Risks / Trade-offs

- A missing page or draft leak could go unnoticed on the homepage. Compare generated paths to the published files and check every redirect target.
- Differences in Markdown rendering, dates and image cropping can change the reading experience. Compare representative pages at desktop and phone widths and check code, videos and local assets.
- Existing historical links inside articles may already be broken. Preserve the authored text and isolate those links from route regression checks.

## Migration Plan

Capture a baseline, replace the build and presentation, and validate a clean install, static output and preview before deployment. Vercel should use the Astro preset and `dist/`. The previous deployment can be restored if a rollout fails.

## Open Questions

None.
