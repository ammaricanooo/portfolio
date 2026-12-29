"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import TransitionLink from "./TransitionLink";
import { useConfirm } from "./ConfirmDialogProvider";
import { useToast } from "./ToastProvider";
import { createClient, isSupabaseConfigured } from "../lib/supabase/client";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";

interface ViewerUser {
  id: string;
  name: string;
  handle: string | null;
  avatar: string | null;
  email: string | null;
  isAdmin: boolean;
}

export default function AccountMenu() {
  const router = useRouter();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  const { toast } = useToast();
  const confirm = useConfirm();

  const [viewer, setViewer] = useState<ViewerUser | null>(null);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; right: number }>({ top: 64, right: 24 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const refreshViewer = () => {
      fetch("/api/viewer", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { user?: ViewerUser | null } | null) => {
          if (!cancelled) setViewer(data?.user ?? null);
        })
        .catch(() => {
          if (!cancelled) setViewer(null);
        });
    };

    refreshViewer();
    if (!isSupabaseConfigured()) {
      return () => {
        cancelled = true;
      };
    }
    const supabase = createClient();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      refreshViewer();
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  const toggleOpen = () => {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + 10,
        right: Math.max(16, window.innerWidth - rect.right),
      });
    }
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  if (!viewer) return null;

  const initials = viewer.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "U";

  const handleSignOut = async () => {
    setOpen(false);
    const ok = await confirm({
      eyebrow: lang === "id" ? "/Konfirmasi" : "/Confirm",
      title: lang === "id" ? "Keluar dari akun?" : "Sign out of your account?",
      description:
        lang === "id"
          ? "Sesi login Anda akan diakhiri dan Anda perlu masuk kembali untuk menulis di Buku Tamu atau Admin."
          : "Your current session will end and you will need to sign in again to post in Guestbook or access Admin.",
      confirmLabel: dict.nav.signOut,
      cancelLabel: lang === "id" ? "Batal" : "Cancel",
      destructive: true,
    });
    if (!ok) return;
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    setViewer(null);
    toast(lang === "id" ? "Berhasil keluar." : "Signed out.", "info");
    router.refresh();
  };

  const rawAvatar = viewer.avatar?.trim() || "";
  const showAvatarImg =
    Boolean(rawAvatar) &&
    failedAvatarUrl !== rawAvatar &&
    (rawAvatar.startsWith("https://") ||
      rawAvatar.startsWith("http://") ||
      rawAvatar.startsWith("/"));

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={viewer.name}
        title={viewer.name}
        className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center border border-white/60 font-mono text-[10px] font-semibold uppercase leading-none tracking-wider text-white transition-colors hover:bg-white hover:text-black cursor-pointer"
      >
        {initials}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={panelRef}
            role="menu"
            style={{ top: `${coords.top}px`, right: `${coords.right}px` }}
            className="fixed z-[80] w-60 border border-zinc-300 bg-zinc-50 text-black dark:border-zinc-700 dark:bg-black dark:text-white"
          >
            <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              {showAvatarImg ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={rawAvatar}
                  alt={viewer.name}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedAvatarUrl(rawAvatar)}
                  className="h-9 w-9 shrink-0 border border-zinc-200 object-cover dark:border-zinc-800"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-zinc-300 font-mono text-xs font-semibold uppercase dark:border-zinc-700">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate font-serif text-sm leading-snug">{viewer.name}</p>
                <p className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  {viewer.handle ? `@${viewer.handle}` : viewer.email || ""}
                </p>
              </div>
            </div>

            <div className="flex flex-col divide-y divide-zinc-200 font-mono text-[11px] uppercase tracking-widest dark:divide-zinc-800">
              <TransitionLink
                href={`/${lang}/guestbook`}
                onClick={() => setOpen(false)}
                className="px-4 py-2.5 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                {dict.nav.guestbook}
              </TransitionLink>
              {viewer.isAdmin && (
                <TransitionLink
                  href={`/${lang}/admin`}
                  onClick={() => setOpen(false)}
                  className="px-4 py-2.5 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900"
                >
                  {dict.nav.admin}
                </TransitionLink>
              )}
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-4 py-2.5 text-left text-zinc-600 transition-colors hover:bg-black hover:text-white dark:text-zinc-400 dark:hover:bg-white dark:hover:text-black cursor-pointer"
              >
                {dict.nav.signOut}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
