## ADDED Requirements

### Requirement: Static publishing and URLs
The build SHALL produce a static Astro site from the published Markdown in `src/blog` and `src/projects`. Each entry's frontmatter slug MUST determine its path within its collection.

#### Scenario: Build the current site
- **WHEN** a contributor installs from the lockfile and builds
- **THEN** the output includes the homepage, streaming page, all 38 posts, all eight project detail pages and a custom 404
- **AND** backup files and the disabled projects index stay unpublished

#### Scenario: Filename differs from slug
- **WHEN** the build loads `2024/taction.md` or the post with the double `.md.md` extension
- **THEN** the posts appear at `/blog/making-authoring-github-actions-more-type-safe` and `/blog/interface-driven-validation-and-api-documentation` respectively

### Requirement: Site layout and navigation
Pages SHALL preserve the existing responsive typography, header, blurb, footer and sidebar behavior, including the repository's current PNG portrait.

#### Scenario: Browse the homepage
- **WHEN** a reader opens the homepage
- **THEN** the five newest posts appear with linked thumbnails, titles, publication dates and excerpts in descending date order
- **AND** the sidebar links to streaming and the next ten posts

#### Scenario: Browse other pages
- **WHEN** a reader opens a post, project or the streaming page
- **THEN** the sidebar lists the ten newest posts and moves below the main content on narrow screens
- **AND** the streaming link is hidden on the streaming page and there is no projects menu

### Requirement: Article rendering
Published entries SHALL retain their titles, formatted dates, cover images, body content, local media and code examples in static HTML.

#### Scenario: Read a rich post
- **WHEN** an article contains inline images, raw HTML or a YouTube shortcode
- **THEN** local images resolve, HTML remains readable and a responsive, lazy-loaded privacy-enhanced YouTube iframe replaces each shortcode

#### Scenario: Inspect long code
- **WHEN** a reader encounters syntax-highlighted code longer than 30 lines
- **THEN** the reader can expand and collapse the preview by mouse or keyboard while short examples remain fully visible

### Requirement: Metadata and static assets
Pages SHALL include descriptive titles and descriptions, Open Graph and Twitter metadata, favicon and manifest links, and production Plausible analytics for chrisgriffing.com.

#### Scenario: Share a blog post
- **WHEN** a client reads the generated HTML
- **THEN** the post's URL and social cover are absolute production URLs and the cover exists in the build
- **AND** the publicly linked `/self-portrait.png` and manifest icons resolve

### Requirement: Streaming statistics
The streaming page SHALL preserve the Twitch, partnership and inquiry information and derive its three visible counters from the monthly CSV at build time.

#### Scenario: Display streaming metrics
- **WHEN** the page loads with the existing export
- **THEN** monthly views are 64301, mean viewers are 83.48 and rounded daily unique viewers are 872
- **AND** the totals are readable without JavaScript and animate when motion is enabled

### Requirement: Legacy redirects
All 14 existing Vercel redirects SHALL remain permanent and target their corresponding published articles.

#### Scenario: Visit an old URL
- **WHEN** a request matches a configured legacy source
- **THEN** its destination is the matching `/blog/<slug>/` path and exists in the static output
