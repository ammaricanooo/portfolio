"use client";

import { useRef, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { scramble } from "../lib/scramble";
import { SOCIALS } from "../lib/data";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import TransitionLink from "./TransitionLink";
import ThemeToggle from "./ThemeToggle";
import AccountMenu from "./AccountMenu";
import { openCommandPalette } from "./CommandPalette";
import Arrow from "./Arrow";
import { useLoader } from "../lib/loaderContext";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary, getLocalizedPath } from "../lib/dictionary";

export type ActivePageKey =
  | "home"
  | "about"
  | "work"
  | "blog"
  | "dashboard"
  | "guestbook"
  | "cv"
  | "openhire"
  | "contact"
  | "changelog"
  | "privacy"
  | "terms"
  | "";

interface HeaderProps {
  activePage?: ActivePageKey;
}

export default function Header({ activePage = "" }: HeaderProps) {
  const labsBtnRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const scrollLockedRef = useRef(false);
  const { ready } = useLoader();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!menuOpen) {
      if (scrollLockedRef.current) {
        scrollLockedRef.current = false;
        unlockScroll();
      }
      return;
    }

    if (!scrollLockedRef.current) {
      scrollLockedRef.current = true;
      lockScroll();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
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
  }, [menuOpen]);

  useEffect(() => {
    gsap.set(".header-anim", { opacity: 0 });
  }, []);

  useEffect(() => {
    if (!ready) return;
    gsap.to(".header-anim", { opacity: 1, duration: 0.5, ease: "power3.out", delay: 0.1 });
  }, [ready]);

  const onHover = (e: React.MouseEvent<HTMLAnchorElement>, text: string) => {
    scramble(e.currentTarget.querySelector<HTMLElement>(".sc"), text, 0.4, true);
  };

  const onMagMove = (e: React.MouseEvent) => {
    if (!labsBtnRef.current) return;
    const { left, top, width, height } = labsBtnRef.current.getBoundingClientRect();
    gsap.to(labsBtnRef.current, {
      x: (e.clientX - (left + width / 2)) * 0.6,
      y: (e.clientY - (top + height / 2)) * 0.6,
      duration: 0.3,
      ease: "power2.out",
    });
  };
  const onMagLeave = () =>
    gsap.to(labsBtnRef.current, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(3,1)" });

  const desktopNavItems = [
    { key: "home", label: dict.nav.home, href: `/${lang}` },
    { key: "about", label: dict.nav.about, href: `/${lang}/about` },
    { key: "work", label: dict.nav.work, href: `/${lang}/work` },
    { key: "blog", label: dict.nav.blog, href: `/${lang}/blog` },
    { key: "dashboard", label: dict.nav.dashboard, href: `/${lang}/dashboard` },
    { key: "guestbook", label: dict.nav.guestbook, href: `/${lang}/guestbook` },
    { key: "contact", label: dict.nav.contact, href: `/${lang}/contact` },
  ] as const;

  const drawerNavItems = [
    { key: "home", label: dict.nav.home, href: `/${lang}`, num: "01" },
    { key: "about", label: dict.nav.about, href: `/${lang}/about`, num: "02" },
    { key: "work", label: dict.nav.work, href: `/${lang}/work`, num: "03" },
    { key: "blog", label: dict.nav.blog, href: `/${lang}/blog`, num: "04" },
    { key: "dashboard", label: dict.nav.dashboard, href: `/${lang}/dashboard`, num: "05" },
    { key: "guestbook", label: dict.nav.guestbook, href: `/${lang}/guestbook`, num: "06" },
    { key: "cv", label: dict.nav.cv, href: `/${lang}/cv`, num: "07" },
    { key: "openhire", label: dict.nav.openhire, href: `/${lang}/openhire`, num: "08" },
    { key: "contact", label: dict.nav.contact, href: `/${lang}/contact`, num: "09" },
  ] as const;

  return (
    <>
      <header className="header-anim fixed inset-x-0 top-0 z-50 py-5 opacity-0 mix-blend-difference text-white tracking-wide">
        <div className="mx-auto max-w-[1440px] flex items-center justify-between px-4 sm:px-6 md:px-12 lg:px-16">
          <TransitionLink
            href={`/${lang}`}
            onClick={() => setMenuOpen(false)}
            className="relative inline-block font-mono text-xs sm:text-sm uppercase mr-2 sm:mr-4 whitespace-nowrap
              after:content-[''] after:pointer-events-none after:absolute after:bottom-0 after:right-0 after:left-auto
              after:h-px after:w-0 after:bg-current after:transition-[width] after:duration-500 after:ease-in-out
              hover:after:left-0 hover:after:right-auto hover:after:w-full
              focus-visible:after:left-0 focus-visible:after:right-auto focus-visible:after:w-full"
            onMouseEnter={(e) => onHover(e, "Ammar Abdul Malik")}
          >
            <span className="sm:hidden inline-block whitespace-nowrap">
              Ammar Abdul M.
            </span>
            <span ref={nameRef} className="sc hidden sm:inline-block whitespace-nowrap">
              Ammar Abdul Malik
            </span>
          </TransitionLink>

          {/* Desktop Navigation */}
          <nav aria-label={dict.nav.navigation} className="hidden lg:block">
            <ul className="flex items-center gap-4 xl:gap-6">
              {desktopNavItems.map((item) => {
                const isActive = activePage === item.key;
                return (
                  <li key={item.key}>
                    <TransitionLink
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`group relative inline-block font-mono text-xs uppercase tracking-wider transition-opacity duration-200
                        after:content-[''] after:pointer-events-none after:absolute after:-bottom-0.5 after:h-px after:bg-current
                        after:transition-[width] after:duration-500 after:ease-in-out ${isActive
                          ? "opacity-100 after:left-0 after:right-auto after:w-full"
                          : "opacity-75 hover:opacity-100 after:right-0 after:left-auto after:w-0 hover:after:left-0 hover:after:right-auto hover:after:w-full focus-visible:after:left-0 focus-visible:after:right-auto focus-visible:after:w-full"
                        }`}
                      onMouseEnter={(e) => onHover(e, item.label)}
                    >
                      <span className="sc">{item.label}</span>
                    </TransitionLink>
                  </li>
                );
              })}

              <li className="flex items-center">
                <div
                  ref={labsBtnRef}
                  onMouseMove={onMagMove}
                  onMouseLeave={onMagLeave}
                  className="flex items-center whitespace-nowrap shrink-0"
                >
                  <a
                    href="https://api.ammaricano.my.id"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex h-8 items-center justify-center overflow-hidden bg-white px-4 font-mono text-xs font-bold uppercase leading-none text-black transition-transform duration-300 hover:scale-95"
                  >
                    <span className="flex h-8 items-center transition-transform duration-300 group-hover:-translate-y-full">
                      {dict.nav.api}
                    </span>
                    <span className="absolute inset-x-0 top-0 flex h-8 translate-y-full items-center justify-center bg-white px-4 text-black transition-transform duration-300 group-hover:translate-y-0">
                      {dict.nav.api}
                    </span>
                  </a>
                </div>
              </li>

              <li className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={openCommandPalette}
                  aria-label={lang === "id" ? "Buka pencarian cepat (Ctrl+K)" : "Open quick search (Ctrl+K)"}
                  title={lang === "id" ? "Cari cepat (Ctrl+K)" : "Quick search (Ctrl+K)"}
                  className="group inline-flex h-8 min-w-[132px] xl:min-w-[176px] items-center justify-between gap-3 border border-white/40 px-2.5 font-mono text-[10px] uppercase leading-none tracking-widest opacity-85 transition-all duration-200 hover:border-white hover:opacity-100 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 whitespace-nowrap">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      className="shrink-0 opacity-80"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path d="M20 20L16.2 16.2" />
                    </svg>
                    <span>{lang === "id" ? "Cari" : "Search"}</span>
                  </span>
                  <kbd className="inline-flex items-center border border-white/35 px-1.5 py-0.5 text-[9px] leading-none tracking-wider opacity-80 transition-colors group-hover:border-white/70 group-hover:opacity-100">
                    Ctrl K
                  </kbd>
                </button>
                <ThemeToggle />
                <AccountMenu />
                <div
                  className="flex h-8 items-center gap-1.5 font-mono text-xs uppercase leading-none tracking-widest select-none"
                  role="group"
                  aria-label="Language"
                >
                  <TransitionLink
                    href={getLocalizedPath(pathname, "en")}
                    aria-current={lang === "en" ? "true" : undefined}
                    aria-label="Switch language to English"
                    className={`transition-opacity duration-200 ${lang === "en" ? "opacity-100" : "opacity-45 hover:opacity-100"
                      }`}
                  >
                    EN
                  </TransitionLink>
                  <span className="opacity-35" aria-hidden="true">/</span>
                  <TransitionLink
                    href={getLocalizedPath(pathname, "id")}
                    aria-current={lang === "id" ? "true" : undefined}
                    aria-label="Ganti bahasa ke Indonesia"
                    className={`transition-opacity duration-200 ${lang === "id" ? "opacity-100" : "opacity-45 hover:opacity-100"
                      }`}
                  >
                    ID
                  </TransitionLink>
                </div>
              </li>
            </ul>
          </nav>

          {/* Mobile & Tablet Right Controls */}
          <div className="lg:hidden flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openCommandPalette();
              }}
              aria-label={lang === "id" ? "Buka pencarian cepat" : "Open quick search"}
              className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center opacity-85 hover:opacity-100 cursor-pointer"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20L16.2 16.2" />
              </svg>
            </button>
            <ThemeToggle />
            <AccountMenu />
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="relative flex flex-col justify-center items-end w-7 h-7 sm:w-9 sm:h-9 gap-1.5 sm:gap-2 cursor-pointer select-none"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
            >
              <span
                className={`block h-[1.5px] w-6 sm:w-7 bg-white transition-all duration-300 ease-out origin-center ${menuOpen ? "translate-y-[3.75px] sm:translate-y-[4.75px] rotate-45" : ""
                  }`}
              />
              <span
                className={`block h-[1.5px] w-6 sm:w-7 bg-white transition-all duration-300 ease-out origin-center ${menuOpen ? "-translate-y-[3.75px] sm:-translate-y-[4.75px] -rotate-45" : ""
                  }`}
              />
            </button>

            <div
              className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest select-none"
              role="group"
              aria-label="Language"
            >
              <TransitionLink
                href={getLocalizedPath(pathname, "en")}
                onClick={() => setMenuOpen(false)}
                aria-current={lang === "en" ? "true" : undefined}
                aria-label="Switch language to English"
                className={`transition-opacity duration-200 ${lang === "en" ? "opacity-100" : "opacity-45"
                  }`}
              >
                EN
              </TransitionLink>
              <span className="opacity-35" aria-hidden="true">/</span>
              <TransitionLink
                href={getLocalizedPath(pathname, "id")}
                onClick={() => setMenuOpen(false)}
                aria-current={lang === "id" ? "true" : undefined}
                aria-label="Ganti bahasa ke Indonesia"
                className={`transition-opacity duration-200 ${lang === "id" ? "opacity-100" : "opacity-45"
                  }`}
              >
                ID
              </TransitionLink>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Drawer */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!menuOpen}
        className={`lg:hidden fixed inset-0 z-40 overflow-y-auto bg-zinc-50 dark:bg-black text-black dark:text-white flex flex-col justify-between px-6 pt-24 pb-10 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${menuOpen
            ? "visible opacity-100 pointer-events-auto translate-y-0"
            : "invisible opacity-0 pointer-events-none -translate-y-4"
          }`}
      >
        <nav aria-label={dict.nav.navigation} className="flex flex-col gap-3 my-auto">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2.5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {dict.nav.navigation}
            </p>
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              01 - 09
            </p>
          </div>

          {drawerNavItems.map((item) => {
            const isActive = activePage === item.key;
            return (
              <TransitionLink
                key={item.key}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className="flex items-baseline justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2.5 group"
              >
                <span
                  className={`font-serif text-2xl uppercase tracking-tight transition-all duration-300 group-hover:translate-x-2 ${isActive ? "opacity-45" : "opacity-100"
                    }`}
                >
                  {item.label}
                </span>
                <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-2">
                  {isActive && (
                    <span className="inline-block h-1.5 w-1.5 bg-current" aria-hidden="true" />
                  )}
                  <span>/{item.num}</span>
                </span>
              </TransitionLink>
            );
          })}
        </nav>

        <div className="pt-5 pb-3 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          <a
            href="https://api.ammaricano.my.id"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="group inline-flex items-center gap-2 hover:text-black dark:hover:text-white transition-colors"
          >
            <span>API</span>
            <Arrow size="xs" direction="right" />
          </a>
          <TransitionLink href={`/${lang}/changelog`} onClick={() => setMenuOpen(false)}>
            {dict.nav.changelog}
          </TransitionLink>
          <TransitionLink href={`/${lang}/privacy`} onClick={() => setMenuOpen(false)}>
            {dict.nav.privacy}
          </TransitionLink>
          <TransitionLink href={`/${lang}/terms`} onClick={() => setMenuOpen(false)}>
            {dict.nav.terms}
          </TransitionLink>
          <a href="/feed.xml" target="_blank" rel="noopener noreferrer">
            RSS
          </a>
          <a href="/llms.txt" target="_blank" rel="noopener noreferrer">
            llms.txt
          </a>
        </div>

        <div className="pt-5 border-t border-zinc-200 dark:border-zinc-800 flex items-end justify-between gap-4 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          <div>
            <p className="text-black dark:text-white font-semibold mb-1">Ammar Abdul Malik</p>
            <p>{dict.footer.city}</p>
          </div>
          <div className="flex flex-wrap justify-end gap-3.5">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-black dark:hover:text-white transition-colors"
              >
                {s.label.slice(0, 2).toUpperCase()}
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
