"use client";

import { useRef, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { useConfirm } from "../ConfirmDialogProvider";
import { useToast } from "../ToastProvider";
import RichMarkdownEditor from "../RichMarkdownEditor";
import { applyUploadedUrls, deleteStoredAssetIfManaged, usePendingUploads } from "./adminAssets";
import { AdminPageHeader, StickySaveBar, useAdminFormShortcuts } from "./AdminFormUi";
import type { Database } from "../../lib/database.types";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];

export default function AdminProjects({
  initialProjects,
}: {
  initialProjects: ProjectRow[];
}) {
  const { toast } = useToast();
  const confirm = useConfirm();
  const pending = usePendingUploads();
  const formRef = useRef<HTMLFormElement>(null);

  const [projects, setProjects] = useState<ProjectRow[]>(initialProjects);
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [projectDetailLang, setProjectDetailLang] = useState<"en" | "id">("en");
  const [pTitle, setPTitle] = useState("");
  const [pTech, setPTech] = useState("");
  const [pUrl, setPUrl] = useState("#");
  const [pYear, setPYear] = useState(String(new Date().getFullYear()));
  const [pStatus, setPStatus] = useState<"live" | "open_source" | "in_progress" | "archive">("live");
  const [pFeatured, setPFeatured] = useState(false);
  const [pDescEn, setPDescEn] = useState("");
  const [pDescId, setPDescId] = useState("");
  const [pDetailEn, setPDetailEn] = useState("");
  const [pDetailId, setPDetailId] = useState("");
  const [pImg, setPImg] = useState("");
  const [busy, setBusy] = useState(false);

  const isDirty = Boolean(
    editingProjectId !== null ||
      pTitle.trim() ||
      pTech.trim() ||
      pDescEn.trim() ||
      pDescId.trim() ||
      pDetailEn.trim() ||
      pDetailId.trim() ||
      pImg.trim()
  );
  useAdminFormShortcuts({ formRef, isDirty, busy });

  const resetForm = () => {
    pending.clear();
    setEditingProjectId(null);
    setProjectDetailLang("en");
    setPTitle("");
    setPTech("");
    setPUrl("#");
    setPDescEn("");
    setPDescId("");
    setPDetailEn("");
    setPDetailId("");
    setPImg("");
    setPFeatured(false);
  };

  return (
    <div className="space-y-10">
      <AdminPageHeader
        eyebrow="/Admin · Content"
        title="Projects"
        description="Manage portfolio cards, short summaries, detailed Markdown write-ups, and R2 media."
      />

      <form
        ref={formRef}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            const replacements = await pending.flush(
              [pImg, pDetailEn, pDetailId],
              (msg) => toast(msg, "error")
            );
            if (!replacements) return;

            const resolvedImg = applyUploadedUrls(pImg.trim(), replacements);
            const resolvedDetailEn = applyUploadedUrls(pDetailEn.trim(), replacements);
            const resolvedDetailId = applyUploadedUrls(pDetailId.trim(), replacements);

            const supabase = createClient();
            const slug =
              pTitle
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "") || `project-${Date.now()}`;

            if (editingProjectId !== null) {
              const { data, error } = await supabase
                .from("projects")
                .update({
                  title: pTitle.trim(),
                  tech: pTech.trim(),
                  url: pUrl.trim() || "#",
                  year: pYear.trim(),
                  status: pStatus,
                  featured: pFeatured,
                  desc_en: pDescEn.trim(),
                  desc_id: pDescId.trim() || pDescEn.trim(),
                  detail_en: resolvedDetailEn || resolvedDetailId,
                  detail_id: resolvedDetailId || resolvedDetailEn,
                  img: resolvedImg,
                })
                .eq("id", editingProjectId)
                .select("*")
                .single();
              if (error || !data) {
                toast(error?.message || "Update failed.", "error");
                return;
              }
              setProjects((prev) => prev.map((x) => (x.id === editingProjectId ? data : x)));
              toast("Project updated.", "success");
            } else {
              const { data, error } = await supabase
                .from("projects")
                .insert({
                  slug,
                  display_order: projects.length + 1,
                  title: pTitle.trim(),
                  tech: pTech.trim(),
                  url: pUrl.trim() || "#",
                  year: pYear.trim(),
                  status: pStatus,
                  featured: pFeatured,
                  desc_en: pDescEn.trim(),
                  desc_id: pDescId.trim() || pDescEn.trim(),
                  detail_en: resolvedDetailEn || resolvedDetailId,
                  detail_id: resolvedDetailId || resolvedDetailEn,
                  img: resolvedImg,
                })
                .select("*")
                .single();
              if (error || !data) {
                toast(error?.message || "Insert failed.", "error");
                return;
              }
              setProjects((prev) => [...prev, data]);
              toast("Project added.", "success");
            }
            resetForm();
          } finally {
            setBusy(false);
          }
        }}
        className="grid grid-cols-1 gap-4 border border-zinc-200 bg-zinc-50 p-6 md:grid-cols-2 dark:border-zinc-800 dark:bg-black"
      >
        <div className="md:col-span-2 flex items-center justify-between gap-2">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
            {editingProjectId !== null ? "Edit Project" : "Add New Project"}
          </h2>
          {editingProjectId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 underline cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <input required placeholder="Title" value={pTitle} onChange={(e) => setPTitle(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input required placeholder="Tech (e.g. Next.js, Tailwind)" value={pTech} onChange={(e) => setPTech(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input placeholder="URL (# for archive)" value={pUrl} onChange={(e) => setPUrl(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <div className="grid grid-cols-1 sm:grid-cols-[120px_minmax(0,1fr)] gap-2 min-w-0">
          <input required placeholder="Year" value={pYear} onChange={(e) => setPYear(e.target.value)} className="w-full min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
          <select value={pStatus} onChange={(e) => setPStatus(e.target.value as typeof pStatus)} className="w-full min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs uppercase dark:border-zinc-700 dark:bg-black">
            <option value="live">Live</option>
            <option value="open_source">Open Source</option>
            <option value="in_progress">In Progress</option>
            <option value="archive">Archive</option>
          </select>
        </div>
        <textarea placeholder="Short Summary (EN)" value={pDescEn} onChange={(e) => setPDescEn(e.target.value)} rows={2} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <textarea placeholder="Short Summary (ID)" value={pDescId} onChange={(e) => setPDescId(e.target.value)} rows={2} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />

        <div className="md:col-span-2 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Detailed Overview (Markdown)
            </span>
            <div role="tablist" aria-label="Project detail language" className="inline-flex border border-zinc-300 dark:border-zinc-700">
              <button
                type="button"
                role="tab"
                aria-selected={projectDetailLang === "en"}
                onClick={() => setProjectDetailLang("en")}
                className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest cursor-pointer ${
                  projectDetailLang === "en"
                    ? "bg-black text-white dark:bg-white dark:text-black"
                    : "text-zinc-600 dark:text-zinc-400"
                }`}
              >
                EN {pDetailEn.trim() ? "●" : "○"}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={projectDetailLang === "id"}
                onClick={() => setProjectDetailLang("id")}
                className={`border-l border-zinc-300 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest cursor-pointer dark:border-zinc-700 ${
                  projectDetailLang === "id"
                    ? "bg-black text-white dark:bg-white dark:text-black"
                    : "text-zinc-600 dark:text-zinc-400"
                }`}
              >
                ID {pDetailId.trim() ? "●" : "○"}
              </button>
            </div>
          </div>
          <RichMarkdownEditor
            uploadFolder="projects"
            onStageImage={(file) => pending.stage(file, "projects")}
            value={projectDetailLang === "en" ? pDetailEn : pDetailId}
            onChange={projectDetailLang === "en" ? setPDetailEn : setPDetailId}
            placeholder={
              projectDetailLang === "en"
                ? "Write the full project case study (background, features, architecture)..."
                : "Tulis penjelasan lengkap proyek (latar belakang, fitur, arsitektur)..."
            }
            rows={8}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input placeholder="Image path or URL" value={pImg} onChange={(e) => setPImg(e.target.value)} className="flex-1 min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-black" />
          <label className="border border-zinc-300 px-3 py-2 font-mono text-[10px] uppercase tracking-widest hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer">
            Upload
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                const blobUrl = pending.stage(f, "projects");
                setPImg(blobUrl);
                toast("Project image staged. Uploads when you save.", "info");
              }}
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 font-mono text-xs uppercase cursor-pointer">
            <input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} />
            <span>Featured</span>
          </label>
          <button type="submit" disabled={busy} className="bg-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-white dark:bg-white dark:text-black cursor-pointer disabled:opacity-40">
            {editingProjectId !== null ? "Update Project" : "Save Project"}
          </button>
        </div>
      </form>

      <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {projects.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <p className="font-serif text-lg uppercase">
                {p.title}{" "}
                <span className="font-mono text-[10px] text-zinc-500">
                  · {p.year} · {p.status}
                  {p.featured ? " · FEATURED" : ""}
                </span>
              </p>
              <p className="font-mono text-[11px] text-zinc-500">{p.tech}</p>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase">
              <button
                type="button"
                onClick={() => {
                  pending.clear();
                  setEditingProjectId(p.id);
                  setPTitle(p.title);
                  setPTech(p.tech);
                  setPUrl(p.url);
                  setPYear(p.year);
                  setPStatus(p.status as typeof pStatus);
                  setPFeatured(p.featured);
                  setPDescEn(p.desc_en);
                  setPDescId(p.desc_id);
                  setPDetailEn(p.detail_en);
                  setPDetailId(p.detail_id);
                  setProjectDetailLang("en");
                  setPImg(p.img);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="border border-zinc-300 px-3 py-1.5 hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  const supabase = createClient();
                  const { data, error } = await supabase
                    .from("projects")
                    .update({ featured: !p.featured })
                    .eq("id", p.id)
                    .select("*")
                    .single();
                  if (error || !data) {
                    toast(error?.message || "Update failed.", "error");
                    return;
                  }
                  setProjects((prev) => prev.map((x) => (x.id === p.id ? data : x)));
                }}
                className="border border-zinc-300 px-3 py-1.5 hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer"
              >
                {p.featured ? "Unfeature" : "Feature"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await confirm({
                    title: `Delete "${p.title}"?`,
                    description: "This will permanently remove the project from your portfolio.",
                    confirmLabel: "Delete",
                    destructive: true,
                  });
                  if (!ok) return;
                  const supabase = createClient();
                  const { error } = await supabase.from("projects").delete().eq("id", p.id);
                  if (error) {
                    toast(error.message, "error");
                    return;
                  }
                  setProjects((prev) => prev.filter((x) => x.id !== p.id));
                  const cleanupNote = await deleteStoredAssetIfManaged(p.img);
                  toast(cleanupNote || "Project deleted.", cleanupNote ? "info" : "success");
                }}
                className="border border-zinc-300 px-3 py-1.5 hover:bg-black hover:text-white dark:border-zinc-700 dark:hover:bg-white dark:hover:text-black cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <StickySaveBar
        visible={isDirty}
        busy={busy}
        onReset={resetForm}
        onSave={() => formRef.current?.requestSubmit()}
        saveLabel={editingProjectId !== null ? "Update Project" : "Save Project"}
      />
    </div>
  );
}
