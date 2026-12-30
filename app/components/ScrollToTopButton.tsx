"use client";

import { useEffect, useRef, useState } from "react";

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const progressRectRef = useRef<SVGRectElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const y = window.scrollY;
      setVisible(y > 480);

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      if (progressRectRef.current) {
        progressRectRef.current.style.strokeDashoffset = String(100 * (1 - ratio));
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToTop = () => {
    const win = window as unknown as { lenis?: { scrollTo: (target: number) => void } };
    if (win.lenis && typeof win.lenis.scrollTo === "function") {
      win.lenis.scrollTo(0);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      title="Back to top"
      className={`group fixed bottom-4 right-4 z-30 md:bottom-6 md:right-6 flex h-10 w-10 items-center justify-center bg-zinc-50/95 dark:bg-black/95 text-black dark:text-white backdrop-blur-sm transition-all duration-300 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black cursor-pointer print:hidden ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-3 pointer-events-none"
      }`}
    >
      {/* Square perimeter scroll-progress border */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="0.75"
          y="0.75"
          width="38.5"
          height="38.5"
          strokeWidth="1"
          className="stroke-zinc-300 dark:stroke-zinc-700 transition-colors duration-300 group-hover:stroke-zinc-700 dark:group-hover:stroke-zinc-300"
        />
        <rect
          ref={progressRectRef}
          x="0.75"
          y="0.75"
          width="38.5"
          height="38.5"
          strokeWidth="1.75"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset="100"
          className="stroke-black dark:stroke-white transition-colors duration-300 group-hover:stroke-white dark:group-hover:stroke-black"
        />
      </svg>

      <svg
        className="relative z-10"
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 8.5L7 4.5L11 8.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
      </svg>
    </button>
  );
}
