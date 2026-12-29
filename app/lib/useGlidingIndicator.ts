"use client";

import { useCallback, useEffect, useRef } from "react";

const SLAB_TRANSITION =
  "transform 440ms cubic-bezier(0.22, 1, 0.36, 1), height 440ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease";

export const GLIDING_SLAB_STYLE = {
  height: "0px",
  transform: "translate3d(0, 0, 0)",
  transition: SLAB_TRANSITION,
} as const;

export const GLIDING_SLAB_CLASS =
  "pointer-events-none absolute inset-x-0 top-0 z-0 bg-black opacity-0 will-change-[transform,height,opacity] dark:bg-white";

export function useGlidingIndicator<T extends HTMLElement = HTMLDivElement>() {
  const containerRef = useRef<T | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const activeElRef = useRef<HTMLElement | null>(null);
  const visibleRef = useRef(false);

  const applyBounds = useCallback((target: HTMLElement, instant: boolean) => {
    const container = containerRef.current;
    const indicator = indicatorRef.current;
    if (!container || !indicator) return;

    const cRect = container.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const top = tRect.top - cRect.top;
    const height = tRect.height;

    if (instant) {
      indicator.style.transition = "opacity 280ms ease";
      indicator.style.transform = `translate3d(0, ${top}px, 0)`;
      indicator.style.height = `${height}px`;
      // Flush layout before restoring transform/height transition
      void indicator.offsetHeight;
      indicator.style.transition = SLAB_TRANSITION;
    } else {
      indicator.style.transform = `translate3d(0, ${top}px, 0)`;
      indicator.style.height = `${height}px`;
    }
    indicator.style.opacity = "1";
  }, []);

  const moveTo = useCallback(
    (target: HTMLElement) => {
      activeElRef.current = target;
      const wasVisible = visibleRef.current;
      visibleRef.current = true;
      applyBounds(target, !wasVisible);
    },
    [applyBounds]
  );

  const hide = useCallback(() => {
    activeElRef.current = null;
    visibleRef.current = false;
    if (indicatorRef.current) {
      indicatorRef.current.style.opacity = "0";
    }
  }, []);

  const handleContainerBlur = useCallback(
    (e: React.FocusEvent<HTMLElement>) => {
      const next = e.relatedTarget as Node | null;
      if (!next || !e.currentTarget.contains(next)) {
        hide();
      }
    },
    [hide]
  );

  useEffect(() => {
    const sync = () => {
      if (visibleRef.current && activeElRef.current) {
        applyBounds(activeElRef.current, true);
      }
    };
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [applyBounds]);

  return {
    containerRef,
    indicatorRef,
    moveTo,
    hide,
    handleContainerBlur,
  };
}
