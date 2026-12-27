"use client";

import { useEffect, useRef, useState } from "react";

interface CopyMarkdownButtonProps {
  markdownUrl: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

export default function CopyMarkdownButton({
  markdownUrl,
  label = "Copy Markdown",
  copiedLabel = "Copied .md",
  className = "",
}: CopyMarkdownButtonProps) {
  const [state, setState] = useState<"idle" | "loading" | "copied" | "err">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    setState("loading");
    try {
      const res = await fetch(markdownUrl);
      if (!res.ok) throw new Error("fetch failed");
      const md = await res.text();
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(md);
      } else {
        const ta = document.createElement("textarea");
        ta.value = md;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setState("copied");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setState("idle"), 2200);
    } catch {
      setState("err");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setState("idle"), 2200);
    }
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`.trim()}>
      <button
        type="button"
        onClick={() => void handleCopy()}
        disabled={state === "loading"}
        className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-300 hover:border-black hover:text-black dark:hover:border-white dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
      >
        {state === "loading"
          ? "..."
          : state === "copied"
            ? copiedLabel
            : state === "err"
              ? "Retry"
              : label}
      </button>
      <a
        href={markdownUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 hover:text-black dark:hover:text-white underline underline-offset-4"
      >
        .md
      </a>
    </div>
  );
}
