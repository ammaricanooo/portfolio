"use client";

import { Fragment, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLoader } from "../lib/loaderContext";

gsap.registerPlugin(ScrollTrigger);

interface SplitTextProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  delay?: number;
  stagger?: number;
  duration?: number;
}

export default function SplitText({
  text,
  className = "",
  as = "h2",
  delay = 0,
  stagger = 0.05,
  duration = 0.72,
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const { ready } = useLoader();
  const words = text.split(/\s+/).filter(Boolean);

  useEffect(() => {
    if (!ready || !ref.current) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("print").matches
    ) {
      return;
    }

    const root = ref.current;
    const targets = root.querySelectorAll<HTMLElement>("[data-split-word]");
    if (targets.length === 0) return;

    const ctx = gsap.context(() => {
      const rect = root.getBoundingClientRect();
      const isInView = rect.top < window.innerHeight * 0.92;

      const fromVars: gsap.TweenVars = { yPercent: 108, opacity: 0 };
      const toVars: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        duration,
        stagger,
        ease: "power4.out",
        clearProps: "transform",
      };

      if (isInView) {
        gsap.fromTo(targets, fromVars, { ...toVars, delay });
      } else {
        gsap.fromTo(targets, fromVars, {
          ...toVars,
          scrollTrigger: {
            trigger: root,
            start: "top 90%",
            once: true,
            fastScrollEnd: true,
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [ready, text, delay, stagger, duration]);

  const Tag = as;

  return (
    <Tag ref={ref as never} aria-label={text} className={className}>
      {words.map((word, idx) => (
        <Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
            <span
              data-split-word
              aria-hidden="true"
              className="inline-block"
            >
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
