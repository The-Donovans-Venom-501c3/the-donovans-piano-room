export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
export const GA_DEBUG_MODE = process.env.NEXT_PUBLIC_GA_DEBUG_MODE === "true";

type GtagParamValue = string | number | boolean | undefined;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const trackPageView = (pagePath: string) => {
  if (typeof window === "undefined" || !GA_MEASUREMENT_ID || !window.gtag) return;

  window.gtag("event", "page_view", {
    page_path: pagePath,
    page_location: `${window.location.origin}${pagePath}`,
    page_title: document.title,
  });
};

export const trackEvent = (name: string, params?: Record<string, GtagParamValue>) => {
  if (typeof window === "undefined" || !GA_MEASUREMENT_ID || !window.gtag) return;

  window.gtag("event", name, params);
};
