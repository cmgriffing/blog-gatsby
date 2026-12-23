# Chris Griffing’s blog

[Chris Griffing’s site](https://chrisgriffing.com) is built with Astro and served as static HTML. Use Node.js 24 and Yarn Classic 1.22.22. The examples use Corepack to run the version pinned in `package.json`.

## Develop locally

```sh
corepack yarn install --frozen-lockfile
corepack yarn dev
```

Open the URL printed by Astro, normally [localhost:4321](http://localhost:4321).

| Command | Purpose |
| --- | --- |
| `corepack yarn run check` | Check Astro files, TypeScript and collection schemas |
| `corepack yarn build` | Generate the static site in `dist/` |
| `corepack yarn preview` | Serve the last production build locally |
| `corepack yarn test` | Rebuild and run the Node tests against the generated site |
| `corepack yarn format` | Format site code and tests without rewriting published Markdown |

## Publish content

Add a Markdown file under `src/blog/<year>/` or `src/projects/`. The frontmatter `slug` sets the URL under `/blog/` or `/projects/` independently of the filename. Keep it unique within the collection. Files ending in `.md.bak` are excluded.

```yaml
---
title: "A new post"
date: "2026-01-01"
slug: "a-new-post"
coverImage: "../images/example.jpg"
description: "An optional summary for search results and social previews."
---
```

- Use an ISO date in quotes. The homepage shows the five newest posts, followed by ten more in the sidebar. Project pages are available by direct link.
- Use paths relative to the Markdown file for covers and inline images. Project covers typically use `./images/`.
- Use fenced code blocks with a language for Prism highlighting. Examples longer than 30 lines get a keyboard-accessible toggle. An inline code span such as `youtube: -L37U81MunM` becomes a responsive YouTube embed.
- Collection schemas live in `src/content.config.ts`. The Markdown transforms live in `src/lib/markdown.mjs`.

## Update the streaming page

Replace `src/stream-metrics/monthly.csv` with a Twitch export and rebuild. The page adds up **Live Views**, takes the mean of **Average Viewers** and divides the mean of **Unique Viewers** by 30. The metrics are present in the HTML before the browser animates them. The yearly export is retained for reference.

## Deploy

Vercel uses the Astro preset, runs `yarn build` and serves `dist/`. Files in `static/` are copied to the site root. The favicon and manifest icons are generated from `src/images/logo.png`. Production pages include Plausible analytics for `chrisgriffing.com`.

Keep permanent legacy redirects in `vercel.json`. Astro preview serves the static files locally. The tests check each configured destination against the build, and Vercel applies the HTTP redirects when deployed.
