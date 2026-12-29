"use client";

import { SOCIALS } from "../lib/data";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import TransitionLink from "./TransitionLink";
import { openMarkdownViewer } from "./MarkdownViewer";
import { openCookieSettings } from "../lib/cookieConsent";

interface FooterProps {
  time?: string;
}

export default function Footer({ time }: FooterProps) {
  const lang = useCurrentLang();
  const dict = getDictionary(lang);

  const handleBackToTop = () => {
    const win = window as unknown as { lenis?: { scrollTo: (target: number) => void } };
    if (win.lenis && typeof win.lenis.scrollTo === "function") {
      win.lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="border-t border-zinc-200 px-6 py-12 dark:border-zinc-800 md:px-16">
      <div className="mx-auto max-w-[1440px] flex flex-col gap-12">
        {/* Top 4-column structured editorial directory (ridwaanhall-com completeness) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-10 border-b border-zinc-200/80 dark:border-zinc-800/80">
          {/* Column 1: Explore */}
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-black dark:text-white">
              {dict.footer.exploreHeading}
            </h3>
            <ul className="space-y-2.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <li>
                <TransitionLink href={`/${lang}`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.home}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href={`/${lang}/about`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.about}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href={`/${lang}/work`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.work}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href={`/${lang}/blog`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.blog}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href={`/${lang}/dashboard`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.dashboard}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href={`/${lang}/guestbook`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.guestbook}
                </TransitionLink>
              </li>
            </ul>
          </div>

          {/* Column 2: Resources */}
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-black dark:text-white">
              {dict.footer.resourcesHeading}
            </h3>
            <ul className="space-y-2.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <li>
                <TransitionLink href={`/${lang}/cv`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.cv} / Resume
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href={`/${lang}/openhire`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.openhire}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href={`/${lang}/contact`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.contact}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href={`/${lang}/changelog`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.changelog}
                </TransitionLink>
              </li>
              <li>
                <a
                  href="https://api.ammaricano.my.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-black dark:hover:text-white transition-colors"
                >
                  Public REST API
                </a>
              </li>
              <li>
                <TransitionLink href={`/${lang}/admin`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.admin}
                </TransitionLink>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & AI */}
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-black dark:text-white">
              {dict.footer.legalHeading}
            </h3>
            <ul className="space-y-2.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <li>
                <TransitionLink href={`/${lang}/privacy`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.privacy}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href={`/${lang}/terms`} className="hover:text-black dark:hover:text-white transition-colors">
                  {dict.nav.terms}
                </TransitionLink>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="hover:text-black dark:hover:text-white transition-colors uppercase cursor-pointer"
                >
                  {lang === "id" ? "Pengaturan Cookie" : "Cookie Settings"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openMarkdownViewer("/llms.txt")}
                  className="hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                >
                  llms.txt
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openMarkdownViewer("/llms-full.txt")}
                  className="hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                >
                  llms-full.txt
                </button>
              </li>
              <li>
                <a
                  href="/feed.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-black dark:hover:text-white transition-colors"
                >
                  feed.xml (RSS)
                </a>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-black dark:hover:text-white transition-colors"
                >
                  sitemap.xml
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Connect */}
          <div className="space-y-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-black dark:text-white">
              {dict.footer.connectHeading}
            </h3>
            <ul className="space-y-2.5 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-black dark:hover:text-white transition-colors"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="mailto:ammarithm@gmail.com"
                  className="hover:text-black dark:hover:text-white transition-colors lowercase"
                >
                  ammarithm@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            <span>{dict.footer.rights}</span>
            <span className="hidden sm:inline opacity-40">·</span>
            <span className="tabular-nums">
              {dict.footer.city}
              {time ? ` · ${time} (GMT +7)` : ""}
            </span>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
          >
            {dict.footer.backToTop}
          </button>
        </div>

        {/* Iconic wordmark */}
        <div className="w-full flex justify-center overflow-hidden">
          <p className="font-serif font-bold text-[14vw] leading-none select-none" aria-hidden="true">
            ammaricano
          </p>
        </div>
      </div>
    </footer>
  );
}
