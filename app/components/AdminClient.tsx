"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import RichMarkdownEditor from "./RichMarkdownEditor";
import { useConfirm } from "./ConfirmDialogProvider";
import { useToast } from "./ToastProvider";
import { isProxiedAssetUrl } from "../lib/assets";
import { createClient } from "../lib/supabase/client";
import { useClock } from "../lib/useClock";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import type { Database } from "../lib/database.types";
import type {
  AwardItem,
  BlogPostItem,
  ChangelogItem,
  ContactMessageItem,
  EducationItem,
  GuestbookEntry,
  SiteProfileSetting,
} from "../lib/types";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
type CertRow = Database["public"]["Tables"]["certificates"]["Row"];
type ExpRow = Database["public"]["Tables"]["experiences"]["Row"];
type TabKey =
  | "projects"
  | "certificates"
  | "experiences"
  | "education"
  | "awards"
  | "blog"
  | "changelog"
  | "messages"
  | "guestbook"
  | "settings";

interface AdminClientProps {
  userEmail: string | null;
  isAdmin: boolean;
  initialProjects: ProjectRow[];
  initialCertificates: CertRow[];
  initialExperiences: ExpRow[];
  initialEducation: EducationItem[];
  initialAwards: AwardItem[];
  initialBlog: BlogPostItem[];
  initialChangelog: ChangelogItem[];
  initialMessages: ContactMessageItem[];
  initialGuestbook: GuestbookEntry[];
  initialProfile: SiteProfileSetting;
}

