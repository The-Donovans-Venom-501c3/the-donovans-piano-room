"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { heartbeatSession } from "@/lib/api/api";

const HEARTBEAT_INTERVAL_MS = 60_000;
const MIN_HEARTBEAT_GAP_MS = 45_000;
const ACTIVITY_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

const PUBLIC_AUTH_PATHS = [
  "/login",
  "/signup",
  "/verify",
  "/forgot-password",
  "/reset-password",
];

export function isPublicAuthPath(pathname: string): boolean {
  return PUBLIC_AUTH_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export default function SessionHeartbeat() {
  const pathname = usePathname();
  const lastAttemptRef = useRef(0);
  const activeSinceHeartbeatRef = useRef(false);

  const sendHeartbeat = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    if (!activeSinceHeartbeatRef.current) return;

    const now = Date.now();
    if (now - lastAttemptRef.current < MIN_HEARTBEAT_GAP_MS) return;
    lastAttemptRef.current = now;
    activeSinceHeartbeatRef.current = false;

    try {
      await heartbeatSession();
    } catch {
      // The session helper already converts network failures into a result.
      // Heartbeat failures should never interrupt the user's page.
    }
  }, []);

  useEffect(() => {
    if (isPublicAuthPath(pathname)) return;

    activeSinceHeartbeatRef.current = true;
    void sendHeartbeat();

    const markActive = () => {
      activeSinceHeartbeatRef.current = true;
    };
    const interval = window.setInterval(() => {
      void sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);

    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, markActive, { passive: true }),
    );

    return () => {
      window.clearInterval(interval);
      ACTIVITY_EVENTS.forEach((event) =>
        window.removeEventListener(event, markActive),
      );
    };
  }, [pathname, sendHeartbeat]);

  return null;
}
