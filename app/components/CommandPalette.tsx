"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { DEFAULT_CONTACT_EMAIL } from "../lib/constants";
import { SOCIALS } from "../lib/data";
import { lockScroll, unlockScroll } from "../lib/scrollLock";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import { openMarkdownViewer } from "./MarkdownViewer";
import { useToast } from "./ToastProvider";

export const OPEN_COMMAND_PALETTE_EVENT = "ammaricano:open-palette";

export function openCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT));
  }
}

interface SearchProject {
  slug: string;
  title: string;
  tech: string;
  year: string;
  desc_en: string;
  desc_id: string;
}

interface SearchPost {
  slug: string;
  title_en: string;
  title_id: string;
  category: string;
  published_at: string;
}

type IconKind =
  | "copy"
  | "theme"
  | "file"
  | "md"
  | "page"
  | "project"
  | "post"
  | "external";

interface PaletteItem {
  id: string;
  group: "actions" | "pages" | "projects" | "blog" | "elsewhere";
  icon: IconKind;
  title: string;
  hint: string;
  href?: string;
  external?: boolean;
  run?: () => void;
  keywords: string;
}

function RowIcon({ kind }: { kind: IconKind }) {
  const cls = "h-3.5 w-3.5 shrink-0 opacity-70";
  switch (kind) {
    case "copy":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="9" y="9" width="11" height="11" />
          <path d="M5 15H4V4h11v1" />
        </svg>
      );
    case "theme":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
        </svg>
      );
    case "file":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M14 2H6v20h12V8z" />
          <path d="M14 2v6h6M9 13h6M9 17h4" />
        </svg>
      );
    case "md":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" />
          <path d="M6.5 15V9l2.5 3 2.5-3v6M17.5 12l-2 2.5L13.5 12M15.5 9v5.5" />
        </svg>
      );
    case "project":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
        </svg>
      );
    case "post":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
        </svg>
      );
    case "external":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M14 5h5v5M19 5L10 14" />
          <path d="M19 14v5H5V5h5" />
        </svg>
      );
    default:
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h10" />
        </svg>
      );
  }
}

function getMarkdownPathForRoute(pathname: string | null): string | null {
  if (!pathname) return null;
  const match = pathname.match(/^\/(en|id)\/(about|cv|work\/[^/]+|blog\/[^/]+)$/);
  return match ? match[2] : null;
}

