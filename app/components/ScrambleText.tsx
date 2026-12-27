"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scramble } from "../lib/scramble";
import { useLoader } from "../lib/loaderContext";

gsap.registerPlugin(ScrollTrigger);

interface ScrambleTextProps {
  text: string;
  className?: string;
  duration?: number;
  sym?: boolean;
  playOnMount?: boolean;
  playOnView?: boolean;
  playOnHover?: boolean;
  as?: "span" | "h1" | "h2" | "h3" | "p";
}

export default function ScrambleText({
  text,
  className = "",
  duration = 0.45,
  sym = false,
  playOnMount = false,
  playOnView = false,
  playOnHover = true,
  as = "span",
}: ScrambleTextProps) {
  const ref = useRef<HTMLElement>(null);
  const { ready } = useLoader();

  const shouldSkipMotion = () =>
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.matchMedia("print").matches;

  const trigger = (dur = duration) => {
    if (shouldSkipMotion() || !ref.current) return;
    scramble(ref.current, text, dur, sym);
  };

  useEffect(() => {
    if (!ready || !ref.current || shouldSkipMotion()) return;
    const el = ref.current;

    if (playOnMount) {
      scramble(el, text, Math.max(duration, 0.75), sym);
      return;
    }

    if (playOnView) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        scramble(el, text, Math.max(duration, 0.65), sym);
        return;
      }

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () => {
          if (!shouldSkipMotion()) {
            scramble(el, text, Math.max(duration, 0.65), sym);
          }
        },
      });
      return () => st.kill();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, text, playOnMount, playOnView]);

  const handlers = playOnHover
    ? {
        onMouseEnter: () => trigger(duration),
        onFocus: () => trigger(duration),
      }
    : {};

  const Tag = as;

  return (
    <Tag
      ref={ref as never}
      aria-label={text}
      className={className}
      {...handlers}
    >
      {text}
    </Tag>
  );
}
