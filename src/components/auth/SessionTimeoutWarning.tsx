"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { heartbeatSession } from "@/lib/api/api";
import { logout } from "@/lib/api/authService";
import {
  clearSessionExpiry,
  getSessionExpiry,
  subscribeSessionExpiry,
} from "@/lib/auth/sessionExpiry";
import { isPublicAuthPath } from "./SessionHeartbeat";

const formatCountdown = (ms: number) => {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

export default function SessionTimeoutWarning() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, ended } = useSyncExternalStore(
    subscribeSessionExpiry,
    getSessionExpiry,
    getSessionExpiry,
  );
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const onPublicPage = isPublicAuthPath(pathname);
  const tracking = !!session && !onPublicPage;

  useEffect(() => {
    if (!tracking) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [tracking, session]);

  const remainingMs = session ? session.expiresAtClient - now : Infinity;
  const showWarning =
    tracking && !!session && remainingMs > 0 && remainingMs <= session.warningMs;
  const expiredWhileOpen = tracking && remainingMs <= 0;

  useEffect(() => {
    if (onPublicPage) return;
    if (!ended && !expiredWhileOpen) return;
    clearSessionExpiry();
    router.replace("/login");
  }, [ended, expiredWhileOpen, onPublicPage, router]);

  const handleStay = async () => {
    setBusy(true);
    await heartbeatSession();
    setBusy(false);
  };

  const handleLogout = async () => {
    setBusy(true);
    await logout();
    router.replace("/login");
  };

  return (
    <Dialog
      open={showWarning}
      aria-labelledby="session-timeout-title"
      aria-describedby="session-timeout-description"
    >
      <DialogTitle id="session-timeout-title">Are you still there?</DialogTitle>
      <DialogContent>
        <DialogContentText id="session-timeout-description">
          You have been inactive for a while. You will be signed out in{" "}
          {formatCountdown(remainingMs)} unless you stay signed in.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleLogout} disabled={busy}>
          Log out
        </Button>
        <Button onClick={handleStay} variant="contained" disabled={busy} autoFocus>
          Stay signed in
        </Button>
      </DialogActions>
    </Dialog>
  );
}
