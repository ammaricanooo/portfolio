"use client";

import { useEffect, useRef, useState } from "react";

export interface LegalTocItem {
  id: string;
  label: string;
}

interface LegalTocProps {
  items: LegalTocItem[];
  ariaLabel: string;
}

export default function LegalToc({ items, ariaLabel }: LegalTocProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const lastActiveRef = useRef(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;

    let rafId = 0;

    const updateIndicator = () => {
      const indicator = indicatorRef.current;
      const docTops = items.map((item) => {
        const el = document.getElementById(item.id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });

      const scrollLine = window.scrollY + 170;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const lastIdx = items.length - 1;

      let activeIdx = 0;
      let floatIdx = 0;

      if (maxScroll > 0 && window.scrollY >= maxScroll - 24) {
        activeIdx = lastIdx;
        floatIdx = lastIdx;
      } else if (scrollLine <= docTops[0]) {
        activeIdx = 0;
        floatIdx = 0;
      } else if (scrollLine >= docTops[lastIdx]) {
        activeIdx = lastIdx;
        floatIdx = lastIdx;
      } else {
        for (let i = 0; i < lastIdx; i++) {
          const start = docTops[i];
          const end = docTops[i + 1];
          if (scrollLine >= start && scrollLine < end) {
            const span = Math.max(1, end - start);
            const t = Math.min(1, Math.max(0, (scrollLine - start) / span));
            floatIdx = i + t;
            activeIdx = t >= 0.5 ? i + 1 : i;
            break;
          }
        }
      }

      const nextId = items[activeIdx].id;
      if (lastActiveRef.current !== nextId) {
        lastActiveRef.current = nextId;
        setActiveId(nextId);
      }

      if (indicator) {
        const baseIdx = Math.floor(floatIdx);
        const nextIdx = Math.min(lastIdx, baseIdx + 1);
        const frac = floatIdx - baseIdx;
        const a = linkRefs.current[baseIdx];
        const b = linkRefs.current[nextIdx];

        if (a && b) {
          const top = a.offsetTop + (b.offsetTop - a.offsetTop) * frac;
          const height = a.offsetHeight + (b.offsetHeight - a.offsetHeight) * frac;
          indicator.style.transform = `translate3d(0, ${top}px, 0)`;
          indicator.style.height = `${height}px`;
          indicator.style.opacity = "1";
        } else if (a) {
          indicator.style.transform = `translate3d(0, ${a.offsetTop}px, 0)`;
          indicator.style.height = `${a.offsetHeight}px`;
          indicator.style.opacity = "1";
        }
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateIndicator);
    };

    updateIndicator();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    lastActiveRef.current = id;
    setActiveId(id);
    window.history.replaceState(null, "", `#${id}`);

    const win = window as unknown as {
      lenis?: { scrollTo: (target: Element, opts?: { offset?: number }) => void };
    };
    if (win.lenis?.scrollTo) {
      win.lenis.scrollTo(el, { offset: -96 });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav
      aria-label={ariaLabel}
      className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1 lg:border-l lg:border-zinc-200/80 dark:lg:border-zinc-800/80"
    >
      {/* Smooth continuous scroll-linked rail indicator on desktop */}
      <span
        ref={indicatorRef}
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -left-px top-0 w-[1.5px] bg-black dark:bg-white will-change-transform opacity-0 transition-opacity duration-200"
      />

      {items.map((item, idx) => {
        const isActive = activeId === item.id;
        return (
          <a
            key={item.id}
            ref={(el) => {
              linkRefs.current[idx] = el;
            }}
            href={`#${item.id}`}
            onClick={(e) => handleClick(e, item.id)}
            aria-current={isActive ? "location" : undefined}
            className={`group flex items-baseline justify-between gap-2.5 py-1.5 pl-3 border-l lg:border-l-0 font-mono text-[10px] uppercase tracking-wider transition-colors duration-300 ${
              isActive
                ? "border-black dark:border-white text-black dark:text-white font-medium"
                : "border-transparent text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
            }`}
          >
            <span className="truncate">{item.label}</span>
            <span
              className={`tabular-nums shrink-0 transition-opacity duration-300 ${
                isActive ? "opacity-85" : "opacity-40 group-hover:opacity-70"
              }`}
            >
              {String(idx + 1).padStart(2, "0")}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
