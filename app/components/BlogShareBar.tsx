"use client";

import { useState, useSyncExternalStore } from "react";
import BlogShareCardModal, { type ShareCardData } from "./BlogShareCardModal";
import { useToast } from "./ToastProvider";
import {
  PRIMARY_CTA_CLASS,
  PRIMARY_CTA_TEXT_CLASS,
  PrimaryCtaSweep,
} from "./PrimaryCta";

const noopSubscribe = () => () => { };

export default function BlogShareBar({ data }: { data: ShareCardData }) {
  const { toast } = useToast();
  const isId = data.lang === "id";
  const [cardOpen, setCardOpen] = useState(false);

  const canNativeShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false
  );

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(data.pageUrl);
      } else {
        const ta = document.createElement("textarea");
        ta.value = data.pageUrl;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      toast(isId ? "Tautan artikel disalin." : "Article link copied.", "success");
    } catch {
      toast(isId ? "Gagal menyalin tautan." : "Unable to copy link.", "error");
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: data.title,
        text: data.excerpt,
        url: data.pageUrl,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      toast(isId ? "Gagal membuka menu bagikan." : "Unable to open share sheet.", "error");
    }
  };

  const encodedUrl = encodeURIComponent(data.pageUrl);
  const encodedText = encodeURIComponent(data.title);
  const encodedWa = encodeURIComponent(`${data.title}\n${data.pageUrl}`);

  const btnBase =
    "inline-flex h-9 items-center justify-center border border-zinc-300 px-3.5 font-mono text-[11px] uppercase tracking-widest text-zinc-700 transition-colors hover:border-black hover:text-black dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-white dark:hover:text-white cursor-pointer";

  return (
    <section
      aria-label={isId ? "Bagikan artikel" : "Share article"}
      className="mt-14 border-t border-zinc-200 pt-10 dark:border-zinc-800"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            /Share
          </p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {isId
              ? "Bagikan tulisan ini lewat tautan atau unduh kartu gambar."
              : "Share this article via link or export a share card image."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCardOpen(true)}
            className={`${PRIMARY_CTA_CLASS} h-9 px-4 font-mono text-[11px] uppercase tracking-widest`}
          >
            <PrimaryCtaSweep />
            <span className={PRIMARY_CTA_TEXT_CLASS}>
              {isId ? "Share Card" : "Share Card"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className={btnBase}
          >
            {isId ? "Salin Link" : "Copy Link"}
          </button>

          {canNativeShare && (
            <button
              type="button"
              onClick={() => void handleNativeShare()}
              className={btnBase}
            >
              {isId ? "Bagikan" : "Share"}
            </button>
          )}

          <a
            href={`https://x.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className={btnBase}
          >
            X
          </a>

          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className={btnBase}
          >
            LinkedIn
          </a>

          <a
            href={`https://wa.me/?text=${encodedWa}`}
            target="_blank"
            rel="noopener noreferrer"
            className={btnBase}
          >
            WhatsApp
          </a>
        </div>
      </div>

      <BlogShareCardModal
        open={cardOpen}
        onClose={() => setCardOpen(false)}
        data={data}
      />
    </section>
  );
}
