"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLoader } from "../lib/loaderContext";

gsap.registerPlugin(ScrollTrigger);

interface PageRevealProps {
  children: ReactNode;
  className?: string;
}

export default function PageReveal({ children, className = "" }: PageRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { ready } = useLoader();

  useEffect(() => {
    if (!ready || !rootRef.current) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("print").matches
    ) {
      return;
    }

    const root = rootRef.current;

    const ctx = gsap.context(() => {
      // Single-element reveals with varied editorial motion modes
      const singles = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
      let heroDelay = 0;

      singles.forEach((el) => {
        const mode = el.dataset.reveal || "up";
        const fromVars: gsap.TweenVars =
          mode === "left"
            ? { opacity: 0, x: -24 }
            : mode === "right"
              ? { opacity: 0, x: 24 }
              : mode === "fade"
                ? { opacity: 0 }
                : mode === "scale"
                  ? { opacity: 0, scale: 0.97, y: 16 }
                  : mode === "mask"
                    ? { opacity: 0, y: 22, clipPath: "inset(0% 0% 100% 0%)" }
                    : mode === "blur"
                      ? { opacity: 0, y: 12, filter: "blur(6px)" }
                      : mode === "line"
                        ? { scaleX: 0, transformOrigin: "left center" }
                        : { opacity: 0, y: 24 };

        const toVars: gsap.TweenVars =
          mode === "line"
            ? {
                scaleX: 1,
                duration: 0.85,
                ease: "power3.inOut",
                clearProps: "transform",
              }
            : mode === "mask"
              ? {
                  opacity: 1,
                  y: 0,
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: 0.78,
                  ease: "power4.out",
                  clearProps: "transform,clipPath",
                }
              : mode === "blur"
                ? {
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    duration: 0.72,
                    ease: "power3.out",
                    clearProps: "transform,filter",
                  }
                : {
                    opacity: 1,
                    x: 0,
                    y: 0,
                    scale: 1,
                    duration: 0.72,
                    ease: "power3.out",
                    clearProps: "transform",
                  };

        const rect = el.getBoundingClientRect();
        const isInView = rect.top < window.innerHeight * 0.92;

        if (isInView) {
          gsap.fromTo(el, fromVars, {
            ...toVars,
            delay: Math.min(heroDelay, 0.35),
          });
          heroDelay += 0.055;
        } else {
          gsap.fromTo(el, fromVars, {
            ...toVars,
            scrollTrigger: {
              trigger: el,
              start: "top 89%",
              once: true,
              fastScrollEnd: true,
            },
          });
        }
      });

      // Staggered group reveals
      const groups = gsap.utils.toArray<HTMLElement>("[data-reveal-group]", root);
      groups.forEach((group) => {
        const mode = group.dataset.revealGroup || "up";
        const explicitItems = Array.from(
          group.querySelectorAll<HTMLElement>(":scope > [data-reveal-item]")
        );
        const items =
          explicitItems.length > 0
            ? explicitItems
            : (Array.from(group.children) as HTMLElement[]);
        if (items.length === 0) return;

        const rect = group.getBoundingClientRect();
        const isInView = rect.top < window.innerHeight * 0.92;

        const fromVars: gsap.TweenVars =
          mode === "left"
            ? { opacity: 0, x: -18 }
            : mode === "fade"
              ? { opacity: 0 }
              : { opacity: 0, y: 18 };
        const toVars: gsap.TweenVars = {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.62,
          stagger: 0.065,
          ease: "power3.out",
          clearProps: "transform",
        };

        if (isInView) {
          gsap.fromTo(items, fromVars, {
            ...toVars,
            delay: 0.1,
          });
        } else {
          gsap.fromTo(items, fromVars, {
            ...toVars,
            scrollTrigger: {
              trigger: group,
              start: "top 89%",
              once: true,
              fastScrollEnd: true,
            },
          });
        }
      });

      ScrollTrigger.refresh();
    }, root);

    return () => ctx.revert();
  }, [ready]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
