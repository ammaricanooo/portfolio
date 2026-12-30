"use client";

import { useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { isProxiedAssetUrl, resolveAssetUrl } from "../lib/assets";
import gsap from "gsap";
import { scramble } from "../lib/scramble";
import { useLoader } from "../lib/loaderContext";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import { GLIDING_SLAB_CLASS } from "../lib/useGlidingIndicator";
import TransitionLink from "./TransitionLink";
import type { Project } from "../lib/types";

const SLIDE_DURATION_MS = 440;
const FADE_DURATION_MS = 280;

// Exact Newton-Raphson solver for cubic-bezier(0.22, 1, 0.36, 1)
function easeOutEditorial(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const cx = 3 * 0.22;
  const bx = 3 * (0.36 - 0.22) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * 1;
  const by = 3 * (1 - 1) - cy;
  const ay = 1 - cy - by;

  let t = x;
  for (let i = 0; i < 6; i++) {
    const curX = ((ax * t + bx) * t + cx) * t - x;
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(dx) < 1e-6) break;
    t -= curX / dx;
  }
  t = Math.min(1, Math.max(0, t));
  return ((ay * t + by) * t + cy) * t;
}

interface SlabState {
  top: number;
  height: number;
  opacity: number;
  startTop: number;
  startHeight: number;
  startOpacity: number;
  targetTop: number;
  targetHeight: number;
  targetOpacity: number;
  slideStart: number;
  fadeStart: number;
  visible: boolean;
}

interface WorkListProps {
  projects: Project[];
  skipEntrance?: boolean;
}

