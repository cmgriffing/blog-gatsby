import assert from "node:assert/strict"
import { existsSync, globSync, readFileSync } from "node:fs"
import test from "node:test"
import { parseFrontmatter } from "@astrojs/markdown-remark"
import { load } from "cheerio"
import sharp from "sharp"
import { streamingMetrics } from "../src/lib/streaming.ts"

const site = "https://chrisgriffing.com"
const read = path => readFileSync(path, "utf8")
const page = path => load(read(`dist${path}/index.html`))

function entries(collection) {
  return globSync(`src/${collection}/**/*.md`).map(file => {
    const { frontmatter, content } = parseFrontmatter(read(file))
    return {
      ...frontmatter,
      content,
      path: `/${collection}/${frontmatter.slug}`,
    }
  })
}

const posts = entries("blog").sort((a, b) => b.date.localeCompare(a.date))
const articles = [...posts, ...entries("projects")]
const paths = ["", "/streaming", ...articles.map(article => article.path)]

function assertAsset(src) {
  assert.ok(src, "Missing asset URL")
  const url = new URL(src, site)
  assert.equal(url.origin, site)
  assert.ok(existsSync(`dist${decodeURIComponent(url.pathname)}`), src)
}

function links(elements) {
  return elements.toArray().map(link => link.attribs.href)
}

test("the build publishes exactly the Markdown slugs, homepage, streaming and 404", () => {
  const expected = paths.map(path => `dist${path}/index.html`)
  expected.push("dist/404.html")
  assert.deepEqual(globSync("dist/**/*.html").sort(), expected.sort())
  const $ = load(read("dist/404.html"))
  assert.equal($("main h1").text(), "NOT FOUND")
  assert.equal($("header a").attr("href"), "/")
})

test("home shows the newest five posts with dates, excerpts and thumbnails", () => {
  const $ = page("")
  assert.deepEqual(
    links($("main a")),
    posts.slice(0, 5).map(post => post.path),
  )
  $("main li").each((i, item) => {
    assert.equal($(item).find("h3").text(), posts[i].title)
    assert.equal($(item).find("time").attr("datetime"), posts[i].date)
    assert.ok($(item).find("p").text().trim().length > 0)
    assert.equal($(item).find("img").length, 1)
  })
})

test("navigation, metadata and local images resolve on every published page", () => {
  for (const path of paths) {
    const $ = page(path)
    const offset = path === "" ? 5 : 0
    const sidebar = posts.slice(offset, offset + 10).map(post => post.path)
    assert.deepEqual(links($("aside nav a")), sidebar, path)
    assert.equal(
      $('aside a[href="/streaming/"]').length,
      path === "/streaming" ? 0 : 1,
      path,
    )
    assert.equal($('aside a[href^="/projects"]').length, 0, path)
    assert.equal($('link[rel="canonical"]').attr("href"), site + (path || "/"))
    assert.ok($('meta[name="description"]').attr("content"), path)
    assert.equal($('script[data-domain="chrisgriffing.com"]').length, 1, path)
    assert.equal($("aside img").attr("alt"), "Chris Griffing")
    for (const img of $("img")) {
      assertAsset(img.attribs.src)
      assert.ok("alt" in img.attribs, path)
      for (const candidate of img.attribs.srcset?.split(", ") ?? []) {
        assertAsset(candidate.split(" ")[0])
      }
    }
  }
})

test("article HTML preserves titles, dates, inline media and social previews", () => {
  for (const { path, title, date, content, description } of articles) {
    const $ = page(path)
    assert.equal($("article > h2").text(), title, path)
    assert.equal($("time").attr("datetime"), date, path)
    assert.equal($("article > img").length, 1, path)
    assert.ok($(".content").text().trim(), path)
    assert.equal(
      $(".content img").length,
      content.match(/!\[[^\]]*\]\(/g)?.length ?? 0,
      path,
    )
    assert.equal($('meta[property="og:title"]').attr("content"), title)
    assert.equal($('meta[property="og:url"]').attr("content"), site + path)
    if (description)
      assert.equal(
        $('meta[property="og:description"]').attr("content"),
        description,
      )
    const image = $('meta[property="og:image"]').attr("content")
    assert.equal(new URL(image).origin, site)
    assert.equal($('meta[name="twitter:image"]').attr("content"), image)
    assertAsset(image)
  }
})

