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
  try {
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
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, value);
    inPageChoice = null;
  } catch {
    inPageChoice = value;
  }
  window.dispatchEvent(new CustomEvent<AnalyticsConsent>(ANALYTICS_CONSENT_CHANGE_EVENT, { detail: value }));
  return inPageChoice === null;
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
