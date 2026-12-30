"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { useCurrentLang } from "../lib/useCurrentLang";
import { useToast } from "./ToastProvider";

export const OPEN_MARKDOWN_VIEWER_EVENT = "ammaricano:open-markdown";

export function openMarkdownViewer(url: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<string>(OPEN_MARKDOWN_VIEWER_EVENT, { detail: url }));
  }
}

type LineKind = "heading" | "code" | "quote" | "meta" | "plain";

function classifyLines(text: string): Array<{ line: string; kind: LineKind }> {
  let inFrontMatter = 0;
  let inCode = false;
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\n$/, "")
    .split("\n")
    .map((line, idx) => {
      if (idx === 0 && line === "---") {
        inFrontMatter = 1;
        return { line, kind: "meta" };
      }
      if (inFrontMatter === 1) {
        if (line === "---") inFrontMatter = 2;
        return { line, kind: "meta" };
      }
      if (line.startsWith("```")) {
        inCode = !inCode;
        return { line, kind: "code" };
      }
      if (inCode) return { line, kind: "code" };
      if (/^#{1,6}\s/.test(line)) return { line, kind: "heading" };
      if (line.startsWith(">") || line.startsWith("<!--")) return { line, kind: "quote" };
      return { line, kind: "plain" };
    });
}

function isLocalViewerTarget(href: string, origin: string): string | null {
  try {
    if (href.startsWith("/")) {
      if (/^\/(llms\.txt|llms-full\.txt|api\/markdown)/.test(href)) return href;
      return null;
    }
    const parsed = new URL(href);
    if (
      parsed.origin === origin &&
      /^\/(llms\.txt|llms-full\.txt|api\/markdown)/.test(parsed.pathname)
    ) {
      return `${parsed.pathname}${parsed.search}`;
    }
    return null;
  } catch {
    return null;
  }
}

const URL_TOKEN_RE = /(https?:\/\/[^\s)>"']+|\B\/(?:llms(?:-full)?\.txt|api\/markdown\?[^\s)>"']+))/g;

function RenderedLine({
  line,
  kind,
  origin,
  onOpenInternal,
}: {
  line: string;
  kind: LineKind;
  origin: string;
  onOpenInternal: (url: string) => void;
}) {
  const colorClass =
    kind === "heading"
      ? "font-semibold text-black dark:text-white"
      : kind === "code"
        ? "text-zinc-700 dark:text-zinc-300"
        : kind === "quote" || kind === "meta"
          ? "text-zinc-500 dark:text-zinc-400"
          : "text-zinc-800 dark:text-zinc-200";

  const parts = line.split(URL_TOKEN_RE);

  return (
    <span className={colorClass}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (idx % 2 === 1) {
          const localUrl = isLocalViewerTarget(part, origin);
          if (localUrl) {
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onOpenInternal(localUrl)}
                className="underline decoration-current/40 underline-offset-4 hover:decoration-current cursor-pointer"
              >
                {part}
              </button>
            );
          }
          if (part.startsWith("http://") || part.startsWith("https://")) {
            return (
              <a
                key={idx}
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-current/40 underline-offset-4 hover:decoration-current"
              >
                {part}
              </a>
            );
          }
        }
        return part;
      })}
      {"\n"}
    </span>
  );
}

