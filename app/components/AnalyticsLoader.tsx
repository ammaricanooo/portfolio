"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  COOKIE_CONSENT_EVENT,
  hasAnalyticsConsent,
  type CookieConsent,
} from "../lib/cookieConsent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || "";
const GA_SCRIPT_ID = "ga4-gtag-script";

function ensureGaLoaded(gaId: string) {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  if (!document.getElementById(GA_SCRIPT_ID)) {
    window.gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted",
    });
    window.gtag("js", new Date());
    window.gtag("config", gaId, { send_page_view: false });

    const script = document.createElement("script");
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
  } else {
    window.gtag("consent", "update", { analytics_storage: "granted" });
  }
}

function revokeGaConsent() {
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", { analytics_storage: "denied" });
  }

  // Best-effort cleanup of _ga cookies if user opts out later
  try {
    const cookies = document.cookie.split(";");
    const host = window.location.hostname;
    const apex = host.split(".").slice(-2).join(".");

    for (const raw of cookies) {
      const name = raw.split("=")[0]?.trim();
      if (!name || (!name.startsWith("_ga") && name !== "_gid")) continue;
      document.cookie = `${name}=; Path=/; Max-Age=0`;
      if (host && host !== "localhost") {
        document.cookie = `${name}=; Path=/; Domain=.${host}; Max-Age=0`;
        document.cookie = `${name}=; Path=/; Domain=.${apex}; Max-Age=0`;
      }
    }
  } catch {
    // Ignore cookie cleanup errors
  }
}

export default function AnalyticsLoader() {
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!GA_ID) return;

    const sendPageView = (path: string) => {
      if (typeof window.gtag !== "function") return;
      if (lastTrackedPathRef.current === path) return;
      lastTrackedPathRef.current = path;
      window.gtag("event", "page_view", {
        page_path: path,
        page_location: window.location.href,
        page_title: document.title,
      });
    };

    const applyConsent = (granted: boolean) => {
      if (granted) {
        ensureGaLoaded(GA_ID);
        if (pathname) sendPageView(pathname);
      } else {
        lastTrackedPathRef.current = null;
        revokeGaConsent();
      }
    };

    applyConsent(hasAnalyticsConsent());

    const onConsentChange = (e: Event) => {
      const detail = (e as CustomEvent<CookieConsent>).detail;
      applyConsent(Boolean(detail?.analytics));
    };

    window.addEventListener(COOKIE_CONSENT_EVENT, onConsentChange);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, onConsentChange);
  }, [pathname]);

  return null;
}
