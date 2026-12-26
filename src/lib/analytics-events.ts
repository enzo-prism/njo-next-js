export const ANALYTICS_CONSENT_STORAGE_KEY = "dental-strategies-analytics-consent-v1";
export const ANALYTICS_CONSENT_CHANGE_EVENT = "dental-strategies:analytics-consent-change";
export const OPEN_ANALYTICS_CHOICES_EVENT = "dental-strategies:open-analytics-choices";
export const ANALYTICS_TRACK_EVENT = "dental-strategies:analytics-event";

export type AnalyticsConsent = "accepted" | "declined";

export type AnalyticsEventDetail = {
  name: string;
  properties?: Record<string, string | number | boolean>;
};

// Honor an in-page choice even if the browser refuses localStorage writes.
let inPageChoice: AnalyticsConsent | null = null;

export function getAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof window === "undefined") return null;
  if (inPageChoice) return inPageChoice;
  // Preserve a decline through the reload that unloads the old scripts, even
  // if browser storage is read-only. History can never grant consent.
  try {
    if (window.history?.state?.[ANALYTICS_CONSENT_STORAGE_KEY] === "declined") {
      inPageChoice = "declined";
      return inPageChoice;
    }
    const value = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return null;
  }
}

// Google Analytics runs unless the visitor declines (Google Consent Mode keeps
// EEA/UK/Swiss visitors cookieless until they allow it). Hotjar and Vercel Web
// Analytics stay opt-in and require "accepted".
export function isGoogleAnalyticsAllowed(consent: AnalyticsConsent | null) {
  return consent !== "declined";
}

export function setAnalyticsConsent(value: AnalyticsConsent) {
  let saved = false;
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, value);
    saved = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY) === value;
  } catch {
    // The in-page choice still applies.
  }
  inPageChoice = saved ? null : value;

  const carryDecline = !saved && value === "declined";
  if (carryDecline) {
    try {
      window.localStorage.removeItem(ANALYTICS_CONSENT_STORAGE_KEY);
    } catch {
      // A read-only store may still contain the old acceptance.
    }
  }
  try {
    if (carryDecline || window.history.state?.[ANALYTICS_CONSENT_STORAGE_KEY]) {
      // Keep the router's state and URL intact.
      const state = { ...window.history.state };
      if (carryDecline) state[ANALYTICS_CONSENT_STORAGE_KEY] = "declined";
      else delete state[ANALYTICS_CONSENT_STORAGE_KEY];
      window.history.replaceState(state, "");
    }
  } catch {
    // A blocked History API must never prevent unloading the old scripts.
  }
  window.dispatchEvent(new CustomEvent<AnalyticsConsent>(ANALYTICS_CONSENT_CHANGE_EVENT, { detail: value }));
}

export function trackAnalyticsEvent(
  name: string,
  properties?: AnalyticsEventDetail["properties"],
) {
  if (typeof window === "undefined" || !isGoogleAnalyticsAllowed(getAnalyticsConsent())) return;
  window.dispatchEvent(
    new CustomEvent<AnalyticsEventDetail>(ANALYTICS_TRACK_EVENT, {
      detail: { name, properties },
    }),
  );
}
