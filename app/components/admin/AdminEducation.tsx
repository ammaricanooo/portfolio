"use client";

import { useRef, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { useConfirm } from "../ConfirmDialogProvider";
import { useToast } from "../ToastProvider";
import { AdminPageHeader, StickySaveBar, useAdminFormShortcuts } from "./AdminFormUi";
import type { EducationItem } from "../../lib/types";

export default function AdminEducation({
  initialEducation,
}: {
  initialEducation: EducationItem[];
}) {
  const { toast } = useToast();
  const confirm = useConfirm();
  const formRef = useRef<HTMLFormElement>(null);

  const [education, setEducation] = useState<EducationItem[]>(initialEducation);
  const [eduSchool, setEduSchool] = useState("");
  const [eduDegEn, setEduDegEn] = useState("");
  const [eduPeriod, setEduPeriod] = useState("");
  const [eduNotesEn, setEduNotesEn] = useState("");
  const [busy, setBusy] = useState(false);

  const isDirty = Boolean(eduSchool.trim() || eduDegEn.trim() || eduNotesEn.trim());
  useAdminFormShortcuts({ formRef, isDirty, busy });

  const resetForm = () => {
    setEduSchool("");
    setEduDegEn("");
    setEduPeriod("");
    setEduNotesEn("");
  };

  return (
    <div className="space-y-10">
      <AdminPageHeader
        eyebrow="/Admin · Profile & CV"
        title="Education"
        description="Manage schools, majors, study periods, and academic notes."
      />

      <form
        ref={formRef}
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
            if (error || !data) {
              toast(error?.message || "Insert failed.", "error");
              return;
            }
            setEducation((prev) => [...prev, data as EducationItem]);
            resetForm();
            toast("Education entry added.", "success");
          } finally {
            setBusy(false);
          }
        }}
        className="grid grid-cols-1 gap-4 border border-zinc-200 bg-zinc-50 p-6 md:grid-cols-2 dark:border-zinc-800 dark:bg-black"
      >
        <input required placeholder="School / University" value={eduSchool} onChange={(e) => setEduSchool(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input required placeholder="Major / Degree" value={eduDegEn} onChange={(e) => setEduDegEn(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input required placeholder="Period (e.g. 2023 - 2026)" value={eduPeriod} onChange={(e) => setEduPeriod(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input placeholder="Notes" value={eduNotesEn} onChange={(e) => setEduNotesEn(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <div className="md:col-span-2 flex justify-end">
          <button type="submit" disabled={busy} className="bg-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-white dark:bg-white dark:text-black cursor-pointer disabled:opacity-40">
            Save Education
          </button>
        </div>
      </form>

      <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {education.map((edu) => (
          <div key={edu.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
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
                if (error) {
                  toast(error.message, "error");
                  return;
                }
                setEducation((prev) => prev.filter((x) => x.id !== edu.id));
                toast("Education entry deleted.", "success");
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
        saveLabel="Save Education"
      />
    </div>
  );
}
