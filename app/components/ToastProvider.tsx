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

export type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
  duration: number;
  entered: boolean;
  exiting: boolean;
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const MAX_TOASTS = 4;
const EXIT_DURATION_MS = 460;
const TOAST_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const autoTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const exitTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const rafIdsRef = useRef<Map<number, number>>(new Map());

  const clearAutoTimer = useCallback((id: number) => {
    const timer = autoTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      autoTimersRef.current.delete(id);
    }
  }, []);

  const scheduleRemoval = useCallback(
    (id: number) => {
      clearAutoTimer(id);
      if (exitTimersRef.current.has(id)) return;
      const exitTimer = setTimeout(() => {
        exitTimersRef.current.delete(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, EXIT_DURATION_MS);
      exitTimersRef.current.set(id, exitTimer);
    },
    [clearAutoTimer]
  );

  const dismiss = useCallback(
    (id: number) => {
      scheduleRemoval(id);
      setItems((prev) =>
        prev.map((item) => (item.id === id && !item.exiting ? { ...item, exiting: true } : item))
      );
    },
    [scheduleRemoval]
  );

  const toast = useCallback(
    (message: string, variant: ToastVariant = "info") => {
      const text = message.trim();
      if (!text) return;

      const id = nextIdRef.current++;
      const duration = variant === "error" ? 4800 : 3200;

      setItems((prev) => {
        const next: ToastItem[] = [
          ...prev,
          { id, message: text, variant, duration, entered: false, exiting: false },
        ];
        let activeCount = next.filter((item) => !item.exiting).length;
        if (activeCount > MAX_TOASTS) {
          for (let i = 0; i < next.length && activeCount > MAX_TOASTS; i++) {
            if (!next[i].exiting) {
              next[i] = { ...next[i], exiting: true };
              activeCount--;
            }
          }
        }
        return next;
      });

      const timer = setTimeout(() => {
        dismiss(id);
      }, duration);
      autoTimersRef.current.set(id, timer);
    },
    [dismiss]
  );

  // Two-frame mount trigger so grid height & opacity/transform transition smoothly
  useEffect(() => {
    for (const item of items) {
      if (!item.entered && !item.exiting && !rafIdsRef.current.has(item.id)) {
        const outerRaf = requestAnimationFrame(() => {
          const innerRaf = requestAnimationFrame(() => {
            rafIdsRef.current.delete(item.id);
            setItems((prev) =>
              prev.map((t) => (t.id === item.id && !t.entered ? { ...t, entered: true } : t))
            );
          });
          rafIdsRef.current.set(item.id, innerRaf);
        });
        rafIdsRef.current.set(item.id, outerRaf);
      }

      if (item.exiting && !exitTimersRef.current.has(item.id)) {
        scheduleRemoval(item.id);
      }
    }
  }, [items, scheduleRemoval]);

  useEffect(() => {
    const autoTimers = autoTimersRef.current;
    const exitTimers = exitTimersRef.current;
    const rafIds = rafIdsRef.current;
    return () => {
      for (const timer of autoTimers.values()) clearTimeout(timer);
      for (const timer of exitTimers.values()) clearTimeout(timer);
      for (const raf of rafIds.values()) cancelAnimationFrame(raf);
      autoTimers.clear();
      exitTimers.clear();
      rafIds.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 left-1/2 z-[90] flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 flex-col items-center md:bottom-6"
      >
        {items.map((item) => {
          const isError = item.variant === "error";
          const isSuccess = item.variant === "success";
          const isVisible = item.entered && !item.exiting;

          const transform = item.exiting
            ? "translate3d(0, -10px, 0) scale(0.985)"
            : item.entered
              ? "translate3d(0, 0, 0) scale(1)"
              : "translate3d(0, 14px, 0) scale(0.985)";

          return (
            <div
              key={item.id}
              className="grid w-full will-change-[grid-template-rows,margin]"
              style={{
                gridTemplateRows: isVisible ? "1fr" : "0fr",
                marginTop: isVisible ? "8px" : "0px",
                transition: `grid-template-rows 420ms ${TOAST_EASE}, margin-top 420ms ${TOAST_EASE}`,
              }}
            >
              <div className="overflow-hidden">
                <div
                  role={isError ? "alert" : "status"}
                  aria-live={isError ? "assertive" : "polite"}
                  className="pointer-events-auto relative w-full overflow-hidden border border-black bg-black text-white will-change-[opacity,transform] dark:border-zinc-50 dark:bg-zinc-50 dark:text-black"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform,
                    transition: item.exiting
                      ? `opacity 280ms ${TOAST_EASE}, transform 380ms ${TOAST_EASE}`
                      : `opacity 380ms ${TOAST_EASE}, transform 420ms ${TOAST_EASE}`,
                  }}
                >
                  <div className="flex min-h-[44px] items-center justify-between gap-3 px-4 py-2.5 font-mono text-xs">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`inline-block h-1.5 w-1.5 shrink-0 border border-current ${
                          isSuccess || isError ? "bg-current" : "bg-transparent"
                        }`}
                      />
                      <span className="leading-snug break-words">
                        {isError && (
                          <span className="mr-1.5 uppercase tracking-widest opacity-75">
                            [ERR]
                          </span>
                        )}
                        {item.message}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => dismiss(item.id)}
                      aria-label="Dismiss notification"
                      className="flex h-6 w-6 shrink-0 items-center justify-center font-mono text-sm leading-none opacity-65 transition-opacity hover:opacity-100 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-white/20 dark:bg-black/15"
                  >
                    <div
                      className="h-full w-full origin-left bg-white dark:bg-black"
                      style={{
                        animation: `toastCountdown ${item.duration}ms linear forwards`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toast: () => {},
      dismiss: () => {},
    };
  }
  return ctx;
}
