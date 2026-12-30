"use client";

import { useMemo, useState, type ReactNode } from "react";
import TransitionLink from "./TransitionLink";
import { useConfirm } from "./ConfirmDialogProvider";
import { useToast } from "./ToastProvider";
import {
  PRIMARY_CTA_CLASS,
  PRIMARY_CTA_TEXT_CLASS,
  PrimaryCtaSweep,
} from "./PrimaryCta";
import { createClient, isSupabaseConfigured } from "../lib/supabase/client";
import type { BlogComment } from "../lib/types";

export interface CommentUser {
  id: string;
  name: string;
  handle: string | null;
  avatar: string | null;
  provider: string;
  isAdmin: boolean;
}

interface BlogCommentsProps {
  postId: number;
  lang: "en" | "id";
  signInNextPath: string;
  initialComments: BlogComment[];
  currentUser: CommentUser | null;
}

function renderBodyWithMentions(text: string): ReactNode[] {
  const parts = text.split(/(@[a-zA-Z0-9._-]+)/g);
  return parts.map((part, idx) =>
    part.startsWith("@") && part.length > 1 ? (
      <span
        key={idx}
        className="font-mono text-[0.9em] font-medium underline decoration-zinc-400 underline-offset-4 dark:decoration-zinc-600"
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
  const sizeClass = small ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-[11px]";
  const cleaned = avatar?.trim() || "";
  const isValid =
    Boolean(cleaned) &&
    failedUrl !== cleaned &&
    (cleaned.startsWith("https://") ||
      cleaned.startsWith("http://") ||
      cleaned.startsWith("/"));

  if (isValid) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={cleaned}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(cleaned)}
        className={`${sizeClass} shrink-0 border border-zinc-200 object-cover grayscale dark:border-zinc-800`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center border border-zinc-300 font-mono uppercase dark:border-zinc-700`}
    >
      {name.trim().slice(0, 1).toUpperCase() || "?"}
    </div>
  );
}

export default function BlogComments({
  postId,
  lang,
  signInNextPath,
  initialComments,
  currentUser,
}: BlogCommentsProps) {
  const isId = lang === "id";
  const { toast } = useToast();
  const confirm = useConfirm();

  const [comments, setComments] = useState<BlogComment[]>(initialComments);
  const [draft, setDraft] = useState("");
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const visibleComments = useMemo(
    () => (currentUser?.isAdmin ? comments : comments.filter((c) => !c.is_hidden)),
    [comments, currentUser?.isAdmin]
  );

  const { topLevel, repliesByParent } = useMemo(() => {
    const roots: BlogComment[] = [];
    const map = new Map<string, BlogComment[]>();

    for (const c of visibleComments) {
      if (!c.parent_id) {
        roots.push(c);
      } else {
        const list = map.get(c.parent_id) ?? [];
        list.push(c);
        map.set(c.parent_id, list);
      }
    }

    return { topLevel: roots, repliesByParent: map };
  }, [visibleComments]);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(isId ? "id-ID" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const handleSubmit = async (e: React.FormEvent, parentId: string | null = null) => {
    e.preventDefault();
    if (!currentUser || !isSupabaseConfigured()) return;

    const raw = (parentId ? replyDraft : draft).trim();
    if (!raw) return;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("blog_comments")
        .insert({
          post_id: postId,
          user_id: currentUser.id,
          parent_id: parentId,
          author_name: currentUser.name,
          author_handle: currentUser.handle,
          author_avatar: currentUser.avatar,
          author_provider: currentUser.provider,
          body: raw,
        })
        .select("*")
        .single();

      if (error || !data) {
        toast(isId ? "Gagal mengirim komentar." : "Unable to post comment.", "error");
        return;
      }

      setComments((prev) => [...prev, data as BlogComment]);
      if (parentId) {
        setReplyDraft("");
        setReplyTargetId(null);
      } else {
        setDraft("");
      }
      toast(isId ? "Komentar terkirim." : "Comment posted.", "success");
    } catch {
      toast(isId ? "Gagal mengirim komentar." : "Unable to post comment.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (commentId: string) => {
    const body = editDraft.trim();
    if (!body) return;
    setBusyId(commentId);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("blog_comments")
        .update({ body })
        .eq("id", commentId)
        .select("*")
        .single();

      if (error || !data) {
        toast(isId ? "Gagal memperbarui komentar." : "Unable to update comment.", "error");
        return;
      }

      setComments((prev) =>
        prev.map((item) => (item.id === commentId ? (data as BlogComment) : item))
      );
      setEditingId(null);
      setEditDraft("");
      toast(isId ? "Komentar diperbarui." : "Comment updated.", "success");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleHidden = async (comment: BlogComment) => {
    setBusyId(comment.id);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("blog_comments")
        .update({ is_hidden: !comment.is_hidden })
        .eq("id", comment.id)
        .select("*")
        .single();

      if (error || !data) {
        toast(isId ? "Gagal mengubah visibilitas." : "Unable to update visibility.", "error");
        return;
      }

      setComments((prev) =>
        prev.map((item) => (item.id === comment.id ? (data as BlogComment) : item))
      );
      toast(
        comment.is_hidden
          ? isId
            ? "Komentar ditampilkan."
            : "Comment restored."
          : isId
            ? "Komentar disembunyikan."
            : "Comment hidden.",
        "success"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (comment: BlogComment) => {
    const ok = await confirm({
      title: isId ? "Hapus komentar?" : "Delete comment?",
      description: isId
        ? "Komentar ini beserta balasannya akan dihapus permanen."
        : "This comment and any replies under it will be permanently deleted.",
      confirmLabel: isId ? "Hapus" : "Delete",
      cancelLabel: isId ? "Batal" : "Cancel",
      destructive: true,
    });
    if (!ok) return;

    setBusyId(comment.id);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("blog_comments").delete().eq("id", comment.id);
      if (error) {
        toast(isId ? "Gagal menghapus komentar." : "Unable to delete comment.", "error");
        return;
      }
      setComments((prev) =>
        prev.filter((item) => item.id !== comment.id && item.parent_id !== comment.id)
      );
      toast(isId ? "Komentar dihapus." : "Comment deleted.", "success");
    } finally {
      setBusyId(null);
    }
  };

  const openReply = (rootParentId: string, targetComment: BlogComment, isReply: boolean) => {
    if (!isReply && replyTargetId === rootParentId) {
      setReplyTargetId(null);
      setReplyDraft("");
      return;
    }
    setReplyTargetId(rootParentId);
    if (isReply) {
      const mention = targetComment.author_handle
        ? `@${targetComment.author_handle} `
        : `@${targetComment.author_name.replace(/\s+/g, "")} `;
      setReplyDraft(mention);
    } else {
      setReplyDraft("");
    }
  };

  const renderComment = (comment: BlogComment, rootParentId: string, isReply = false) => {
    const isOwner = Boolean(currentUser && currentUser.id === comment.user_id);
    const canDelete = isOwner || Boolean(currentUser?.isAdmin);
    const isEditing = editingId === comment.id;
    const isBusy = busyId === comment.id;

    return (
      <article
        key={comment.id}
        className={`${comment.is_hidden ? "opacity-55" : ""} space-y-2.5`}
      >
        <div className="flex items-start gap-3">
          <AvatarBox avatar={comment.author_avatar} name={comment.author_name} small={isReply} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-sm font-medium leading-none">{comment.author_name}</span>
              {comment.author_handle && (
                <span className="font-mono text-[11px] text-zinc-500">
                  @{comment.author_handle}
                </span>
              )}
              {comment.is_author && (
                <span className="border border-black px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-black dark:border-white dark:text-white">
                  Author
                </span>
              )}
              {comment.is_hidden && (
                <span className="border border-zinc-400 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                  {isId ? "Tersembunyi" : "Hidden"}
                </span>
              )}
              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                {formatDate(comment.created_at)}
                {comment.edited_at ? (isId ? " · diedit" : " · edited") : ""}
              </span>
            </div>

            {isEditing ? (
              <div className="mt-3 space-y-2">
                <textarea
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  maxLength={2000}
                  rows={3}
                  className="w-full resize-y border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm focus:border-black focus:outline-none dark:border-zinc-700 dark:bg-black dark:focus:border-white"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setEditDraft("");
                    }}
                    className="border border-zinc-300 px-3 py-1 font-mono text-[10px] uppercase tracking-widest hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
                  >
                    {isId ? "Batal" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || !editDraft.trim()}
                    onClick={() => void handleSaveEdit(comment.id)}
                    className={`${PRIMARY_CTA_CLASS} px-3 py-1 font-mono text-[10px] uppercase tracking-widest`}
                  >
                    <PrimaryCtaSweep />
                    <span className={PRIMARY_CTA_TEXT_CLASS}>
                      {isId ? "Simpan" : "Save"}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {renderBodyWithMentions(comment.body)}
              </p>
            )}

            {!isEditing && (
              <div className="mt-2.5 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                {currentUser && (
                  <button
                    type="button"
                    onClick={() => openReply(rootParentId, comment, isReply)}
                    className="hover:text-black dark:hover:text-white cursor-pointer"
                  >
                    {!isReply && replyTargetId === rootParentId
                      ? isId
                        ? "Tutup"
                        : "Close"
                      : isId
                        ? "Balas"
                        : "Reply"}
                  </button>
                )}
                {isOwner && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setEditingId(comment.id);
                      setEditDraft(comment.body);
                    }}
                    className="hover:text-black dark:hover:text-white cursor-pointer"
                  >
                    Edit
                  </button>
                )}
                {currentUser?.isAdmin && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleHidden(comment)}
                    className="hover:text-black dark:hover:text-white cursor-pointer"
                  >
                    {comment.is_hidden
                      ? isId
                        ? "Tampilkan"
                        : "Unhide"
                      : isId
                        ? "Sembunyikan"
                        : "Hide"}
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(comment)}
                    className="hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  >
                    {isId ? "Hapus" : "Delete"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      aria-label={isId ? "Komentar artikel" : "Article comments"}
      className="mt-14 border-t border-zinc-200 pt-10 dark:border-zinc-800"
    >
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            /Comments
          </p>
          <h2 className="mt-1 font-serif text-2xl md:text-3xl leading-tight">
            {isId ? "Diskusi & Komentar" : "Discussion"}
          </h2>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 tabular-nums">
          {visibleComments.length}{" "}
          {isId
            ? "komentar"
            : visibleComments.length === 1
              ? "comment"
              : "comments"}
        </span>
      </div>

      {/* Composer or sign-in prompt */}
      {currentUser ? (
        <form onSubmit={(e) => void handleSubmit(e, null)} className="mb-10 space-y-3">
          <div className="flex items-center gap-2.5">
            <AvatarBox avatar={currentUser.avatar} name={currentUser.name} small />
            <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
              {currentUser.name}
              {currentUser.handle ? ` (@${currentUser.handle})` : ""}
            </span>
          </div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder={
              isId
                ? "Tulis tanggapan, pertanyaan, atau pengalamanmu..."
                : "Share a thought, question, or counterexample..."
            }
            className="w-full resize-y border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm focus:border-black focus:outline-none dark:border-zinc-800 dark:bg-black dark:focus:border-white"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
              {draft.length}/2000
            </span>
            <button
              type="submit"
              disabled={submitting || !draft.trim()}
              className={`${PRIMARY_CTA_CLASS} px-5 py-2 font-mono text-[11px] uppercase tracking-widest`}
            >
              <PrimaryCtaSweep />
              <span className={PRIMARY_CTA_TEXT_CLASS}>
                {submitting
                  ? "..."
                  : isId
                    ? "Kirim Komentar"
                    : "Post Comment"}
              </span>
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-10 flex flex-col gap-4 border border-zinc-200 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {isId
              ? "Masuk dulu untuk ikut menulis komentar atau membalas diskusi."
              : "Sign in to join the conversation or reply to a comment."}
          </p>
          <TransitionLink
            href={`/${lang}/signin?next=${encodeURIComponent(signInNextPath)}`}
            className={`${PRIMARY_CTA_CLASS} shrink-0 px-4 py-2 font-mono text-[11px] uppercase tracking-widest`}
          >
            <PrimaryCtaSweep />
            <span className={PRIMARY_CTA_TEXT_CLASS}>
              {isId ? "Masuk" : "Sign In"}
            </span>
          </TransitionLink>
        </div>
      )}

      {/* Comments list */}
      {topLevel.length === 0 ? (
        <p className="border-t border-zinc-200 py-8 font-mono text-xs uppercase tracking-widest text-zinc-500 dark:border-zinc-800">
          {isId ? "Belum ada komentar. Jadilah yang pertama." : "No comments yet. Start the thread."}
        </p>
      ) : (
        <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {topLevel.map((comment) => {
            const replies = repliesByParent.get(comment.id) ?? [];
            return (
              <div key={comment.id} className="py-6 space-y-5">
                {renderComment(comment, comment.id, false)}

                {replies.length > 0 && (
                  <div className="ml-4 space-y-4 border-l border-zinc-200 pl-4 md:ml-11 md:pl-5 dark:border-zinc-800">
                    {replies.map((reply) => renderComment(reply, comment.id, true))}
                  </div>
                )}

                {replyTargetId === comment.id && currentUser && (
                  <form
                    onSubmit={(e) => void handleSubmit(e, comment.id)}
                    className="ml-4 space-y-2 border-l border-zinc-300 pl-4 md:ml-11 md:pl-5 dark:border-zinc-700"
                  >
                    <textarea
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      maxLength={2000}
                      rows={2}
                      placeholder={
                        isId
                          ? `Balas ${comment.author_name}...`
                          : `Reply to ${comment.author_name}...`
                      }
                      className="w-full resize-y border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm focus:border-black focus:outline-none dark:border-zinc-800 dark:bg-black dark:focus:border-white"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTargetId(null);
                          setReplyDraft("");
                        }}
                        className="border border-zinc-300 px-3 py-1 font-mono text-[10px] uppercase tracking-widest hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
                      >
                        {isId ? "Batal" : "Cancel"}
                      </button>
                      <button
                        type="submit"
                        disabled={submitting || !replyDraft.trim()}
                        className={`${PRIMARY_CTA_CLASS} px-3 py-1 font-mono text-[10px] uppercase tracking-widest`}
                      >
                        <PrimaryCtaSweep />
                        <span className={PRIMARY_CTA_TEXT_CLASS}>
                          {submitting ? "..." : isId ? "Kirim Balasan" : "Post Reply"}
                        </span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
