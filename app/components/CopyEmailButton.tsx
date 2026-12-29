"use client";

import { useState, useRef, useEffect } from "react";
import { useToast } from "./ToastProvider";

interface CopyEmailButtonProps {
  email?: string;
  label: string;
  copiedLabel: string;
  className?: string;
}

export default function CopyEmailButton({
  email = "ammarithm@gmail.com",
  label,
  copiedLabel,
  className = "",
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      toast(`${copiedLabel}: ${email}`, "success");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable; leave email selectable
      toast("Unable to copy email.", "error");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      aria-label={`${label}: ${email}`}
      className={`group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors cursor-pointer ${className}`.trim()}
    >
      <span
        className={`inline-block h-1.5 w-1.5 border border-current transition-colors ${
          copied ? "bg-current" : "bg-transparent"
        }`}
        aria-hidden="true"
      />
      <span className="underline decoration-current/30 underline-offset-4 group-hover:decoration-current transition-colors">
        {copied ? copiedLabel : label}
      </span>
    </button>
  );
}
