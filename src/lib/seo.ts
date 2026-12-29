import { getPost, posts, type Post } from "@/data/posts";
import { getPillar, pillars } from "@/data/pillars";
import { editPaths, getEditCategory, getEditStory, hasStory } from "@/data/edit-categories";
import { publicFileExists } from "@/lib/publicFiles";

export const SITE_URL = "https://missjoowrites.com";
export const SITE_NAME = "Miss Joo";
export const AUTHOR_NAME = "Miss Joo";
export const DEFAULT_TITLE = "Miss Joo | Essays on Life, Growth and Womanhood";
export const DEFAULT_DESCRIPTION =
  "Essays on womanhood, growth, career and building a life far from home, written from Qatar by Miss Joo (@missjooo98).";
export const DEFAULT_IMAGE = "/social-cover.png";
export const SOCIAL_PROFILES = [
  "https://www.instagram.com/missjooo98/",
  "https://www.tiktok.com/@missjooo98",
  "https://www.facebook.com/share/1JpvRLVBsj/?mibextid=wwXIfr",
  "https://linktr.ee/missjooo98",
];

export interface PageMeta {
  title: string;
  description: string;
  /** Absolute canonical URL */
  canonical: string;
  /** Absolute image URL */
  image: string;
  type: "website" | "article";
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  jsonLd: Record<string, unknown>[];
}

/** GitHub Pages serves every non-root page from a folder, so the canonical form has a trailing slash. */
export const canonicalUrl = (pathname: string) => {
  const clean = pathname.replace(/\/+$/, "");
  return clean ? `${SITE_URL}${clean}/` : `${SITE_URL}/`;
};

const absolute = (url: string) => (url.startsWith("http") ? url : `${SITE_URL}${url}`);

const person = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: AUTHOR_NAME,
  alternateName: "Miss Joo",
  url: `${SITE_URL}/about/`,
  sameAs: SOCIAL_PROFILES,
};

const publisher = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#publisher`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: { "@type": "ImageObject", url: absolute("/miss-joo-favicon.png"), width: 512, height: 512 },
};

/** Google cuts titles at about 60 characters, so the site name is added only when it still fits. */
const withSiteName = (title: string, suffix = " | Miss Joo") => (title.length + suffix.length <= 60 ? `${title}${suffix}` : title);

const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: canonicalUrl(item.path),
  })),
});

const postJsonLd = (post: Post, canonical: string, image: string) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.excerpt,
  image: [image],
  datePublished: post.datePublished,
  dateModified: post.dateModified ?? post.datePublished,
  author: person,
  publisher,
  mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
  url: canonical,
  articleSection: getPillar(post.pillar)?.name,
  inLanguage: "en",
});

interface StaticPage {
  title: string;
  description: string;
  noindex?: boolean;
  /** For alias routes that duplicate another page */
  canonicalPath?: string;
  /** Social preview image, if not the default cover */
  image?: string;
}

const staticPages: Record<string, StaticPage> = {
  "/blog": {
    title: "The Journal | Miss Joo",
    description: "Every essay from Miss Joo: womanhood, psychology and self-growth, career, and life abroad in Qatar.",
  },
  "/about": {
    title: "About | Miss Joo",
    description:
      "About Miss Joo: a writer in Qatar writing essays on womanhood, psychology, career and life abroad.",
  },
  "/lifestyle": {
    title: "The Curated Edit | Miss Joo",
    description: "Beauty, cafés, travel and fashion: the places, pieces and rituals Miss Joo returns to.",
  },
  "/shared-experiences": {
    title: "The Curated Edit | Miss Joo",
    description: "Beauty, cafés, travel and fashion: the places, pieces and rituals Miss Joo returns to.",
    canonicalPath: "/lifestyle",
  },
  "/downloads": {
    title: "Notes on Becoming: Free Monthly Journals | Miss Joo",
    description: "Free monthly reflection journals from Miss Joo for slowing down, letting go and returning to yourself.",
  },
  "/contact": {
    title: "Contact | Miss Joo",
    description: "Get in touch with Miss Joo for questions, collaborations or a kind word.",
  },
  "/work-with-me": {
    title: "Work With Me | Miss Joo",
    description:
      "Editorial collaborations, UGC and brand partnerships with Miss Joo, a writer and creator based in Qatar.",
  },
  "/the-suitcase": {
    title: "The Suitcase | Miss Joo",
    description: "An interactive reflection on living abroad. Unpack the suitcase and discover what you still carry.",
    image: "/images/the-suitcase-og.png",
  },
  // Shared postcards: each link differs only by its query string, so kept out of search
  "/postcard": {
    title: "A postcard from Doha | Miss Joo",
    description: "Someone far away is thinking of you. Open your postcard from Doha.",
    image: "/assets/postcard-front.jpg",
    noindex: true,
  },
  "/privacy-policy": {
    title: "Privacy Policy | Miss Joo",
    description: "How Miss Joo collects, uses and protects information on missjoowrites.com.",
  },
  "/terms": {
    title: "Terms of Use | Miss Joo",
    description: "The terms of use for missjoowrites.com, the personal essay blog by Miss Joo: using and sharing its essays, downloads and other content.",
  },
};

