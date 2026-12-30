"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { useToast } from "./ToastProvider";
import {
  PRIMARY_CTA_CLASS,
  PRIMARY_CTA_TEXT_CLASS,
  PrimaryCtaSweep,
} from "./PrimaryCta";

export interface ShareCardData {
  title: string;
  excerpt: string;
  category: string;
  readingTime: string;
  publishedDate: string;
  tags: string[];
  coverSrc: string | null;
  pageUrl: string;
  slug: string;
  lang: "en" | "id";
}

type CardFormat = "story" | "landscape";
type CardTheme = "dark" | "light";

interface BlogShareCardModalProps {
  open: boolean;
  onClose: () => void;
  data: ShareCardData;
}

function getFontFamily(cssVarName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const val = getComputedStyle(document.body).getPropertyValue(cssVarName).trim();
  return val || fallback;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
      current = word;
    } else {
      lines.push(word);
      current = "";
    }

    if (lines.length === maxLines - 1) {
      const rest = [current, ...words.slice(i + 1)].filter(Boolean).join(" ");
      let trimmed = rest;
      while (trimmed.length > 0 && ctx.measureText(trimmed).width > maxWidth) {
        trimmed = trimmed.slice(0, -1);
      }
      if (trimmed.length < rest.length) {
        trimmed = `${trimmed.replace(/[.,;:\s]+$/, "")}...`;
      }
      if (trimmed) lines.push(trimmed);
      return lines;
    }
  }

  if (current) lines.push(current);
  return lines;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  step: number,
  stroke: string
) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < width; x += step) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
  }
  for (let y = step; y < height; y += step) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