export default function CommandPalette() {
  const router = useRouter();
  const pathname = usePathname();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  const { toast } = useToast();
  const isId = lang === "id";

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const [fetchDone, setFetchDone] = useState(false);
  const [projects, setProjects] = useState<SearchProject[]>([]);
  const [posts, setPosts] = useState<SearchPost[]>([]);
  const loading = open && !fetchDone;

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const navSourceRef = useRef<"keyboard" | "mouse">("mouse");

  const closePalette = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  // Sync theme state whenever palette opens or html class changes
  useEffect(() => {
    const sync = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // Global Ctrl+K / Cmd+K shortcut & custom event trigger
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        const target = e.target as HTMLElement | null;
        if (target?.closest('[data-rich-editor="true"]')) return;
        e.preventDefault();
        setOpen((prev) => {
          if (prev) {
            setQuery("");
            setActiveIndex(0);
          } else {
            setIsDark(document.documentElement.classList.contains("dark"));
          }
          return !prev;
        });
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
        setQuery("");
        setActiveIndex(0);
      }
    };

    const onOpenEvent = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
      setOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpenEvent);
    };
  }, [open]);

  // Lazy-fetch live projects & blog posts on first open
  useEffect(() => {
    if (!open || fetchDone) return;
    let cancelled = false;
    fetch("/api/search")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { projects?: SearchProject[]; posts?: SearchPost[] } | null) => {
        if (cancelled) return;
        if (Array.isArray(data?.projects)) setProjects(data.projects);
        if (Array.isArray(data?.posts)) setPosts(data.posts);
        setFetchDone(true);
      })
      .catch(() => {
        if (!cancelled) setFetchDone(true);
      });

    return () => {
      cancelled = true;
    };
  }, [open, fetchDone]);

  // Lock scroll & focus input when open
  useEffect(() => {
    if (!open) return;
    lockScroll();
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(raf);
      unlockScroll();
    };
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const mdTarget = getMarkdownPathForRoute(pathname);
    const mdUrl = mdTarget ? `/api/markdown?path=${encodeURIComponent(mdTarget)}&lang=${lang}` : null;

    const actions: PaletteItem[] = [
      {
        id: "act-email",
        group: "actions",
        icon: "copy",
        title: isId ? "Salin alamat email" : "Copy email address",
        hint: DEFAULT_CONTACT_EMAIL,
        keywords: `copy email salin surel ${DEFAULT_CONTACT_EMAIL}`,
        run: () => {
          navigator.clipboard
            ?.writeText(DEFAULT_CONTACT_EMAIL)
            .then(
              () => toast(`${isId ? "Email tersalin" : "Email copied"}: ${DEFAULT_CONTACT_EMAIL}`, "success"),
              () => toast(isId ? "Gagal menyalin email." : "Unable to copy email.", "error")
            );
        },
      },
      {
        id: "act-theme",
        group: "actions",
        icon: "theme",
        title: isDark
          ? isId
            ? "Ganti ke mode terang"
            : "Switch to light theme"
          : isId
            ? "Ganti ke mode gelap"
            : "Switch to dark theme",
        hint: isDark ? "Light" : "Dark",
        keywords: "theme dark light mode tema gelap terang",
        run: () => {
          const nextDark = !document.documentElement.classList.contains("dark");
          document.documentElement.classList.toggle("dark", nextDark);
          try {
            localStorage.setItem("theme", nextDark ? "dark" : "light");
          } catch {
            // Ignore storage errors
          }
          setIsDark(nextDark);
        },
      },
      {
        id: "act-cv",
        group: "actions",
        icon: "file",
        title: isId ? "Buka CV (PDF ATS)" : "Open CV (ATS PDF)",
        hint: "PDF",
        href: `/api/cv/pdf?lang=${lang}`,
        external: true,
        keywords: "cv resume pdf ats download unduh",
      },
      ...(mdUrl
        ? [
            {
              id: "act-md-copy",
              group: "actions" as const,
              icon: "copy" as const,
              title: isId ? "Salin halaman sebagai Markdown" : "Copy page as Markdown",
              hint: ".md",
              keywords: "copy markdown md salin halaman",
              run: () => {
                fetch(mdUrl)
                  .then((r) => {
                    if (!r.ok) throw new Error("fetch failed");
                    return r.text();
                  })
                  .then((md) => navigator.clipboard?.writeText(md))
                  .then(
                    () => toast(isId ? "Markdown tersalin." : "Copied as Markdown.", "success"),
                    () => toast(isId ? "Gagal menyalin Markdown." : "Unable to copy Markdown.", "error")
                  );
              },
            },
            {
              id: "act-md-open",
              group: "actions" as const,
              icon: "md" as const,
              title: isId ? "Lihat halaman sebagai Markdown" : "View page as Markdown",
              hint: `/${mdTarget}.md`,
              run: () => openMarkdownViewer(mdUrl),
              keywords: "view open markdown md lihat",
            },
          ]
        : []),
      {
        id: "act-llms",
        group: "actions",
        icon: "md",
        title: isId ? "Buka llms.txt" : "Open llms.txt",
        hint: "/llms.txt",
        run: () => openMarkdownViewer("/llms.txt"),
        keywords: "llms txt markdown index ai",
      },
      {
        id: "act-rss",
        group: "actions",
        icon: "file",
        title: isId ? "Buka RSS Feed" : "Open RSS feed",
        hint: "/feed.xml",
        href: "/feed.xml",
        external: true,
        keywords: "rss feed xml blog",
      },
    ];

    const pages: PaletteItem[] = [
      { id: "p-home", group: "pages", icon: "page", title: dict.nav.home, hint: `/${lang}`, href: `/${lang}`, keywords: "home beranda start" },
      { id: "p-about", group: "pages", icon: "page", title: dict.nav.about, hint: `/${lang}/about`, href: `/${lang}/about`, keywords: "about profile bio experience education certificates" },
      { id: "p-work", group: "pages", icon: "page", title: dict.nav.work, hint: `/${lang}/work`, href: `/${lang}/work`, keywords: "work projects portfolio karya proyek" },
      { id: "p-blog", group: "pages", icon: "page", title: dict.nav.blog, hint: `/${lang}/blog`, href: `/${lang}/blog`, keywords: "blog writing notes articles tulisan" },
      { id: "p-dashboard", group: "pages", icon: "page", title: dict.nav.dashboard, hint: `/${lang}/dashboard`, href: `/${lang}/dashboard`, keywords: "dashboard github metrics stats" },
      { id: "p-guestbook", group: "pages", icon: "page", title: dict.nav.guestbook, hint: `/${lang}/guestbook`, href: `/${lang}/guestbook`, keywords: "guestbook buku tamu messages sign" },
      { id: "p-cv", group: "pages", icon: "page", title: dict.nav.cv, hint: `/${lang}/cv`, href: `/${lang}/cv`, keywords: "cv resume pdf ats download" },
      { id: "p-openhire", group: "pages", icon: "page", title: dict.nav.openhire, hint: `/${lang}/openhire`, href: `/${lang}/openhire`, keywords: "openhire hiring work availability job" },
      { id: "p-contact", group: "pages", icon: "page", title: dict.nav.contact, hint: `/${lang}/contact`, href: `/${lang}/contact`, keywords: "contact email message kontak" },
      { id: "p-changelog", group: "pages", icon: "page", title: dict.nav.changelog, hint: `/${lang}/changelog`, href: `/${lang}/changelog`, keywords: "changelog patch notes releases updates" },
      { id: "p-privacy", group: "pages", icon: "page", title: dict.nav.privacy, hint: `/${lang}/privacy`, href: `/${lang}/privacy`, keywords: "privacy cookies policy privasi" },
      { id: "p-terms", group: "pages", icon: "page", title: dict.nav.terms, hint: `/${lang}/terms`, href: `/${lang}/terms`, keywords: "terms legal ketentuan" },
    ];

    const projectItems: PaletteItem[] = projects
      .filter((p) => p.slug)
      .map((p) => ({
        id: `proj-${p.slug}`,
        group: "projects",
        icon: "project",
        title: p.title,
        hint: `/work/${p.slug}`,
        href: `/${lang}/work/${p.slug}`,
        keywords: `${p.title} ${p.tech} ${p.desc_en} ${p.desc_id} ${p.year}`,
      }));

    const postItems: PaletteItem[] = posts.map((post) => ({
      id: `post-${post.slug}`,
      group: "blog",
      icon: "post",
      title: isId ? post.title_id : post.title_en,
      hint: `/blog/${post.slug}`,
      href: `/${lang}/blog/${post.slug}`,
      keywords: `${post.title_en} ${post.title_id} ${post.category}`,
    }));

    const elsewhereItems: PaletteItem[] = SOCIALS.map((s) => ({
      id: `social-${s.label}`,
      group: "elsewhere",
      icon: "external",
      title: s.label,
      hint: s.href.replace(/^https?:\/\//, ""),
      href: s.href,
      external: true,
      keywords: `${s.label} ${s.href}`,
    }));

    return [...actions, ...pages, ...projectItems, ...postItems, ...elsewhereItems];
  }, [dict.nav, lang, isId, isDark, pathname, projects, posts, toast]);

  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return items;
    return items.filter((item) => {
      const hay = `${item.title} ${item.hint} ${item.keywords}`.toLowerCase();
      return terms.every((term) => hay.includes(term));
    });
  }, [items, query]);

  const clampedIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  // Smoothly glide the inverted highlight slab behind the hovered/active row
  useEffect(() => {
    const listEl = listRef.current;
    const indicatorEl = indicatorRef.current;
    if (!open || !listEl || !indicatorEl) return;

    const target = itemRefs.current[clampedIndex];
    if (!target || filtered.length === 0) {
      indicatorEl.style.opacity = "0";
      return;
    }

    const listRect = listEl.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const top = targetRect.top - listRect.top + listEl.scrollTop;
    const height = targetRect.height;

    indicatorEl.style.transform = `translate3d(0, ${top}px, 0)`;
    indicatorEl.style.height = `${height}px`;
    indicatorEl.style.opacity = "1";
    // Only auto-scroll on keyboard navigation so mouse wheel scrolling is never interrupted
    if (navSourceRef.current === "keyboard") {
      target.scrollIntoView({ block: "nearest" });
    }
  }, [clampedIndex, open, filtered]);

  const executeItem = (item: PaletteItem) => {
    closePalette();
    if (item.run) {
      item.run();
      return;
    }
    if (!item.href) return;
    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
      return;
    }
    router.push(item.href);
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      navSourceRef.current = "keyboard";
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      navSourceRef.current = "keyboard";
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[clampedIndex]) {
      e.preventDefault();
      executeItem(filtered[clampedIndex]);
    }
  };

  if (!open || typeof document === "undefined") return null;

  const groupLabel = (group: PaletteItem["group"]) => {
    if (group === "actions") return isId ? "Aksi" : "Actions";
    if (group === "pages") return isId ? "Halaman" : "Pages";
    if (group === "projects") return isId ? "Proyek" : "Projects";
    if (group === "elsewhere") return isId ? "Tautan" : "Elsewhere";
    return "Blog";
  };

  return createPortal(
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[95] flex items-start justify-center bg-black/60 px-4 pt-[10vh] backdrop-blur-[2px]"
      onClick={closePalette}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isId ? "Pencarian Cepat" : "Command Palette"}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden border border-zinc-300 bg-zinc-50 text-black dark:border-zinc-700 dark:bg-black dark:text-white"
      >
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="shrink-0 opacity-50"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20L16.2 16.2" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder={
              isId
                ? "Cari halaman, proyek, tulisan, dan aksi..."
                : "Search pages, work, writing and actions..."
            }
            className="w-full bg-transparent font-mono text-xs md:text-sm text-black placeholder:text-zinc-500 focus:outline-none dark:text-white"
          />
          <kbd className="shrink-0 border border-zinc-300 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:border-zinc-700">
            ESC
          </kbd>
        </div>

        <div
          ref={listRef}
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="relative max-h-[58vh] overflow-y-auto overscroll-contain bg-zinc-50 dark:bg-black"
        >
          {/* Single gliding highlight slab (inverts row text via mix-blend-difference, matching WorkList) */}
          <div
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-0 bg-black opacity-0 will-change-[transform,height,opacity] dark:bg-white"
            style={{
              height: "0px",
              transform: "translate3d(0, 0, 0)",
              transition:
                "transform 440ms cubic-bezier(0.22, 1, 0.36, 1), height 440ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease",
            }}
          />

          {loading && filtered.length === 0 ? (
            <p className="relative z-10 px-4 py-8 text-center font-mono text-xs uppercase tracking-widest text-zinc-500">
              {isId ? "Memuat..." : "Loading..."}
            </p>
          ) : filtered.length === 0 ? (
            <p className="relative z-10 px-4 py-8 text-center font-mono text-xs uppercase tracking-widest text-zinc-500">
              {isId ? `Tidak ada hasil untuk "${query}".` : `Nothing matches "${query}".`}
            </p>
          ) : (
            filtered.map((item, idx) => {
              const showHeader = idx === 0 || filtered[idx - 1].group !== item.group;
              return (
                <div
                  key={item.id}
                  className="border-b border-zinc-200/70 last:border-b-0 dark:border-zinc-800/70"
                >
                  {showHeader && (
                    <p className="relative z-20 border-y border-zinc-200 bg-zinc-100 px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-zinc-500 first:border-t-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                      {groupLabel(item.group)}
                    </p>
                  )}
                  <button
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    data-palette-index={idx}
                    onMouseEnter={() => {
                      navSourceRef.current = "mouse";
                      setActiveIndex(idx);
                    }}
                    onFocus={() => {
                      navSourceRef.current = "keyboard";
                      setActiveIndex(idx);
                    }}
                    onClick={() => executeItem(item)}
                    className="relative z-10 flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left mix-blend-difference text-white cursor-pointer focus:outline-none"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <RowIcon kind={item.icon} />
                      <span className="truncate font-sans text-sm leading-snug">{item.title}</span>
                    </span>
                    <span className="shrink-0 max-w-[45%] truncate font-mono text-[11px] opacity-55">
                      {item.hint}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="border border-zinc-300 px-1 py-0.5 leading-none dark:border-zinc-700">↑</kbd>
              <kbd className="border border-zinc-300 px-1 py-0.5 leading-none dark:border-zinc-700">↓</kbd>
              <span>{isId ? "pindah" : "to move"}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="border border-zinc-300 px-1.5 py-0.5 leading-none dark:border-zinc-700">Enter</kbd>
              <span>{isId ? "buka" : "to open"}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="border border-zinc-300 px-1.5 py-0.5 leading-none dark:border-zinc-700">Esc</kbd>
              <span>{isId ? "tutup" : "to close"}</span>
            </span>
          </div>
          <span className="tabular-nums">{filtered.length}</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
