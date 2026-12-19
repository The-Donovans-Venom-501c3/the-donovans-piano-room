import { sendGAEvent } from "@next/third-parties/google";

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";

export const GA_DEBUG_MODE =
  process.env.NEXT_PUBLIC_GA_DEBUG_MODE === "true";

export type GtagParamValue = string | number | boolean | undefined;

function shouldLog(): boolean {
  return process.env.NODE_ENV === "development" || GA_DEBUG_MODE;
}

function cleanParams(
  params?: Record<string, GtagParamValue>
): Record<string, string | number | boolean> | undefined {
  if (!params) return undefined;

  const entries = Object.entries(params).filter(
    (entry): entry is [string, string | number | boolean] =>
      entry[1] !== undefined
  );

  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

export const trackEvent = (
  name: string,
  params?: Record<string, GtagParamValue>
) => {
  if (typeof window === "undefined" || !GA_MEASUREMENT_ID) return;

  const cleaned = cleanParams(params);

  if (shouldLog()) {
    console.log("[GA4 Log]", {
      measurementId: GA_MEASUREMENT_ID,
      event: name,
      params: cleaned ?? {},
    });
  }

  sendGAEvent("event", name, cleaned ?? {});
};

export const trackPageView = (pagePath: string) => {
  if (typeof window === "undefined" || !GA_MEASUREMENT_ID) return;

  const normalizedPath = pagePath.startsWith("/") ? pagePath : `/${pagePath}`;

  trackEvent("page_view", {
    page_path: normalizedPath,
    page_location: `${window.location.origin}${normalizedPath}`,
    page_title: document.title,
  });
};