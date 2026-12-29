"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { lockScroll, unlockScroll } from "../lib/scrollLock";

export interface ConfirmOptions {
  eyebrow?: string;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmDialogContext = createContext<ConfirmFn | null>(null);

export function ConfirmDialogProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  const settle = useCallback((result: boolean) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setDialog(null);
    if (resolve) resolve(result);
  }, []);

  const confirm = useCallback<ConfirmFn>((options) => {
    if (resolverRef.current) {
      resolverRef.current(false);
    }
    setDialog(options);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  useEffect(() => {
    if (!dialog) return;
    lockScroll();
    const timer = requestAnimationFrame(() => {
      cancelBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        settle(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(timer);
      window.removeEventListener("keydown", onKeyDown);
      unlockScroll();
    };
  }, [dialog, settle]);

  useEffect(() => {
    return () => {
      if (resolverRef.current) {
        resolverRef.current(false);
        resolverRef.current = null;
      }
    };
  }, []);

  return (
    <ConfirmDialogContext.Provider value={confirm}>
      {children}
      {dialog &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
            onClick={() => settle(false)}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="confirm-dialog-title"
              aria-describedby={dialog.description ? "confirm-dialog-desc" : undefined}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black text-black dark:text-white p-6 space-y-5"
            >
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  {dialog.eyebrow || "/Confirm"}
                </p>
                <h2
                  id="confirm-dialog-title"
                  className="font-serif text-2xl uppercase leading-tight tracking-tight"
                >
                  {dialog.title}
                </h2>
                {dialog.description && (
                  <p
                    id="confirm-dialog-desc"
                    className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
                  >
                    {dialog.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  ref={cancelBtnRef}
                  type="button"
                  onClick={() => settle(false)}
                  className="border border-zinc-300 dark:border-zinc-700 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-zinc-700 dark:text-zinc-300 hover:border-black hover:text-black dark:hover:border-white dark:hover:text-white transition-colors cursor-pointer"
                >
                  {dialog.cancelLabel || "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={() => settle(true)}
                  className={`px-5 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors cursor-pointer ${
                    dialog.destructive
                      ? "border border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700 dark:border-red-500 dark:bg-red-500 dark:text-white dark:hover:border-red-600 dark:hover:bg-red-600"
                      : "border border-black bg-black text-white hover:opacity-85 dark:border-white dark:bg-white dark:text-black"
                  }`}
                >
                  {dialog.confirmLabel || "Confirm"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </ConfirmDialogContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmDialogContext);
  if (!ctx) {
    return async (options) =>
      typeof window !== "undefined" ? window.confirm(options.title) : false;
  }
  return ctx;
}
