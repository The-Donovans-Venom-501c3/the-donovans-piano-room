"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { heartbeatSession } from "@/lib/api/api";

const HEARTBEAT_INTERVAL_MS = 60_000;
const MIN_HEARTBEAT_GAP_MS = 45_000;

const PUBLIC_AUTH_PATHS = [
  "/login",
  "/signup",
  "/verify",
  "/forgot-password",
  "/reset-password",
];

function isPublicAuthPath(pathname: string): boolean {
  return PUBLIC_AUTH_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export default function SessionHeartbeat() {
  const pathname = usePathname();
  const lastAttemptRef = useRef(0);

  const sendHeartbeat = useCallback(async () => {
    if (document.visibilityState !== "visible") return;

    const now = Date.now();
    if (now - lastAttemptRef.current < MIN_HEARTBEAT_GAP_MS) return;
    lastAttemptRef.current = now;

    try {
      await heartbeatSession();
    } catch {
      // The session helper already converts network failures into a result.
      // Heartbeat failures should never interrupt the user's page.
    }
  }, []);

  useEffect(() => {
    if (isPublicAuthPath(pathname)) return;

    void sendHeartbeat();

    const interval = window.setInterval(() => {
      void sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void sendHeartbeat();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", sendHeartbeat);
    window.addEventListener("pageshow", sendHeartbeat);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", sendHeartbeat);
      window.removeEventListener("pageshow", sendHeartbeat);
    };
  }, [pathname, sendHeartbeat]);

  return null;
}
