"use client";

import { useEffect, type RefObject } from "react";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-6 mb-8 dark:border-zinc-800">
      <div>
        <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          {eyebrow}
        </p>
        <h1 className="font-serif text-3xl uppercase leading-none tracking-tight md:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl font-mono text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            {description}
          </p>
        )}
      </div>
      {actions}
    </div>
  );
}

export function useAdminFormShortcuts({
  formRef,
  isDirty,
  busy,
}: {
  formRef: RefObject<HTMLFormElement | null>;
  isDirty: boolean;
  busy: boolean;
}) {
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        if (!formRef.current) return;
        e.preventDefault();
        if (!busy) {
          formRef.current.requestSubmit();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [formRef, busy]);
}

export function StickySaveBar({
  visible,
  busy,
  onReset,
  onSave,
  saveLabel = "Save Changes",
}: {
  visible: boolean;
  busy: boolean;
  onReset: () => void;
  onSave: () => void;
  saveLabel?: string;
}) {
  if (!visible) return null;

  return (
    <div className="sticky bottom-4 z-30 mt-8 flex flex-wrap items-center justify-between gap-3 border border-black bg-black px-5 py-3 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-black">
      <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-widest">
        <span className="inline-block h-1.5 w-1.5 bg-current" aria-hidden="true" />
        <span>Unsaved changes</span>
        <span className="hidden opacity-60 sm:inline">· Ctrl+S</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          disabled={busy}
          className="border border-current/40 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-opacity hover:opacity-75 cursor-pointer disabled:opacity-40"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={busy}
          className="bg-white px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-black transition-opacity hover:opacity-85 dark:bg-black dark:text-white cursor-pointer disabled:opacity-40"
        >
          {busy ? "Saving..." : saveLabel}
        </button>
      </div>
    </div>
  );
}
