"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CERTIFICATES, CertificateItem } from "../lib/data";
import { Locale } from "../lib/dictionary";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import Arrow from "./Arrow";

// Cache rendered PDF data URLs & parsed PDF documents so thumbnails & modal never re-download
const pdfDataUrlCache = new Map<string, string>();
const pdfDocCache = new Map<string, Promise<import("pdfjs-dist").PDFDocumentProxy>>();

async function getPdfDocument(pdfUrl: string) {
  const existing = pdfDocCache.get(pdfUrl);
  if (existing) return existing;

  const task = (async () => {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
    return loadingTask.promise;
  })();

  pdfDocCache.set(pdfUrl, task);
  task.catch(() => {
    pdfDocCache.delete(pdfUrl);
  });
  return task;
}

async function renderPdfFirstPageToImage(
  pdfUrl: string,
  targetWidth: number
): Promise<string> {
  const cacheKey = `${pdfUrl}::${targetWidth}`;
  const cached = pdfDataUrlCache.get(cacheKey);
  if (cached) return cached;

  const pdf = await getPdfDocument(pdfUrl);
  const page = await pdf.getPage(1);

  const baseViewport = page.getViewport({ scale: 1 });
  const scale = targetWidth / baseViewport.width;
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not acquire 2D canvas context");
  }

  // White paper background so transparent PDFs look clean
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: context,
    canvas,
    viewport,
  }).promise;

  const dataUrl = canvas.toDataURL("image/png");
  pdfDataUrlCache.set(cacheKey, dataUrl);
  return dataUrl;
}

