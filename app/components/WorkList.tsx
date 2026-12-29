"use client";

import { useEffect } from "react";
import Image from "next/image";
import { isProxiedAssetUrl, resolveAssetUrl } from "../lib/assets";
import gsap from "gsap";
import { scramble } from "../lib/scramble";
import { useLoader } from "../lib/loaderContext";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import {
  GLIDING_SLAB_CLASS,
  GLIDING_SLAB_STYLE,
  useGlidingIndicator,
} from "../lib/useGlidingIndicator";
import TransitionLink from "./TransitionLink";
import type { Project } from "../lib/types";

interface WorkListProps {
  projects: Project[];
  skipEntrance?: boolean;
}

export default function WorkList({ projects, skipEntrance = false }: WorkListProps) {
  const { containerRef: listRef, indicatorRef, moveTo, hide, handleContainerBlur } =
    useGlidingIndicator<HTMLDivElement>();
  const { ready } = useLoader();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);

  // Entrance animation: sequential left to right reveal on scroll
  useEffect(() => {
    if (skipEntrance || !ready || !listRef.current) return;

    const rows = listRef.current.querySelectorAll<HTMLElement>(".work-row");
    if (rows.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        rows,
        { opacity: 0, x: -35 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          clearProps: "transform",
          scrollTrigger: {
            trigger: listRef.current,
            start: "top 85%",
            once: true,
          },
        }
      );
    }, listRef);

    return () => ctx.revert();
  }, [ready, skipEntrance, listRef]);

  const handleWorkEnter = (e: React.MouseEvent<HTMLElement>) => {
    moveTo(e.currentTarget);

    e.currentTarget.querySelectorAll<HTMLElement>(".sc-title").forEach((el) =>
      scramble(el, el.dataset.target ?? el.textContent ?? "", 0.45, true)
    );
    e.currentTarget.querySelectorAll<HTMLElement>(".sc-tech").forEach((el) =>
      scramble(el, el.dataset.target ?? el.textContent ?? "", 0.45, true)
    );
    e.currentTarget.querySelectorAll<HTMLElement>(".sc-id").forEach((el) =>
      scramble(el, el.dataset.target ?? el.textContent ?? "", 0.45, true)
    );
  };

  const handleWorkFocus = (e: React.FocusEvent<HTMLElement>) => {
    moveTo(e.currentTarget);
  };

  const rowBaseClass = (i: number) =>
    `work-row ${skipEntrance ? "opacity-100" : "opacity-0"} group relative overflow-hidden px-2 py-6 md:px-4 md:py-10 transition-opacity active:opacity-80` +
    (i !== 0 ? " border-t border-zinc-200 dark:border-zinc-800" : "");

  const rowContent = (p: Project, i: number, hasUrl: boolean) => {
    const indexLabel = i + 1 < 10 ? `0${i + 1}` : String(i + 1);
    const hasImg = Boolean(p.img?.trim());

    return (
      <>
        {/* Desktop preview image: fades/scales softly outside mix-blend-difference so colors never invert */}
        {hasImg ? (
          <div className="pointer-events-none hidden md:block md:absolute md:right-4 md:top-1/2 md:-translate-y-1/2 z-10 md:w-52 lg:w-64 xl:w-72">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/15 dark:border-black/15 opacity-0 scale-[0.97] translate-y-2 transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:scale-100 group-focus-visible:translate-y-0">
              <Image
                src={resolveAssetUrl(p.img)}
                alt={p.title}
                fill
                sizes="(min-width: 1280px) 288px, (min-width: 1024px) 256px, 208px"
                unoptimized={isProxiedAssetUrl(resolveAssetUrl(p.img))}
                className="object-cover"
              />
            </div>
          </div>
        ) : null}

        {/* MOBILE: text content */}
        <div className="relative z-10 md:hidden mix-blend-difference text-white">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
              <span className="sc-id tabular-nums" data-target={indexLabel}>
                {indexLabel}
              </span>
              {p.year && <span className="opacity-55 tabular-nums">{p.year}</span>}
            </div>
            <span className="font-mono text-[11px] uppercase tracking-widest opacity-75">
              {hasUrl ? (
                <span>{dict.work.openLinkLabel}</span>
              ) : (
                <span className="opacity-70">{dict.work.archiveLabel}</span>
              )}
            </span>
          </div>

          <h3
            className="sc-title text-2xl font-semibold uppercase tracking-tight"
            data-target={p.title}
          >
            {p.title}
          </h3>

          <p
            className="sc-tech mt-1 font-mono text-[11px] uppercase tracking-widest opacity-65"
            data-target={p.tech}
          >
            {p.tech}
          </p>
        </div>

        {/* Mobile preview image */}
        {hasImg ? (
          <div className="md:hidden relative z-10 mt-4 w-full aspect-[16/9] max-h-48 overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
            <Image
              src={resolveAssetUrl(p.img)}
              alt={p.title}
              fill
              sizes="(max-width: 767px) 100vw, 0px"
              unoptimized={isProxiedAssetUrl(resolveAssetUrl(p.img))}
              className="object-cover"
            />
          </div>
        ) : null}

        {/* DESKTOP: text content kept clear of right preview image */}
        <div
          className={`hidden relative z-10 md:grid items-center gap-6 mix-blend-difference text-white ${
            hasImg ? "md:pr-56 lg:pr-72 xl:pr-80" : ""
          } grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]`}
        >
          <div className="flex items-center gap-6 lg:gap-8 min-w-0">
            <span
              className="sc-id shrink-0 font-mono text-xs lg:text-sm tabular-nums group-hover:underline underline-offset-4"
              data-target={indexLabel}
            >
              {indexLabel}
            </span>
            <h3
              className="sc-title min-w-0 text-2xl font-semibold uppercase tracking-tight lg:text-3xl truncate"
              data-target={p.title}
            >
              {p.title}
            </h3>
          </div>

          <div className="flex items-center justify-between gap-4 min-w-0">
            <div className="min-w-0">
              <span
                className="sc-tech block font-mono text-xs lg:text-sm uppercase tracking-widest truncate"
                data-target={p.tech}
              >
                {p.tech}
              </span>
              {p.year && (
                <span className="mt-1 block font-mono text-[11px] uppercase tracking-widest opacity-55 tabular-nums">
                  {p.year}
                </span>
              )}
            </div>

            {!hasUrl && (
              <span className="shrink-0 font-mono text-[11px] uppercase tracking-widest opacity-70 group-hover:opacity-100 transition-opacity border border-current/40 px-2 py-0.5">
                {dict.work.archiveLabel}
              </span>
            )}
          </div>
        </div>
      </>
    );
  };

  if (projects.length === 0) {
    return (
      <div className="py-16 text-center font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        {dict.work.noResults}
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      onMouseLeave={hide}
      onBlur={handleContainerBlur}
      className="work-list relative isolate flex flex-col bg-zinc-50 dark:bg-black"
    >
      {/* Single gliding highlight slab (same mechanism as CommandPalette) */}
      <div
        ref={indicatorRef}
        aria-hidden="true"
        className={GLIDING_SLAB_CLASS}
        style={GLIDING_SLAB_STYLE}
      />

      {projects.map((p, i) => {
        const hasUrl = Boolean(p.url && p.url !== "#");
        const detailHref = p.slug ? `/${lang}/work/${p.slug}` : null;

        if (detailHref) {
          return (
            <TransitionLink
              key={p.id}
              href={detailHref}
              data-project-id={p.id}
              onMouseEnter={handleWorkEnter}
              onFocus={handleWorkFocus}
              className={rowBaseClass(i)}
            >
              {rowContent(p, i, hasUrl)}
            </TransitionLink>
          );
        }

        // Fallback if no slug
        if (hasUrl) {
          return (
            <a
              key={p.id}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              data-project-id={p.id}
              onMouseEnter={handleWorkEnter}
              onFocus={handleWorkFocus}
              className={rowBaseClass(i)}
            >
              {rowContent(p, i, true)}
            </a>
          );
        }

        // Projects without a URL: render as <div> (no broken link)
        return (
          <div
            key={p.id}
            data-project-id={p.id}
            onMouseEnter={handleWorkEnter}
            className={`${rowBaseClass(i)} cursor-default`}
          >
            {rowContent(p, i, false)}
          </div>
        );
      })}
    </div>
  );
}
