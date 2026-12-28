import Link from "next/link";
import type { Metadata } from "next";
import Arrow from "./components/Arrow";

export const metadata: Metadata = {
  title: "404 | Page Not Found",
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white flex flex-col items-center justify-center px-6">
      <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-4">
        /404
      </p>
      <h1 className="font-serif text-6xl md:text-8xl uppercase leading-none mb-6">
        Not Found
      </h1>
      <p className="font-mono text-xs md:text-sm uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-10 max-w-md text-center leading-relaxed">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="group inline-flex items-center justify-center gap-3 rounded-full border border-black dark:border-white px-8 py-3 font-mono text-xs uppercase tracking-widest transition-all duration-300 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black"
      >
        <Arrow size="xs" direction="left" />
        <span>Back to Home</span>
      </Link>
    </div>
  );
}
