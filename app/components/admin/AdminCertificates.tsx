"use client";

import { useRef, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { useConfirm } from "../ConfirmDialogProvider";
import { useToast } from "../ToastProvider";
import { deleteStoredAssetIfManaged, uploadAssetToR2 } from "./adminAssets";
import { AdminPageHeader, StickySaveBar, useAdminFormShortcuts } from "./AdminFormUi";
import type { Database } from "../../lib/database.types";

type CertRow = Database["public"]["Tables"]["certificates"]["Row"];

export default function AdminCertificates({
  initialCertificates,
}: {
  initialCertificates: CertRow[];
}) {
  const { toast } = useToast();
  const confirm = useConfirm();
  const formRef = useRef<HTMLFormElement>(null);

  const [certificates, setCertificates] = useState<CertRow[]>(initialCertificates);
  const [cTitleEn, setCTitleEn] = useState("");
  const [cTitleId, setCTitleId] = useState("");
  const [cIssuer, setCIssuer] = useState("");
  const [cYear, setCYear] = useState(String(new Date().getFullYear()));
  const [cFile, setCFile] = useState("");
  const [busy, setBusy] = useState(false);

  const isDirty = Boolean(cTitleEn.trim() || cTitleId.trim() || cIssuer.trim() || cFile.trim());
  useAdminFormShortcuts({ formRef, isDirty, busy });

  const resetForm = () => {
    setCTitleEn("");
    setCTitleId("");
    setCIssuer("");
    setCFile("");
  };

  return (
    <div className="space-y-10">
      <AdminPageHeader
        eyebrow="/Admin · Profile & CV"
        title="Certificates"
        description="Manage credentials displayed on About and included in the ATS CV PDF."
      />

      <form
        ref={formRef}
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
            if (error || !data) {
              toast(error?.message || "Insert failed.", "error");
              return;
            }
            setCertificates((prev) => [...prev, data]);
            resetForm();
            toast("Certificate added.", "success");
          } finally {
            setBusy(false);
          }
        }}
        className="grid grid-cols-1 gap-4 border border-zinc-200 bg-zinc-50 p-6 md:grid-cols-2 dark:border-zinc-800 dark:bg-black"
      >
        <h2 className="md:col-span-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
          Add Certificate
        </h2>
        <input required placeholder="Title (EN)" value={cTitleEn} onChange={(e) => setCTitleEn(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input placeholder="Title (ID)" value={cTitleId} onChange={(e) => setCTitleId(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input required placeholder="Issuer" value={cIssuer} onChange={(e) => setCIssuer(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <input required placeholder="Year" value={cYear} onChange={(e) => setCYear(e.target.value)} className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black" />
        <div className="md:col-span-2 flex flex-wrap gap-3">
          <input required placeholder="File path, /api/assets/..., or URL" value={cFile} onChange={(e) => setCFile(e.target.value)} className="flex-1 min-w-0 border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-black" />
          <label className="border border-zinc-300 px-3 py-2 font-mono text-[10px] uppercase tracking-widest hover:border-black dark:border-zinc-700 dark:hover:border-white cursor-pointer">
            Upload PDF/PNG
            <input
              type="file"
              accept=".pdf,image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                const { url, error } = await uploadAssetToR2(f, "certificates");
                if (!url) {
                  toast(error || "Upload failed.", "error");
                  return;
                }
                setCFile(url);
                toast("Certificate uploaded to R2.", "success");
              }}
            />
          </label>
          <button type="submit" disabled={busy} className="bg-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-white dark:bg-white dark:text-black cursor-pointer disabled:opacity-40">
            Save Certificate
          </button>
        </div>
      </form>

      <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {certificates.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <p className="font-serif text-lg uppercase">{c.title_en}</p>
              <p className="truncate font-mono text-[11px] text-zinc-500">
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
                if (error) {
                  toast(error.message, "error");
                  return;
                }
                setCertificates((prev) => prev.filter((x) => x.id !== c.id));
                const cleanupNote = await deleteStoredAssetIfManaged(c.file_path);
                toast(cleanupNote || "Certificate deleted.", cleanupNote ? "info" : "success");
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
        saveLabel="Save Certificate"
      />
    </div>
  );
}
