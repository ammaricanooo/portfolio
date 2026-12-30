"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { isProxiedAssetUrl, resolveAssetUrl } from "../lib/assets";
import gsap from "gsap";
import Header from "./Header";
import Footer from "./Footer";
import WorkList from "./WorkList";
import CopyEmailButton from "./CopyEmailButton";
import TransitionLink from "./TransitionLink";
import Arrow from "./Arrow";
import CountUp from "./CountUp";
import SplitText from "./SplitText";
import ScrambleText from "./ScrambleText";
import { useLoader } from "../lib/loaderContext";
import { useClock } from "../lib/useClock";
import { useGsapReady } from "../lib/useGsapReady";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import type { Project, ProjectStatus } from "../lib/types";

const STACK_FILTERS = [
  { key: "all", label: null, match: () => true },
  { key: "nextjs", label: "Next.js", match: (tech: string) => /next\.js/i.test(tech) },
  { key: "php", label: "Laravel / PHP", match: (tech: string) => /laravel|php/i.test(tech) },
  { key: "node", label: "Node.js", match: (tech: string) => /node\.js|express/i.test(tech) },
  { key: "go", label: "Golang", match: (tech: string) => /golang|\bgo\b/i.test(tech) },
] as const;

type FilterKey = (typeof STACK_FILTERS)[number]["key"];
type SortKey = "featured" | "newest" | "az";
type ViewMode = "list" | "grid";

interface WorkClientProps {
  projects: Project[];
  contactEmail: string;
}

function getEffectiveStatus(p: Project): ProjectStatus {
  if (p.status) return p.status;
  if (!p.url || p.url === "#") return "archive";
  if (/github\.com/i.test(p.url)) return "open_source";
  return "live";
}

