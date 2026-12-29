"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import PageReveal from "./PageReveal";
import SplitText from "./SplitText";
import ScrambleText from "./ScrambleText";
import CountUp from "./CountUp";
import { useConfirm } from "./ConfirmDialogProvider";
import { useToast } from "./ToastProvider";
import { createClient, isSupabaseConfigured } from "../lib/supabase/client";
import { useClock } from "../lib/useClock";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import type { GuestbookEntry } from "../lib/types";

interface GuestbookUser {
  id: string;
  name: string;
  handle: string | null;
  avatar: string | null;
  provider: string;
  isAdmin: boolean;
}

interface GuestbookClientProps {
  initialEntries: GuestbookEntry[];
  initialLikedIds: string[];
  currentUser: GuestbookUser | null;
}

type FilterMode = "all" | "pinned";
type SortMode = "newest" | "oldest";

function ProviderIcon({ provider }: { provider: string }) {
  const key = provider.toLowerCase();
  if (key === "github") {
    return (
      <svg
        className="h-3 w-3 shrink-0 opacity-60"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-label="GitHub"
      >
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    );
  }
  if (key === "google") {
    return (
      <svg
        className="h-3 w-3 shrink-0 opacity-60"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-label="Google"
      >
        <path d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.23-.92 2.27-1.96 2.97v2.47h3.17c1.86-1.71 2.93-4.23 2.93-7.23 0-.69-.06-1.35-.23-1.19Z" />
        <path d="M12.17 21.5c2.65 0 4.88-.88 6.5-2.38l-3.17-2.47c-.88.59-2 .94-3.33.94-2.56 0-4.73-1.73-5.51-4.05H3.39v2.54a9.83 9.83 0 0 0 8.78 5.42Z" />
        <path d="M6.66 13.54a5.9 5.9 0 0 1 0-3.78V7.22H3.39a9.83 9.83 0 0 0 0 8.86l3.27-2.54Z" />
        <path d="M12.17 5.71c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 2.77 14.82 1.8 12.17 1.8A9.83 9.83 0 0 0 3.39 7.22l3.27 2.54c.78-2.32 2.95-4.05 5.51-4.05Z" />
      </svg>
    );
  }
  return null;
}

function renderMessageWithMentions(text: string): ReactNode[] {
  const parts = text.split(/(@[a-zA-Z0-9._-]+)/g);
  return parts.map((part, idx) =>
    part.startsWith("@") && part.length > 1 ? (
      <span
        key={idx}
        className="font-mono text-[0.9em] font-medium underline underline-offset-4 decoration-zinc-400 dark:decoration-zinc-600"
      >
        {part}
      </span>
    ) : (
      part
    )
  );
}

function AvatarBox({
  avatar,
  name,
  small = false,
}: {
  avatar: string | null;
  name: string;
  small?: boolean;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const sizeClass = small ? "h-6 w-6 text-[11px]" : "h-9 w-9 text-[11px]";
  const cleanedUrl = avatar?.trim() || "";
  const isValidUrl =
    Boolean(cleanedUrl) &&
    failedUrl !== cleanedUrl &&
    (cleanedUrl.startsWith("https://") ||
      cleanedUrl.startsWith("http://") ||
      cleanedUrl.startsWith("/"));

  if (isValidUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={cleanedUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(cleanedUrl)}
        className={`${sizeClass} shrink-0 object-cover border border-zinc-200 dark:border-zinc-800 grayscale`}
      />
    );
  }
  return (
    <div
      className={`${sizeClass} shrink-0 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center font-mono uppercase`}
    >
      {name.trim().slice(0, 1).toUpperCase() || "?"}
    </div>
  );
}

