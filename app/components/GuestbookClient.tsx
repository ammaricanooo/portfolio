"use client";

import { useMemo, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { createClient, isSupabaseConfigured } from "../lib/supabase/client";
import { useClock } from "../lib/useClock";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import PageReveal from "./PageReveal";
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
  currentUser: GuestbookUser | null;
}

export default function GuestbookClient({
  initialEntries,
  currentUser,
}: GuestbookClientProps) {
  const time = useClock();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);

  const [entries, setEntries] = useState<GuestbookEntry[]>(initialEntries);
  const [message, setMessage] = useState("");
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const topLevel = useMemo(
    () =>
      entries
        .filter((e) => !e.parent_id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [entries]
  );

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

  const handleGitHubSignIn = async () => {
    if (!isSupabaseConfigured()) return;
    setErrorMsg(null);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=/${lang}/guestbook`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo },
    });
    if (error) setErrorMsg(error.message);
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
        setErrorMsg(error?.message || "Failed to post message.");
        return;
      }

      setEntries((prev) => [data as GuestbookEntry, ...prev]);
      if (parentId) {
        setReplyText("");
        setReplyTargetId(null);
      } else {
        setMessage("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { error } = await supabase.from("guestbook_entries").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setEntries((prev) => prev.filter((e) => e.id !== id && e.parent_id !== id));
  };

  const handleToggleHidden = async (entry: GuestbookEntry) => {
    if (!currentUser?.isAdmin || !isSupabaseConfigured()) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("guestbook_entries")
      .update({ is_hidden: !entry.is_hidden })
      .eq("id", entry.id)
      .select("*")
      .single();
    if (error || !data) {
      setErrorMsg(error?.message || "Moderation failed.");
      return;
    }
    setEntries((prev) => prev.map((e) => (e.id === entry.id ? (data as GuestbookEntry) : e)));
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-hidden selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black">
      <Header activePage="guestbook" />

      <main className="w-full">
        <PageReveal>
        <section className="px-6 pt-[18vh] pb-12 md:px-16 md:pt-[26vh]">
          <p data-reveal="fade" className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-6">
            {dict.guestbook.label}
          </p>
          <h1 data-reveal="up" className="font-serif text-[clamp(2.75rem,8vw,7rem)] uppercase leading-none tracking-tight">
            {dict.guestbook.title}
          </h1>
          <p data-reveal="up" className="mt-6 max-w-xl font-mono text-xs uppercase leading-relaxed text-zinc-500 dark:text-zinc-400">
            {dict.guestbook.sub}
          </p>
        </section>

        <section className="border-t border-zinc-200 dark:border-zinc-800 px-6 py-12 md:px-16 md:py-16">
          <div data-reveal="up" className="max-w-3xl space-y-10">
            {/* Composer / Auth Gate */}
            {!currentUser ? (
              <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 space-y-4">
                <p className="font-mono text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  {dict.guestbook.signInPrompt}
                </p>
                <button
                  type="button"
                  onClick={handleGitHubSignIn}
                  className="inline-flex items-center gap-3 bg-black dark:bg-white text-white dark:text-black px-6 py-3 font-mono text-xs uppercase tracking-widest hover:opacity-85 transition-opacity cursor-pointer"
                >
                  <span>{dict.guestbook.signInGithub}</span>
                </button>
                <p className="font-mono text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {dict.guestbook.authNotice}
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitEntry(message, null);
                }}
                className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  <span>
                    {dict.guestbook.signedInAs}{" "}
                    <strong className="text-black dark:text-white">
                      {currentUser.handle ? `@${currentUser.handle}` : currentUser.name}
                    </strong>
                    {currentUser.isAdmin ? " · ADMIN" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      const supabase = createClient();
                      await supabase.auth.signOut();
                      window.location.reload();
                    }}
                    className="underline underline-offset-4 hover:text-black dark:hover:text-white cursor-pointer"
                  >
                    {dict.nav.signOut}
                  </button>
                </div>

                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder={dict.guestbook.placeholder}
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black p-3.5 text-sm text-black dark:text-white placeholder:text-zinc-400 focus:border-black dark:focus:border-white focus:outline-none"
                />

                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                    {message.length} / 500
                  </span>
                  <button
                    type="submit"
                    disabled={submitting || !message.trim()}
                    className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest disabled:opacity-40 cursor-pointer"
                  >
                    {submitting ? dict.guestbook.posting : dict.guestbook.submit}
                  </button>
                </div>
              </form>
            )}

            {errorMsg && (
              <div className="border border-black dark:border-white p-4 font-mono text-xs text-black dark:text-white">
                {errorMsg}
              </div>
            )}

            {/* Threaded Entries */}
            {topLevel.length === 0 ? (
              <div className="border border-dashed border-zinc-300 dark:border-zinc-800 p-10 text-center font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {dict.guestbook.empty}
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
                {topLevel.map((entry) => {
                  const replies = repliesByParent.get(entry.id) ?? [];
                  const canDelete =
                    currentUser && (currentUser.id === entry.user_id || currentUser.isAdmin);

                  return (
                    <article key={entry.id} className="py-6 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          {entry.author_avatar ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={entry.author_avatar}
                              alt={entry.author_name}
                              className="h-8 w-8 object-cover border border-zinc-200 dark:border-zinc-800 grayscale"
                            />
                          ) : (
                            <div className="h-8 w-8 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center font-mono text-[10px]">
                              {entry.author_name.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-semibold truncate">
                              {entry.author_name}
                              {entry.author_handle && (
                                <span className="ml-2 font-normal text-zinc-500 dark:text-zinc-400">
                                  @{entry.author_handle}
                                </span>
                              )}
                              {entry.is_hidden && (
                                <span className="ml-2 border border-zinc-400 px-1.5 py-0.5 text-[9px] uppercase">
                                  {dict.guestbook.hiddenBadge}
                                </span>
                              )}
                            </p>
                            <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                              {formatDate(entry.created_at)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                          {currentUser && (
                            <button
                              type="button"
                              onClick={() =>
                                setReplyTargetId((prev) => (prev === entry.id ? null : entry.id))
                              }
                              className="hover:text-black dark:hover:text-white cursor-pointer"
                            >
                              {replyTargetId === entry.id
                                ? dict.guestbook.cancel
                                : dict.guestbook.reply}
                            </button>
                          )}
                          {currentUser?.isAdmin && (
                            <button
                              type="button"
                              onClick={() => void handleToggleHidden(entry)}
                              className="hover:text-black dark:hover:text-white cursor-pointer"
                            >
                              {entry.is_hidden ? dict.guestbook.show : dict.guestbook.hide}
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => void handleDelete(entry.id)}
                              className="hover:text-black dark:hover:text-white cursor-pointer"
                            >
                              {dict.guestbook.delete}
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="pl-11 text-sm leading-relaxed whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">
                        {entry.message}
                      </p>

                      {/* Threaded Replies */}
                      {replies.length > 0 && (
                        <div className="ml-6 sm:ml-11 border-l border-zinc-300 dark:border-zinc-700 pl-5 space-y-4">
                          {replies.map((reply) => {
                            const canDeleteReply =
                              currentUser &&
                              (currentUser.id === reply.user_id || currentUser.isAdmin);
                            return (
                              <div key={reply.id} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                                  <span className="truncate">
                                    <strong>{reply.author_name}</strong>{" "}
                                    <span className="text-zinc-500 dark:text-zinc-400">
                                      · {formatDate(reply.created_at)}
                                    </span>
                                  </span>
                                  {canDeleteReply && (
                                    <button
                                      type="button"
                                      onClick={() => void handleDelete(reply.id)}
                                      className="uppercase tracking-widest text-zinc-500 hover:text-black dark:hover:text-white cursor-pointer"
                                    >
                                      {dict.guestbook.delete}
                                    </button>
                                  )}
                                </div>
                                <p className="text-sm leading-relaxed whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
                                  {reply.message}
                                </p>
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
                          className="ml-6 sm:ml-11 flex flex-col gap-2 pt-1"
                        >
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            maxLength={500}
                            rows={2}
                            placeholder={dict.guestbook.replyPlaceholder}
                            className="w-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 p-3 text-xs focus:border-black dark:focus:border-white focus:outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyTargetId(null);
                                setReplyText("");
                              }}
                              className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer"
                            >
                              {dict.guestbook.cancel}
                            </button>
                            <button
                              type="submit"
                              disabled={submitting || !replyText.trim()}
                              className="bg-black dark:bg-white text-white dark:text-black px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest disabled:opacity-40 cursor-pointer"
                            >
                              {dict.guestbook.replySubmit}
                            </button>
                          </div>
                        </form>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
        </PageReveal>

        <Footer time={time} />
      </main>
    </div>
  );
}
