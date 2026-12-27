"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import TransitionLink from "./TransitionLink";
import { useLoader } from "../lib/loaderContext";
import { useCurrentLang } from "../lib/useCurrentLang";
import {
  COOKIE_CONSENT_EVENT,
  COOKIE_CONSENT_KEY,
  OPEN_COOKIE_SETTINGS_EVENT,
  getCookieConsentSnapshot,
  saveCookieConsent,
  type CookieConsentSnapshot,
} from "../lib/cookieConsent";

function subscribeConsent(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === COOKIE_CONSENT_KEY || e.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(COOKIE_CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(COOKIE_CONSENT_EVENT, callback);
  };
}

function getServerSnapshot(): CookieConsentSnapshot {
  return "loading";
}

export default function CookieConsentBanner() {
  const { ready } = useLoader();
  const lang = useCurrentLang();
  const pathname = usePathname();
  const isId = lang === "id";

  const snapshot = useSyncExternalStore(
    subscribeConsent,
    getCookieConsentSnapshot,
    getServerSnapshot
  );

  const bannerRef = useRef<HTMLDivElement>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [analyticsDraft, setAnalyticsDraft] = useState(false);

  useEffect(() => {
    const onOpen = () => {
      setAnalyticsDraft(getCookieConsentSnapshot() === "all");
      setShowDetails(true);
      setManualOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!manualOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setManualOpen(false);
        setShowDetails(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [manualOpen]);

  const isAuthScreen = /^\/(en|id)\/(admin|signin)(\/|$)/.test(pathname || "");
  const isVisible =
    snapshot !== "loading" &&
    ready &&
    !isAuthScreen &&
    (manualOpen || snapshot === "unset");

  useEffect(() => {
    if (!isVisible || !bannerRef.current) return;
    const tween = gsap.fromTo(
      bannerRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", delay: 0.15, overwrite: "auto" }
    );
    return () => {
      tween.kill();
    };
  }, [isVisible]);

  if (!isVisible) return null;

  const commit = (analytics: boolean) => {
    saveCookieConsent(analytics);
    setManualOpen(false);
    setShowDetails(false);
  };

  return (
    <div
      ref={bannerRef}
      role="dialog"
      aria-modal="false"
      aria-label={isId ? "Pengaturan Cookie" : "Cookie Preferences"}
      className="cookie-banner-anim opacity-0 fixed bottom-4 left-4 right-4 z-40 md:left-auto md:right-6 md:bottom-6 md:w-full md:max-w-md border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-black dark:text-white p-5 space-y-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            /Cookies
          </p>
          <h2 className="font-serif text-lg uppercase leading-snug tracking-tight">
            {isId ? "Preferensi Cookie & Penyimpanan" : "Cookie & Storage Preferences"}
          </h2>
        </div>

        {manualOpen && snapshot !== "unset" && (
          <button
            type="button"
            onClick={() => {
              setManualOpen(false);
              setShowDetails(false);
            }}
            aria-label={isId ? "Tutup" : "Close"}
            className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 hover:text-black dark:hover:text-white cursor-pointer"
          >
            {isId ? "Tutup" : "Close"}
          </button>
        )}
      </div>

      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        {isId
          ? "Situs ini menggunakan cookie dan penyimpanan lokal esensial untuk tema serta sesi login. Cookie analitik bersifat opsional dan belum aktif tanpa persetujuan Anda. "
          : "This site uses essential cookies and local storage for theme preference and sign-in sessions. Optional analytics cookies stay off unless you allow them. "}
        <TransitionLink
          href={`/${lang}/privacy`}
          className="text-black dark:text-white underline underline-offset-4 hover:opacity-70 transition-opacity"
        >
          {isId ? "Kebijakan Privasi" : "Privacy Policy"}
        </TransitionLink>
        .
      </p>

      {showDetails && (
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          <div className="py-3 flex items-start justify-between gap-4">
            <div className="space-y-0.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest">
                {isId ? "Esensial" : "Essential"}
              </p>
              <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {isId
                  ? "Preferensi tema Light/Dark, pilihan cookie, dan sesi login."
                  : "Theme preference, consent choice, and sign-in sessions."}
              </p>
            </div>
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 pt-0.5">
              {isId ? "Selalu Aktif" : "Always On"}
            </span>
          </div>

          <div className="py-3 flex items-start justify-between gap-4">
            <div className="space-y-0.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest">
                {isId ? "Analitik" : "Analytics"}
              </p>
              <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {isId
                  ? "Membantu memahami statistik kunjungan halaman. Hanya dimuat jika Anda mengizinkannya."
                  : "Helps understand page visit statistics. Loaded only if you allow it."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={analyticsDraft}
              aria-label={isId ? "Izinkan cookie analitik" : "Allow analytics cookies"}
              onClick={() => setAnalyticsDraft((prev) => !prev)}
              className={`shrink-0 border px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest transition-colors cursor-pointer ${
                analyticsDraft
                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                  : "border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400"
              }`}
            >
              {analyticsDraft ? (isId ? "Aktif" : "On") : isId ? "Mati" : "Off"}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {showDetails ? (
          <button
            type="button"
            onClick={() => commit(analyticsDraft)}
            className="flex-1 bg-black dark:bg-white text-white dark:text-black border border-black dark:border-white px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest hover:opacity-85 transition-opacity cursor-pointer"
          >
            {isId ? "Simpan Preferensi" : "Save Preferences"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => commit(true)}
            className="flex-1 bg-black dark:bg-white text-white dark:text-black border border-black dark:border-white px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest hover:opacity-85 transition-opacity cursor-pointer"
          >
            {isId ? "Terima Semua" : "Accept All"}
          </button>
        )}

        <button
          type="button"
          onClick={() => commit(false)}
          className="flex-1 border border-zinc-300 dark:border-zinc-700 px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest hover:border-black dark:hover:border-white transition-colors cursor-pointer"
        >
          {isId ? "Esensial Saja" : "Essential Only"}
        </button>

        {!showDetails && (
          <button
            type="button"
            onClick={() => {
              setAnalyticsDraft(snapshot === "all");
              setShowDetails(true);
            }}
            className="w-full pt-1 font-mono text-[11px] uppercase tracking-widest text-zinc-500 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
          >
            {isId ? "Atur Preferensi" : "Customize Preferences"}
          </button>
        )}
      </div>
    </div>
  );
}
