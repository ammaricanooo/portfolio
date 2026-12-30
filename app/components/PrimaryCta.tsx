"use client";

import { useEffect, useRef } from "react";

export const PRIMARY_CTA_CLASS =
  "group relative isolate inline-flex items-center justify-center overflow-hidden border border-black dark:border-white cursor-pointer disabled:pointer-events-none disabled:opacity-50";

export const PRIMARY_CTA_TEXT_CLASS =
  "relative z-10 inline-flex items-center gap-2.5 text-white mix-blend-difference";

type Edge = "top" | "bottom";

const EDGE_TRANSFORM: Record<Edge, string> = {
  top: "translate3d(0, -100%, 0)",
  bottom: "translate3d(0, 100%, 0)",
};

const SWEEP_TRANSITION = "transform 440ms cubic-bezier(0.22, 1, 0.36, 1)";

function getVerticalEdge(e: MouseEvent, rect: DOMRect): Edge {
  return e.clientY - rect.top < rect.height / 2 ? "top" : "bottom";
}

/**
 * Top/bottom direction-aware wipe layer for solid primary CTAs.
 * At rest: solid black (light mode) or solid white (dark mode) so CTAs pass the blur test.
 * On hover: matching surface slab sweeps in from top or bottom based on cursor position and exits the same way,
 * inverting text/icon color smoothly via mix-blend-difference.
 */
export function PrimaryCtaSweep() {
  const wipeRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const wipe = wipeRef.current;
    const host = wipe?.parentElement;
    if (!wipe || !host) return;

    const isDisabled = () =>
      host instanceof HTMLButtonElement && host.disabled;

    const enterFrom = (edge: Edge) => {
      wipe.style.transition = "none";
      wipe.style.transform = EDGE_TRANSFORM[edge];
      void wipe.offsetWidth;
      wipe.style.transition = SWEEP_TRANSITION;
      wipe.style.transform = "translate3d(0, 0, 0)";
    };

    const leaveTo = (edge: Edge) => {
      wipe.style.transition = SWEEP_TRANSITION;
      wipe.style.transform = EDGE_TRANSFORM[edge];
    };

    const onEnter = (e: MouseEvent) => {
      if (isDisabled()) return;
      enterFrom(getVerticalEdge(e, host.getBoundingClientRect()));
    };

    const onLeave = (e: MouseEvent) => {
      leaveTo(getVerticalEdge(e, host.getBoundingClientRect()));
    };

    const onFocus = () => {
      if (isDisabled()) return;
      if (host.matches(":focus-visible")) {
        enterFrom("bottom");
      }
    };

    const onBlur = () => {
      leaveTo("bottom");
    };

    host.addEventListener("mouseenter", onEnter);
    host.addEventListener("mouseleave", onLeave);
    host.addEventListener("focus", onFocus);
    host.addEventListener("blur", onBlur);

    return () => {
      host.removeEventListener("mouseenter", onEnter);
      host.removeEventListener("mouseleave", onLeave);
      host.removeEventListener("focus", onFocus);
      host.removeEventListener("blur", onBlur);
    };
  }, []);

  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-black dark:bg-white"
      />
      <span
        ref={wipeRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-zinc-50 will-change-transform dark:bg-black"
        style={{ transform: "translate3d(0, 100%, 0)" }}
      />
    </>
  );
}
