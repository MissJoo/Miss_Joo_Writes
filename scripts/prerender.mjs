// Renders every route to static HTML after `vite build`, so pages work without JavaScript
// and search engines see real content and per-page meta tags. Also writes sitemap.xml and 404.html.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, "..");
const distDir = path.join(projectRoot, "dist");
const ssrDir = path.join(projectRoot, "dist-ssr");

process.env.NODE_ENV = "production";

const { render, headFor, notFoundHead, getPrerenderRoutes, getRedirects, getSitemapRoutes, SITE_URL, LAUNCH_MS, posts, pillars } = await import(
  pathToFileURL(path.join(ssrDir, "entry-server.js")).href
);

const template = await readFile(path.join(distDir, "index.html"), "utf8");
const HEAD_MARKER = "<!--seo-head-->";
const ROOT_MARKER = '<div id="root"></div>';
if (!template.includes(HEAD_MARKER) || !template.includes(ROOT_MARKER)) {
  throw new Error("index.html is missing the <!--seo-head--> marker or the empty #root div");
}

// If this HTML is served after The Suitcase launch (before the post-launch rebuild), hide the locked bits at once
const launchScript = `<script>if(Date.now()>=${LAUNCH_MS})document.documentElement.classList.add("suitcase-open")</script>`;

const page = (head, body) =>
  template.replace(HEAD_MARKER, `${head}
    ${launchScript}`).replace(ROOT_MARKER, `<div id="root">${body}</div>`);

const outputPath = (route) =>
  route === "/" ? path.join(distDir, "index.html") : path.join(distDir, ...route.slice(1).split("/"), "index.html");

const routes = getPrerenderRoutes();
for (const route of routes) {
  const html = page(headFor(route), render(route));
  const target = outputPath(route);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, html);
}

// Old post URLs: a tiny page that points search engines (canonical) and visitors (refresh) at the new URL.
const redirects = getRedirects();
for (const { from, to } of redirects) {
  const target = outputPath(from);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(
    target,
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Redirecting…</title>
  <link rel="canonical" href="${to}" />
  <meta name="robots" content="noindex" />
  <meta http-equiv="refresh" content="0; url=${to}" />
  <script>location.replace(${JSON.stringify(to)} + location.hash);</script>
</head>
<body>
  <p>This essay has moved to <a href="${to}">${to}</a>.</p>
</body>
</html>
`,
  );
}

// GitHub Pages serves 404.html (with a 404 status) for any unknown path.
await writeFile(path.join(distDir, "404.html"), page(notFoundHead(), render("/__not-found__")));

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${getSitemapRoutes()
  .map(({ path: route, lastmod }) => {
    const loc = route === "/" ? `${SITE_URL}/` : `${SITE_URL}${route}/`;
    return `  <url>\n    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}\n  </url>`;
  })
  .join("\n")}
</urlset>
`;
await writeFile(path.join(distDir, "sitemap.xml"), sitemap);

// RSS feed of the latest essays, for feed readers and AI search tools
const xml = (text = "") => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const essayUrl = (post) => `${SITE_URL}/blog/${post.slug}/`;
const feedItems = [...posts]
  .sort((a, b) => b.datePublished.localeCompare(a.datePublished))
  .slice(0, 30)
  .map(
    (post) => `    <item>
      <title>${xml(post.title)}</title>
      <link>${essayUrl(post)}</link>
      <guid isPermaLink="true">${essayUrl(post)}</guid>
      <pubDate>${new Date(`${post.datePublished}T08:00:00+03:00`).toUTCString()}</pubDate>
      <description>${xml(post.excerpt)}</description>
    </item>`,
  )
  .join("\n");
await writeFile(
  path.join(distDir, "feed.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Miss Joo Writes</title>
    <link>${SITE_URL}/</link>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Personal essays on womanhood, psychology and growth, and building a life far from home in Qatar.</description>
    <language>en</language>
${feedItems}
  </channel>
</rss>
`,
);

// llms.txt: a plain map of the site for AI assistants (https://llmstxt.org)
const byPillar = pillars
  .map((pillar) => {
    const list = posts.filter((post) => post.pillar === pillar.slug);
    if (!list.length) return "";
    return `## ${pillar.name}\n\n${list.map((post) => `- [${post.title}](${essayUrl(post)}): ${post.excerpt}`).join("\n")}\n`;
  })
  .filter(Boolean)
  .join("\n");
await writeFile(
  path.join(distDir, "llms.txt"),
  `# Miss Joo Writes

> Personal essays by Miss Joo, a writer based in Doha, Qatar, on womanhood, psychology and self-growth, career, love and relationships, and building a life far from home. Each essay pairs a lived experience with established psychology, and research is named in the text.

- [About Miss Joo](${SITE_URL}/about/)
- [All essays](${SITE_URL}/blog/)
- [Free monthly reflection journals](${SITE_URL}/downloads/)

${byPillar}`,
);

await rm(ssrDir, { recursive: true, force: true });

console.log(
  `Prerendered ${routes.length} routes + 404.html, ${redirects.length} redirects, sitemap with ${getSitemapRoutes().length} URLs.`,
);
