import { Link } from "@/components/SiteLink";
import { Button } from "@/components/ui/button";
import Layout from "@/components/layout/Layout";
import "@/components/home/home-burgundy.css";
import "@/styles/type-preview.css";
import ReadByMood from "@/components/ReadByMood";
import NewsletterSignup from "@/components/NewsletterSignup";
import { PostcardPopup, QuizLink } from "@/components/home/QuizAndPostcard";
import { homeSection, homeText } from "@/components/suitcase/SuitcaseTeasers";
import { posts, readingTime } from "@/data/posts";
import { moodPortrait } from "@/data/moods";
import { publicFileExists } from "@/lib/publicFiles";
import { topicLabel } from "@/data/pillars";

const blogPosts = posts;

/* Hero photo: add the file at this path in public/ and it appears; until then a framed leopard panel shows. */
const HERO_PHOTO = "/assets/home/hero-still-life.webp";

const Index = () => {
  return (
    <Layout className="hb-home">
      <div className="type-preview">
      {/* Hero Section: text left, photo right (stacked on phones) */}
      <div className="hb-dark">
        <section className="flex min-h-[80vh] items-center bg-journal-bg">
          <div className="container mx-auto grid items-center gap-10 px-6 py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-12">
            <div className="space-y-7 text-center lg:text-left">
              <span className="block text-[10px] tracking-[0.3em] uppercase text-journal-gold font-sans font-medium animate-fade-in [text-wrap:balance]">
                Essays on womanhood, healing and self-discovery
              </span>
              <h1 className="font-serif italic text-[36px] md:text-[56px] leading-[1.12] text-journal-text animate-fade-in-up tracking-tight">
                For the thoughts we never posted, but still needed to <span className="text-journal-gold">feel.</span>
              </h1>
              <p className="text-journal-text-secondary text-base md:text-lg font-sans font-light leading-relaxed max-w-xl mx-auto lg:mx-0 animate-fade-in-delay-1">
                Honest essays on how we think, love and grow, written for women who want to understand themselves a little better. Start with one entry, or pick one by how you feel today.
              </p>
              <div className="flex justify-center lg:justify-start pt-2 animate-fade-in-delay-2">
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full bg-gold text-espresso hover:bg-gold-hover hover:text-espresso border-none tracking-widest uppercase text-[11px] px-8 py-5 transition-all duration-300 shadow-sm"
                  asChild
                >
                  <Link to="/blog">Read the Journal</Link>
                </Button>
              </div>
            </div>

            <div className="hb-hero-frame mx-auto w-full max-w-xl animate-fade-in-delay-1">
              {publicFileExists(HERO_PHOTO) ? (
                <img
                  src={HERO_PHOTO}
                  alt="A burgundy personal journal on a book of reflections, beside a lit candle and deep red flowers"
                  width={1200}
                  height={900}
                  {...{ fetchpriority: "high" }}
                />
              ) : (
                <div className="hb-hero-fallback" aria-hidden="true" />
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="hb-light">
        <ReadByMood />
        {/* The Suitcase and the quiz, as one quiet line instead of a full section */}
        <div className="bg-journal-bg pb-10 md:pb-14">
        <div className="container mx-auto -mt-2 px-6 md:-mt-4 lg:px-12">
          <p className="mx-auto flex max-w-6xl flex-col gap-2 font-sans text-sm font-light text-journal-text-secondary md:flex-row md:items-center md:gap-3">
            <span>Not sure where to start?</span>
            <Link to="/the-suitcase" className="text-journal-gold underline underline-offset-4 hover:text-journal-text">
              Open The Suitcase
            </Link>
            <span aria-hidden="true" className="hidden text-journal-muted md:inline">·</span>
            <QuizLink className="text-left text-journal-gold underline underline-offset-4 hover:text-journal-text" />
          </p>
        </div>
        </div>
      </div>

      <div className="hb-light">
        {/* Latest Journal Entries Section */}
        <section className={homeSection}>
          <div className="container mx-auto px-6 lg:px-12">
            <div className="mx-auto mb-5 md:mb-8 flex max-w-6xl items-end justify-between gap-6">
              <div>
                <h2 className="text-[10px] tracking-[0.35em] uppercase text-journal-gold font-sans font-medium">Latest from the Journal</h2>
                <p className="hidden md:block mt-3 font-serif text-2xl md:text-3.5xl text-journal-text">Reflections and quiet lessons</p>
              </div>
              <Link
                to="/blog"
                className="hidden md:inline shrink-0 text-xs text-journal-gold underline underline-offset-4 hover:text-journal-text transition-colors"
              >
                View all entries →
              </Link>
            </div>

            <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3 md:gap-6">
              {blogPosts.slice(0, 3).map((post, index) => (
                <article
                  key={post.slug}
                  className={`group relative flex-col p-6 border border-journal-border bg-journal-card hover:border-journal-champagne/60 hover:-translate-y-[3px] transition-all duration-300 rounded-xl shadow-[0_2px_12px_-4px_rgba(139,106,67,0.10),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_40px_-8px_rgba(139,106,67,0.22),0_4px_16px_-4px_rgba(0,0,0,0.07)] overflow-hidden ${index === 2 ? "hidden md:flex" : "flex"}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] tracking-[0.25em] uppercase text-journal-gold">{topicLabel(post.pillar)}</span>
                      {index === 0 && (
                        <span className="rounded-full bg-journal-gold px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-journal-bg">New</span>
                      )}
                    </div>

                    <h3 className="font-serif text-xl group-hover:text-journal-gold transition-colors duration-300 text-journal-text leading-snug">
                      {/* The whole card is the link */}
                      <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
                    </h3>

                    <p className="hidden md:block text-journal-text-secondary text-sm font-light leading-relaxed line-clamp-3">
                      {post.cliffhanger || post.excerpt}
                    </p>

                    <p className="text-xs font-light text-journal-muted">
                      <time dateTime={post.datePublished}>{post.date}</time> · {readingTime(post)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="hb-dark">
        {/* The Letter, with the postcard line inside its form card */}
        <section id="the-letter" className={`${homeSection} scroll-mt-20`}>
          <div className="container mx-auto px-6 lg:px-12">
            <NewsletterSignup
              source="homepage"
              eyebrow="The Letter · Free journal"
              title="A free journal every month, and every new essay first."
              split
              className="hb-letter-box max-w-5xl"
              extra={
                <>
                  <p className="font-sans text-sm font-light text-journal-muted">Miss someone far away? Send a free postcard.</p>
                  <div className="mt-1">
                    <PostcardPopup className="text-left font-sans text-base font-light leading-snug text-journal-gold underline underline-offset-4 hover:text-journal-text transition-colors duration-300">
                      Create a postcard →
                    </PostcardPopup>
                  </div>
                </>
              }
              description={
                <>
                  <span className="md:hidden">This month's reflection journal, one letter when a new essay is ready, and a free postcard.</span>
                  <span className="hidden md:block">This month's reflection journal, free to print</span>
                  <span className="hidden md:block">One letter when a new essay is ready</span>
                  <span className="hidden md:block">Leave any time, no hard feelings</span>
                </>
              }
            />
          </div>
        </section>
      </div>

      <div className="hb-light">
        {/* About Preview Section: photo left and text right from tablets up, stacked on phones */}
        <section className="py-10 lg:py-20 bg-journal-bg-secondary border-t border-journal-border">
          <div className="container mx-auto px-6 lg:px-12">
            <div className={`max-w-5xl mx-auto grid gap-8 items-center ${publicFileExists(moodPortrait.src) ? "md:grid-cols-[295px_1fr] md:gap-14" : ""}`}>
              {publicFileExists(moodPortrait.src) && (
                <img
                  src={moodPortrait.src}
                  alt="Miss Joo"
                  width={600}
                  height={750}
                  loading="lazy"
                  decoding="async"
                  className="w-full max-w-[320px] md:max-w-none aspect-[4/5] object-cover rounded-xl border border-journal-border"
                />
              )}

              <div className="space-y-4">
                <span className="text-[10px] tracking-[0.35em] uppercase text-journal-gold font-sans font-medium block">
                  About
                </span>
                <h2 className="font-serif text-2xl md:text-3.5xl text-journal-text">Hello, I&rsquo;m Miss Joo</h2>
                {/* Gold bar down the left, as tall as the quote */}
                <blockquote className="border-l-2 border-journal-champagne pl-5 font-serif italic text-lg md:text-xl leading-relaxed text-journal-gold">
                  &ldquo;I write about what it means to be a woman who thinks and what it costs to become one.&rdquo;
                </blockquote>
                <p className="text-journal-text-secondary font-sans text-sm md:text-base font-light leading-relaxed">
                  A writer and a close observer of how women think, love and grow. Miss Joo Writes is a space built for women who want
                  more depth, more honesty, more of themselves.
                </p>
                <ul aria-label="Miss Joo in numbers" className="flex flex-wrap gap-x-10 gap-y-4 pt-2">
                  {[
                    ["28M+", "Views on my top 3 reels"],
                    ["48K+", "Readers on Instagram"],
                    ["60+", "Essays published"],
                  ].map(([value, label]) => (
                    <li key={label}>
                      <strong className="block font-serif text-3xl md:text-4xl font-normal leading-none text-journal-gold">{value}</strong>
                      <span className="mt-2 block text-[10px] tracking-[0.25em] uppercase text-journal-muted font-sans font-medium">{label}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-1">
                  <Link
                    to="/about"
                    className="inline-flex h-11 items-center rounded-full border border-journal-gold px-8 text-[11px] uppercase tracking-widest text-journal-gold hover:text-journal-text hover:border-journal-text transition-colors duration-300"
                  >
                    Read My Story
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      </div>
    </Layout>
  );
};

export default Index;