function loadCoverImage(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new window.Image();
    const isCrossOrigin =
      (src.startsWith("http://") || src.startsWith("https://")) &&
      !src.startsWith(window.location.origin);
    if (isCrossOrigin) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function renderShareCard(
  canvas: HTMLCanvasElement,
  data: ShareCardData,
  format: CardFormat,
  theme: CardTheme,
  coverImg: HTMLImageElement | null
) {
  const isStory = format === "story";
  const width = isStory ? 1080 : 1200;
  const height = isStory ? 1920 : 630;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const serifFont = getFontFamily("--font-playfair", "Georgia, serif");
  const sansFont = getFontFamily("--font-plusjakartasans", "system-ui, sans-serif");
  const monoFont = getFontFamily("--font-jetbrains-mono", "ui-monospace, monospace");

  const palette =
    theme === "dark"
      ? {
          bg: "#09090b",
          surface: "#121215",
          fg: "#fafafa",
          muted: "#a1a1aa",
          subtle: "#71717a",
          border: "#27272a",
          grid: "rgba(255, 255, 255, 0.035)",
          tagBg: "#18181b",
        }
      : {
          bg: "#fafafa",
          surface: "#f4f4f5",
          fg: "#0a0a0a",
          muted: "#52525b",
          subtle: "#71717a",
          border: "#d4d4d8",
          grid: "rgba(0, 0, 0, 0.04)",
          tagBg: "#f4f4f5",
        };

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  drawGrid(ctx, width, height, isStory ? 90 : 75, palette.grid);

  const shortUrl = data.pageUrl.replace(/^https?:\/\//, "").replace(/^www\./, "");
  const metaLine = `${data.category.toUpperCase()}  ·  ${data.readingTime.toUpperCase()}`;

  if (isStory) {
    const pad = 76;
    const innerX = pad;
    const innerW = width - pad * 2;

    // Outer hairline editorial frame
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, width - 84, height - 84);

    // Top metadata bar
    ctx.textBaseline = "middle";
    ctx.fillStyle = palette.subtle;
    ctx.font = `500 22px ${monoFont}`;
    ctx.textAlign = "left";
    ctx.fillText("AMMARICANO.ID", innerX, 118);

    ctx.textAlign = "right";
    ctx.fillStyle = palette.muted;
    ctx.fillText("/BLOG", width - pad, 118);

    // Divider line
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(innerX, 162);
    ctx.lineTo(width - pad, 162);
    ctx.stroke();

    // Category + Reading time chip
    let cursorY = 228;
    ctx.font = `500 21px ${monoFont}`;
    ctx.textAlign = "left";
    ctx.fillStyle = palette.fg;
    const chipLabel = `${data.category.toUpperCase()}  ·  ${data.readingTime.toUpperCase()}  ·  ${data.publishedDate}`;
    ctx.fillText(chipLabel, innerX, cursorY);
    cursorY += 56;

    // Optional Cover Image (16:10 framed)
    if (coverImg) {
      const imgH = Math.round(innerW * 0.625);
      ctx.fillStyle = palette.surface;
      ctx.fillRect(innerX, cursorY, innerW, imgH);
      drawImageCover(ctx, coverImg, innerX, cursorY, innerW, imgH);
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(innerX, cursorY, innerW, imgH);
      cursorY += imgH + 74;
    } else {
      cursorY += 120;
    }

    // Serif Headline
    ctx.fillStyle = palette.fg;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    const titleSize = data.title.length > 54 ? 66 : 76;
    const titleLineH = Math.round(titleSize * 1.12);
    ctx.font = `700 ${titleSize}px ${serifFont}`;
    const titleLines = wrapLines(ctx, data.title, innerW, 4);
    titleLines.forEach((line) => {
      ctx.fillText(line, innerX, cursorY);
      cursorY += titleLineH;
    });

    cursorY += 40;

    // Excerpt (up to 6 lines with cover, clamped safely above the tags row)
    ctx.fillStyle = palette.muted;
    ctx.font = `400 32px ${sansFont}`;
    const excerptLineH = 48;
    const excerptLimitY = data.tags.length > 0 ? height - 340 : height - 250;
    const maxExcerptLines = Math.max(
      1,
      Math.min(coverImg ? 6 : 8, Math.floor((excerptLimitY - cursorY) / excerptLineH))
    );
    const excerptLines = wrapLines(ctx, data.excerpt, innerW, maxExcerptLines);
    excerptLines.forEach((line) => {
      ctx.fillText(line, innerX, cursorY);
      cursorY += excerptLineH;
    });

    // Tags near bottom
    if (data.tags.length > 0) {
      const tagY = height - 290;
      ctx.font = `500 20px ${monoFont}`;
      ctx.textBaseline = "middle";
      let tagX = innerX;
      for (const tag of data.tags.slice(0, 4)) {
        const label = `#${tag.toUpperCase()}`;
        const tw = ctx.measureText(label).width + 30;
        if (tagX + tw > width - pad) break;
        ctx.fillStyle = palette.tagBg;
        ctx.fillRect(tagX, tagY - 22, tw, 44);
        ctx.strokeStyle = palette.border;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tagX, tagY - 22, tw, 44);
        ctx.fillStyle = palette.muted;
        ctx.fillText(label, tagX + 15, tagY);
        tagX += tw + 14;
      }
    }

    // Bottom footer rule & branding
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(innerX, height - 210);
    ctx.lineTo(width - pad, height - 210);
    ctx.stroke();

    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillStyle = palette.fg;
    ctx.font = `600 30px ${sansFont}`;
    ctx.fillText("Ammar Abdul Malik", innerX, height - 170);

    ctx.fillStyle = palette.subtle;
    ctx.font = `400 21px ${monoFont}`;
    const urlText = wrapLines(ctx, shortUrl, innerW - 180, 1)[0] || shortUrl;
    ctx.fillText(urlText, innerX, height - 122);

    ctx.textAlign = "right";
    ctx.fillStyle = palette.muted;
    ctx.font = `500 20px ${monoFont}`;
    ctx.fillText(data.lang === "id" ? "BACA ARTIKEL" : "READ POST", width - pad, height - 160);
    return;
  }

  // Landscape 1200x630
  const padX = 64;
  const padY = 56;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  const hasCover = Boolean(coverImg);
  const textColW = hasCover ? 610 : width - padX * 2;

  // Top bar inside text column (or full width)
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = palette.subtle;
  ctx.font = `500 15px ${monoFont}`;
  ctx.fillText("AMMARICANO.ID  /  BLOG", padX, padY + 8);

  if (!hasCover) {
    ctx.textAlign = "right";
    ctx.fillStyle = palette.muted;
    ctx.fillText(metaLine, width - padX, padY + 8);
  }

  // Headline & excerpt
  let y = hasCover ? 142 : 172;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  if (hasCover) {
    ctx.fillStyle = palette.muted;
    ctx.font = `500 14px ${monoFont}`;
    ctx.fillText(`${metaLine}  ·  ${data.publishedDate}`, padX, y - 34);
  }

  const titleSize = hasCover
    ? data.title.length > 52
      ? 42
      : 48
    : data.title.length > 52
      ? 52
      : 60;
  const titleLineH = Math.round(titleSize * 1.12);
  ctx.fillStyle = palette.fg;
  ctx.font = `700 ${titleSize}px ${serifFont}`;
  const titleLines = wrapLines(ctx, data.title, textColW, hasCover ? 4 : 3);
  titleLines.forEach((line) => {
    ctx.fillText(line, padX, y);
    y += titleLineH;
  });

  y += 24;
  ctx.fillStyle = palette.muted;
  ctx.font = `400 ${hasCover ? 19 : 22}px ${sansFont}`;
  const excerptLines = wrapLines(ctx, data.excerpt, textColW, 3);
  excerptLines.forEach((line) => {
    ctx.fillText(line, padX, y);
    y += hasCover ? 29 : 34;
  });

  // Footer
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, height - 102);
  ctx.lineTo(hasCover ? padX + textColW : width - padX, height - 102);
  ctx.stroke();

  ctx.textBaseline = "top";
  ctx.fillStyle = palette.fg;
  ctx.font = `600 18px ${sansFont}`;
  ctx.fillText("Ammar Abdul Malik", padX, height - 80);

  ctx.fillStyle = palette.subtle;
  ctx.font = `400 14px ${monoFont}`;
  ctx.fillText(
    wrapLines(ctx, shortUrl, textColW, 1)[0] || shortUrl,
    padX,
    height - 52
  );

  // Right cover frame
  if (coverImg) {
    const imgX = padX + textColW + 46;
    const imgW = width - imgX - padX;
    const imgH = height - padY * 2;
    ctx.fillStyle = palette.surface;
    ctx.fillRect(imgX, padY, imgW, imgH);
    drawImageCover(ctx, coverImg, imgX, padY, imgW, imgH);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(imgX, padY, imgW, imgH);
  }
}

