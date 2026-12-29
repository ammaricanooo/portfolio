"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "../ThemeToggle";
import AdminSignOutButton from "./AdminSignOutButton";
import { lockScroll, unlockScroll } from "../../lib/scrollLock";
import { useCurrentLang } from "../../lib/useCurrentLang";

interface NavItem {
  label: string;
  href: string;
  exact?: boolean;
  badge?: number;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

export default function AdminShell({
  userEmail,
  unreadCount,
  children,
}: {
  userEmail: string | null;
  unreadCount: number;
  children: ReactNode;
}) {
  const pathname = usePathname() || "";
  const lang = useCurrentLang();
  const base = `/${lang}/admin`;
  const [drawerOpen, setDrawerOpen] = useState(false);

  const groups: NavGroup[] = [
    {
      heading: lang === "id" ? "Utama" : "General",
      items: [
        { label: lang === "id" ? "Ringkasan" : "Overview", href: base, exact: true },
      ],
    },
    {
      heading: lang === "id" ? "Konten" : "Content",
      items: [
        { label: lang === "id" ? "Proyek" : "Projects", href: `${base}/projects` },
        { label: "Blog", href: `${base}/blog` },
        { label: "Changelog", href: `${base}/changelog` },
      ],
    },
    {
      heading: lang === "id" ? "Profil & CV" : "Profile & CV",
      items: [
        { label: lang === "id" ? "Sertifikat" : "Certificates", href: `${base}/certificates` },
        { label: lang === "id" ? "Linimasa" : "Timeline", href: `${base}/experiences` },
        { label: lang === "id" ? "Pendidikan" : "Education", href: `${base}/education` },
        { label: lang === "id" ? "Penghargaan" : "Awards", href: `${base}/awards` },
      ],
    },
    {
      heading: lang === "id" ? "Komunitas" : "Community",
      items: [
        {
          label: lang === "id" ? "Pesan" : "Inbox",
          href: `${base}/messages`,
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
        { label: lang === "id" ? "Buku Tamu" : "Guestbook", href: `${base}/guestbook` },
      ],
    },
    {
      heading: lang === "id" ? "Sistem" : "System",
      items: [
        { label: lang === "id" ? "Profil & Status" : "Settings", href: `${base}/settings` },
      ],
    },
  ];

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href || pathname === `${item.href}/`;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  useEffect(() => {
    if (!drawerOpen) return;
    lockScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unlockScroll();
    };
  }, [drawerOpen]);

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <Link
            href={base}
            onClick={onNavigate}
            className="min-w-0"
          >
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              /Admin
            </p>
            <p className="truncate font-serif text-xl uppercase leading-tight">
              Console
            </p>
          </Link>
          <ThemeToggle />
        </div>

        <nav aria-label="Admin navigation" className="space-y-5">
          {groups.map((group) => (
            <div key={group.heading} className="space-y-1.5">
              <p className="px-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {group.heading}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(item);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                          active
                            ? "bg-black text-white dark:bg-white dark:text-black"
                            : "text-zinc-600 hover:bg-zinc-100 hover:text-black dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        {item.badge !== undefined && (
                          <span
                            className={`px-1.5 py-0.5 font-mono text-[10px] tabular-nums leading-none ${
                              active
                                ? "bg-white text-black dark:bg-black dark:text-white"
                                : "border border-zinc-400 dark:border-zinc-600"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        {userEmail && (
          <p className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
            {userEmail}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <Link
            href={`/${lang}`}
            onClick={onNavigate}
            className="border border-zinc-300 px-3.5 py-2 text-center font-mono text-[10px] uppercase tracking-widest transition-colors hover:border-black dark:border-zinc-700 dark:hover:border-white"
          >
            {lang === "id" ? "Lihat Situs" : "View Site"}
          </Link>
          <AdminSignOutButton fullWidth />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-black dark:bg-black dark:text-white">
      {/* Mobile / Tablet Topbar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-zinc-200 bg-zinc-50/95 px-4 backdrop-blur-sm lg:hidden dark:border-zinc-800 dark:bg-black/95">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open admin menu"
            className="border border-zinc-300 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest dark:border-zinc-700 cursor-pointer"
          >
            Menu
          </button>
          <Link href={base} className="font-serif text-lg uppercase leading-none">
            Admin
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href={`/${lang}`}
            className="border border-zinc-300 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest dark:border-zinc-700"
          >
            {lang === "id" ? "Situs" : "Site"}
          </Link>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          data-lenis-prevent
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-[90] flex bg-black/60 backdrop-blur-[2px] lg:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-72 max-w-[85vw] overflow-y-auto overscroll-contain border-r border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-black"
          >
            {renderSidebarContent(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}

      {/* Desktop Layout */}
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px]">
        <aside className="hidden lg:block lg:w-60 lg:shrink-0 border-r border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-black">
          <div className="sticky top-0 h-screen overflow-y-auto p-5 no-scrollbar">
            {renderSidebarContent()}
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-10 lg:px-12">
          {children}
        </main>
      </div>
    </div>
  );
}
