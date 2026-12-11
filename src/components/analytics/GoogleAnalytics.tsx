'use client'

import Script from "next/script";
import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { GA_DEBUG_MODE, GA_MEASUREMENT_ID, trackPageView } from "@/lib/analytics/ga";

function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams.toString();
    const pagePath = query ? `${pathname}?${query}` : pathname;

    // The init script sends the initial page_view. Remember it so React Strict
    // Mode's effect replay in development does not send a duplicate event.
    if (lastTrackedPath.current === pagePath) return;
    if (lastTrackedPath.current === null) {
      lastTrackedPath.current = pagePath;
      return;
    }

    lastTrackedPath.current = pagePath;
    trackPageView(pagePath);
  }, [pathname, searchParams]);

  return null;
}

export default function GoogleAnalytics() {
  if (!GA_MEASUREMENT_ID) return null;

  const measurementId = JSON.stringify(GA_MEASUREMENT_ID);

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', ${measurementId}, { send_page_view: false, debug_mode: ${GA_DEBUG_MODE} });
          gtag('event', 'page_view', {
          page_path: window.location.pathname + window.location.search,
          page_location: window.location.href,
        page_title: document.title
        });`}
      </Script>
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
    </>
  );
}
