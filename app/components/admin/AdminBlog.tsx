"use client";

import { useRef, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { useConfirm } from "../ConfirmDialogProvider";
import { useToast } from "../ToastProvider";
import RichMarkdownEditor from "../RichMarkdownEditor";
import { applyUploadedUrls, deleteStoredAssetIfManaged, usePendingUploads } from "./adminAssets";
import { AdminPageHeader, StickySaveBar, useAdminFormShortcuts } from "./AdminFormUi";
import type { BlogPostItem } from "../../lib/types";

export default function AdminBlog({
  initialBlog,
}: {
  initialBlog: BlogPostItem[];
}) {
  const { toast } = useToast();
  const confirm = useConfirm();
  const pending = usePendingUploads();
  const formRef = useRef<HTMLFormElement>(null);
  const submitModeRef = useRef<"publish" | "draft" | null>(null);

  const [blog, setBlog] = useState<BlogPostItem[]>(initialBlog);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [blogLangTab, setBlogLangTab] = useState<"en" | "id">("en");
  const [blogFilter, setBlogFilter] = useState<"all" | "published" | "draft">("all");
  const [bPublished, setBPublished] = useState(true);
  const [bTitleEn, setBTitleEn] = useState("");
  const [bTitleId, setBTitleId] = useState("");
  const [bSlug, setBSlug] = useState("");
  const [originalSlug, setOriginalSlug] = useState("");
  const [bCat, setBCat] = useState("Engineering");
  const [bCoverImg, setBCoverImg] = useState("");
  const [bExcerptEn, setBExcerptEn] = useState("");
  const [bExcerptId, setBExcerptId] = useState("");
  const [bContentEn, setBContentEn] = useState("");
  const [bContentId, setBContentId] = useState("");
  const [busy, setBusy] = useState(false);

  const isDirty = Boolean(
    editingPostId !== null ||
      bTitleEn.trim() ||
      bTitleId.trim() ||
      bSlug.trim() ||
      bCoverImg.trim() ||
      bExcerptEn.trim() ||
      bExcerptId.trim() ||
      bContentEn.trim() ||
      bContentId.trim()
  );
  useAdminFormShortcuts({ formRef, isDirty, busy });

  const normalizeSlug = (raw: string) =>
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const resetForm = () => {
    pending.clear();
    setEditingPostId(null);
    setBlogLangTab("en");
    setBPublished(true);
    submitModeRef.current = null;
    setBTitleEn("");
    setBTitleId("");
    setBSlug("");
    setOriginalSlug("");
    setBCat("Engineering");
    setBCoverImg("");
    setBExcerptEn("");
    setBExcerptId("");
    setBContentEn("");
    setBContentId("");
  };

  const isEnTab = blogLangTab === "en";
  const activeTitle = isEnTab ? bTitleEn : bTitleId;
  const setActiveTitle = isEnTab ? setBTitleEn : setBTitleId;
  const activeExcerpt = isEnTab ? bExcerptEn : bExcerptId;
  const setActiveExcerpt = isEnTab ? setBExcerptEn : setBExcerptId;
  const activeContent = isEnTab ? bContentEn : bContentId;
  const setActiveContent = isEnTab ? setBContentEn : setBContentId;
  const hasEn = Boolean(bTitleEn.trim() || bContentEn.trim());
  const hasId = Boolean(bTitleId.trim() || bContentId.trim());

  const draftCount = blog.filter((p) => !p.published).length;
  const publishedCount = blog.length - draftCount;
  const visibleBlog = blog.filter((p) => {
    if (blogFilter === "published") return p.published;
    if (blogFilter === "draft") return !p.published;
    return true;
  });

  return (
    <div className="space-y-10">
      <AdminPageHeader
        eyebrow="/Admin · Content"
        title="Blog"
        description="Write bilingual articles (EN/ID), insert tables and R2 images, and save drafts before publishing."
      />

      <form
        ref={formRef}
        onSubmit={async (e) => {
          e.preventDefault();
          const rawTitleEn = bTitleEn.trim();
          const rawTitleId = bTitleId.trim();
          const rawExcerptEn = bExcerptEn.trim();
          const rawExcerptId = bExcerptId.trim();
          const rawContentEn = bContentEn.trim();
          const rawContentId = bContentId.trim();

          if (!rawTitleEn && !rawTitleId) {
            toast("Please enter a post title in EN or ID.", "error");
            return;
          }
          if (!rawContentEn && !rawContentId) {
            toast("Please write article content in EN or ID.", "error");
            return;
          }

          const titleEn = rawTitleEn || rawTitleId;
          const titleId = rawTitleId || rawTitleEn;
          const excerptEn = rawExcerptEn || rawExcerptId;
          const excerptId = rawExcerptId || rawExcerptEn;
          const contentEn = rawContentEn || rawContentId;
          const contentId = rawContentId || rawContentEn;
          const fallbackNotes: string[] = [];
          if (!rawTitleEn || !rawContentEn) fallbackNotes.push("EN copied from ID");
          if (!rawTitleId || !rawContentId) fallbackNotes.push("ID copied from EN");
          const suffix = fallbackNotes.length > 0 ? ` (${fallbackNotes.join(", ")})` : "";

          const submitMode = submitModeRef.current;
          submitModeRef.current = null;
          const targetPublished =
            submitMode === "draft"
              ? false
              : submitMode === "publish"
                ? true
                : editingPostId !== null
                  ? bPublished
                  : false;

          setBusy(true);
          try {
            const replacements = await pending.flush(
              [bCoverImg, contentEn, contentId],
              (msg) => toast(msg, "error")
            );
            if (!replacements) return;

            const finalCoverImg = applyUploadedUrls(bCoverImg.trim(), replacements);
            const finalContentEn = applyUploadedUrls(contentEn, replacements);
            const finalContentId = applyUploadedUrls(contentId, replacements);

            const supabase = createClient();
            const generatedSlug = normalizeSlug(titleEn) || `post-${Date.now()}`;
            const manualSlug = normalizeSlug(bSlug);
            const finalSlug =
              editingPostId !== null
                ? manualSlug || originalSlug || generatedSlug
                : manualSlug || generatedSlug;

            if (editingPostId !== null) {
              const { data, error } = await supabase
                .from("blog_posts")
                .update({
                  slug: finalSlug,
                  title_en: titleEn,
                  title_id: titleId,
                  category: bCat.trim() || "Engineering",
                  cover_img: finalCoverImg,
                  excerpt_en: excerptEn,
                  excerpt_id: excerptId,
                  content_en: finalContentEn,
                  content_id: finalContentId,
                  published: targetPublished,
                })
                .eq("id", editingPostId)
                .select("*")
                .single();
              if (error || !data) {
                const msg =
                  error?.code === "23505"
                    ? "That slug is already used by another post."
                    : error?.message || "Update failed.";
                toast(msg, "error");
                return;
              }
              setBlog((prev) => prev.map((x) => (x.id === editingPostId ? (data as BlogPostItem) : x)));
              resetForm();
              toast(`${targetPublished ? "Blog post published." : "Draft saved."}${suffix}`, "success");
            } else {
              const { data, error } = await supabase
                .from("blog_posts")
                .insert({
                  slug: finalSlug,
                  title_en: titleEn,
                  title_id: titleId,
                  category: bCat.trim() || "Engineering",
                  cover_img: finalCoverImg,
                  excerpt_en: excerptEn,
                  excerpt_id: excerptId,
                  content_en: finalContentEn,
                  content_id: finalContentId,
                  published: targetPublished,
                })
                .select("*")
                .single();
              if (error || !data) {
                const msg =
                  error?.code === "23505"
                    ? "That slug is already used by another post."
                    : error?.message || "Insert failed.";
                toast(msg, "error");
                return;
              }
              setBlog((prev) => [data as BlogPostItem, ...prev]);
              resetForm();
              toast(`${targetPublished ? "Blog post published." : "Draft saved."}${suffix}`, "success");
            }
          } finally {
            setBusy(false);
          }
        }}
        className="grid grid-cols-1 gap-4 border border-zinc-200 bg-zinc-50 p-6 md:grid-cols-2 dark:border-zinc-800 dark:bg-black"
      >
        <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div role="tablist" aria-label="Blog language" className="inline-flex border border-zinc-300 dark:border-zinc-700">
            <button
              type="button"
              role="tab"
              aria-selected={isEnTab}
              onClick={() => setBlogLangTab("en")}
              className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer ${
                isEnTab
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              EN · English {hasEn ? "●" : "○"}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isEnTab}
              onClick={() => setBlogLangTab("id")}
              className={`border-l border-zinc-300 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer dark:border-zinc-700 ${
                !isEnTab
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              ID · Indonesia {hasId ? "●" : "○"}
            </button>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            {editingPostId !== null ? `${bPublished ? "PUBLISHED" : "DRAFT"} · ` : ""}
            {isEnTab ? "Editing English version" : "Mengedit versi Bahasa Indonesia"}
          </p>
        </div>

        <input placeholder={isEnTab ? "Post Title (English)" : "Judul Artikel (Bahasa Indonesia)"} value={activeTitle} onChange={(e) => setActiveTitle(e.target.value)} className="w-full min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input placeholder="Category" value={bCat} onChange={(e) => setBCat(e.target.value)} className="w-full min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <div className="md:col-span-2 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="URL slug (optional, auto-generated from EN title if empty)"
              value={bSlug}
              onChange={(e) => setBSlug(e.target.value)}
              onBlur={() => {
                if (bSlug.trim()) setBSlug(normalizeSlug(bSlug));
              }}
              className="flex-1 min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs dark:border-zinc-700 dark:bg-black"
            />
            <button
              type="button"
              onClick={() => {
                const source = bTitleEn.trim() || bTitleId.trim();
                if (!source) {
                  toast("Enter a post title first.", "error");
                  return;
                }
                setBSlug(normalizeSlug(source));
              }}
              className="shrink-0 border border-zinc-300 px-3 py-2 font-mono text-[10px] uppercase tracking-widest hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
            >
              Generate
            </button>
          </div>
          {editingPostId !== null &&
            bPublished &&
            Boolean(normalizeSlug(bSlug)) &&
            normalizeSlug(bSlug) !== originalSlug && (
              <p className="font-mono text-[10px] text-amber-600 dark:text-amber-400">
                Changing the slug of a published post updates its URL and may break existing shared or indexed links.
              </p>
            )}
        </div>
        <input placeholder={isEnTab ? "Short excerpt (English)" : "Ringkasan singkat (Bahasa Indonesia)"} value={activeExcerpt} onChange={(e) => setActiveExcerpt(e.target.value)} className="md:col-span-2 w-full min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />

        <div className="md:col-span-2 flex flex-wrap items-center gap-3">
          <input placeholder="Cover image path, /api/assets/..., or URL (optional)" value={bCoverImg} onChange={(e) => setBCoverImg(e.target.value)} className="flex-1 min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-black" />
          <label className="shrink-0 border border-zinc-300 px-3 py-2 font-mono text-[10px] uppercase tracking-widest hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer">
            Upload Cover
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                const blobUrl = pending.stage(f, "blog");
                setBCoverImg(blobUrl);
                toast("Cover image staged. Uploads to R2 when you save.", "info");
              }}
            />
          </label>
          {bCoverImg.trim() && (
            <button
              type="button"
              onClick={() => setBCoverImg("")}
              className="shrink-0 border border-zinc-300 px-3 py-2 font-mono text-[10px] uppercase tracking-widest hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {bCoverImg.startsWith("blob:") && (
          <div className="md:col-span-2 flex items-center gap-3 border border-dashed border-zinc-400 p-2.5 dark:border-zinc-600">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={bCoverImg} alt="Pending cover preview" className="h-14 w-24 shrink-0 border border-zinc-200 object-cover dark:border-zinc-800" />
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              Staged locally · will upload to R2 only when you save draft or publish
            </p>
          </div>
        )}

        <div className="md:col-span-2 min-w-0">
          <RichMarkdownEditor
            uploadFolder="blog"
            onStageImage={(file) => pending.stage(file, "blog")}
            value={activeContent}
            onChange={setActiveContent}
            placeholder={
              isEnTab
                ? "Write the English article using Markdown or the toolbar above..."
                : "Tulis artikel Bahasa Indonesia menggunakan Markdown atau toolbar di atas..."
            }
            rows={12}
          />
        </div>

        <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[10px] text-zinc-500">
            Blank language fields fall back to the filled language on save.
          </p>
          <div className="flex flex-wrap gap-2">
            {editingPostId !== null && (
              <button type="button" onClick={resetForm} className="border border-zinc-300 px-4 py-2 font-mono text-[10px] uppercase tracking-widest cursor-pointer dark:border-zinc-700">
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              onClick={() => {
                submitModeRef.current = "draft";
              }}
              className="border border-zinc-300 px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer disabled:opacity-40"
            >
              {editingPostId !== null && !bPublished ? "Update Draft" : "Save Draft"}
            </button>
            <button
              type="submit"
              disabled={busy}
              onClick={() => {
                submitModeRef.current = "publish";
              }}
              className="bg-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-white dark:bg-white dark:text-black cursor-pointer disabled:opacity-40"
            >
              {editingPostId !== null && bPublished ? "Update Post" : "Publish Post"}
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
          {(
            [
              { key: "all", label: `All (${blog.length})` },
              { key: "published", label: `Published (${publishedCount})` },
              { key: "draft", label: `Drafts (${draftCount})` },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setBlogFilter(item.key)}
              className={`border px-3 py-1.5 transition-colors cursor-pointer ${
                blogFilter === item.key
                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                  : "border-zinc-300 text-zinc-600 hover:border-black dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {visibleBlog.length === 0 ? (
            <p className="py-8 font-mono text-xs uppercase tracking-widest text-zinc-500">
              No posts in this view.
            </p>
          ) : (
            visibleBlog.map((post) => {
              const isBilingual = post.title_en !== post.title_id || post.content_en !== post.content_id;
              return (
                <div key={post.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div className="space-y-0.5">
                    <p className="font-serif text-lg uppercase">{post.title_en}</p>
                    {post.title_id && post.title_id !== post.title_en && (
                      <p className="font-serif text-sm text-zinc-500">{post.title_id}</p>
                    )}
                    <p className="font-mono text-[11px] text-zinc-500">
                      {post.category} · {post.published ? "PUBLISHED" : "DRAFT"} · {isBilingual ? "EN + ID" : "SAME EN/ID"}
                    </p>
                  </div>
                  <div className="flex gap-2 font-mono text-[10px] uppercase">
                    <button
                      type="button"
                      onClick={() => {
                        pending.clear();
                        setEditingPostId(post.id);
                        setBlogLangTab("en");
                        setBPublished(post.published);
                        setBTitleEn(post.title_en);
                        setBTitleId(post.title_id);
                        setBSlug(post.slug);
                        setOriginalSlug(post.slug);
                        setBCat(post.category);
                        setBCoverImg(post.cover_img || "");
                        setBExcerptEn(post.excerpt_en);
                        setBExcerptId(post.excerpt_id);
                        setBContentEn(post.content_en);
                        setBContentId(post.content_id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="border border-zinc-300 px-3 py-1.5 cursor-pointer dark:border-zinc-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const supabase = createClient();
                        const { data, error } = await supabase
                          .from("blog_posts")
                          .update({ published: !post.published })
                          .eq("id", post.id)
                          .select("*")
                          .single();
                        if (error || !data) {
                          toast(error?.message || "Update failed.", "error");
                          return;
                        }
                        setBlog((prev) => prev.map((x) => (x.id === post.id ? (data as BlogPostItem) : x)));
                        toast(!post.published ? "Post published." : "Moved to drafts.", "success");
                      }}
                      className="border border-zinc-300 px-3 py-1.5 cursor-pointer dark:border-zinc-700"
                    >
                      {post.published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await confirm({
                          title: `Delete "${post.title_en}"?`,
                          description: "This blog post will be permanently deleted.",
                          confirmLabel: "Delete",
                          destructive: true,
                        });
                        if (!ok) return;
                        const supabase = createClient();
                        const { error } = await supabase.from("blog_posts").delete().eq("id", post.id);
                        if (error) {
                          toast(error.message, "error");
                          return;
                        }
                        setBlog((prev) => prev.filter((x) => x.id !== post.id));
                        const cleanupNote = await deleteStoredAssetIfManaged(post.cover_img);
                        toast(cleanupNote || "Blog post deleted.", cleanupNote ? "info" : "success");
                      }}
                      className="border border-zinc-300 px-3 py-1.5 cursor-pointer dark:border-zinc-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <StickySaveBar
        visible={isDirty}
        busy={busy}
        onReset={resetForm}
        onSave={() => formRef.current?.requestSubmit()}
        saveLabel={editingPostId !== null ? (bPublished ? "Update Post" : "Update Draft") : "Save Draft"}
      />
    </div>
  );
}