export default function BlogShareCardModal({
  open,
  onClose,
  data,
}: BlogShareCardModalProps) {
  const { toast } = useToast();
  const isId = data.lang === "id";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coverRef = useRef<HTMLImageElement | null>(null);
  const [format, setFormat] = useState<CardFormat>("story");
  const [theme, setTheme] = useState<CardTheme>("dark");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  const canShareFiles =
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    typeof File !== "undefined";

  const drawCurrent = useCallback(
    (nextFormat: CardFormat, nextTheme: CardTheme) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      renderShareCard(canvas, data, nextFormat, nextTheme, coverRef.current);
    },
    [data]
  );

  useEffect(() => {
    if (!open) return;
    lockScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    let cancelled = false;
    Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      loadCoverImage(data.coverSrc),
    ]).then(([, img]) => {
      if (cancelled) return;
      coverRef.current = img;
      setReady(true);
      drawCurrent(format, theme);
    });

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
      unlockScroll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, data.coverSrc, onClose]);

  useEffect(() => {
    if (!open || !ready) return;
    drawCurrent(format, theme);
  }, [open, ready, format, theme, drawCurrent]);

  const getPngBlob = (): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        reject(new Error("Canvas unavailable"));
        return;
      }
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to export image"));
      }, "image/png");
    });
  };

  const fileName = `${data.slug}-${format}-${theme}.png`;

  const handleDownload = async () => {
    setBusy(true);
    try {
      const blob = await getPngBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(isId ? "Kartu share berhasil diunduh." : "Share card downloaded.", "success");
    } catch {
      toast(isId ? "Gagal mengunduh kartu share." : "Unable to download share card.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleCopyImage = async () => {
    setBusy(true);
    try {
      if (
        typeof navigator === "undefined" ||
        !navigator.clipboard ||
        typeof ClipboardItem === "undefined"
      ) {
        toast(
          isId
            ? "Browser tidak mendukung salin gambar. Silakan unduh PNG."
            : "Image copy is unsupported in this browser. Download PNG instead.",
          "error"
        );
        return;
      }
      const blob = await getPngBlob();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast(isId ? "Gambar disalin ke clipboard." : "Image copied to clipboard.", "success");
    } catch {
      toast(isId ? "Gagal menyalin gambar." : "Unable to copy image.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleNativeShare = async () => {
    setBusy(true);
    try {
      const blob = await getPngBlob();
      const file = new File([blob], fileName, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: data.title,
          text: `${data.title}\n${data.pageUrl}`,
          files: [file],
        });
      } else {
        await navigator.share({
          title: data.title,
          text: data.excerpt,
          url: data.pageUrl,
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      toast(isId ? "Gagal membagikan kartu." : "Unable to share card.", "error");
    } finally {
      setBusy(false);
    }
  };

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isId ? "Kartu Share Blog" : "Blog Share Card"}
      data-lenis-prevent
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px] md:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border border-zinc-300 bg-zinc-50 text-black dark:border-zinc-800 dark:bg-black dark:text-white"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              /Share Card
            </p>
            <h2 className="font-serif text-xl leading-tight">
              {isId ? "Bagikan sebagai Gambar" : "Share as Image"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-zinc-300 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-colors hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
          >
            {isId ? "Tutup" : "Close"}
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 mr-1">
              {isId ? "Ukuran" : "Format"}
            </span>
            <button
              type="button"
              onClick={() => setFormat("story")}
              className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer ${
                format === "story"
                  ? "border-black bg-zinc-200 text-black dark:border-white dark:bg-zinc-800 dark:text-white"
                  : "border-zinc-300 text-zinc-600 hover:border-black dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-white"
              }`}
            >
              Story 9:16
            </button>
            <button
              type="button"
              onClick={() => setFormat("landscape")}
              className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer ${
                format === "landscape"
                  ? "border-black bg-zinc-200 text-black dark:border-white dark:bg-zinc-800 dark:text-white"
                  : "border-zinc-300 text-zinc-600 hover:border-black dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-white"
              }`}
            >
              Post 1200x630
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 mr-1">
              {isId ? "Tema" : "Theme"}
            </span>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer ${
                theme === "dark"
                  ? "border-black bg-zinc-200 text-black dark:border-white dark:bg-zinc-800 dark:text-white"
                  : "border-zinc-300 text-zinc-600 hover:border-black dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-white"
              }`}
            >
              Dark
            </button>
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer ${
                theme === "light"
                  ? "border-black bg-zinc-200 text-black dark:border-white dark:bg-zinc-800 dark:text-white"
                  : "border-zinc-300 text-zinc-600 hover:border-black dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-white"
              }`}
            >
              Light
            </button>
          </div>
        </div>

        {/* Canvas Preview */}
        <div className="flex flex-1 items-center justify-center overflow-y-auto overscroll-contain bg-zinc-200/70 p-5 md:p-8 dark:bg-zinc-950">
          <canvas
            ref={canvasRef}
            className={`block border border-zinc-300 shadow-sm dark:border-zinc-800 transition-opacity duration-200 ${
              ready ? "opacity-100" : "opacity-0"
            } ${
              format === "story"
                ? "max-h-[54vh] w-auto max-w-full"
                : "w-full max-w-[680px] h-auto"
            }`}
          />
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <button
            type="button"
            disabled={!ready || busy}
            onClick={() => void handleCopyImage()}
            className="border border-zinc-300 px-4 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors hover:border-black disabled:opacity-50 dark:border-zinc-700 dark:hover:border-white cursor-pointer"
          >
            {isId ? "Salin Gambar" : "Copy Image"}
          </button>
          {canShareFiles && (
            <button
              type="button"
              disabled={!ready || busy}
              onClick={() => void handleNativeShare()}
              className="border border-zinc-300 px-4 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors hover:border-black disabled:opacity-50 dark:border-zinc-700 dark:hover:border-white cursor-pointer"
            >
              {isId ? "Bagikan" : "Share"}
            </button>
          )}
          <button
            type="button"
            disabled={!ready || busy}
            onClick={() => void handleDownload()}
            className={`${PRIMARY_CTA_CLASS} px-4 py-2 font-mono text-[11px] uppercase tracking-widest`}
          >
            <PrimaryCtaSweep />
            <span className={PRIMARY_CTA_TEXT_CLASS}>
              {busy ? "..." : isId ? "Unduh PNG" : "Download PNG"}
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
