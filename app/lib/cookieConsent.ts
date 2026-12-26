export const COOKIE_CONSENT_KEY = "cookie_consent";
export const COOKIE_CONSENT_EVENT = "cookie-consent-updated";
export const OPEN_COOKIE_SETTINGS_EVENT = "open-cookie-settings";

export interface CookieConsent {
  version: 1;
  essential: true;
  analytics: boolean;
  updatedAt: string;
}

export type CookieConsentSnapshot = "loading" | "unset" | "essential" | "all";

export function readCookieConsent(): CookieConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsent>;
    if (parsed.version !== 1 || typeof parsed.analytics !== "boolean") return null;
    return {
      version: 1,
      essential: true,
      analytics: parsed.analytics,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return null;
  }
}

export function getCookieConsentSnapshot(): CookieConsentSnapshot {
  const consent = readCookieConsent();
  if (!consent) return "unset";
  return consent.analytics ? "all" : "essential";
}

export function saveCookieConsent(analytics: boolean): CookieConsent {
  const payload: CookieConsent = {
    version: 1,
    essential: true,
    analytics,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }

    try {
      const value = analytics ? "all" : "essential";
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${COOKIE_CONSENT_KEY}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    } catch {
      // Ignore cookie write errors
    }

    window.dispatchEvent(new CustomEvent<CookieConsent>(COOKIE_CONSENT_EVENT, { detail: payload }));
  }

  return payload;
}

export function hasAnalyticsConsent(): boolean {
  return readCookieConsent()?.analytics === true;
}

export function openCookieSettings(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
  }
}
