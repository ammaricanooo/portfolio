"use client";

import Link from "next/link";
import Arrow from "./components/Arrow";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white flex flex-col items-center justify-center px-6">
      <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-4">
        /500
      </p>
      <h1 className="font-serif text-5xl md:text-7xl uppercase leading-none text-center mb-6">
        Something Went Wrong
      </h1>
      <p className="font-mono text-xs md:text-sm tracking-wide text-zinc-500 dark:text-zinc-400 mb-8 max-w-md text-center leading-relaxed">
        An unexpected error occurred while rendering this page. You can try loading it again or return home.
      </p>
      {error.digest && (
        <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-8">
          Ref: {error.digest}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="border border-black bg-black text-white dark:border-white dark:bg-white dark:text-black px-7 py-3 font-mono text-xs uppercase tracking-widest transition-opacity hover:opacity-85 cursor-pointer"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="group inline-flex items-center justify-center gap-3 border border-zinc-300 dark:border-zinc-700 px-7 py-3 font-mono text-xs uppercase tracking-widest transition-colors hover:border-black dark:hover:border-white"
        >
          <Arrow size="xs" direction="left" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
