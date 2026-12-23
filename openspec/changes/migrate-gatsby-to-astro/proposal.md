## Why

The site serves Markdown articles, projects and a small CSV-backed streaming page. Astro can publish them as static HTML without Gatsby's GraphQL layer, custom React templates and client-side hydration. The migration also gives us a way to test the legacy redirects that currently land on missing pages.

## What Changes

- Replace the Gatsby build, plugins, templates and starter documentation with an Astro static site and reproducible development and verification commands.
- Keep published Markdown, images and metrics in their current folders. Preserve the homepage, blog and project URLs, streaming page, custom 404, design and navigation.
- Preserve rich Markdown, image processing, metadata, icons, Plausible and animated streaming statistics.
- Point all 14 permanent Vercel redirects at their matching published blog URLs and check the generated output.

## Capabilities

### New Capabilities

- `static-site` covers static builds, public routes, presentation, content rendering, media, streaming metrics and redirects.

### Modified Capabilities

None.

## Impact

The package manifest, lockfile, build configuration, page code, Vercel configuration and developer documentation change. Deployments will serve `dist/`. The change leaves existing post text, project visibility and the Twitch data collection workflow intact. It does not deploy the site.
