"use client";

import { useEffect } from "react";
import { GoogleAnalytics as NextGoogleAnalytics } from "@next/third-parties/google";
import { GA_DEBUG_MODE, GA_MEASUREMENT_ID } from "@/lib/analytics/ga";

export default function GoogleAnalytics() {
  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    if (process.env.NODE_ENV === "development" || GA_DEBUG_MODE) {
      console.log("[GA4 Init]", { measurementId: GA_MEASUREMENT_ID });
    }
  }, []);

  if (!GA_MEASUREMENT_ID) return null;

  return <NextGoogleAnalytics gaId={GA_MEASUREMENT_ID} />;
}