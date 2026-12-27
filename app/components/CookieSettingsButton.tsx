"use client";

import { openCookieSettings } from "../lib/cookieConsent";

interface CookieSettingsButtonProps {
  label: string;
  className?: string;
}

export default function CookieSettingsButton({
  label,
  className = "",
}: CookieSettingsButtonProps) {
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className={
        className ||
        "inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-black dark:text-white hover:border-black dark:hover:border-white transition-colors cursor-pointer"
      }
    >
      {label}
    </button>
  );
}