export default function WorkClient({ projects, contactEmail }: WorkClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [hasInteracted, setHasInteracted] = useState(false);

  const { ready } = useLoader();
  const time = useClock();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  useGsapReady();

  const statusLabels: Record<ProjectStatus, string> = {
    live: dict.work.statusLive,
    open_source: dict.work.statusOpenSource,
    in_progress: dict.work.statusInProgress,
    archive: dict.work.statusArchive,
  };

  const overview = useMemo(() => {
    const statuses = projects.map(getEffectiveStatus);
    return {
      total: projects.length,
      live: statuses.filter((s) => s === "live").length,
      openSource: statuses.filter((s) => s === "open_source").length,
      archive: statuses.filter((s) => s === "archive").length,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const rule = STACK_FILTERS.find((f) => f.key === activeFilter) ?? STACK_FILTERS[0];
    const q = searchQuery.trim().toLowerCase();

    const list = projects.filter((p) => {
      if (!rule.match(p.tech)) return false;
      if (!q) return true;
      const haystack = `${p.title} ${p.tech} ${p.desc_en ?? ""} ${p.desc_id ?? ""} ${p.year}`.toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...list];
    if (sortBy === "newest") {
      sorted.sort((a, b) => b.year.localeCompare(a.year) || a.title.localeCompare(b.title));
    } else if (sortBy === "az") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      sorted.sort((a, b) => {
        if (Boolean(b.featured) !== Boolean(a.featured)) {
          return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        }
        return (a.order ?? 999) - (b.order ?? 999);
      });
    }
    return sorted;
  }, [activeFilter, projects, searchQuery, sortBy]);

  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      gsap.timeline()
        .fromTo(".work-hero-label", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power3.out" })
        .fromTo(".work-hero-title", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power3.out" }, "-=0.2")
        .fromTo([".work-hero-meta", ".work-counters", ".work-toolbar"], { opacity: 0 }, { opacity: 1, duration: 0.45, stagger: 0.07 }, "-=0.25");

      gsap.fromTo(".work-list-section", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power3.out", delay: 0.25 });

      gsap.fromTo(
        ".work-count-label",
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: { trigger: ".work-count", start: "top 82%", once: true },
        }
      );
      gsap.fromTo(
        ".work-count-number",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          delay: 0.1,
          scrollTrigger: { trigger: ".work-count", start: "top 82%", once: true },
        }
      );
      gsap.fromTo(
        ".work-count-desc",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          delay: 0.2,
          scrollTrigger: { trigger: ".work-count", start: "top 82%", once: true },
        }
      );

      gsap.fromTo(
        ".work-cta-heading",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: ".work-cta", start: "top 82%", once: true },
        }
      );
      gsap.fromTo(
        [".work-cta-sub", ".work-cta-button"],
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          delay: 0.15,
          stagger: 0.08,
          scrollTrigger: { trigger: ".work-cta", start: "top 82%", once: true },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [ready]);

  const getDesc = (p: Project) =>
    lang === "id" ? p.desc_id || p.desc : p.desc_en || p.desc;

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-hidden selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black"
    >
      <Header activePage="work" />

      <main className="mx-auto w-full max-w-[1440px]">
        {/* ══ HERO ════════════════════════════════════════════════════════ */}
        <section className="relative flex flex-col justify-start px-6 pt-28 pb-10 md:px-16 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
          <span className="work-hero-label opacity-0 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-6">
            <ScrambleText text={dict.work.heroLabel} playOnMount playOnHover={false} />
          </span>
          <div className="work-hero-title opacity-0">
            <SplitText
              as="h1"
              text={dict.work.heroTitle}
              className="font-serif text-[clamp(3rem,10vw,9rem)] uppercase leading-none tracking-tight"
            />
          </div>
          <div className="work-hero-meta opacity-0 mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            <span>{dict.work.heroMeta}</span>
            <span>&apos;23–&apos;26</span>
            <span className="tabular-nums">{time || "00:00 AM"} (GMT +7)</span>
          </div>

          {/* Overview Counters (ridwaanhall-com style) */}
          <div className="work-counters opacity-0 mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-zinc-200 dark:border-zinc-800 py-5">
            {[
              { label: dict.work.statsTotal, value: overview.total },
              { label: dict.work.statsLive, value: overview.live },
              { label: dict.work.statsOpenSource, value: overview.openSource },
              { label: dict.work.statsArchive, value: overview.archive },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-serif text-2xl md:text-3xl leading-none tabular-nums">
                  <CountUp value={stat.value} pad={2} />
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Search · Sort · View Toggle · Stack Filters */}
          <div className="work-toolbar opacity-0 mt-8 flex flex-col gap-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setHasInteracted(true);
                    setSearchQuery(e.target.value);
                  }}
                  placeholder={dict.work.searchPlaceholder}
                  aria-label={dict.work.searchPlaceholder}
                  className="w-full border border-zinc-300 dark:border-zinc-800 bg-zinc-50 dark:bg-black px-4 py-2.5 font-mono text-xs text-black dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setHasInteracted(true);
                    setSortBy(e.target.value as SortKey);
                  }}
                  aria-label="Sort projects"
                  className="border border-zinc-300 dark:border-zinc-800 bg-zinc-50 dark:bg-black px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-widest text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none cursor-pointer"
                >
                  <option value="featured">{dict.work.sortFeatured}</option>
                  <option value="newest">{dict.work.sortNewest}</option>
                  <option value="az">{dict.work.sortAZ}</option>
                </select>

                <div
                  className="relative isolate inline-grid grid-cols-2 overflow-hidden border border-zinc-300 bg-zinc-50 font-mono text-[11px] uppercase tracking-widest dark:border-zinc-800 dark:bg-black"
                  role="group"
                  aria-label="View mode"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-0 w-1/2 bg-black will-change-transform dark:bg-white"
                    style={{
                      transform:
                        viewMode === "grid" ? "translate3d(100%, 0, 0)" : "translate3d(0%, 0, 0)",
                      transition: "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  />
                  {(["list", "grid"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={viewMode === mode}
                      onClick={() => {
                        setHasInteracted(true);
                        setViewMode(mode);
                      }}
                      className="relative z-10 whitespace-nowrap px-3.5 py-2.5 mix-blend-difference text-white cursor-pointer focus:outline-none"
                    >
                      {mode === "list" ? dict.work.viewList : dict.work.viewGrid}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label={lang === "id" ? "Filter proyek berdasarkan teknologi" : "Filter projects by stack"}
            >
              {STACK_FILTERS.map((filter) => {
                const isSelected = activeFilter === filter.key;
                const count = projects.filter((p) => filter.match(p.tech)).length;
                const label = filter.label ?? dict.work.filterAll;

                return (
                  <button
                    key={filter.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setHasInteracted(true);
                      setActiveFilter(filter.key);
                    }}
                    className={`inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors duration-200 cursor-pointer ${
                      isSelected
                        ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                        : "border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-black hover:text-black dark:hover:border-white dark:hover:text-white"
                    }`}
                  >
                    <span>{label}</span>
                    <span className={`tabular-nums ${isSelected ? "opacity-75" : "opacity-50"}`}>
                      {String(count).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ══ WORK LIST / GRID INDEX ══════════════════════════════════════ */}
        <section className="border-t border-zinc-200 dark:border-zinc-800 px-6 md:px-16 opacity-0 work-list-section">
          {viewMode === "list" ? (
            <WorkList
              key={`${activeFilter}-${sortBy}-${searchQuery}`}
              projects={filteredProjects}
              skipEntrance={hasInteracted}
            />
          ) : filteredProjects.length === 0 ? (
            <div className="py-16 text-center font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {dict.work.noResults}
            </div>
          ) : (
            <div className="py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((p, idx) => {
                const status = getEffectiveStatus(p);
                const hasUrl = Boolean(p.url && p.url !== "#");
                const imgSrc = resolveAssetUrl(p.img);
                const hasImg = Boolean(imgSrc);
                const indexLabel = String(idx + 1).padStart(2, "0");

                const cardBody = (
                  <>
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
                      {hasImg ? (
                        <Image
                          src={imgSrc}
                          alt={p.title}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          unoptimized={isProxiedAssetUrl(imgSrc)}
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-6 text-center">
                          <span className="font-serif text-2xl uppercase tracking-tight opacity-25">
                            {p.title}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 gap-4">
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                          <span className="tabular-nums">
                            /{indexLabel} · {p.year}
                          </span>
                          <span className="border border-zinc-300 dark:border-zinc-700 px-2 py-0.5">
                            {statusLabels[status]}
                          </span>
                        </div>

                        <h3 className="font-serif text-xl uppercase leading-snug tracking-tight">
                          {p.title}
                        </h3>
                        <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          {p.tech}
                        </p>
                        <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-3">
                          {getDesc(p)}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-zinc-200/70 dark:border-zinc-800/70 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                        <span>{hasUrl ? dict.work.openLinkLabel : dict.work.archiveLabel}</span>
                        {p.featured && <span>★ Featured</span>}
                      </div>
                    </div>
                  </>
                );

                return p.slug ? (
                  <TransitionLink
                    key={p.id}
                    href={`/${lang}/work/${p.slug}`}
                    className="group flex flex-col border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black transition-colors duration-300 hover:border-black dark:hover:border-white"
                  >
                    {cardBody}
                  </TransitionLink>
                ) : hasUrl ? (
                  <a
                    key={p.id}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black transition-colors duration-300 hover:border-black dark:hover:border-white"
                  >
                    {cardBody}
                  </a>
                ) : (
                  <div
                    key={p.id}
                    className="group flex flex-col border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black"
                  >
                    {cardBody}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ══ PROJECT COUNT ═══════════════════════════════════════════════ */}
        <section className="border-t border-zinc-200 dark:border-zinc-800 px-6 py-20 md:px-16 md:py-28 work-count">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="work-count-label opacity-0 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                {dict.work.countLabel}
              </p>
              <p className="work-count-number opacity-0 font-serif text-6xl uppercase leading-none md:text-8xl tabular-nums">
                <CountUp value={filteredProjects.length} pad={2} />
              </p>
            </div>
            <div className="max-w-xs">
              <p className="work-count-desc opacity-0 font-mono text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {dict.work.countDesc}
              </p>
            </div>
          </div>
        </section>

        {/* ══ CTA ═════════════════════════════════════════════════════════ */}
        <section className="border-t border-zinc-200 dark:border-zinc-800 px-6 py-20 md:px-16 md:py-28 work-cta">
          <h2 className="work-cta-heading opacity-0 mb-4 font-serif text-4xl uppercase leading-none tracking-tight md:text-6xl">
            {dict.work.bottomCtaTitle}
          </h2>
          <p className="work-cta-sub opacity-0 mb-10 max-w-md font-mono text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {dict.work.bottomCtaSub}
          </p>
          <div className="work-cta-button opacity-0 flex flex-wrap items-center gap-6">
            <a
              href={`mailto:${contactEmail}`}
              className="group relative inline-flex items-center gap-3 justify-center whitespace-nowrap font-mono font-medium py-2 uppercase text-sm
                after:content-[''] after:pointer-events-none after:absolute after:bottom-0 after:right-0 after:left-auto
                after:h-px after:w-0 after:bg-current after:transition-[width] after:duration-500 after:ease-in-out
                hover:after:left-0 hover:after:right-auto hover:after:w-full
                focus-visible:after:left-0 focus-visible:after:right-auto focus-visible:after:w-full"
            >
              <span>
                <ScrambleText text={dict.work.bottomCtaBtn} />
              </span>
              <Arrow size="md" direction="right" />
            </a>
            <CopyEmailButton
              email={contactEmail}
              label={dict.home.copyEmail}
              copiedLabel={dict.home.emailCopied}
            />
          </div>
        </section>

        <Footer time={time} />
      </main>
    </div>
  );
}