export default function AdminClient({
  userEmail,
  isAdmin,
  initialProjects,
  initialCertificates,
  initialExperiences,
  initialEducation,
  initialAwards,
  initialBlog,
  initialChangelog,
  initialMessages,
  initialGuestbook,
  initialProfile,
}: AdminClientProps) {
  const time = useClock();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);

  const [tab, setTab] = useState<TabKey>("messages");
  const [projects, setProjects] = useState<ProjectRow[]>(initialProjects);
  const [certificates, setCertificates] = useState<CertRow[]>(initialCertificates);
  const [experiences, setExperiences] = useState<ExpRow[]>(initialExperiences);
  const [education, setEducation] = useState<EducationItem[]>(initialEducation);
  const [awards, setAwards] = useState<AwardItem[]>(initialAwards);
  const [blog, setBlog] = useState<BlogPostItem[]>(initialBlog);
  const [changelog, setChangelog] = useState<ChangelogItem[]>(initialChangelog);
  const [messages, setMessages] = useState<ContactMessageItem[]>(initialMessages);
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>(initialGuestbook);
  const [profile, setProfile] = useState<SiteProfileSetting>(initialProfile);
  const [savedProfile, setSavedProfile] = useState<SiteProfileSetting>(initialProfile);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const activeFormRef = useRef<HTMLFormElement>(null);

  // Edit IDs
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);

  // Changelog form
  const [clVersion, setClVersion] = useState("");
  const [clTitle, setClTitle] = useState("");
  const [clDate, setClDate] = useState("2026-12-25");
  const [clChanges, setClChanges] = useState("");

  // Education form
  const [eduSchool, setEduSchool] = useState("");
  const [eduDegEn, setEduDegEn] = useState("");
  const [eduPeriod, setEduPeriod] = useState("");
  const [eduNotesEn, setEduNotesEn] = useState("");

  // Award form
  const [awTitle, setAwTitle] = useState("");
  const [awIssuer, setAwIssuer] = useState("");
  const [awYear, setAwYear] = useState("2026");
  const [awLevel, setAwLevel] = useState("Competition");
  const [awSummary, setAwSummary] = useState("");

  // Blog form
  const [blogLangTab, setBlogLangTab] = useState<"en" | "id">("en");
  const [bTitleEn, setBTitleEn] = useState("");
  const [bTitleId, setBTitleId] = useState("");
  const [bCat, setBCat] = useState("Engineering");
  const [bExcerptEn, setBExcerptEn] = useState("");
  const [bExcerptId, setBExcerptId] = useState("");
  const [bContentEn, setBContentEn] = useState("");
  const [bContentId, setBContentId] = useState("");

  // New project form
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

  // New certificate form
  const [cTitleEn, setCTitleEn] = useState("");
  const [cTitleId, setCTitleId] = useState("");
  const [cIssuer, setCIssuer] = useState("");
  const [cYear, setCYear] = useState(String(new Date().getFullYear()));
  const [cFile, setCFile] = useState("");

  // New experience form
  const [eRoleEn, setERoleEn] = useState("");
  const [eRoleId, setERoleId] = useState("");
  const [eOrg, setEOrg] = useState("");
  const [eLocation, setELocation] = useState("Bogor, Indonesia");
  const [ePeriod, setEPeriod] = useState("2026");
  const [eKind, setEKind] = useState<"experience" | "leadership" | "education" | "training">("experience");
  const [eSummaryEn, setESummaryEn] = useState("");
  const [eSummaryId, setESummaryId] = useState("");

  const { toast } = useToast();
  const confirm = useConfirm();

  const notify = (msg: string) => {
    setFeedback(msg);
    const isErr = /fail|error|invalid|please enter|please write|missing|denied|not configured|returned http/i.test(msg);
    toast(msg, isErr ? "error" : "success");
  };

  const isDirty = useMemo(() => {
    switch (tab) {
      case "projects":
        return Boolean(
          editingProjectId !== null ||
            pTitle.trim() ||
            pTech.trim() ||
            pDescEn.trim() ||
            pDescId.trim() ||
            pDetailEn.trim() ||
            pDetailId.trim() ||
            pImg.trim()
        );
      case "blog":
        return Boolean(
          editingPostId !== null ||
            bTitleEn.trim() ||
            bTitleId.trim() ||
            bExcerptEn.trim() ||
            bExcerptId.trim() ||
            bContentEn.trim() ||
            bContentId.trim()
        );
      case "certificates":
        return Boolean(cTitleEn.trim() || cTitleId.trim() || cIssuer.trim() || cFile.trim());
      case "experiences":
        return Boolean(
          eRoleEn.trim() || eRoleId.trim() || eOrg.trim() || eSummaryEn.trim() || eSummaryId.trim()
        );
      case "education":
        return Boolean(eduSchool.trim() || eduDegEn.trim() || eduNotesEn.trim());
      case "awards":
        return Boolean(awTitle.trim() || awIssuer.trim() || awSummary.trim());
      case "changelog":
        return Boolean(clVersion.trim() || clTitle.trim() || clChanges.trim());
      case "settings":
        return JSON.stringify(profile) !== JSON.stringify(savedProfile);
      default:
        return false;
    }
  }, [
    tab,
    editingProjectId,
    pTitle,
    pTech,
    pDescEn,
    pDescId,
    pDetailEn,
    pDetailId,
    pImg,
    editingPostId,
    bTitleEn,
    bTitleId,
    bExcerptEn,
    bExcerptId,
    bContentEn,
    bContentId,
    cTitleEn,
    cTitleId,
    cIssuer,
    cFile,
    eRoleEn,
    eRoleId,
    eOrg,
    eSummaryEn,
    eSummaryId,
    eduSchool,
    eduDegEn,
    eduNotesEn,
    awTitle,
    awIssuer,
    awSummary,
    clVersion,
    clTitle,
    clChanges,
    profile,
    savedProfile,
  ]);

  const resetActiveForm = () => {
    switch (tab) {
      case "projects":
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
        break;
      case "blog":
        setEditingPostId(null);
        setBlogLangTab("en");
        setBTitleEn("");
        setBTitleId("");
        setBCat("Engineering");
        setBExcerptEn("");
        setBExcerptId("");
        setBContentEn("");
        setBContentId("");
        break;
      case "certificates":
        setCTitleEn("");
        setCTitleId("");
        setCIssuer("");
        setCFile("");
        break;
      case "experiences":
        setERoleEn("");
        setERoleId("");
        setEOrg("");
        setESummaryEn("");
        setESummaryId("");
        break;
      case "education":
        setEduSchool("");
        setEduDegEn("");
        setEduPeriod("");
        setEduNotesEn("");
        break;
      case "awards":
        setAwTitle("");
        setAwIssuer("");
        setAwSummary("");
        break;
      case "changelog":
        setClVersion("");
        setClTitle("");
        setClChanges("");
        break;
      case "settings":
        setProfile(savedProfile);
        break;
      default:
        break;
    }
  };

  // Unsaved changes guard (browser tab close / reload)
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Ctrl+S / Cmd+S shortcut to save the active Admin form
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        if (!activeFormRef.current) return;
        e.preventDefault();
        if (!busy) {
          activeFormRef.current.requestSubmit();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy]);

  const handleTabChange = async (nextTab: TabKey) => {
    if (nextTab === tab) return;
    if (isDirty) {
      const ok = await confirm({
        eyebrow: "/Unsaved",
        title: "Discard unsaved changes?",
        description: "Switching tabs will discard your current draft in this tab.",
        confirmLabel: "Discard & Switch",
        cancelLabel: "Keep Editing",
      });
      if (!ok) return;
      resetActiveForm();
    }
    setFeedback(null);
    setTab(nextTab);
  };

  const handleUploadAsset = async (file: File, folder: "projects" | "certificates"): Promise<string | null> => {
    const formData = new FormData();
    formData.set("file", file);
    formData.set("folder", folder);

    try {
      const res = await fetch("/api/assets/upload", {
        method: "POST",
        body: formData,
      });
      const payload = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !payload.url) {
        notify(payload.error || `Upload failed (HTTP ${res.status}).`);
        return null;
      }
      return payload.url;
    } catch {
      notify("Upload failed. Please check your connection and try again.");
      return null;
    }
  };

  const deleteStoredAssetIfManaged = async (assetUrl: string | null | undefined): Promise<string | null> => {
    if (!assetUrl || !isProxiedAssetUrl(assetUrl)) return null;
    try {
      const res = await fetch(assetUrl, { method: "DELETE" });
      if (!res.ok) {
        return `Record deleted, but storage file cleanup returned HTTP ${res.status}.`;
      }
      return null;
    } catch {
      return "Record deleted, but storage file cleanup failed.";
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white flex flex-col">
        <Header />
        <main className="flex-1 px-6 pt-[22vh] pb-20 md:px-16">
          <div className="mx-auto max-w-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 space-y-5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              {dict.admin.label}
            </p>
            <h1 className="font-serif text-3xl uppercase">Access Restricted</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {dict.admin.notAuthorized}
            </p>
            {userEmail && (
              <p className="font-mono text-xs text-zinc-500">Signed in: {userEmail}</p>
            )}
            <form
              action="/auth/signout"
              method="post"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const ok = await confirm({
                  eyebrow: lang === "id" ? "/Konfirmasi" : "/Confirm",
                  title: lang === "id" ? "Keluar dari akun?" : "Sign out of your account?",
                  description:
                    lang === "id"
                      ? "Sesi login Anda akan diakhiri."
                      : "Your current session will end.",
                  confirmLabel: dict.nav.signOut,
                  cancelLabel: lang === "id" ? "Batal" : "Cancel",
                  destructive: true,
                });
                if (ok) form.submit();
              }}
            >
              <button
                type="submit"
                className="border border-black dark:border-white px-5 py-2.5 font-mono text-xs uppercase tracking-widest hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
              >
                {dict.nav.signOut}
              </button>
            </form>
          </div>
        </main>
        <Footer time={time} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-hidden">
      <Header />

      <main className="w-full px-6 pt-[18vh] pb-20 md:px-16 md:pt-[22vh]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6 mb-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
              {dict.admin.label} · {userEmail}
            </p>
            <h1 className="font-serif text-4xl md:text-5xl uppercase tracking-tight leading-none">
              {dict.admin.title}
            </h1>
            <p className="mt-2 max-w-2xl font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {dict.admin.sub}
            </p>
          </div>
          <form
            action="/auth/signout"
            method="post"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const ok = await confirm({
                eyebrow: lang === "id" ? "/Konfirmasi" : "/Confirm",
                title: lang === "id" ? "Keluar dari Admin Console?" : "Sign out of Admin Console?",
                description: isDirty
                  ? lang === "id"
                    ? "Anda masih punya perubahan yang belum disimpan."
                    : "You still have unsaved changes in the active form."
                  : lang === "id"
                    ? "Sesi admin Anda akan diakhiri."
                    : "Your admin session will end.",
                confirmLabel: dict.nav.signOut,
                cancelLabel: lang === "id" ? "Batal" : "Cancel",
                destructive: true,
              });
              if (ok) form.submit();
            }}
          >
            <button
              type="submit"
              className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 font-mono text-[10px] uppercase tracking-widest hover:border-black dark:hover:border-white cursor-pointer"
            >
              {dict.nav.signOut}
            </button>
          </form>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {(
            [
              { key: "messages", label: `${lang === "id" ? "Pesan" : "Inbox"} (${messages.filter((m) => m.status === "new").length})` },
              { key: "projects", label: dict.admin.tabs.projects },
              { key: "blog", label: "Blog" },
              { key: "changelog", label: "Changelog" },
              { key: "certificates", label: dict.admin.tabs.certificates },
              { key: "experiences", label: dict.admin.tabs.experiences },
              { key: "education", label: lang === "id" ? "Pendidikan" : "Education" },
              { key: "awards", label: lang === "id" ? "Penghargaan" : "Awards" },
              { key: "guestbook", label: dict.admin.tabs.guestbook },
              { key: "settings", label: dict.admin.tabs.settings },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => void handleTabChange(t.key)}
              className={`border px-4 py-2 font-mono text-[10px] uppercase tracking-widest transition-colors cursor-pointer ${
                tab === t.key
                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                  : "border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-black dark:hover:border-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div className="mb-6 border border-black dark:border-white bg-white dark:bg-zinc-950 px-4 py-3 font-mono text-xs flex items-center justify-between gap-4">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-[10px] uppercase underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ── PROJECTS TAB ─────────────────────────────────────────────────── */}
        {tab === "projects" && (
          <div className="space-y-10">
            <form
              ref={activeFormRef}
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  const supabase = createClient();
                  const slug = pTitle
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
                        detail_en: pDetailEn.trim() || pDetailId.trim(),
                        detail_id: pDetailId.trim() || pDetailEn.trim(),
                        img: pImg.trim(),
                      })
                      .eq("id", editingProjectId)
                      .select("*")
                      .single();
                    if (error || !data) return notify(error?.message || "Update failed.");
                    setProjects((prev) => prev.map((x) => (x.id === editingProjectId ? data : x)));
                    setEditingProjectId(null);
                    notify("Project updated.");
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
                        detail_en: pDetailEn.trim() || pDetailId.trim(),
                        detail_id: pDetailId.trim() || pDetailEn.trim(),
                        img: pImg.trim(),
                      })
                      .select("*")
                      .single();
                    if (error || !data) return notify(error?.message || "Insert failed.");
                    setProjects((prev) => [...prev, data]);
                    notify("Project added.");
                  }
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
                } finally {
                  setBusy(false);
                }
              }}
              className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div className="md:col-span-2 flex items-center justify-between gap-2">
                <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                  {editingProjectId !== null ? "Edit Project" : "Add New Project"}
                </h2>
                {editingProjectId !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProjectId(null);
                      setPTitle("");
                      setPTech("");
                      setPUrl("#");
                      setPDescEn("");
                      setPDescId("");
                      setPImg("");
                      setPFeatured(false);
                    }}
                    className="font-mono text-[10px] uppercase underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <input required placeholder="Title" value={pTitle} onChange={(e) => setPTitle(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input required placeholder="Tech (e.g. Next.js, Tailwind)" value={pTech} onChange={(e) => setPTech(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input placeholder="URL (# for archive)" value={pUrl} onChange={(e) => setPUrl(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <div className="grid grid-cols-1 sm:grid-cols-[120px_minmax(0,1fr)] gap-2 min-w-0">
                <input required placeholder="Year" value={pYear} onChange={(e) => setPYear(e.target.value)} className="w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
                <select value={pStatus} onChange={(e) => setPStatus(e.target.value as typeof pStatus)} className="w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-xs uppercase font-mono">
                  <option value="live">Live</option>
                  <option value="open_source">Open Source</option>
                  <option value="in_progress">In Progress</option>
                  <option value="archive">Archive</option>
                </select>
              </div>
              <textarea placeholder="Short Summary (EN)" value={pDescEn} onChange={(e) => setPDescEn(e.target.value)} rows={2} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <textarea placeholder="Short Summary (ID)" value={pDescId} onChange={(e) => setPDescId(e.target.value)} rows={2} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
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
                      className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest border-l border-zinc-300 dark:border-zinc-700 cursor-pointer ${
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
                <input placeholder="Image path or URL" value={pImg} onChange={(e) => setPImg(e.target.value)} className="flex-1 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-xs" />
                <label className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 font-mono text-[10px] uppercase tracking-widest cursor-pointer hover:border-black dark:hover:border-white">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await handleUploadAsset(f, "projects");
                      if (url) setPImg(url);
                    }}
                  />
                </label>
              </div>
              <div className="flex items-center justify-between gap-4">
                <label className="inline-flex items-center gap-2 font-mono text-xs uppercase cursor-pointer">
                  <input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} />
                  <span>Featured</span>
                </label>
                <button type="submit" disabled={busy} className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer disabled:opacity-40">
                  {editingProjectId !== null ? "Update Project" : "Save Project"}
                </button>
              </div>
            </form>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {projects.map((p) => (
                <div key={p.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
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
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer hover:border-black dark:hover:border-white"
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
                        if (error || !data) return notify(error?.message || "Update failed.");
                        setProjects((prev) => prev.map((x) => (x.id === p.id ? data : x)));
                      }}
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer hover:border-black dark:hover:border-white"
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
                        if (error) return notify(error.message);
                        setProjects((prev) => prev.filter((x) => x.id !== p.id));
                        const cleanupNote = await deleteStoredAssetIfManaged(p.img);
                        notify(cleanupNote || "Project deleted.");
                      }}
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CERTIFICATES TAB ─────────────────────────────────────────────── */}
        {tab === "certificates" && (
          <div className="space-y-10">
            <form
              ref={activeFormRef}
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  const supabase = createClient();
                  const { data, error } = await supabase
                    .from("certificates")
                    .insert({
                      display_order: certificates.length + 1,
                      title_en: cTitleEn.trim(),
                      title_id: cTitleId.trim() || cTitleEn.trim(),
                      issuer: cIssuer.trim(),
                      year: cYear.trim(),
                      file_path: cFile.trim(),
                    })
                    .select("*")
                    .single();
                  if (error || !data) return notify(error?.message || "Insert failed.");
                  setCertificates((prev) => [...prev, data]);
                  setCTitleEn("");
                  setCTitleId("");
                  setCIssuer("");
                  setCFile("");
                  notify("Certificate added.");
                } finally {
                  setBusy(false);
                }
              }}
              className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <h2 className="md:col-span-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                Add Certificate
              </h2>
              <input required placeholder="Title (EN)" value={cTitleEn} onChange={(e) => setCTitleEn(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input placeholder="Title (ID)" value={cTitleId} onChange={(e) => setCTitleId(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input required placeholder="Issuer" value={cIssuer} onChange={(e) => setCIssuer(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input required placeholder="Year" value={cYear} onChange={(e) => setCYear(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <div className="md:col-span-2 flex flex-wrap gap-3">
                <input required placeholder="File path, /api/assets/..., or URL" value={cFile} onChange={(e) => setCFile(e.target.value)} className="flex-1 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-xs" />
                <label className="border border-zinc-300 dark:border-zinc-700 px-3 py-2 font-mono text-[10px] uppercase tracking-widest cursor-pointer hover:border-black dark:hover:border-white">
                  Upload PDF/PNG
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await handleUploadAsset(f, "certificates");
                      if (url) setCFile(url);
                    }}
                  />
                </label>
                <button type="submit" disabled={busy} className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer">
                  Save Certificate
                </button>
              </div>
            </form>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {certificates.map((c) => (
                <div key={c.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-lg uppercase">{c.title_en}</p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      {c.issuer} · {c.year} · {c.file_path}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: `Delete "${c.title_en}"?`,
                        description: "This certificate entry will be permanently removed.",
                        confirmLabel: "Delete",
                        destructive: true,
                      });
                      if (!ok) return;
                      const supabase = createClient();
                      const { error } = await supabase.from("certificates").delete().eq("id", c.id);
                      if (error) return notify(error.message);
                      setCertificates((prev) => prev.filter((x) => x.id !== c.id));
                      const cleanupNote = await deleteStoredAssetIfManaged(c.file_path);
                      notify(cleanupNote || "Certificate deleted.");
                    }}
                    className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[10px] uppercase cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── EXPERIENCES TAB ──────────────────────────────────────────────── */}
        {tab === "experiences" && (
          <div className="space-y-10">
            <form
              ref={activeFormRef}
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  const supabase = createClient();
                  const { data, error } = await supabase
                    .from("experiences")
                    .insert({
                      display_order: experiences.length + 1,
                      role_en: eRoleEn.trim(),
                      role_id: eRoleId.trim() || eRoleEn.trim(),
                      organization: eOrg.trim(),
                      location: eLocation.trim(),
                      period: ePeriod.trim(),
                      kind: eKind,
                      summary_en: eSummaryEn.trim(),
                      summary_id: eSummaryId.trim() || eSummaryEn.trim(),
                    })
                    .select("*")
                    .single();
                  if (error || !data) return notify(error?.message || "Insert failed.");
                  setExperiences((prev) => [...prev, data]);
                  setERoleEn("");
                  setERoleId("");
                  setEOrg("");
                  setESummaryEn("");
                  setESummaryId("");
                  notify("Timeline item added.");
                } finally {
                  setBusy(false);
                }
              }}
              className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <h2 className="md:col-span-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                Add Timeline Entry
              </h2>
              <input required placeholder="Role (EN)" value={eRoleEn} onChange={(e) => setERoleEn(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input placeholder="Role (ID)" value={eRoleId} onChange={(e) => setERoleId(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input required placeholder="Organization" value={eOrg} onChange={(e) => setEOrg(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                <input required placeholder="Period" value={ePeriod} onChange={(e) => setEPeriod(e.target.value)} className="w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
                <select value={eKind} onChange={(e) => setEKind(e.target.value as typeof eKind)} className="w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-xs uppercase font-mono">
                  <option value="experience">Experience</option>
                  <option value="leadership">Leadership</option>
                  <option value="training">Training</option>
                  <option value="education">Education</option>
                </select>
              </div>
              <textarea placeholder="Summary (EN)" value={eSummaryEn} onChange={(e) => setESummaryEn(e.target.value)} rows={2} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <textarea placeholder="Summary (ID)" value={eSummaryId} onChange={(e) => setESummaryId(e.target.value)} rows={2} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input placeholder="Location" value={eLocation} onChange={(e) => setELocation(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <div className="flex justify-end">
                <button type="submit" disabled={busy} className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer">
                  Save Entry
                </button>
              </div>
            </form>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {experiences.map((exp) => (
                <div key={exp.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-lg uppercase">{exp.role_en}</p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      {exp.organization} · {exp.period} · {exp.kind}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: `Delete "${exp.role_en}"?`,
                        description: `Remove ${exp.organization} (${exp.period}) from your timeline.`,
                        confirmLabel: "Delete",
                        destructive: true,
                      });
                      if (!ok) return;
                      const supabase = createClient();
                      const { error } = await supabase.from("experiences").delete().eq("id", exp.id);
                      if (error) return notify(error.message);
                      setExperiences((prev) => prev.filter((x) => x.id !== exp.id));
                      notify("Timeline entry deleted.");
                    }}
                    className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[10px] uppercase cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── GUESTBOOK MODERATION TAB ─────────────────────────────────────── */}
        {tab === "guestbook" && (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
            {guestbook.length === 0 ? (
              <p className="py-10 font-mono text-xs uppercase text-zinc-500">
                No guestbook entries yet.
              </p>
            ) : (
              guestbook.map((g) => (
                <div key={g.id} className="py-4 flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="font-mono text-xs font-semibold">
                      {g.author_name}{" "}
                      <span className="font-normal text-zinc-500">
                        {g.parent_id ? "(reply)" : ""}{" "}
                        {g.is_author ? "[AUTHOR]" : ""}{" "}
                        {g.is_pinned ? "[PINNED]" : ""}{" "}
                        {g.is_hidden ? "[HIDDEN]" : ""}{" "}
                        {g.edited_at ? "[EDITED]" : ""} · ♥ {g.likes_count}
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{g.message}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 font-mono text-[10px] uppercase">
                    {!g.parent_id && (
                      <button
                        type="button"
                        onClick={async () => {
                          const supabase = createClient();
                          const { data, error } = await supabase
                            .from("guestbook_entries")
                            .update({ is_pinned: !g.is_pinned })
                            .eq("id", g.id)
                            .select("*")
                            .single();
                          if (error || !data) return notify(error?.message || "Update failed.");
                          setGuestbook((prev) =>
                            prev.map((x) => (x.id === g.id ? (data as GuestbookEntry) : x))
                          );
                        }}
                        className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer"
                      >
                        {g.is_pinned ? "Unpin" : "Pin"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        const supabase = createClient();
                        const { data, error } = await supabase
                          .from("guestbook_entries")
                          .update({ is_hidden: !g.is_hidden })
                          .eq("id", g.id)
                          .select("*")
                          .single();
                        if (error || !data) return notify(error?.message || "Update failed.");
                        setGuestbook((prev) =>
                          prev.map((x) => (x.id === g.id ? (data as GuestbookEntry) : x))
                        );
                      }}
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer"
                    >
                      {g.is_hidden ? "Show" : "Hide"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await confirm({
                          title: "Delete guestbook entry?",
                          description: `Remove message by ${g.author_name} and any replies attached to it.`,
                          confirmLabel: "Delete",
                          destructive: true,
                        });
                        if (!ok) return;
                        const supabase = createClient();
                        const { error } = await supabase.from("guestbook_entries").delete().eq("id", g.id);
                        if (error) return notify(error.message);
                        setGuestbook((prev) => prev.filter((x) => x.id !== g.id && x.parent_id !== g.id));
                        notify("Guestbook entry deleted.");
                      }}
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── MESSAGES INBOX TAB ───────────────────────────────────────────── */}
        {tab === "messages" && (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
            {messages.length === 0 ? (
              <p className="py-10 font-mono text-xs uppercase text-zinc-500">
                No contact messages yet.
              </p>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="py-5 flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl space-y-1">
                    <p className="font-mono text-xs font-semibold">
                      {m.name} <span className="font-normal text-zinc-500">({m.email})</span>{" "}
                      <span className="border border-zinc-400 px-1.5 py-0.5 text-[9px] uppercase ml-2">
                        {m.status}
                      </span>
                    </p>
                    {m.subject && <p className="font-serif text-lg">{m.subject}</p>}
                    <p className="text-sm whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">{m.message}</p>
                    <p className="font-mono text-[10px] text-zinc-500">{m.created_at.slice(0, 10)}</p>
                  </div>
                  <div className="flex gap-2 font-mono text-[10px] uppercase">
                    <button
                      type="button"
                      onClick={async () => {
                        const nextStatus = m.status === "new" ? "read" : "new";
                        const supabase = createClient();
                        const { data, error } = await supabase
                          .from("contact_messages")
                          .update({ status: nextStatus })
                          .eq("id", m.id)
                          .select("*")
                          .single();
                        if (error || !data) return notify(error?.message || "Update failed.");
                        setMessages((prev) =>
                          prev.map((x) => (x.id === m.id ? (data as ContactMessageItem) : x))
                        );
                      }}
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer"
                    >
                      {m.status === "new" ? "Mark Read" : "Mark Unread"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await confirm({
                          title: "Delete contact message?",
                          description: `Permanently delete message from ${m.name}.`,
                          confirmLabel: "Delete",
                          destructive: true,
                        });
                        if (!ok) return;
                        const supabase = createClient();
                        const { error } = await supabase.from("contact_messages").delete().eq("id", m.id);
                        if (error) return notify(error.message);
                        setMessages((prev) => prev.filter((x) => x.id !== m.id));
                        notify("Contact message deleted.");
                      }}
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── BLOG TAB ─────────────────────────────────────────────────────── */}
        {tab === "blog" && (() => {
          const isEnTab = blogLangTab === "en";
          const activeTitle = isEnTab ? bTitleEn : bTitleId;
          const setActiveTitle = isEnTab ? setBTitleEn : setBTitleId;
          const activeExcerpt = isEnTab ? bExcerptEn : bExcerptId;
          const setActiveExcerpt = isEnTab ? setBExcerptEn : setBExcerptId;
          const activeContent = isEnTab ? bContentEn : bContentId;
          const setActiveContent = isEnTab ? setBContentEn : setBContentId;
          const hasEn = Boolean(bTitleEn.trim() || bContentEn.trim());
          const hasId = Boolean(bTitleId.trim() || bContentId.trim());

          const resetBlogForm = () => {
            setEditingPostId(null);
            setBlogLangTab("en");
            setBTitleEn("");
            setBTitleId("");
            setBCat("Engineering");
            setBExcerptEn("");
            setBExcerptId("");
            setBContentEn("");
            setBContentId("");
          };

          return (
          <div className="space-y-10">
            <form
              ref={activeFormRef}
              onSubmit={async (e) => {
                e.preventDefault();
                const rawTitleEn = bTitleEn.trim();
                const rawTitleId = bTitleId.trim();
                const rawExcerptEn = bExcerptEn.trim();
                const rawExcerptId = bExcerptId.trim();
                const rawContentEn = bContentEn.trim();
                const rawContentId = bContentId.trim();

                if (!rawTitleEn && !rawTitleId) {
                  return notify("Please enter a post title in EN or ID.");
                }
                if (!rawContentEn && !rawContentId) {
                  return notify("Please write article content in EN or ID.");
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

                setBusy(true);
                try {
                  const supabase = createClient();
                  const slug = titleEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `post-${Date.now()}`;
                  if (editingPostId !== null) {
                    const { data, error } = await supabase
                      .from("blog_posts")
                      .update({
                        title_en: titleEn,
                        title_id: titleId,
                        category: bCat.trim() || "Engineering",
                        excerpt_en: excerptEn,
                        excerpt_id: excerptId,
                        content_en: contentEn,
                        content_id: contentId,
                      })
                      .eq("id", editingPostId)
                      .select("*")
                      .single();
                    if (error || !data) return notify(error?.message || "Update failed.");
                    setBlog((prev) => prev.map((x) => (x.id === editingPostId ? (data as BlogPostItem) : x)));
                    resetBlogForm();
                    notify(`Blog post updated.${suffix}`);
                  } else {
                    const { data, error } = await supabase
                      .from("blog_posts")
                      .insert({
                        slug,
                        title_en: titleEn,
                        title_id: titleId,
                        category: bCat.trim() || "Engineering",
                        excerpt_en: excerptEn,
                        excerpt_id: excerptId,
                        content_en: contentEn,
                        content_id: contentId,
                        published: true,
                      })
                      .select("*")
                      .single();
                    if (error || !data) return notify(error?.message || "Insert failed.");
                    setBlog((prev) => [data as BlogPostItem, ...prev]);
                    resetBlogForm();
                    notify(`Blog post published.${suffix}`);
                  }
                } finally {
                  setBusy(false);
                }
              }}
              className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <div role="tablist" aria-label="Blog language" className="inline-flex border border-zinc-300 dark:border-zinc-700">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isEnTab}
                    onClick={() => setBlogLangTab("en")}
                    className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer transition-colors ${
                      isEnTab
                        ? "bg-black text-white dark:bg-white dark:text-black"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white"
                    }`}
                  >
                    EN · English {hasEn ? "●" : "○"}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!isEnTab}
                    onClick={() => setBlogLangTab("id")}
                    className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest border-l border-zinc-300 dark:border-zinc-700 cursor-pointer transition-colors ${
                      !isEnTab
                        ? "bg-black text-white dark:bg-white dark:text-black"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white"
                    }`}
                  >
                    ID · Indonesia {hasId ? "●" : "○"}
                  </button>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                  {isEnTab ? "Editing English version" : "Mengedit versi Bahasa Indonesia"}
                </p>
              </div>

              <input
                placeholder={isEnTab ? "Post Title (English)" : "Judul Artikel (Bahasa Indonesia)"}
                value={activeTitle}
                onChange={(e) => setActiveTitle(e.target.value)}
                className="w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm"
              />
              <input
                placeholder="Category"
                value={bCat}
                onChange={(e) => setBCat(e.target.value)}
                className="w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm"
              />
              <input
                placeholder={isEnTab ? "Short excerpt (English)" : "Ringkasan singkat (Bahasa Indonesia)"}
                value={activeExcerpt}
                onChange={(e) => setActiveExcerpt(e.target.value)}
                className="md:col-span-2 w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm"
              />
              <div className="md:col-span-2 min-w-0">
                <RichMarkdownEditor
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
                <div className="flex gap-3">
                  {editingPostId !== null && (
                    <button
                      type="button"
                      onClick={resetBlogForm}
                      className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 font-mono text-[10px] uppercase tracking-widest cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button type="submit" disabled={busy} className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer">
                    {editingPostId !== null ? "Update Post" : "Publish Post"}
                  </button>
                </div>
              </div>
            </form>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {blog.map((post) => {
                const isBilingual = post.title_en !== post.title_id || post.content_en !== post.content_id;
                return (
                <div key={post.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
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
                        setEditingPostId(post.id);
                        setBlogLangTab("en");
                        setBTitleEn(post.title_en);
                        setBTitleId(post.title_id);
                        setBCat(post.category);
                        setBExcerptEn(post.excerpt_en);
                        setBExcerptId(post.excerpt_id);
                        setBContentEn(post.content_en);
                        setBContentId(post.content_id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer"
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
                        if (error || !data) return notify(error?.message || "Update failed.");
                        setBlog((prev) => prev.map((x) => (x.id === post.id ? (data as BlogPostItem) : x)));
                      }}
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer"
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
                        if (error) return notify(error.message);
                        setBlog((prev) => prev.filter((x) => x.id !== post.id));
                        notify("Blog post deleted.");
                      }}
                      className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
          );
        })()}

        {/* ── EDUCATION TAB ────────────────────────────────────────────────── */}
        {tab === "education" && (
          <div className="space-y-10">
            <form
              ref={activeFormRef}
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  const supabase = createClient();
                  const { data, error } = await supabase
                    .from("education")
                    .insert({
                      display_order: education.length + 1,
                      school: eduSchool.trim(),
                      degree_en: eduDegEn.trim(),
                      degree_id: eduDegEn.trim(),
                      period: eduPeriod.trim(),
                      notes_en: eduNotesEn.trim(),
                      notes_id: eduNotesEn.trim(),
                    })
                    .select("*")
                    .single();
                  if (error || !data) return notify(error?.message || "Insert failed.");
                  setEducation((prev) => [...prev, data as EducationItem]);
                  setEduSchool("");
                  setEduDegEn("");
                  setEduPeriod("");
                  setEduNotesEn("");
                  notify("Education entry added.");
                } finally {
                  setBusy(false);
                }
              }}
              className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <input required placeholder="School / University" value={eduSchool} onChange={(e) => setEduSchool(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input required placeholder="Major / Degree" value={eduDegEn} onChange={(e) => setEduDegEn(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input required placeholder="Period (e.g. 2023 - 2026)" value={eduPeriod} onChange={(e) => setEduPeriod(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input placeholder="Notes" value={eduNotesEn} onChange={(e) => setEduNotesEn(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" disabled={busy} className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer">
                  Save Education
                </button>
              </div>
            </form>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {education.map((edu) => (
                <div key={edu.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-lg uppercase">{edu.school}</p>
                    <p className="font-mono text-[11px] text-zinc-500">{edu.degree_en} · {edu.period}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: `Delete "${edu.school}"?`,
                        description: "This education record will be permanently removed.",
                        confirmLabel: "Delete",
                        destructive: true,
                      });
                      if (!ok) return;
                      const supabase = createClient();
                      const { error } = await supabase.from("education").delete().eq("id", edu.id);
                      if (error) return notify(error.message);
                      setEducation((prev) => prev.filter((x) => x.id !== edu.id));
                      notify("Education entry deleted.");
                    }}
                    className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[10px] uppercase cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── AWARDS TAB ───────────────────────────────────────────────────── */}
        {tab === "awards" && (
          <div className="space-y-10">
            <form
              ref={activeFormRef}
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  const supabase = createClient();
                  const { data, error } = await supabase
                    .from("awards")
                    .insert({
                      display_order: awards.length + 1,
                      title_en: awTitle.trim(),
                      title_id: awTitle.trim(),
                      issuer: awIssuer.trim(),
                      year: awYear.trim(),
                      level: awLevel.trim(),
                      summary_en: awSummary.trim(),
                      summary_id: awSummary.trim(),
                    })
                    .select("*")
                    .single();
                  if (error || !data) return notify(error?.message || "Insert failed.");
                  setAwards((prev) => [...prev, data as AwardItem]);
                  setAwTitle("");
                  setAwIssuer("");
                  setAwSummary("");
                  notify("Award added.");
                } finally {
                  setBusy(false);
                }
              }}
              className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <input required placeholder="Award Title" value={awTitle} onChange={(e) => setAwTitle(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input required placeholder="Issuer" value={awIssuer} onChange={(e) => setAwIssuer(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <div className="grid grid-cols-1 sm:grid-cols-[120px_minmax(0,1fr)] gap-2 min-w-0">
                <input required placeholder="Year" value={awYear} onChange={(e) => setAwYear(e.target.value)} className="w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
                <input placeholder="Level (e.g. Regional)" value={awLevel} onChange={(e) => setAwLevel(e.target.value)} className="w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              </div>
              <input placeholder="Short summary" value={awSummary} onChange={(e) => setAwSummary(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" disabled={busy} className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer">
                  Save Award
                </button>
              </div>
            </form>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {awards.map((aw) => (
                <div key={aw.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-lg uppercase">{aw.title_en}</p>
                    <p className="font-mono text-[11px] text-zinc-500">{aw.issuer} · {aw.year} · {aw.level}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: `Delete "${aw.title_en}"?`,
                        description: "This award record will be permanently removed.",
                        confirmLabel: "Delete",
                        destructive: true,
                      });
                      if (!ok) return;
                      const supabase = createClient();
                      const { error } = await supabase.from("awards").delete().eq("id", aw.id);
                      if (error) return notify(error.message);
                      setAwards((prev) => prev.filter((x) => x.id !== aw.id));
                      notify("Award deleted.");
                    }}
                    className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[10px] uppercase cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CHANGELOG TAB ────────────────────────────────────────────────── */}
        {tab === "changelog" && (
          <div className="space-y-10">
            <form
              ref={activeFormRef}
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  const supabase = createClient();
                  const items = clChanges
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean);
                  const { data, error } = await supabase
                    .from("changelog_entries")
                    .insert({
                      version: clVersion.trim(),
                      title_en: clTitle.trim(),
                      title_id: clTitle.trim(),
                      released_at: clDate,
                      changes_en: items,
                      changes_id: items,
                    })
                    .select("*")
                    .single();
                  if (error || !data) return notify(error?.message || "Insert failed.");
                  setChangelog((prev) => [data as ChangelogItem, ...prev]);
                  setClVersion("");
                  setClTitle("");
                  setClChanges("");
                  notify("Changelog entry added.");
                } finally {
                  setBusy(false);
                }
              }}
              className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <input required placeholder="Version (e.g. v2.3.0)" value={clVersion} onChange={(e) => setClVersion(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input required placeholder="Release Title" value={clTitle} onChange={(e) => setClTitle(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <input required type="date" value={clDate} onChange={(e) => setClDate(e.target.value)} className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <textarea required placeholder="Changes (one per line)" value={clChanges} onChange={(e) => setClChanges(e.target.value)} rows={3} className="md:col-span-3 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
              <div className="md:col-span-3 flex justify-end">
                <button type="submit" disabled={busy} className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer">
                  Save Release
                </button>
              </div>
            </form>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {changelog.map((entry) => (
                <div key={entry.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-lg uppercase">
                      {entry.version} - {entry.title_en}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      {entry.released_at} · {entry.changes_en.length} items
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: `Delete release ${entry.version}?`,
                        description: "This patch note entry will be permanently removed.",
                        confirmLabel: "Delete",
                        destructive: true,
                      });
                      if (!ok) return;
                      const supabase = createClient();
                      const { error } = await supabase.from("changelog_entries").delete().eq("id", entry.id);
                      if (error) return notify(error.message);
                      setChangelog((prev) => prev.filter((x) => x.id !== entry.id));
                      notify("Release entry deleted.");
                    }}
                    className="border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 font-mono text-[10px] uppercase cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PROFILE SETTINGS TAB ─────────────────────────────────────────── */}
        {tab === "settings" && (
          <form
            ref={activeFormRef}
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                const supabase = createClient();
                const { error } = await supabase
                  .from("site_settings")
                  .upsert({
                    key: "profile",
                    value: JSON.parse(JSON.stringify(profile)),
                  });
                if (error) return notify(error.message);
                setSavedProfile(profile);
                notify("Profile settings updated.");
              } finally {
                setBusy(false);
              }
            }}
            className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl"
          >
            <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Name" className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
            <input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} placeholder="Email" className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
            <input value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} placeholder="Location" className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
            <input value={profile.github_username} onChange={(e) => setProfile({ ...profile, github_username: e.target.value })} placeholder="GitHub Username" className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
            <input value={profile.availability_en} onChange={(e) => setProfile({ ...profile, availability_en: e.target.value })} placeholder="Availability (EN)" className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
            <input value={profile.availability_id} onChange={(e) => setProfile({ ...profile, availability_id: e.target.value })} placeholder="Availability (ID)" className="border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3 py-2 text-sm" />
            <label className="inline-flex items-center gap-2 font-mono text-xs uppercase cursor-pointer">
              <input type="checkbox" checked={profile.available} onChange={(e) => setProfile({ ...profile, available: e.target.checked })} />
              <span>Show Availability Badge</span>
            </label>
            <div className="flex justify-end">
              <button type="submit" disabled={busy} className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer">
                Save Profile
              </button>
            </div>
          </form>
        )}

        {isDirty && (
          <div className="sticky bottom-4 z-30 mt-10 flex flex-wrap items-center justify-between gap-3 border border-black bg-black px-5 py-3 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-black">
            <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-widest">
              <span className="inline-block h-1.5 w-1.5 bg-current" aria-hidden="true" />
              <span>Unsaved changes</span>
              <span className="hidden opacity-60 sm:inline">· Ctrl+S</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetActiveForm}
                disabled={busy}
                className="border border-current/40 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-opacity hover:opacity-75 cursor-pointer disabled:opacity-40"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => activeFormRef.current?.requestSubmit()}
                disabled={busy}
                className="bg-white px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-black transition-opacity hover:opacity-85 dark:bg-black dark:text-white cursor-pointer disabled:opacity-40"
              >
                {busy ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer time={time} />
    </div>
  );
}
