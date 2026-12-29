"use client";

import { useRef, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { useConfirm } from "../ConfirmDialogProvider";
import { useToast } from "../ToastProvider";
import { AdminPageHeader, StickySaveBar, useAdminFormShortcuts } from "./AdminFormUi";
import type { ChangelogItem } from "../../lib/types";

export default function AdminChangelog({
  initialChangelog,
}: {
  initialChangelog: ChangelogItem[];
}) {
  const { toast } = useToast();
  const confirm = useConfirm();
  const formRef = useRef<HTMLFormElement>(null);

  const [changelog, setChangelog] = useState<ChangelogItem[]>(initialChangelog);
  const [clVersion, setClVersion] = useState("");
  const [clTitle, setClTitle] = useState("");
  const [clDate, setClDate] = useState("2026-12-29");
  const [clChanges, setClChanges] = useState("");
  const [busy, setBusy] = useState(false);

  const isDirty = Boolean(clVersion.trim() || clTitle.trim() || clChanges.trim());
  useAdminFormShortcuts({ formRef, isDirty, busy });

  const resetForm = () => {
    setClVersion("");
    setClTitle("");
    setClChanges("");
  };

  return (
    <div className="space-y-10">
      <AdminPageHeader
        eyebrow="/Admin · Content"
        title="Changelog"
        description="Publish patch notes and release highlights for your portfolio."
      />

      <form
        ref={formRef}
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
            if (error || !data) {
              toast(error?.message || "Insert failed.", "error");
              return;
            }
            setChangelog((prev) => [data as ChangelogItem, ...prev]);
            resetForm();
            toast("Changelog entry added.", "success");
          } finally {
            setBusy(false);
          }
        }}
        className="grid grid-cols-1 gap-4 border border-zinc-200 bg-zinc-50 p-6 md:grid-cols-3 dark:border-zinc-800 dark:bg-black"
      >
        <input required placeholder="Version (e.g. v2.3.0)" value={clVersion} onChange={(e) => setClVersion(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input required placeholder="Release Title" value={clTitle} onChange={(e) => setClTitle(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input required type="date" value={clDate} onChange={(e) => setClDate(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <textarea required placeholder="Changes (one per line)" value={clChanges} onChange={(e) => setClChanges(e.target.value)} rows={3} className="md:col-span-3 border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <div className="md:col-span-3 flex justify-end">
          <button type="submit" disabled={busy} className="bg-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-white dark:bg-white dark:text-black cursor-pointer disabled:opacity-40">
            Save Release
          </button>
        </div>
      </form>

      <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {changelog.map((entry) => (
          <div key={entry.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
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
                if (error) {
                  toast(error.message, "error");
                  return;
                }
                setChangelog((prev) => prev.filter((x) => x.id !== entry.id));
                toast("Release entry deleted.", "success");
              }}
              className="border border-zinc-300 px-3 py-1.5 font-mono text-[10px] uppercase cursor-pointer dark:border-zinc-700"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      <StickySaveBar
        visible={isDirty}
        busy={busy}
        onReset={resetForm}
        onSave={() => formRef.current?.requestSubmit()}
        saveLabel="Save Release"
      />
    </div>
  );
}