function CertificateImage({
  file,
  alt,
  targetWidth = 900,
  className = "",
  loadingLabel = "Rendering...",
  errorLabel = "PDF Preview Unavailable",
}: {
  file: string;
  alt: string;
  targetWidth?: number;
  className?: string;
  loadingLabel?: string;
  errorLabel?: string;
}) {
  const cleanPath =
    file.startsWith("http") || file.startsWith("/") ? file : `/${file}`;
  const isPdf = cleanPath.toLowerCase().endsWith(".pdf");
  const cacheKey = `${cleanPath}::${targetWidth}`;

  const [renderResult, setRenderResult] = useState<{
    key: string;
    url: string | null;
    error: boolean;
  }>(() => ({
    key: cacheKey,
    url: isPdf ? pdfDataUrlCache.get(cacheKey) ?? null : cleanPath,
    error: false,
  }));

  useEffect(() => {
    if (!isPdf) return;
    if (pdfDataUrlCache.has(cacheKey)) return;

    let cancelled = false;

    renderPdfFirstPageToImage(cleanPath, targetWidth)
      .then((url) => {
        if (!cancelled) {
          setRenderResult({ key: cacheKey, url, error: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRenderResult({ key: cacheKey, url: null, error: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, cleanPath, isPdf, targetWidth]);

  const cachedUrl = isPdf ? pdfDataUrlCache.get(cacheKey) ?? null : cleanPath;
  const imgSrc = cachedUrl ?? (renderResult.key === cacheKey ? renderResult.url : null);
  const error = isPdf && !cachedUrl && renderResult.key === cacheKey && renderResult.error;

  if (error) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        <span>{errorLabel}</span>
      </div>
    );
  }

  if (!imgSrc) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-zinc-100 dark:bg-zinc-900 p-6">
        <div className="h-px w-16 bg-zinc-300 dark:bg-zinc-700 animate-pulse" aria-hidden="true" />
        <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 animate-pulse">
          {loadingLabel}
        </span>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      draggable={false}
      className={className}
    />
  );
}

interface CertificatesSectionProps {
  lang: Locale;
  emptyText: string;
  openPdfLabel: string;
  verifyLabel: string;
  closeLabel: string;
  initialItems?: CertificateItem[];
}

export default function CertificatesSection({
  lang,
  emptyText,
  openPdfLabel,
  verifyLabel,
  closeLabel,
  initialItems,
}: CertificatesSectionProps) {
  const [items, setItems] = useState<CertificateItem[]>(
    initialItems && initialItems.length > 0 ? initialItems : CERTIFICATES
  );
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const scrollLockedRef = useRef(false);

  const selected = selectedIndex !== null ? items[selectedIndex] ?? null : null;

  // Auto-discover any PDF/image files placed inside public/certificates/
  useEffect(() => {
    let active = true;
    fetch("/api/certificates")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.certificates)) {
          setItems(data.certificates);
        }
      })
      .catch(() => {
        // Fallback silently to static CERTIFICATES list
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync active index to whichever card is closest to the horizontal center
  const handleTrackScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || items.length <= 1) return;

    const viewportCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let minDistance = Infinity;

    for (let i = 0; i < items.length; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardCenter - viewportCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = i;
      }
    }

    setActiveIndex(closestIdx);
  }, [items.length]);

  useEffect(() => {
    window.addEventListener("resize", handleTrackScroll);
    return () => window.removeEventListener("resize", handleTrackScroll);
  }, [handleTrackScroll]);

  const scrollToSlide = (targetIdx: number) => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;

    const clamped = Math.max(0, Math.min(items.length - 1, targetIdx));
    const card = cardRefs.current[clamped];
    if (!card) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const centeredLeft = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
    const targetLeft = Math.max(0, Math.min(maxScroll, centeredLeft));

    track.scrollTo({ left: targetLeft, behavior: "smooth" });
    setActiveIndex(clamped);
  };

  const handlePrev = () => {
    if (items.length <= 1) return;
    scrollToSlide((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (items.length <= 1) return;
    scrollToSlide((activeIndex + 1) % items.length);
  };

  const isModalOpen = selectedIndex !== null;

  // Close modal with Escape, navigate with ArrowLeft/ArrowRight, and lock body + Lenis scroll while open
  useEffect(() => {
    if (!isModalOpen) return;
    if (!scrollLockedRef.current) {
      scrollLockedRef.current = true;
      lockScroll();
    }
    closeBtnRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedIndex(null);
      } else if (e.key === "ArrowRight" && items.length > 1) {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      } else if (e.key === "ArrowLeft" && items.length > 1) {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (scrollLockedRef.current) {
        scrollLockedRef.current = false;
        unlockScroll();
      }
    };
  }, [isModalOpen, items.length]);

  const getTitle = (item: CertificateItem) => {
    if (lang === "id" && item.title_id) return item.title_id;
    if (lang === "en" && item.title_en) return item.title_en;
    return item.title;
  };

  const getOpenLabel = (fileUrl: string) => {
    if (fileUrl.toLowerCase().endsWith(".pdf")) return openPdfLabel;
    return lang === "id" ? "Buka Gambar" : "Open Image";
  };

  const getFileType = (fileUrl: string) => {
    const ext = fileUrl.split(".").pop()?.toUpperCase() ?? "FILE";
    return ext === "JPEG" ? "JPG" : ext;
  };

  const loadingLabel = lang === "id" ? "Memuat..." : "Rendering...";
  const errorLabel =
    lang === "id" ? "Pratinjau PDF Tidak Tersedia" : "PDF Preview Unavailable";

  if (items.length === 0) {
    return (
      <div className="border border-dashed border-zinc-300 dark:border-zinc-800 p-8 md:p-12 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
          {emptyText}
        </p>
      </div>
    );
  }

  return (
    <>
      <div
        className="relative"
        tabIndex={0}
        onKeyDown={(e) => {
          if (isModalOpen || items.length <= 1) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            handleNext();
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            handlePrev();
          }
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label={lang === "id" ? "Sertifikat" : "Certificates"}
      >
        {/* Carousel Track — centered snap-center cards with symmetric spacers */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex items-stretch gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2"
        >
          {/* Leading spacer so card 0 sits dead-center at scrollLeft = 0 */}
          <div
            className="shrink-0 w-[max(0px,calc(10%-24px))] sm:w-[max(0px,calc(18%-24px))] md:w-[max(0px,calc(50%-264px))] lg:w-[max(0px,calc(50%-294px))]"
            aria-hidden="true"
          />

          {items.map((item, idx) => {
            const title = getTitle(item);
            const num = item.id || String(idx + 1).padStart(2, "0");
            const fileUrl =
              item.file.startsWith("http") || item.file.startsWith("/")
                ? item.file
                : `/${item.file}`;
            const isActive = idx === activeIndex;

            return (
              <article
                key={`${item.file}-${idx}`}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`group w-[80%] sm:w-[64%] md:w-[480px] lg:w-[540px] shrink-0 snap-center flex flex-col border bg-zinc-50 dark:bg-black transition-all duration-300 ${
                  isActive
                    ? "opacity-100 scale-100 border-black dark:border-white"
                    : "opacity-45 scale-[0.96] border-zinc-200 dark:border-zinc-800 hover:opacity-80"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (isActive) {
                      setSelectedIndex(idx);
                    } else {
                      scrollToSlide(idx);
                    }
                  }}
                  className="relative aspect-[1.414/1] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 cursor-pointer focus:outline-none"
                  aria-label={`${title} - Preview`}
                >
                  <CertificateImage
                    file={fileUrl}
                    alt={title}
                    targetWidth={1000}
                    loadingLabel={loadingLabel}
                    errorLabel={errorLabel}
                    className="h-full w-full object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between p-5 gap-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                      <span className="tabular-nums">/{num}</span>
                      <span className="tabular-nums">{getFileType(fileUrl)} · {item.year}</span>
                    </div>
                    <h3 className="font-serif text-lg uppercase leading-snug tracking-tight">
                      {title}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {item.issuer}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-900 font-mono text-[11px] uppercase tracking-widest">
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <span>Preview</span>
                      <Arrow size="xs" direction="right" />
                    </button>

                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors underline underline-offset-4"
                    >
                      {getOpenLabel(fileUrl)}
                    </a>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Trailing spacer so last card also sits dead-center */}
          <div
            className="shrink-0 w-[max(0px,calc(10%-24px))] sm:w-[max(0px,calc(18%-24px))] md:w-[max(0px,calc(50%-264px))] lg:w-[max(0px,calc(50%-294px))]"
            aria-hidden="true"
          />
        </div>

        {/* Carousel Controls & Indicator */}
        {items.length > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-zinc-200 dark:border-zinc-800 pt-5">
            <div className="flex items-center gap-4 min-w-0">
              <span className="shrink-0 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")}
              </span>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Certificate slides">
                {items.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={`dot-${item.file}-${idx}`}
                      type="button"
                      onClick={() => scrollToSlide(idx)}
                      aria-label={`Slide ${idx + 1}: ${getTitle(item)}`}
                      aria-selected={isActive}
                      role="tab"
                      className={`h-1.5 transition-all duration-300 cursor-pointer ${
                        isActive
                          ? "w-8 bg-black dark:bg-white"
                          : "w-3 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-500 dark:hover:bg-zinc-500"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={lang === "id" ? "Sertifikat sebelumnya" : "Previous certificate"}
                className="flex h-11 w-14 items-center justify-center border border-zinc-300 dark:border-zinc-700 text-black dark:text-white hover:bg-black hover:text-white hover:border-black dark:hover:bg-white dark:hover:text-black dark:hover:border-white transition-colors cursor-pointer"
              >
                <Arrow size="sm" direction="left" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={lang === "id" ? "Sertifikat berikutnya" : "Next certificate"}
                className="flex h-11 w-14 items-center justify-center border border-zinc-300 dark:border-zinc-700 text-black dark:text-white hover:bg-black hover:text-white hover:border-black dark:hover:bg-white dark:hover:text-black dark:hover:border-white transition-colors cursor-pointer"
              >
                <Arrow size="sm" direction="right" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal rendered via portal so ancestor transforms never trap fixed positioning */}
      {typeof document !== "undefined" &&
        selected &&
        selectedIndex !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-10"
            onClick={() => setSelectedIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={getTitle(selected)}
          >
            <div
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black text-black dark:text-white"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
                    {selected.issuer} · {selected.year}
                  </p>
                  <h3 className="truncate font-serif text-lg md:text-xl uppercase tracking-tight">
                    {getTitle(selected)}
                  </h3>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  className="shrink-0 border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                >
                  {closeLabel}
                  <span className="hidden sm:inline opacity-50"> · ESC</span>
                </button>
              </div>

              {/* Modal Body — high-resolution PDF page or image preview */}
              <div className="flex-1 overflow-auto bg-zinc-100 dark:bg-zinc-950 p-4 md:p-6 flex items-center justify-center">
                <CertificateImage
                  file={selected.file}
                  alt={getTitle(selected)}
                  targetWidth={1600}
                  loadingLabel={loadingLabel}
                  errorLabel={errorLabel}
                  className="max-h-[68vh] w-auto max-w-full object-contain shadow-sm"
                />
              </div>

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 dark:border-zinc-800 px-5 py-3.5 font-mono text-[11px] uppercase tracking-widest">
                <div className="flex items-center gap-4">
                  <a
                    href={
                      selected.file.startsWith("http") || selected.file.startsWith("/")
                        ? selected.file
                        : `/${selected.file}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:underline underline-offset-4"
                  >
                    <span>{getOpenLabel(selected.file)}</span>
                    <Arrow size="xs" direction="right" />
                  </a>

                  {selected.credentialUrl && (
                    <a
                      href={selected.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-zinc-500 hover:text-black dark:hover:text-white hover:underline underline-offset-4"
                    >
                      <span>{verifyLabel}</span>
                      <Arrow size="xs" direction="right" />
                    </a>
                  )}
                </div>

                {items.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex((selectedIndex - 1 + items.length) % items.length)
                      }
                      aria-label={lang === "id" ? "Sertifikat sebelumnya" : "Previous certificate"}
                      className="flex h-8 w-10 items-center justify-center border border-zinc-300 dark:border-zinc-700 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                    >
                      <Arrow size="xs" direction="left" />
                    </button>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 px-1">
                      {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                      {String(items.length).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedIndex((selectedIndex + 1) % items.length)}
                      aria-label={lang === "id" ? "Sertifikat berikutnya" : "Next certificate"}
                      className="flex h-8 w-10 items-center justify-center border border-zinc-300 dark:border-zinc-700 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                    >
                      <Arrow size="xs" direction="right" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