test("inline images open at full size without overwriting authored links", async () => {
  for (const { path, content } of posts) {
    const $ = page(path)
    const images = $(".content img")
    const gifs = content.match(/!\[[^\]]*\]\([^)]+\.gif\)/g) ?? []
    assert.equal($(".content a img").length, images.length - gifs.length, path)
    for (const img of $(".content a img")) {
      assert.ok(img.attribs.alt.trim(), `Unlabelled image link in ${path}`)
    }
    for (const image of $('.content a[target="_blank"] img')) {
      assert.equal($(image).parent().attr("href"), image.attribs.src, path)
      assert.match($(image).parent().attr("rel"), /noopener/)
    }
  }
  const $ = page("/blog/this-cellule-life")
  const src = $(".content a img").first().attr("src")
  const full = await sharp(`dist${src}`).metadata()
  const original = await sharp(
    "src/blog/images/yoel-winkler-r_Gozq2ApBU-unsplash.jpg",
  ).metadata()
  assert.equal(full.width, original.width)
  assert.equal(full.height, original.height)
})

test("Markdown keeps highlighted examples, accessible long-code controls and video embeds", () => {
  for (const { path, content } of posts) {
    const $ = page(path)
    const code = [...content.matchAll(/^```\w+\r?\n([\s\S]*?)^```/gm)]
    assert.equal($("pre").length, code.length, path)
    $("pre").each((i, pre) => {
      // Prism strips the initial blank line from two archived examples.
      const text = code[i][1]
        .trimEnd()
        .replaceAll("\r\n", "\n")
        .replace(/^\n/, "")
      assert.equal($(pre).text().trimEnd(), text, path)
      assert.ok($(pre).is('[class*="language-"]'), path)
      const wrapper = $(pre).parent(".collapsible-code")
      const long = text.split("\n").length > 30
      assert.equal(wrapper.length, Number(long), path)
      if (!long) return
      const toggle = wrapper.find('input[type="checkbox"]')
      assert.ok(toggle.attr("id"), path)
      assert.equal(toggle.attr("aria-controls"), pre.attribs.id)
      assert.equal(wrapper.find("label").attr("for"), toggle.attr("id"))
    })
    const videoIds = [...content.matchAll(/`youtube: ([\w-]+)`/g)].map(
      match => match[1],
    )
    assert.equal($("iframe").length, videoIds.length, path)
    $("iframe").each((i, frame) => {
      assert.equal(
        frame.attribs.src,
        `https://www.youtube-nocookie.com/embed/${videoIds[i]}`,
      )
      assert.equal(frame.attribs.loading, "lazy")
      assert.ok(frame.attribs.title)
    })
  }
  const $ = page("/blog/angular-i18n-icu-messages-attributes")
  assert.ok($("pre .token").length)
  assert.equal(
    $('a[href="https://github.com/angular/angular/issues/16477"] img').length,
    1,
  )
})

test("public portrait, favicon and manifest icons keep their existing paths and sizes", async () => {
  assert.deepEqual(
    readFileSync("dist/self-portrait.png"),
    readFileSync("src/images/self-portrait.png"),
  )
  const manifest = JSON.parse(read("dist/manifest.webmanifest"))
  assert.equal(manifest.icons.length, 8)
  assertAsset("/favicon.ico")
  for (const { src, sizes } of [
    ...manifest.icons,
    { src: "/favicon-32x32.png", sizes: "32x32" },
  ]) {
    const { width, height } = await sharp(`dist${src}`).metadata()
    assert.equal(`${width}x${height}`, sizes)
  }
})

test("the streaming page contains the computed values without JavaScript", () => {
  const $ = page("/streaming")
  const metrics = streamingMetrics(read("src/stream-metrics/monthly.csv"))
  assert.deepEqual(
    $("[data-duration]")
      .toArray()
      .map(el => $(el).text()),
    Object.values(metrics),
  )
  assert.ok(links($("main a")).includes("mailto:contact@chrisgriffing.com"))
})

test("monthly metrics use column names, handle multiple rows and reject incomplete exports", () => {
  const csv =
    'Note,Unique Viewers,Average Viewers,Live Views\r\n"a,b",300,1.50,100\r\nc,200,2.50,30'
  assert.deepEqual(streamingMetrics(csv), {
    monthlyViews: "130",
    averageViewers: "2.00",
    dailyUnique: "8",
  })
  assert.throws(() => streamingMetrics("Live Views\n"), /no data/)
  assert.throws(() => streamingMetrics("Live Views\n1\n"), /Average Viewers/)
  assert.throws(() => streamingMetrics("Live Views\ninvalid\n"), /Live Views/)
})

test("legacy Vercel redirects are permanent and target matching published posts", () => {
  const { redirects } = JSON.parse(read("vercel.json"))
  assert.ok(redirects.length >= 14)
  assert.equal(
    new Set(redirects.map(rule => rule.source)).size,
    redirects.length,
  )
  for (const { source, destination, permanent } of redirects) {
    const slug = source.split("/").filter(Boolean).at(-1)
    assert.equal(permanent, true, source)
    assert.equal(destination, `/blog/${slug}/`, source)
    assert.ok(existsSync(`dist${destination}index.html`), source)
  }
})
