"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { isProxiedAssetUrl } from "../lib/assets";

interface ImageLightboxProps {
  src: string;
  alt: string;
  expandLabel?: string;
  closeLabel?: string;
}

export default function ImageLightbox({
  src,
  alt,
  expandLabel = "Expand",
  closeLabel = "Close",
}: ImageLightboxProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unlockScroll();
    };
  }, [open]);

  const unoptimized = isProxiedAssetUrl(src);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${alt} - ${expandLabel}`}
        className="group relative block aspect-[16/10] w-full overflow-hidden border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 cursor-zoom-in focus:outline-none"
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="(min-width: 1024px) 960px, 100vw"
          unoptimized={unoptimized}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
        <span className="pointer-events-none absolute bottom-3 right-3 border border-white/40 bg-black/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          {expandLabel}
        </span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-[2px] md:p-8"
          >
            <div className="mb-3 flex w-full max-w-6xl items-center justify-between gap-4 text-white">
              <p className="truncate font-mono text-[11px] uppercase tracking-widest opacity-80">
                {alt}
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="shrink-0 border border-white/40 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors hover:bg-white hover:text-black cursor-pointer"
              >
                {closeLabel}
              </button>
            </div>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-6xl flex-1 max-h-[82vh] border border-white/15 bg-black"
            >
              <Image
                src={src}
                alt={alt}
                fill
                sizes="100vw"
                unoptimized={unoptimized}
                className="object-contain"
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