export default function WorkList({ projects, skipEntrance = false }: WorkListProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const activeElRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number>(0);
  const slabRef = useRef<SlabState>({
    top: 0,
    height: 0,
    opacity: 0,
    startTop: 0,
    startHeight: 0,
    startOpacity: 0,
    targetTop: 0,
    targetHeight: 0,
    targetOpacity: 0,
    slideStart: 0,
    fadeStart: 0,
    visible: false,
  });
  const { ready } = useLoader();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);

  // Paint BOTH the gliding slab and every preview image clipPath from the exact same numbers in the exact same frame
  const paintFrame = useCallback((top: number, height: number, opacity: number) => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;

    indicator.style.transform = `translate3d(0, ${top}px, 0)`;
    indicator.style.height = `${height}px`;
    indicator.style.opacity = `${opacity}`;

    const listRect = list.getBoundingClientRect();
    const slabTop = listRect.top + top;
    const slabBottom = slabTop + height;

    list.querySelectorAll<HTMLElement>("[data-work-preview]").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (
        opacity <= 0.001 ||
        rect.height <= 0 ||
        height <= 0 ||
        slabBottom <= rect.top ||
        slabTop >= rect.bottom
      ) {
        el.style.clipPath = "inset(100% 0% 0% 0%)";
        el.style.opacity = "0";
        return;
      }

      const clipTop = Math.max(0, slabTop - rect.top);
      const clipBottom = Math.max(0, rect.bottom - slabBottom);
      el.style.clipPath = `inset(${clipTop}px 0px ${clipBottom}px 0px)`;
      el.style.opacity = `${opacity}`;
    });
  }, []);

  const ensureLoop = useCallback(() => {
    if (rafRef.current) return;

    const tick = (now: number) => {
      const s = slabRef.current;
      const slideT = Math.min(1, Math.max(0, (now - s.slideStart) / SLIDE_DURATION_MS));
      const fadeT = Math.min(1, Math.max(0, (now - s.fadeStart) / FADE_DURATION_MS));
      const easedSlide = easeOutEditorial(slideT);
      const easedFade = fadeT * fadeT * (3 - 2 * fadeT);

      s.top = s.startTop + (s.targetTop - s.startTop) * easedSlide;
      s.height = s.startHeight + (s.targetHeight - s.startHeight) * easedSlide;
      s.opacity = s.startOpacity + (s.targetOpacity - s.startOpacity) * easedFade;

      paintFrame(s.top, s.height, s.opacity);

      if (slideT < 1 || fadeT < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [paintFrame]);

  const moveSlabTo = useCallback(
    (target: HTMLElement) => {
      const list = listRef.current;
      if (!list) return;
      activeElRef.current = target;

      const listRect = list.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const nextTop = targetRect.top - listRect.top;
      const nextHeight = targetRect.height;
      const now = performance.now();
      const s = slabRef.current;

      if (!s.visible) {
        // Jump straight to the hovered row when entering from outside
        s.visible = true;
        s.top = nextTop;
        s.height = nextHeight;
        s.startTop = nextTop;
        s.startHeight = nextHeight;
        s.targetTop = nextTop;
        s.targetHeight = nextHeight;
        s.slideStart = now - SLIDE_DURATION_MS;
      } else {
        s.startTop = s.top;
        s.startHeight = s.height;
        s.targetTop = nextTop;
        s.targetHeight = nextHeight;
        s.slideStart = now;
      }

      s.startOpacity = s.opacity;
      s.targetOpacity = 1;
      s.fadeStart = now;

      paintFrame(s.top, s.height, s.opacity);
      ensureLoop();
    },
    [paintFrame, ensureLoop]
  );

  const hideSlab = useCallback(() => {
    activeElRef.current = null;
    const s = slabRef.current;
    s.visible = false;
    s.startTop = s.top;
    s.startHeight = s.height;
    s.targetTop = s.top;
    s.targetHeight = s.height;
    s.startOpacity = s.opacity;
    s.targetOpacity = 0;
    const now = performance.now();
    s.slideStart = now - SLIDE_DURATION_MS;
    s.fadeStart = now;
    ensureLoop();
  }, [ensureLoop]);

  const handleListBlur = useCallback(
    (e: React.FocusEvent<HTMLElement>) => {
      const next = e.relatedTarget as Node | null;
      if (!next || !e.currentTarget.contains(next)) {
        hideSlab();
      }
    },
    [hideSlab]
  );

  useEffect(() => {
    const onResize = () => {
      const list = listRef.current;
      const target = activeElRef.current;
      const s = slabRef.current;
      if (!list || !target || !s.visible) return;

      const listRect = list.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const nextTop = targetRect.top - listRect.top;
      const nextHeight = targetRect.height;

      s.top = nextTop;
      s.height = nextHeight;
      s.startTop = nextTop;
      s.startHeight = nextHeight;
      s.targetTop = nextTop;
      s.targetHeight = nextHeight;
      paintFrame(s.top, s.height, s.opacity);
    };

    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [paintFrame]);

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
    moveSlabTo(e.currentTarget);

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
    moveSlabTo(e.currentTarget);
  };

  const handleListLeave = () => {
    hideSlab();
  };

  const rowBaseClass = (i: number) =>
    `work-row ${skipEntrance ? "opacity-100" : "opacity-0"} group relative overflow-hidden px-2 py-6 md:px-4 md:py-10 transition-opacity active:opacity-80` +
    (i !== 0 ? " border-t border-zinc-200 dark:border-zinc-800" : "");

  const rowContent = (p: Project, i: number, hasUrl: boolean) => {
    const indexLabel = i + 1 < 10 ? `0${i + 1}` : String(i + 1);
    const hasImg = Boolean(p.img?.trim());

    return (
      <>
        {/* Desktop preview image: clipped in real time to the gliding slab bounds */}
        {hasImg ? (
          <div className="pointer-events-none hidden md:block md:absolute md:right-4 md:top-1/2 md:-translate-y-1/2 z-10 md:w-52 lg:w-64 xl:w-72">
            <div
              data-work-preview
              className="relative aspect-[16/10] w-full overflow-hidden border border-white/15 dark:border-black/15 will-change-[clip-path,opacity]"
              style={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0 }}
            >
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
      onMouseLeave={handleListLeave}
      onBlur={handleListBlur}
      className="work-list relative isolate flex flex-col bg-zinc-50 dark:bg-black"
    >
      {/* Single gliding highlight slab synchronized frame-for-frame with preview clip paths */}
      <div
        ref={indicatorRef}
        aria-hidden="true"
        className={GLIDING_SLAB_CLASS}
        style={{ height: "0px", transform: "translate3d(0, 0, 0)" }}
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