export const NOT_FOUND_META: PageMeta = {
  title: "Page not found | Miss Joo",
  description: DEFAULT_DESCRIPTION,
  canonical: `${SITE_URL}/`,
  image: absolute(DEFAULT_IMAGE),
  type: "website",
  noindex: true,
  jsonLd: [],
};

export const getPageMeta = (rawPathname: string): PageMeta => {
  const pathname = rawPathname.replace(/\/+$/, "") || "/";
  const canonical = canonicalUrl(pathname);
  const defaultImage = absolute(DEFAULT_IMAGE);

  if (pathname === "/") {
    return {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      canonical,
      image: defaultImage,
      type: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          description: DEFAULT_DESCRIPTION,
          publisher: { "@id": `${SITE_URL}/#person` },
          inLanguage: "en",
        },
        { "@context": "https://schema.org", ...person },
      ],
    };
  }

  const postMatch = pathname.match(/^\/blog\/([^/]+)$/);
  if (postMatch) {
    const post = getPost(postMatch[1]);
    if (!post) return NOT_FOUND_META;
    const ogImage = `/og/${post.slug}.jpg`;
    const image = absolute(post.image ?? (publicFileExists(ogImage) ? ogImage : DEFAULT_IMAGE));
    return {
      title: post.seoTitle ?? withSiteName(post.title),
      description: post.seoDescription ?? post.excerpt,
      canonical,
      image,
      type: "article",
      publishedTime: post.datePublished,
      modifiedTime: post.dateModified ?? post.datePublished,
      jsonLd: [
        postJsonLd(post, canonical, image),
        breadcrumbs([
          { name: "Home", path: "/" },
          ...(getPillar(post.pillar) ? [{ name: getPillar(post.pillar).name, path: `/${post.pillar}` }] : [{ name: "The Journal", path: "/blog" }]),
          { name: post.title, path: `/blog/${post.slug}` },
        ]),
      ],
    };
  }

  const pillar = getPillar(pathname.slice(1));
  if (pillar) {
    return {
      title: `${pillar.name} | Miss Joo`,
      description: pillar.description,
      canonical,
      image: defaultImage,
      type: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${pillar.name}: essays by Miss Joo`,
          description: pillar.description,
          url: canonical,
          isPartOf: { "@id": `${SITE_URL}/#website` },
        },
      ],
    };
  }

  // The Edit's category pages (/lifestyle/<category>) and story pages (/lifestyle/<category>/<story>)
  const editMatch = pathname.match(/^\/lifestyle\/([^/]+)(?:\/([^/]+))?$/);
  if (editMatch) {
    const category = getEditCategory(editMatch[1]);
    if (!category) return NOT_FOUND_META;
    if (!editMatch[2]) {
      return {
        title: `${category.name} | The Edit | Miss Joo`,
        description: `${category.intro} From The Edit by Miss Joo Writes.`,
        canonical,
        image: absolute(category.image.src),
        type: "website",
        jsonLd: [],
      };
    }
    const story = getEditStory(category, editMatch[2]);
    if (!story) return NOT_FOUND_META;
    const description = story.seoDescription ?? story.intro ?? `${story.title}, from ${category.name} in The Edit by Miss Joo.`;
    const image = absolute(publicFileExists(story.image) ? story.image : category.image.src);
    return {
      title: withSiteName(story.seoTitle?.replace(/ \| Miss Joo Writes$/, "") ?? story.title),
      description,
      canonical,
      image,
      type: hasStory(story) ? "article" : "website",
      noindex: !hasStory(story),
      publishedTime: story.datePublished,
      modifiedTime: story.datePublished,
      jsonLd: story.datePublished
        ? [
            {
              "@context": "https://schema.org",
              "@type": "Article",
              headline: story.title,
              description,
              image: [image],
              datePublished: story.datePublished,
              dateModified: story.datePublished,
              author: person,
              publisher,
              mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
              url: canonical,
              articleSection: category.name,
              inLanguage: "en",
            },
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "The Curated Edit", path: "/lifestyle" },
              { name: category.name, path: `/lifestyle/${category.slug}` },
              { name: story.title, path: `/lifestyle/${category.slug}/${story.slug}` },
            ]),
          ]
        : [],
    };
  }

  const page = staticPages[pathname];
  if (page) {
    return {
      title: page.title,
      description: page.description,
      canonical: page.canonicalPath ? canonicalUrl(page.canonicalPath) : canonical,
      image: page.image ? absolute(page.image) : defaultImage,
      type: "website",
      noindex: page.noindex,
      jsonLd:
        pathname === "/about"
          ? [
              {
                "@context": "https://schema.org",
                "@type": "ProfilePage",
                url: canonical,
                mainEntity: {
                  ...person,
                  description:
                    "Writer based in Qatar, writing essays on womanhood, psychology and self-growth, career, and life abroad.",
                },
              },
            ]
          : [],
    };
  }

  return NOT_FOUND_META;
};

