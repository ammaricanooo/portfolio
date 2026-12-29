"use client";

import { useRef, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { useConfirm } from "../ConfirmDialogProvider";
import { useToast } from "../ToastProvider";
import { AdminPageHeader, StickySaveBar, useAdminFormShortcuts } from "./AdminFormUi";
import type { AwardItem } from "../../lib/types";

export default function AdminAwards({
  initialAwards,
}: {
  initialAwards: AwardItem[];
}) {
  const { toast } = useToast();
  const confirm = useConfirm();
  const formRef = useRef<HTMLFormElement>(null);

  const [awards, setAwards] = useState<AwardItem[]>(initialAwards);
  const [awTitle, setAwTitle] = useState("");
  const [awIssuer, setAwIssuer] = useState("");
  const [awYear, setAwYear] = useState("2026");
  const [awLevel, setAwLevel] = useState("Competition");
  const [awSummary, setAwSummary] = useState("");
  const [busy, setBusy] = useState(false);

  const isDirty = Boolean(awTitle.trim() || awIssuer.trim() || awSummary.trim());
  useAdminFormShortcuts({ formRef, isDirty, busy });

  const resetForm = () => {
    setAwTitle("");
    setAwIssuer("");
    setAwSummary("");
  };

  return (
    <div className="space-y-10">
      <AdminPageHeader
        eyebrow="/Admin · Profile & CV"
        title="Awards"
        description="Manage honors, competitions, and speaking recognitions."
      />

      <form
        ref={formRef}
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
            if (error || !data) {
              toast(error?.message || "Insert failed.", "error");
              return;
            }
            setAwards((prev) => [...prev, data as AwardItem]);
            resetForm();
            toast("Award added.", "success");
          } finally {
            setBusy(false);
          }
        }}
        className="grid grid-cols-1 gap-4 border border-zinc-200 bg-zinc-50 p-6 md:grid-cols-2 dark:border-zinc-800 dark:bg-black"
      >
        <input required placeholder="Award Title" value={awTitle} onChange={(e) => setAwTitle(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input required placeholder="Issuer" value={awIssuer} onChange={(e) => setAwIssuer(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <div className="grid grid-cols-1 sm:grid-cols-[120px_minmax(0,1fr)] gap-2 min-w-0">
          <input required placeholder="Year" value={awYear} onChange={(e) => setAwYear(e.target.value)} className="w-full min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
          <input placeholder="Level (e.g. Regional)" value={awLevel} onChange={(e) => setAwLevel(e.target.value)} className="w-full min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        </div>
        <input placeholder="Short summary" value={awSummary} onChange={(e) => setAwSummary(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <div className="md:col-span-2 flex justify-end">
          <button type="submit" disabled={busy} className="bg-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-white dark:bg-white dark:text-black cursor-pointer disabled:opacity-40">
            Save Award
          </button>
        </div>
      </form>

      <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {awards.map((aw) => (
          <div key={aw.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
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
                if (error) {
                  toast(error.message, "error");
                  return;
                }
                setAwards((prev) => prev.filter((x) => x.id !== aw.id));
                toast("Award deleted.", "success");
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
        saveLabel="Save Award"
      />
    </div>
  );
}
