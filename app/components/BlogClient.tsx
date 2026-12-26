"use client";

import { useMemo, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import TransitionLink from "./TransitionLink";
import Arrow from "./Arrow";
import PageReveal from "./PageReveal";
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

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-hidden">
      <Header activePage="blog" />

      <main className="w-full">
        <PageReveal>
        <section className="px-6 pt-[18vh] pb-12 md:px-16 md:pt-[24vh]">
          <p data-reveal="fade" className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-6">
            /Blog
          </p>
          <h1 data-reveal="up" className="font-serif text-[clamp(2.75rem,8vw,7rem)] uppercase leading-none tracking-tight">
            {lang === "id" ? "Tulisan & Catatan" : "Writing & Notes"}
          </h1>
          <p data-reveal="up" className="mt-6 max-w-xl font-mono text-xs uppercase leading-relaxed text-zinc-500 dark:text-zinc-400">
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
              className="w-full sm:max-w-sm border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2.5 font-mono text-xs focus:border-black dark:focus:border-white focus:outline-none"
            />
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer ${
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

        <section className="border-t border-zinc-200 dark:border-zinc-800 px-6 py-12 md:px-16 md:py-16">
          {filtered.length === 0 ? (
            <p className="py-12 font-mono text-xs uppercase tracking-widest text-zinc-500">
              {lang === "id" ? "Belum ada artikel yang cocok." : "No matching articles found."}
            </p>
          ) : (
            <div data-reveal-group className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {filtered.map((post, idx) => (
                <TransitionLink
                  key={post.id}
                  href={`/${lang}/blog/${post.slug}`}
                  className="group block py-8 transition-colors hover:bg-white/60 dark:hover:bg-zinc-950/60"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline">
                    <div className="md:col-span-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 flex flex-wrap gap-2">
                      <span className="tabular-nums">/{String(idx + 1).padStart(2, "0")}</span>
                      <span>·</span>
                      <span>{formatDate(post.published_at)}</span>
                      <span>·</span>
                      <span>{post.reading_time}</span>
                    </div>
                    <div className="md:col-span-7 space-y-2">
                      <span className="inline-block border border-zinc-300 dark:border-zinc-700 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                        {post.category}
                      </span>
                      <h2 className="font-serif text-2xl md:text-3xl leading-snug tracking-tight group-hover:underline underline-offset-4">
                        {lang === "id" ? post.title_id : post.title_en}
                      </h2>
                      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {lang === "id" ? post.excerpt_id : post.excerpt_en}
                      </p>
                    </div>
                    <div className="md:col-span-2 flex md:justify-end items-center font-mono text-[10px] uppercase tracking-widest text-zinc-500 group-hover:text-black dark:group-hover:text-white">
                      <Arrow size="xs" direction="right" />
                    </div>
                  </div>
                </TransitionLink>
              ))}
            </div>
          )}
        </section>
        </PageReveal>

        <Footer time={time} />
      </main>
    </div>
  );
}