/** Every route that should be prerendered and listed in the sitemap. */
export const getSitemapRoutes = () => {
  // Listing pages change when a post changes or when the site's structure does (SITE_PAGES_UPDATED)
  const latest = (list: Post[]) =>
    [...list.map((p) => p.dateModified ?? p.datePublished), SITE_PAGES_UPDATED].sort().at(-1);
  const newest = latest(posts);

  return [
    { path: "/", lastmod: newest },
    { path: "/blog", lastmod: newest },
    ...pillars.map((pillar) => ({
      path: `/${pillar.slug}`,
      lastmod: latest(posts.filter((p) => p.pillar === pillar.slug)),
    })),
    ...Object.keys(staticPages)
      .filter((path) => path !== "/blog" && !staticPages[path].canonicalPath && !staticPages[path].noindex)
      .map((path) => ({ path, lastmod: SITE_PAGES_UPDATED })),
    ...posts.map((post) => ({
      path: `/blog/${post.slug}`,
      lastmod: post.dateModified ?? post.datePublished,
    })),
    ...editPaths()
      .filter((page) => page.indexable)
      .map((page) => ({ path: page.path, lastmod: page.lastmod ?? SITE_PAGES_UPDATED })),
  ];
};

/** Update when the static pages (about, contact, legal...) change. */
export const SITE_PAGES_UPDATED = "2026-11-25";

/** Old post URLs that now live elsewhere. GitHub Pages has no server redirects, so each gets a redirect page. */
export const getRedirects = () =>
  posts.flatMap((post) =>
    (post.previousSlugs ?? []).map((slug) => ({ from: `/blog/${slug}`, to: canonicalUrl(`/blog/${post.slug}`) })),
  );

/** Routes rendered at build time, including aliases that are not in the sitemap. */
export const getPrerenderRoutes = () => [
  ...getSitemapRoutes().map((route) => route.path),
  ...Object.keys(staticPages).filter((path) => staticPages[path].canonicalPath || staticPages[path].noindex),
  // The Edit's "Story coming soon" pages: built so their links work, but kept out of the sitemap
  ...editPaths()
    .filter((page) => !page.indexable)
    .map((page) => page.path),
];

const escapeAttr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Per-page head tags. Each carries data-seo so the client can swap them on navigation. */
export const renderHeadTags = (meta: PageMeta) => {
  const tag = (attr: "name" | "property", key: string, value: string) =>
    `<meta ${attr}="${key}" content="${escapeAttr(value)}" data-seo>`;

  return [
    `<title data-seo>${escapeAttr(meta.title)}</title>`,
    tag("name", "description", meta.description),
    meta.noindex ? tag("name", "robots", "noindex, follow") : "",
    `<link rel="canonical" href="${escapeAttr(meta.canonical)}" data-seo>`,
    `<link rel="alternate" type="application/rss+xml" title="Miss Joo: new essays" href="${SITE_URL}/feed.xml" data-seo>`,
    tag("property", "og:type", meta.type),
    tag("property", "og:site_name", SITE_NAME),
    tag("property", "og:title", meta.title),
    tag("property", "og:description", meta.description),
    tag("property", "og:url", meta.canonical),
    tag("property", "og:image", meta.image),
    meta.image.endsWith(DEFAULT_IMAGE) || meta.image.includes("/og/") ? tag("property", "og:image:width", "1200") : "",
    meta.image.endsWith(DEFAULT_IMAGE) || meta.image.includes("/og/") ? tag("property", "og:image:height", "630") : "",
    tag("property", "og:locale", "en_US"),
    meta.publishedTime ? tag("property", "article:published_time", meta.publishedTime) : "",
    meta.modifiedTime ? tag("property", "article:modified_time", meta.modifiedTime) : "",
    meta.type === "article" ? tag("property", "article:author", AUTHOR_NAME) : "",
    tag("name", "twitter:card", "summary_large_image"),
    tag("name", "twitter:title", meta.title),
    tag("name", "twitter:description", meta.description),
    tag("name", "twitter:image", meta.image),
    ...meta.jsonLd.map(
      (data) =>
        `<script type="application/ld+json" data-seo>${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`,
    ),
  ]
    .filter(Boolean)
    .join("\n    ");
};
