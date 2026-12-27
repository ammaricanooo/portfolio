"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLoader } from "../lib/loaderContext";

gsap.registerPlugin(ScrollTrigger);

interface CountUpProps {
  value: number;
  pad?: number;
  locale?: boolean;
  suffix?: string;
  duration?: number;
  className?: string;
}

function formatNumber(num: number, pad: number, locale: boolean, suffix: string): string {
  const rounded = Math.round(num);
  if (locale) return `${rounded.toLocaleString()}${suffix}`;
  if (pad > 0) return `${String(rounded).padStart(pad, "0")}${suffix}`;
  return `${rounded}${suffix}`;
}

export default function CountUp({
  value,
  pad = 0,
  locale = false,
  suffix = "",
  duration = 0.9,
  className = "",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { ready } = useLoader();
  const initialText = formatNumber(value, pad, locale, suffix);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.textContent = formatNumber(value, pad, locale, suffix);

    if (
      !ready ||
      value === 0 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("print").matches
    ) {
      return;
    }

    const counter = { n: 0 };
    const ctx = gsap.context(() => {
      const runTween = () => {
        el.textContent = formatNumber(0, pad, locale, suffix);
        gsap.to(counter, {
          n: value,
          duration,
          ease: "power3.out",
          onUpdate: () => {
            el.textContent = formatNumber(counter.n, pad, locale, suffix);
          },
          onComplete: () => {
            el.textContent = formatNumber(value, pad, locale, suffix);
          },
        });
      };

      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        runTween();
      } else {
        ScrollTrigger.create({
          trigger: el,
          start: "top 92%",
          once: true,
          onEnter: runTween,
        });
      }
    }, el);

    return () => ctx.revert();
  }, [ready, value, pad, locale, suffix, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {initialText}
    </span>
  );
}