export default function MarkdownViewer() {
  const lang = useCurrentLang();
  const isId = lang === "id";
  const { toast } = useToast();

  const [file, setFile] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const [via, setVia] = useState<"url" | "accept">("url");
  const bodyRef = useRef<HTMLDivElement>(null);

  const openFile = useCallback((nextUrl: string) => {
    setFile(nextUrl);
    setText(null);
    setFailed(false);
    setVia("url");
  }, []);

  const closeViewer = useCallback(() => {
    setFile(null);
    setText(null);
    setFailed(false);
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string" && detail.trim()) {
        openFile(detail.trim());
      }
    };
    window.addEventListener(OPEN_MARKDOWN_VIEWER_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_MARKDOWN_VIEWER_EVENT, onOpen);
  }, [openFile]);

  useEffect(() => {
    if (!file) return;
    lockScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeViewer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unlockScroll();
    };
  }, [file, closeViewer]);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    bodyRef.current?.scrollTo(0, 0);

    fetch(file, { headers: { Accept: "text/markdown, text/plain" } })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((content) => {
        if (!cancelled) setText(content);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [file, tries]);

  const classified = useMemo(() => (text ? classifyLines(text) : []), [text]);

  if (!file || typeof document === "undefined") return null;

  const isLlmsIndex = file === "/llms.txt";
  const isLlmsFull = file === "/llms-full.txt";
  const origin = window.location.origin;
  const fullUrl = file.startsWith("http") ? file : `${origin}${file}`;

  let pageUrl: string | null = null;
  if (!isLlmsIndex && !isLlmsFull && file.startsWith("/api/markdown")) {
    const parsed = new URL(fullUrl);
    const mdPath = (parsed.searchParams.get("path") || "about").replace(/^\/+|\/+$/g, "");
    const mdLang = parsed.searchParams.get("lang") === "id" ? "id" : "en";
    pageUrl =
      mdPath === "home" || mdPath === ""
        ? `${origin}/${mdLang}`
        : `${origin}/${mdLang}/${mdPath}`;
  }

  const curlCmd =
    via === "accept" && pageUrl
      ? `curl -H "Accept: text/markdown" ${pageUrl}`
      : `curl "${fullUrl}"`;
  const sizeKb = text ? (new Blob([text]).size / 1024).toFixed(1) : null;
  const approxTokens = text ? Math.round(text.length / 4).toLocaleString("en-US") : null;

  const heading = isLlmsIndex
    ? isId
      ? "Indeks untuk AI Agent"
      : "Index for Language Models"
    : isLlmsFull
      ? isId
        ? "Konteks Lengkap (Teks Polos)"
        : "Full Context (Plain Text)"
      : isId
        ? "Tampilan Markdown"
        : "Markdown View";

  const copyText = (value: string, okMsg: string) => {
    navigator.clipboard
      ?.writeText(value)
      .then(
        () => toast(okMsg, "success"),
        () => toast(isId ? "Gagal menyalin." : "Unable to copy.", "error")
      );
  };

  return createPortal(
    <div
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={`Markdown viewer: ${file}`}
      onClick={closeViewer}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px] md:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[84vh] w-full max-w-4xl flex-col overflow-hidden border border-zinc-300 bg-zinc-50 text-black dark:border-zinc-700 dark:bg-black dark:text-white"
      >
        {/* Top bar */}
        <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-lg uppercase leading-tight">{heading}</p>
            <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[11px] text-zinc-500 sm:flex-nowrap dark:text-zinc-400 tabular-nums">
              <span className="min-w-0 max-w-full truncate">{file}</span>
              {sizeKb && approxTokens && (
                <span className="shrink-0 whitespace-nowrap">
                  · {sizeKb} KB · ~{approxTokens} tokens
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 sm:ml-auto font-mono text-[10px] uppercase tracking-widest">
            {text && (
              <button
                type="button"
                onClick={() =>
                  copyText(text, isId ? "Teks berhasil disalin." : "Copied to clipboard.")
                }
                className="inline-flex h-7 items-center border border-zinc-300 px-3 transition-colors hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
              >
                {isId ? "Salin" : "Copy"}
              </button>
            )}
            {!isLlmsIndex && (
              <button
                type="button"
                onClick={() => openFile("/llms.txt")}
                className="inline-flex h-7 items-center border border-zinc-300 px-3 transition-colors hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
              >
                llms.txt
              </button>
            )}
            {!isLlmsFull && (
              <button
                type="button"
                onClick={() => openFile("/llms-full.txt")}
                className="inline-flex h-7 items-center border border-zinc-300 px-3 transition-colors hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
              >
                llms-full.txt
              </button>
            )}
            <a
              href={file}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-7 items-center border border-zinc-300 px-3 transition-colors hover:border-black dark:border-zinc-700 dark:hover:border-white"
            >
              Raw
            </a>
            <button
              type="button"
              onClick={closeViewer}
              aria-label={isId ? "Tutup viewer" : "Close viewer"}
              className="inline-flex h-7 w-7 items-center justify-center border border-zinc-300 text-sm leading-none transition-colors hover:bg-black hover:text-white dark:border-zinc-700 dark:hover:bg-white dark:hover:text-black cursor-pointer"
            >
              ×
            </button>
          </div>
        </div>

        {/* Curl bar with By URL / By header switch */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-100/70 px-5 py-2 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
            {pageUrl && (
              <div
                role="tablist"
                aria-label={isId ? "Cara request Markdown" : "Request mode"}
                className="relative isolate inline-grid shrink-0 grid-cols-2 overflow-hidden border border-zinc-300 bg-zinc-100 font-mono text-[10px] uppercase tracking-widest dark:border-zinc-700 dark:bg-zinc-950"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-0 w-1/2 bg-black will-change-transform dark:bg-white"
                  style={{
                    transform:
                      via === "accept" ? "translate3d(100%, 0, 0)" : "translate3d(0%, 0, 0)",
                    transition: "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
                <button
                  type="button"
                  role="tab"
                  aria-selected={via === "url"}
                  onClick={() => setVia("url")}
                  className="relative z-10 whitespace-nowrap px-3 py-1 mix-blend-difference text-white cursor-pointer focus:outline-none"
                >
                  By URL
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={via === "accept"}
                  onClick={() => setVia("accept")}
                  className="relative z-10 whitespace-nowrap px-3 py-1 mix-blend-difference text-white cursor-pointer focus:outline-none"
                >
                  By header
                </button>
              </div>
            )}
            <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
              {curlCmd}
            </code>
          </div>
          <button
            type="button"
            onClick={() =>
              copyText(curlCmd, isId ? "Perintah curl disalin." : "curl command copied.")
            }
            className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-zinc-500 underline underline-offset-4 hover:text-black dark:hover:text-white cursor-pointer"
          >
            {isId ? "Salin curl" : "Copy curl"}
          </button>
        </div>

        {/* Body */}
        <div
          ref={bodyRef}
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="flex-1 overflow-y-auto overscroll-contain p-5 md:p-6"
        >
          {failed ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                {isId ? "Gagal memuat file teks." : "Unable to load this text file."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFailed(false);
                  setTries((c) => c + 1);
                }}
                className="border border-black bg-black px-5 py-2 font-mono text-[11px] uppercase tracking-widest text-white dark:border-white dark:bg-white dark:text-black cursor-pointer"
              >
                {isId ? "Coba Lagi" : "Retry"}
              </button>
            </div>
          ) : text === null ? (
            <div className="space-y-3" aria-busy="true">
              {[46, 86, 72, 92, 34, 80, 64, 88, 56, 42, 84, 70].map((width, idx) => (
                <div
                  key={idx}
                  className="h-3 animate-pulse bg-zinc-200 dark:bg-zinc-900"
                  style={{ width: `${width}%` }}
                />
              ))}
            </div>
          ) : (
            <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">
              {classified.map(({ line, kind }, idx) => (
                <RenderedLine
                  key={idx}
                  line={line}
                  kind={kind}
                  origin={origin}
                  onOpenInternal={openFile}
                />
              ))}
            </pre>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
