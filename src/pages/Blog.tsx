import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import Layout from "@/components/layout/Layout";
import BlogPostCard from "@/components/blog/BlogPostCard";
import FreeJournalBox from "@/components/FreeJournalBox";
import { cn } from "@/lib/utils";
import { posts, readingTime } from "@/data/posts";
import { pillars, type PillarSlug } from "@/data/pillars";

// "All" shows every post, including Journal-only posts that have no topic
const filters: { key: PillarSlug | "all"; label: string }[] = [
  { key: "all", label: "All" },
  ...pillars.map((pillar) => ({ key: pillar.slug, label: pillar.navLabel })),
];

// Lower case, accents and punctuation removed, so "café" finds "cafe"
const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Everything a reader might search for: title, summary, quote, topic and the essay itself
const searchCache = new Map<string, string>();
const searchText = (post: (typeof posts)[number]) => {
  let text = searchCache.get(post.slug);
  if (!text) {
    const topic = pillars.find((pillar) => pillar.slug === post.pillar)?.name ?? "";
    const body = (post.content ?? []).join(" ").replace(/<!--.*?-->/g, " ");
    text = ` ${normalise([post.title, post.excerpt, post.quote ?? "", topic, body].join(" "))} `;
    searchCache.set(post.slug, text);
  }
  return text;
};

const Blog = () => {
  const [activeFilter, setActiveFilter] = useState<PillarSlug | "all">("all");

  const [query, setQuery] = useState("");

  // A link like /blog/?q=loneliness opens the Journal with that search filled in
  useEffect(() => {
    const fromLink = new URLSearchParams(window.location.search).get("q");
    if (fromLink) setQuery(fromLink);
  }, []);

  const words = normalise(query).split(" ").filter(Boolean);
  const topicPosts = activeFilter === "all" ? posts : posts.filter((post) => post.pillar === activeFilter);
  const filteredPosts = useMemo(
    () => {
      if (!words.length) return topicPosts;
      const found = topicPosts.filter((post) => words.every((word) => searchText(post).includes(word)));
      // Essays with the words in the title or summary come first, newest first within each group
      const inHeading = (post: (typeof posts)[number]) =>
        words.every((word) => ` ${normalise(`${post.title} ${post.excerpt}`)} `.includes(word));
      return [...found.filter(inHeading), ...found.filter((post) => !inHeading(post))];
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeFilter, query],
  );

  return (
    <Layout>
      {/* Header */}
      <section className="flex min-h-[calc(100svh-85px)] items-center border-b border-journal-border/30 bg-journal-bg py-12 md:min-h-[calc(100svh-5rem)] md:py-16">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <span className="text-[10px] tracking-[0.3em] uppercase text-journal-gold font-sans font-medium block">
              The Digital Sanctuary
            </span>
            <h1 className="font-serif text-3.5xl md:text-5xl leading-tight text-journal-text">
              The Journal
            </h1>
            <div className="w-12 h-px bg-journal-champagne/40 mx-auto mt-2"></div>
            <p className="text-journal-text-secondary font-sans text-sm md:text-base font-light max-w-md mx-auto leading-relaxed">
              Thoughts, reflections, healing, and the quiet moments that shape who we are.
            </p>
          </div>
        </div>
      </section>

      {/* Topic filter */}
      <div
        className="border-b border-journal-border/30 bg-journal-bg py-3 md:py-4"
      >
        <div className="container mx-auto px-6 lg:px-12">
          {/* Search */}
          <div role="search" className="relative mx-auto mb-3 max-w-xl md:mb-4">
            <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-journal-muted" />
            <label htmlFor="journal-search" className="sr-only">
              Search the Journal
            </label>
            <input
              id="journal-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the Journal…"
              autoComplete="off"
              className="h-11 w-full rounded-full border border-journal-border/60 bg-transparent pl-11 pr-11 font-sans text-sm text-journal-text placeholder:text-journal-muted focus:border-journal-gold focus:outline-none focus-visible:ring-1 focus-visible:ring-journal-gold [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-journal-muted hover:text-journal-text"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-4">
            {/* Phones: one row that scrolls sideways. Tablets and up: the topics wrap so none is hidden */}
            <div className="-mx-6 flex flex-1 flex-nowrap gap-1.5 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:gap-2 md:overflow-visible md:px-0">
              {filters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  aria-pressed={activeFilter === filter.key}
                  onClick={() => setActiveFilter(filter.key)}
                  className={cn(
                    "shrink-0 rounded-full border px-2 py-1.5 font-sans text-[9px] font-semibold uppercase tracking-[0.15em] transition-all duration-300 md:px-3 md:text-[10px] md:tracking-[0.2em]",
                    activeFilter === filter.key
                      ? "bg-journal-gold text-journal-bg border-journal-gold shadow-sm"
                      : "text-journal-muted border-journal-border/60 hover:text-journal-text hover:border-journal-gold/50 bg-transparent"
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <span aria-live="polite" className="hidden shrink-0 font-sans text-[10px] uppercase tracking-widest text-journal-muted sm:block">
              {filteredPosts.length} {filteredPosts.length === 1 ? "entry" : "entries"}
            </span>
          </div>
        </div>
      </div>

      {/* Posts Grid */}
      <section className="py-16 lg:py-24 bg-journal-bg">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-10 max-w-4xl mx-auto">
            {filteredPosts.map((post, index) => (
              <div
                key={post.slug}
                className="opacity-0 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.05}s`, animationFillMode: "forwards" }}
              >
                <BlogPostCard {...post} readingTime={readingTime(post)} />
              </div>
            ))}
          </div>

          {filteredPosts.length === 0 && (
            <div className="text-center py-20 bg-journal-card border border-journal-border max-w-md mx-auto rounded-xl">
              <p className="text-journal-text-secondary font-light text-sm">
                {words.length ? `No essays match "${query.trim()}" yet. Try another word.` : "No entries in this topic yet."}
              </p>
              {words.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveFilter("all");
                  }}
                  className="mt-4 font-sans text-[10px] uppercase tracking-widest text-journal-gold hover:underline"
                >
                  Show all essays
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Free journal sign-up */}
      <section className="pb-20 md:pb-28 bg-journal-bg">
        <div className="container mx-auto px-6 lg:px-12">
          <FreeJournalBox />
        </div>
      </section>
    </Layout>
  );
};

export default Blog;
