"use client";

import { useMemo, useState } from "react";
import gsap from "gsap";
import Header from "./Header";
import Footer from "./Footer";
import TransitionLink from "./TransitionLink";
import Arrow from "./Arrow";
import PageReveal from "./PageReveal";
import SplitText from "./SplitText";
import { useClock } from "../lib/useClock";
import { useCurrentLang } from "../lib/useCurrentLang";
import type { BlogPostItem } from "../lib/types";

interface BlogClientProps {
  posts: BlogPostItem[];
}

export default function BlogClient({ posts }: BlogClientProps) {
  const time = useClock();
  const lang = useCurrentLang();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    posts.forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
      if (!q) return true;
      return `${p.title_en} ${p.title_id} ${p.excerpt_en} ${p.excerpt_id} ${p.tags.join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [posts, query, selectedCategory]);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const revealCurtain = (el: HTMLElement, fromTop: boolean) => {
    const layer = el.querySelector<HTMLElement>(".blog-layer");
    if (!layer) return;
    gsap.killTweensOf(layer);
    gsap.set(layer, { clipPath: fromTop ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)" });
    gsap.to(layer, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power3.out" });
  };

  const hideCurtain = (el: HTMLElement, goingTop: boolean) => {
    const layer = el.querySelector<HTMLElement>(".blog-layer");
    if (!layer) return;
    gsap.killTweensOf(layer);
    gsap.to(layer, {
      clipPath: goingTop ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)",
      duration: 0.45,
      ease: "power3.inOut",
    });
  };

  const handleBlogEnter = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const fromTop = e.clientY - rect.top < rect.height / 2;
    revealCurtain(e.currentTarget, fromTop);
  };

  const handleBlogLeave = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const goingTop = e.clientY - rect.top < rect.height / 2;
    hideCurtain(e.currentTarget, goingTop);
  };

  const handleBlogFocus = (e: React.FocusEvent<HTMLElement>) => {
    revealCurtain(e.currentTarget, false);
  };

  const handleBlogBlur = (e: React.FocusEvent<HTMLElement>) => {
    hideCurtain(e.currentTarget, true);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-hidden">
      <Header activePage="blog" />

      <main className="mx-auto w-full max-w-[1440px]">
        <PageReveal>
        <section className="px-6 pt-28 pb-12 md:px-16 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
          <div data-reveal="fade" className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              /Blog
            </span>
            <a
              href="/feed.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors underline underline-offset-4"
            >
              RSS Feed (feed.xml)
            </a>
          </div>
          <SplitText
            as="h1"
            text={lang === "id" ? "Tulisan & Catatan" : "Writing & Notes"}
            className="font-serif text-[clamp(2.75rem,8vw,7rem)] uppercase leading-none tracking-tight"
          />
          <p data-reveal="blur" className="mt-6 max-w-xl font-mono text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {lang === "id"
              ? "Catatan teknis, arsitektur web, IoT, dan refleksi belajar."
              : "Engineering notes, web architecture, IoT experiments, and learning reflections."}
          </p>

          <div data-reveal="up" className="mt-10 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === "id" ? "Cari artikel..." : "Search articles..."}
              className="w-full sm:max-w-sm border border-zinc-300 dark:border-zinc-800 bg-zinc-50 dark:bg-black px-4 py-2.5 font-mono text-xs focus:border-black dark:focus:border-white focus:outline-none"
            />
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                      : "border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-black dark:hover:border-white"
                  }`}
                >
                  {cat === "All" && lang === "id" ? "Semua" : cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div data-reveal="line" className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />
        <section className="px-6 py-12 md:px-16 md:py-16">
          {filtered.length === 0 ? (
            <p className="py-12 font-mono text-xs uppercase tracking-widest text-zinc-500">
              {lang === "id" ? "Belum ada artikel yang cocok." : "No matching articles found."}
            </p>
          ) : (
            <div data-reveal-group className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {filtered.map((post, idx) => {
                const indexLabel = `/${String(idx + 1).padStart(2, "0")}`;
                const title = lang === "id" ? post.title_id : post.title_en;
                const excerpt = lang === "id" ? post.excerpt_id : post.excerpt_en;

                return (
                  <TransitionLink
                    key={post.id}
                    href={`/${lang}/blog/${post.slug}`}
                    onMouseEnter={handleBlogEnter}
                    onMouseLeave={handleBlogLeave}
                    onFocus={handleBlogFocus}
                    onBlur={handleBlogBlur}
                    className="group relative block overflow-hidden px-2 py-8 md:px-4 md:py-10 transition-opacity active:opacity-80"
                  >
                    {/* Solid background — required so mix-blend-difference has a reference color */}
                    <div className="absolute inset-0 bg-zinc-50 dark:bg-black" />

                    {/* Hover curtain — matches WorkList (black in light mode, white in dark mode) */}
                    <div
                      className="blog-layer absolute inset-0 z-10 pointer-events-none bg-black dark:bg-white"
                      style={{ clipPath: "inset(100% 0% 0% 0%)" }}
                    />

                    {/* Foreground content inverted cleanly against the curtain */}
                    <div className="relative z-20 mix-blend-difference text-white grid grid-cols-1 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)_auto] gap-4 md:gap-8 md:items-center">
                      {/* Meta row (mobile shows arrow cleanly on the far right) */}
                      <div className="flex items-center justify-between gap-3 md:block">
                        <div className="font-mono text-[11px] uppercase tracking-widest opacity-65 flex flex-wrap gap-2">
                          <span className="tabular-nums">{indexLabel}</span>
                          <span>·</span>
                          <span>{formatDate(post.published_at)}</span>
                          <span>·</span>
                          <span>{post.reading_time}</span>
                        </div>
                        <span className="md:hidden shrink-0">
                          <Arrow size="xs" direction="right" />
                        </span>
                      </div>

                      {/* Main text */}
                      <div className="min-w-0 space-y-2">
                        <span className="inline-block border border-current/40 px-2 py-0.5 font-mono text-[11px] uppercase tracking-widest opacity-70">
                          {post.category}
                        </span>
                        <h2 className="font-serif text-2xl md:text-3xl leading-snug tracking-tight">
                          {title}
                        </h2>
                        <p className="text-sm leading-relaxed opacity-70 line-clamp-2">
                          {excerpt}
                        </p>
                      </div>

                      {/* Desktop arrow — vertically centered on far right */}
                      <div className="hidden md:flex items-center justify-end pr-1 shrink-0 transition-transform duration-300 group-hover:translate-x-1">
                        <Arrow size="sm" direction="right" />
                      </div>
                    </div>
                  </TransitionLink>
                );
              })}
            </div>
          )}
        </section>
        </PageReveal>

        <Footer time={time} />
      </main>
    </div>
  );
}
