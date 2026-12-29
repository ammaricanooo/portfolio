"use client";

import { useRef, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { useConfirm } from "../ConfirmDialogProvider";
import { useToast } from "../ToastProvider";
import { AdminPageHeader, StickySaveBar, useAdminFormShortcuts } from "./AdminFormUi";
import type { Database } from "../../lib/database.types";

type ExpRow = Database["public"]["Tables"]["experiences"]["Row"];

export default function AdminExperiences({
  initialExperiences,
}: {
  initialExperiences: ExpRow[];
}) {
  const { toast } = useToast();
  const confirm = useConfirm();
  const formRef = useRef<HTMLFormElement>(null);

  const [experiences, setExperiences] = useState<ExpRow[]>(initialExperiences);
  const [eRoleEn, setERoleEn] = useState("");
  const [eRoleId, setERoleId] = useState("");
  const [eOrg, setEOrg] = useState("");
  const [eLocation, setELocation] = useState("Bogor, Indonesia");
  const [ePeriod, setEPeriod] = useState("2026");
  const [eKind, setEKind] = useState<"experience" | "leadership" | "education" | "training">("experience");
  const [eSummaryEn, setESummaryEn] = useState("");
  const [eSummaryId, setESummaryId] = useState("");
  const [busy, setBusy] = useState(false);

  const isDirty = Boolean(
    eRoleEn.trim() || eRoleId.trim() || eOrg.trim() || eSummaryEn.trim() || eSummaryId.trim()
  );
  useAdminFormShortcuts({ formRef, isDirty, busy });

  const resetForm = () => {
    setERoleEn("");
    setERoleId("");
    setEOrg("");
    setESummaryEn("");
    setESummaryId("");
  };

  return (
    <div className="space-y-10">
      <AdminPageHeader
        eyebrow="/Admin · Profile & CV"
        title="Timeline"
        description="Manage experience, leadership, training, and career milestones."
      />

      <form
        ref={formRef}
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
            if (error || !data) {
              toast(error?.message || "Insert failed.", "error");
              return;
            }
            setExperiences((prev) => [...prev, data]);
            resetForm();
            toast("Timeline item added.", "success");
          } finally {
            setBusy(false);
          }
        }}
        className="grid grid-cols-1 gap-4 border border-zinc-200 bg-zinc-50 p-6 md:grid-cols-2 dark:border-zinc-800 dark:bg-black"
      >
        <h2 className="md:col-span-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
          Add Timeline Entry
        </h2>
        <input required placeholder="Role (EN)" value={eRoleEn} onChange={(e) => setERoleEn(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input placeholder="Role (ID)" value={eRoleId} onChange={(e) => setERoleId(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input required placeholder="Organization" value={eOrg} onChange={(e) => setEOrg(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
          <input required placeholder="Period" value={ePeriod} onChange={(e) => setEPeriod(e.target.value)} className="w-full min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
          <select value={eKind} onChange={(e) => setEKind(e.target.value as typeof eKind)} className="w-full min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs uppercase dark:border-zinc-700 dark:bg-black">
            <option value="experience">Experience</option>
            <option value="leadership">Leadership</option>
            <option value="training">Training</option>
            <option value="education">Education</option>
          </select>
        </div>
        <textarea placeholder="Summary (EN)" value={eSummaryEn} onChange={(e) => setESummaryEn(e.target.value)} rows={2} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <textarea placeholder="Summary (ID)" value={eSummaryId} onChange={(e) => setESummaryId(e.target.value)} rows={2} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input placeholder="Location" value={eLocation} onChange={(e) => setELocation(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <div className="flex justify-end">
          <button type="submit" disabled={busy} className="bg-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-white dark:bg-white dark:text-black cursor-pointer disabled:opacity-40">
            Save Entry
          </button>
        </div>
      </form>

      <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {experiences.map((exp) => (
          <div key={exp.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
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
                if (error) {
                  toast(error.message, "error");
                  return;
                }
                setExperiences((prev) => prev.filter((x) => x.id !== exp.id));
                toast("Timeline entry deleted.", "success");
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
        saveLabel="Save Entry"
      />
    </div>
  );
}