export default function GuestbookClient({
  initialEntries,
  initialLikedIds,
  currentUser,
}: GuestbookClientProps) {
  const time = useClock();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  const { toast } = useToast();
  const confirm = useConfirm();

  const [entries, setEntries] = useState<GuestbookEntry[]>(initialEntries);
  const [likedSet, setLikedSet] = useState<Set<string>>(() => new Set(initialLikedIds));
  const [message, setMessage] = useState("");
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [liveConnected, setLiveConnected] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [likePendingId, setLikePendingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Realtime subscription to public.guestbook_entries
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const channel = supabase
      .channel("guestbook-entries-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "guestbook_entries" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const incoming = payload.new as GuestbookEntry;
            setEntries((prev) =>
              prev.some((item) => item.id === incoming.id) ? prev : [incoming, ...prev]
            );
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as GuestbookEntry;
            setEntries((prev) => {
              // Drop newly hidden entries for non-admin visitors
              if (updated.is_hidden && !currentUser?.isAdmin) {
                return prev.filter((item) => item.id !== updated.id);
              }
              const exists = prev.some((item) => item.id === updated.id);
              if (!exists) return [updated, ...prev];
              return prev.map((item) => (item.id === updated.id ? updated : item));
            });
          } else if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as { id?: string })?.id;
            if (!deletedId) return;
            setEntries((prev) =>
              prev.filter((item) => item.id !== deletedId && item.parent_id !== deletedId)
            );
          }
        }
      )
      .subscribe((status) => {
        setLiveConnected(status === "SUBSCRIBED");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [currentUser?.isAdmin]);

  const stats = useMemo(() => {
    const visible = entries.filter((e) => currentUser?.isAdmin || !e.is_hidden);
    const participants = new Set(visible.map((e) => e.user_id)).size;
    return {
      messages: visible.filter((e) => !e.parent_id).length,
      replies: visible.filter((e) => Boolean(e.parent_id)).length,
      participants,
      pinned: visible.filter((e) => !e.parent_id && e.is_pinned).length,
    };
  }, [entries, currentUser?.isAdmin]);

  const topLevel = useMemo(() => {
    const list = entries.filter((e) => !e.parent_id);
    const filtered = filterMode === "pinned" ? list.filter((e) => e.is_pinned) : list;

    return [...filtered].sort((a, b) => {
      // Keep pinned messages at the top in all sort modes
      if (Boolean(b.is_pinned) !== Boolean(a.is_pinned)) {
        return Number(Boolean(b.is_pinned)) - Number(Boolean(a.is_pinned));
      }
      return sortMode === "newest"
        ? b.created_at.localeCompare(a.created_at)
        : a.created_at.localeCompare(b.created_at);
    });
  }, [entries, filterMode, sortMode]);

  const repliesByParent = useMemo(() => {
    const map = new Map<string, GuestbookEntry[]>();
    entries.forEach((e) => {
      if (!e.parent_id) return;
      const list = map.get(e.parent_id) ?? [];
      list.push(e);
      map.set(e.parent_id, list);
    });
    map.forEach((list) => list.sort((a, b) => a.created_at.localeCompare(b.created_at)));
    return map;
  }, [entries]);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const handleOAuthSignIn = async (provider: "github" | "google") => {
    if (!isSupabaseConfigured()) return;
    setErrorMsg(null);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=/${lang}/guestbook`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) setErrorMsg(error.message);
  };

  const openReply = (parentId: string, mentionTarget?: GuestbookEntry) => {
    if (replyTargetId === parentId && !mentionTarget) {
      setReplyTargetId(null);
      setReplyText("");
      return;
    }
    setReplyTargetId(parentId);
    if (mentionTarget) {
      const mention = mentionTarget.author_handle
        ? `@${mentionTarget.author_handle} `
        : `@${mentionTarget.author_name.replace(/\s+/g, "")} `;
      setReplyText(mention);
    } else {
      setReplyText("");
    }
  };

  const submitEntry = async (text: string, parentId: string | null) => {
    if (!currentUser || !isSupabaseConfigured()) return;
    const cleaned = text.trim();
    if (!cleaned) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("guestbook_entries")
        .insert({
          user_id: currentUser.id,
          parent_id: parentId,
          author_name: currentUser.name,
          author_handle: currentUser.handle,
          author_avatar: currentUser.avatar,
          author_provider: currentUser.provider,
          message: cleaned.slice(0, 500),
        })
        .select("*")
        .single();

      if (error || !data) {
        const msg = error?.message || "Failed to post message.";
        setErrorMsg(msg);
        toast(msg, "error");
        return;
      }

      const inserted = data as GuestbookEntry;
      setEntries((prev) => (prev.some((e) => e.id === inserted.id) ? prev : [inserted, ...prev]));
      if (parentId) {
        setReplyText("");
        setReplyTargetId(null);
        toast(lang === "id" ? "Balasan terkirim." : "Reply posted.", "success");
      } else {
        setMessage("");
        toast(lang === "id" ? "Pesan berhasil dikirim." : "Message posted.", "success");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (entryId: string) => {
    if (!currentUser || !isSupabaseConfigured()) return;
    const cleaned = editText.trim();
    if (!cleaned) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("guestbook_entries")
        .update({ message: cleaned.slice(0, 500) })
        .eq("id", entryId)
        .select("*")
        .single();

      if (error || !data) {
        const msg = error?.message || "Failed to update message.";
        setErrorMsg(msg);
        toast(msg, "error");
        return;
      }

      setEntries((prev) => prev.map((e) => (e.id === entryId ? (data as GuestbookEntry) : e)));
      setEditingId(null);
      setEditText("");
      toast(lang === "id" ? "Pesan diperbarui." : "Message updated.", "success");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLike = async (entry: GuestbookEntry) => {
    if (!currentUser || !isSupabaseConfigured() || likePendingId === entry.id) return;
    const wasLiked = likedSet.has(entry.id);
    setLikePendingId(entry.id);
    setErrorMsg(null);

    // Optimistic update
    setLikedSet((prev) => {
      const next = new Set(prev);
      if (wasLiked) next.delete(entry.id);
      else next.add(entry.id);
      return next;
    });
    setEntries((prev) =>
      prev.map((e) =>
        e.id === entry.id
          ? { ...e, likes_count: Math.max(0, e.likes_count + (wasLiked ? -1 : 1)) }
          : e
      )
    );

    try {
      const supabase = createClient();
      const { error } = wasLiked
        ? await supabase
            .from("guestbook_likes")
            .delete()
            .eq("entry_id", entry.id)
            .eq("user_id", currentUser.id)
        : await supabase
            .from("guestbook_likes")
            .insert({ entry_id: entry.id, user_id: currentUser.id });

      if (error) {
        // Revert optimistic state on error
        setLikedSet((prev) => {
          const next = new Set(prev);
          if (wasLiked) next.add(entry.id);
          else next.delete(entry.id);
          return next;
        });
        setEntries((prev) =>
          prev.map((e) =>
            e.id === entry.id
              ? { ...e, likes_count: Math.max(0, e.likes_count + (wasLiked ? 1 : -1)) }
              : e
          )
        );
        setErrorMsg(error.message);
      }
    } finally {
      setLikePendingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isSupabaseConfigured()) return;
    const ok = await confirm({
      eyebrow: lang === "id" ? "/Konfirmasi" : "/Confirm",
      title: lang === "id" ? "Hapus pesan ini?" : "Delete this message?",
      description:
        lang === "id"
          ? "Pesan dan balasan yang terhubung akan dihapus permanen."
          : "This message and any replies attached to it will be permanently removed.",
      confirmLabel: dict.guestbook.delete,
      cancelLabel: dict.guestbook.cancel,
      destructive: true,
    });
    if (!ok) return;
    setErrorMsg(null);
    const supabase = createClient();
    const { error } = await supabase.from("guestbook_entries").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      toast(error.message, "error");
      return;
    }
    setEntries((prev) => prev.filter((e) => e.id !== id && e.parent_id !== id));
    toast(lang === "id" ? "Pesan dihapus." : "Message deleted.", "success");
  };

  const handleTogglePin = async (entry: GuestbookEntry) => {
    if (!currentUser?.isAdmin || !isSupabaseConfigured()) return;
    setErrorMsg(null);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("guestbook_entries")
      .update({ is_pinned: !entry.is_pinned })
      .eq("id", entry.id)
      .select("*")
      .single();
    if (error || !data) {
      const msg = error?.message || "Pin update failed.";
      setErrorMsg(msg);
      toast(msg, "error");
      return;
    }
    setEntries((prev) => prev.map((e) => (e.id === entry.id ? (data as GuestbookEntry) : e)));
    toast(
      !entry.is_pinned
        ? lang === "id"
          ? "Pesan disematkan."
          : "Message pinned."
        : lang === "id"
          ? "Sematan dilepas."
          : "Message unpinned.",
      "success"
    );
  };

  const handleToggleHidden = async (entry: GuestbookEntry) => {
    if (!currentUser?.isAdmin || !isSupabaseConfigured()) return;
    setErrorMsg(null);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("guestbook_entries")
      .update({ is_hidden: !entry.is_hidden })
      .eq("id", entry.id)
      .select("*")
      .single();
    if (error || !data) {
      const msg = error?.message || "Moderation failed.";
      setErrorMsg(msg);
      toast(msg, "error");
      return;
    }
    toast(
      !entry.is_hidden
        ? lang === "id"
          ? "Pesan disembunyikan."
          : "Message hidden."
        : lang === "id"
          ? "Pesan ditampilkan kembali."
          : "Message restored.",
      "success"
    );
    setEntries((prev) => prev.map((e) => (e.id === entry.id ? (data as GuestbookEntry) : e)));
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-clip selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black">
      <Header activePage="guestbook" />

      <main className="mx-auto w-full max-w-[1440px]">
        <PageReveal>
          {/* ══ HERO ════════════════════════════════════════════════════════ */}
          <section className="px-6 pt-28 pb-10 md:px-16 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
            <div data-reveal="fade" className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <ScrambleText
                text={dict.guestbook.label}
                playOnMount
                playOnHover={false}
                className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
              />
              <span
                className="inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-800 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-400"
                title={liveConnected ? "Realtime sync active" : "Connecting..."}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    liveConnected
                      ? "bg-black dark:bg-white animate-pulse"
                      : "bg-zinc-400 dark:bg-zinc-600"
                  }`}
                />
                <span>{dict.guestbook.liveBadge}</span>
              </span>
            </div>

            <SplitText
              as="h1"
              text={dict.guestbook.title}
              className="font-serif text-[clamp(2.75rem,8vw,7rem)] uppercase leading-none tracking-tight"
            />
            <p
              data-reveal="blur"
              className="mt-6 max-w-xl font-mono text-xs leading-relaxed text-zinc-600 dark:text-zinc-400"
            >
              {dict.guestbook.sub}
            </p>

            {/* Merged 1px Hairline Stats Strip */}
            <div
              data-reveal-group
              className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-px bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800"
            >
              {[
                { label: dict.guestbook.statsMessages, value: stats.messages },
                { label: dict.guestbook.statsReplies, value: stats.replies },
                { label: dict.guestbook.statsParticipants, value: stats.participants },
                { label: dict.guestbook.statsPinned, value: stats.pinned },
              ].map((stat) => (
                <div key={stat.label} className="bg-zinc-50 dark:bg-black px-5 py-4">
                  <p className="font-serif text-2xl md:text-3xl leading-none">
                    <CountUp value={stat.value} pad={2} />
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div data-reveal="line" className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

          {/* ══ BOARD LAYOUT (Sticky Composer + Chat/Thread Stream) ═════════ */}
          <section className="px-6 py-12 md:px-16 md:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-10 xl:gap-14 items-start">
              {/* Left Sticky Composer / Auth Gate */}
              <aside data-reveal="left" className="lg:sticky lg:top-28 space-y-5">
                {!currentUser ? (
                  <div className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-6 space-y-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                        /Auth
                      </p>
                      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {dict.guestbook.signInPrompt}
                      </p>
                    </div>
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => void handleOAuthSignIn("github")}
                        className="w-full inline-flex items-center justify-center gap-2.5 bg-black dark:bg-white text-white dark:text-black px-5 py-3 font-mono text-xs uppercase tracking-widest hover:opacity-85 transition-opacity cursor-pointer"
                      >
                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                        </svg>
                        <span>{dict.guestbook.signInGithub}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleOAuthSignIn("google")}
                        className="w-full inline-flex items-center justify-center gap-2.5 border border-black dark:border-white bg-zinc-50 dark:bg-black text-black dark:text-white px-5 py-3 font-mono text-xs uppercase tracking-widest hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                      >
                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.23-.92 2.27-1.96 2.97v2.47h3.17c1.86-1.71 2.93-4.23 2.93-7.23 0-.69-.06-1.35-.23-1.19Z" />
                          <path d="M12.17 21.5c2.65 0 4.88-.88 6.5-2.38l-3.17-2.47c-.88.59-2 .94-3.33.94-2.56 0-4.73-1.73-5.51-4.05H3.39v2.54a9.83 9.83 0 0 0 8.78 5.42Z" />
                          <path d="M6.66 13.54a5.9 5.9 0 0 1 0-3.78V7.22H3.39a9.83 9.83 0 0 0 0 8.86l3.27-2.54Z" />
                          <path d="M12.17 5.71c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 2.77 14.82 1.8 12.17 1.8A9.83 9.83 0 0 0 3.39 7.22l3.27 2.54c.78-2.32 2.95-4.05 5.51-4.05Z" />
                        </svg>
                        <span>{dict.guestbook.signInGoogle}</span>
                      </button>
                    </div>
                    <p className="font-mono text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {dict.guestbook.authNotice}
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void submitEntry(message, null);
                    }}
                    className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-6 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <AvatarBox avatar={currentUser.avatar} name={currentUser.name} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="font-mono text-xs font-semibold truncate">
                              {currentUser.name}
                            </p>
                            {currentUser.isAdmin && (
                              <span className="bg-black dark:bg-white text-white dark:text-black px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-widest">
                                {dict.guestbook.authorBadge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            <ProviderIcon provider={currentUser.provider} />
                            <span>
                              {currentUser.handle ? `@${currentUser.handle}` : currentUser.provider}
                            </span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await confirm({
                            eyebrow: lang === "id" ? "/Konfirmasi" : "/Confirm",
                            title: lang === "id" ? "Keluar dari akun?" : "Sign out of your account?",
                            description:
                              lang === "id"
                                ? "Anda perlu masuk kembali untuk menulis pesan atau menyukai komentar."
                                : "You will need to sign in again to post messages or like entries.",
                            confirmLabel: dict.nav.signOut,
                            cancelLabel: dict.guestbook.cancel,
                            destructive: true,
                          });
                          if (!ok) return;
                          const supabase = createClient();
                          await supabase.auth.signOut();
                          window.location.reload();
                        }}
                        className="shrink-0 font-mono text-[11px] uppercase tracking-widest text-zinc-500 underline underline-offset-4 hover:text-black dark:hover:text-white cursor-pointer"
                      >
                        {dict.nav.signOut}
                      </button>
                    </div>

                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={500}
                      rows={4}
                      placeholder={dict.guestbook.placeholder}
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black p-3.5 text-sm text-black dark:text-white placeholder:text-zinc-400 focus:border-black dark:focus:border-white focus:outline-none"
                    />

                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                        {message.length} / 500
                      </span>
                      <button
                        type="submit"
                        disabled={submitting || !message.trim()}
                        className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest hover:opacity-85 transition-opacity disabled:opacity-40 cursor-pointer"
                      >
                        {submitting ? dict.guestbook.posting : dict.guestbook.submit}
                      </button>
                    </div>
                  </form>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="border border-black dark:border-white bg-zinc-50 dark:bg-black p-4 font-mono text-[11px]"
                  >
                    {errorMsg}
                  </div>
                )}
              </aside>

              {/* Right Stream Toolbar + Conversation Feed */}
              <div data-reveal="up" className="min-w-0 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-2" role="group" aria-label="Filter messages">
                    {(["all", "pinned"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={filterMode === mode}
                        onClick={() => setFilterMode(mode)}
                        className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors cursor-pointer ${
                          filterMode === mode
                            ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                            : "border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-black dark:hover:border-white"
                        }`}
                      >
                        {mode === "all" ? dict.guestbook.filterAll : dict.guestbook.filterPinned}
                        {mode === "pinned" && stats.pinned > 0 ? ` (${stats.pinned})` : ""}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2" role="group" aria-label="Sort messages">
                    {(["newest", "oldest"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={sortMode === mode}
                        onClick={() => setSortMode(mode)}
                        className={`font-mono text-[11px] uppercase tracking-widest px-2.5 py-1 transition-colors cursor-pointer ${
                          sortMode === mode
                            ? "text-black dark:text-white underline underline-offset-4"
                            : "text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
                        }`}
                      >
                        {mode === "newest" ? dict.guestbook.sortNewest : dict.guestbook.sortOldest}
                      </button>
                    ))}
                  </div>
                </div>

                {topLevel.length === 0 ? (
                  <div className="border border-dashed border-zinc-300 dark:border-zinc-800 p-12 text-center font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    {dict.guestbook.empty}
                  </div>
                ) : (
                  <div className="space-y-5">
                    {topLevel.map((entry) => {
                      const replies = repliesByParent.get(entry.id) ?? [];
                      const isOwner = currentUser?.id === entry.user_id;
                      const canEdit = Boolean(currentUser && (isOwner || currentUser.isAdmin));
                      const canDelete = Boolean(currentUser && (isOwner || currentUser.isAdmin));
                      const isLiked = likedSet.has(entry.id);
                      const isEditing = editingId === entry.id;

                      return (
                        <article
                          key={entry.id}
                          className={`border bg-zinc-50 dark:bg-black p-5 sm:p-6 space-y-4 transition-colors ${
                            entry.is_pinned
                              ? "border-black dark:border-white"
                              : entry.is_author
                                ? "border-zinc-400 dark:border-zinc-600"
                                : "border-zinc-200 dark:border-zinc-800"
                          } ${entry.is_hidden ? "opacity-60" : ""}`}
                        >
                          {/* Entry Header */}
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <AvatarBox avatar={entry.author_avatar} name={entry.author_name} />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-xs font-semibold truncate">
                                    {entry.author_name}
                                  </span>
                                  <ProviderIcon provider={entry.author_provider} />
                                  {entry.author_handle && (
                                    <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                                      @{entry.author_handle}
                                    </span>
                                  )}
                                  {entry.is_author && (
                                    <span className="bg-black dark:bg-white text-white dark:text-black px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-widest">
                                      {dict.guestbook.authorBadge}
                                    </span>
                                  )}
                                  {entry.is_pinned && (
                                    <span className="border border-black dark:border-white px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-widest inline-flex items-center gap-1">
                                      <svg className="h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                        <path d="M16 3v2h-1v5l2 2v2h-4v7l-1 1-1-1v-7H7v-2l2-2V5H8V3h8Z" />
                                      </svg>
                                      <span>{dict.guestbook.pinnedBadge}</span>
                                    </span>
                                  )}
                                  {entry.is_hidden && (
                                    <span className="border border-zinc-400 px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-widest">
                                      {dict.guestbook.hiddenBadge}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                  {formatDate(entry.created_at)}
                                  {entry.edited_at ? ` · (${dict.guestbook.editedBadge})` : ""}
                                </p>
                              </div>
                            </div>

                            {/* Like Button */}
                            <button
                              type="button"
                              disabled={!currentUser || likePendingId === entry.id}
                              onClick={() => void handleToggleLike(entry)}
                              title={currentUser ? dict.guestbook.like : dict.guestbook.likeSignInHint}
                              aria-label={`${dict.guestbook.like} (${entry.likes_count})`}
                              aria-pressed={isLiked}
                              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] tabular-nums transition-colors ${
                                isLiked
                                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                                  : "border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-black dark:hover:border-white"
                              } ${currentUser ? "cursor-pointer" : "opacity-60 cursor-default"}`}
                            >
                              <svg
                                className="h-3 w-3"
                                viewBox="0 0 24 24"
                                fill={isLiked ? "currentColor" : "none"}
                                stroke="currentColor"
                                strokeWidth="1.75"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinejoin="round"
                                  d="M12 20.5S4 15.2 4 9.5A4.5 4.5 0 0 1 12 6.8a4.5 4.5 0 0 1 8 2.7c0 5.7-8 11-8 11Z"
                                />
                              </svg>
                              <span>{entry.likes_count}</span>
                            </button>
                          </div>

                          {/* Message or Inline Editor */}
                          {isEditing ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                void handleSaveEdit(entry.id);
                              }}
                              className="space-y-2.5 sm:pl-12"
                            >
                              <textarea
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                maxLength={500}
                                rows={3}
                                className="w-full border border-zinc-400 dark:border-zinc-600 bg-zinc-50 dark:bg-black p-3 text-sm focus:border-black dark:focus:border-white focus:outline-none"
                              />
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                                  {editText.length} / 500
                                </span>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingId(null);
                                      setEditText("");
                                    }}
                                    className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest cursor-pointer"
                                  >
                                    {dict.guestbook.cancel}
                                  </button>
                                  <button
                                    type="submit"
                                    disabled={submitting || !editText.trim()}
                                    className="bg-black dark:bg-white text-white dark:text-black px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest disabled:opacity-40 cursor-pointer"
                                  >
                                    {submitting ? dict.guestbook.saving : dict.guestbook.saveEdit}
                                  </button>
                                </div>
                              </div>
                            </form>
                          ) : (
                            <p className="sm:pl-12 text-sm leading-relaxed whitespace-pre-wrap break-words text-zinc-800 dark:text-zinc-200">
                              {renderMessageWithMentions(entry.message)}
                            </p>
                          )}

                          {/* Action Bar */}
                          {(currentUser || replies.length > 0) && (
                            <div className="sm:pl-12 flex flex-wrap items-center justify-between gap-3 pt-1 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                              <div className="flex flex-wrap items-center gap-4">
                                {currentUser && (
                                  <button
                                    type="button"
                                    onClick={() => openReply(entry.id)}
                                    className="hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                                  >
                                    {replyTargetId === entry.id
                                      ? dict.guestbook.cancel
                                      : dict.guestbook.reply}
                                  </button>
                                )}
                                {canEdit && !isEditing && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingId(entry.id);
                                      setEditText(entry.message);
                                    }}
                                    className="hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                                  >
                                    {dict.guestbook.edit}
                                  </button>
                                )}
                                {currentUser?.isAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => void handleTogglePin(entry)}
                                    className="hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                                  >
                                    {entry.is_pinned ? dict.guestbook.unpin : dict.guestbook.pin}
                                  </button>
                                )}
                                {currentUser?.isAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => void handleToggleHidden(entry)}
                                    className="hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                                  >
                                    {entry.is_hidden ? dict.guestbook.show : dict.guestbook.hide}
                                  </button>
                                )}
                                {canDelete && (
                                  <button
                                    type="button"
                                    onClick={() => void handleDelete(entry.id)}
                                    className="hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                                  >
                                    {dict.guestbook.delete}
                                  </button>
                                )}
                              </div>
                              {replies.length > 0 && (
                                <span className="tabular-nums opacity-65">
                                  {replies.length} {dict.guestbook.statsReplies}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Threaded Replies */}
                          {replies.length > 0 && (
                            <div className="sm:ml-12 border-l border-zinc-300 dark:border-zinc-700 pl-4 sm:pl-5 space-y-4 pt-2">
                              {replies.map((reply) => {
                                const isReplyOwner = currentUser?.id === reply.user_id;
                                const canEditReply = Boolean(
                                  currentUser && (isReplyOwner || currentUser.isAdmin)
                                );
                                const canDeleteReply = Boolean(
                                  currentUser && (isReplyOwner || currentUser.isAdmin)
                                );
                                const isReplyLiked = likedSet.has(reply.id);
                                const isEditingReply = editingId === reply.id;

                                return (
                                  <div
                                    key={reply.id}
                                    className={`border p-3.5 sm:p-4 space-y-2 ${
                                      reply.is_author
                                        ? "border-black/40 dark:border-white/40 bg-zinc-50 dark:bg-black"
                                        : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black"
                                    }`}
                                  >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <AvatarBox
                                          avatar={reply.author_avatar}
                                          name={reply.author_name}
                                          small
                                        />
                                        <div className="min-w-0">
                                          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                                            <span className="font-semibold truncate">
                                              {reply.author_name}
                                            </span>
                                            <ProviderIcon provider={reply.author_provider} />
                                            {reply.is_author && (
                                              <span className="bg-black dark:bg-white text-white dark:text-black px-1.5 py-0.5 text-[11px] uppercase tracking-widest">
                                                {dict.guestbook.authorBadge}
                                              </span>
                                            )}
                                            <span className="text-zinc-500 dark:text-zinc-400">
                                              · {formatDate(reply.created_at)}
                                              {reply.edited_at
                                                ? ` · (${dict.guestbook.editedBadge})`
                                                : ""}
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        disabled={!currentUser || likePendingId === reply.id}
                                        onClick={() => void handleToggleLike(reply)}
                                        aria-label={`${dict.guestbook.like} (${reply.likes_count})`}
                                        aria-pressed={isReplyLiked}
                                        className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors ${
                                          isReplyLiked
                                            ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                                            : "border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:border-black dark:hover:border-white"
                                        } ${currentUser ? "cursor-pointer" : "opacity-60 cursor-default"}`}
                                      >
                                        <svg
                                          className="h-2.5 w-2.5"
                                          viewBox="0 0 24 24"
                                          fill={isReplyLiked ? "currentColor" : "none"}
                                          stroke="currentColor"
                                          strokeWidth="1.75"
                                          aria-hidden="true"
                                        >
                                          <path
                                            strokeLinejoin="round"
                                            d="M12 20.5S4 15.2 4 9.5A4.5 4.5 0 0 1 12 6.8a4.5 4.5 0 0 1 8 2.7c0 5.7-8 11-8 11Z"
                                          />
                                        </svg>
                                        <span>{reply.likes_count}</span>
                                      </button>
                                    </div>

                                    {isEditingReply ? (
                                      <form
                                        onSubmit={(e) => {
                                          e.preventDefault();
                                          void handleSaveEdit(reply.id);
                                        }}
                                        className="space-y-2"
                                      >
                                        <textarea
                                          value={editText}
                                          onChange={(e) => setEditText(e.target.value)}
                                          maxLength={500}
                                          rows={2}
                                          className="w-full border border-zinc-400 dark:border-zinc-600 bg-zinc-50 dark:bg-black p-2.5 text-xs focus:border-black dark:focus:border-white focus:outline-none"
                                        />
                                        <div className="flex justify-end gap-2">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingId(null);
                                              setEditText("");
                                            }}
                                            className="border border-zinc-300 dark:border-zinc-700 px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest cursor-pointer"
                                          >
                                            {dict.guestbook.cancel}
                                          </button>
                                          <button
                                            type="submit"
                                            disabled={submitting || !editText.trim()}
                                            className="bg-black dark:bg-white text-white dark:text-black px-3 py-1 font-mono text-[11px] uppercase tracking-widest disabled:opacity-40 cursor-pointer"
                                          >
                                            {dict.guestbook.saveEdit}
                                          </button>
                                        </div>
                                      </form>
                                    ) : (
                                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-zinc-700 dark:text-zinc-300">
                                        {renderMessageWithMentions(reply.message)}
                                      </p>
                                    )}

                                    {currentUser && !isEditingReply && (
                                      <div className="flex flex-wrap gap-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                                        <button
                                          type="button"
                                          onClick={() => openReply(entry.id, reply)}
                                          className="hover:text-black dark:hover:text-white cursor-pointer"
                                        >
                                          {dict.guestbook.reply}
                                        </button>
                                        {canEditReply && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingId(reply.id);
                                              setEditText(reply.message);
                                            }}
                                            className="hover:text-black dark:hover:text-white cursor-pointer"
                                          >
                                            {dict.guestbook.edit}
                                          </button>
                                        )}
                                        {canDeleteReply && (
                                          <button
                                            type="button"
                                            onClick={() => void handleDelete(reply.id)}
                                            className="hover:text-black dark:hover:text-white cursor-pointer"
                                          >
                                            {dict.guestbook.delete}
                                          </button>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Reply Composer */}
                          {replyTargetId === entry.id && currentUser && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                void submitEntry(replyText, entry.id);
                              }}
                              className="sm:ml-12 flex flex-col gap-2 pt-1"
                            >
                              <textarea
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                maxLength={500}
                                rows={2}
                                placeholder={dict.guestbook.replyPlaceholder}
                                className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black p-3 text-xs focus:border-black dark:focus:border-white focus:outline-none"
                              />
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                                  {replyText.length} / 500
                                </span>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReplyTargetId(null);
                                      setReplyText("");
                                    }}
                                    className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest cursor-pointer"
                                  >
                                    {dict.guestbook.cancel}
                                  </button>
                                  <button
                                    type="submit"
                                    disabled={submitting || !replyText.trim()}
                                    className="bg-black dark:bg-white text-white dark:text-black px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest disabled:opacity-40 cursor-pointer"
                                  >
                                    {dict.guestbook.replySubmit}
                                  </button>
                                </div>
                              </div>
                            </form>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        </PageReveal>

        <Footer time={time} />
      </main>
    </div>
  );
}
