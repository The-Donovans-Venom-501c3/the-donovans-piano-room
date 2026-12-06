"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import { getUserMembership } from "@/lib/api/membershipService";
import { isMembershipRestricted } from "@/lib/membershipExpiration";
import MembershipRequiredBanner from "@/components/membership/MembershipRequiredBanner";

export default function MembershipContentGate({
  children,
  required = true,
}: {
  children: ReactNode;
  required?: boolean;
}) {
  const [checking, setChecking] = useState(required);
  const [restricted, setRestricted] = useState(false);
  // True once a membership check has finished. Later checks then run in the
  // background, so the page is not unmounted (and its state lost) each time.
  const hasCheckedRef = useRef(false);
  // Only the most recent check may update state.
  const latestCheckRef = useRef(0);

  useEffect(() => {
    if (!required) {
      hasCheckedRef.current = false;
      setChecking(false);
      setRestricted(false);
      return;
    }

    let active = true;
    const refreshMembership = async () => {
      const checkId = ++latestCheckRef.current;
      const isFirstCheck = !hasCheckedRef.current;
      if (isFirstCheck) setChecking(true);

      try {
        const membership = await getUserMembership();
        if (!active || checkId !== latestCheckRef.current) return;
        setRestricted(isMembershipRestricted(membership));
        hasCheckedRef.current = true;
      } catch {
        if (!active || checkId !== latestCheckRef.current) return;
        // Fail closed if the first check fails. If a later check fails, keep
        // the last known result, so a network blip does not hide the page.
        if (isFirstCheck) setRestricted(true);
      } finally {
        if (active && checkId === latestCheckRef.current) setChecking(false);
      }
    };

    void refreshMembership();
    window.addEventListener("membership-updated", refreshMembership);
    window.addEventListener("focus", refreshMembership);
    window.addEventListener("pageshow", refreshMembership);
    return () => {
      active = false;
      window.removeEventListener("membership-updated", refreshMembership);
      window.removeEventListener("focus", refreshMembership);
      window.removeEventListener("pageshow", refreshMembership);
    };
  }, [required]);

  if (!required || (!checking && !restricted)) return <>{children}</>;

  if (checking) {
    return (
      <div className="flex min-h-[58vh] w-full flex-col items-center justify-center gap-4">
        <CircularProgress size={48} />
        <p className="text-lg font-semibold text-gray-600">Checking membership...</p>
      </div>
    );
  }

  return (
    <section className="flex min-h-[58vh] w-full items-center justify-center px-4 py-10">
      <MembershipRequiredBanner
        membershipHref="/account/membership"
        membershipLinkText="View Membership Options"
      />
    </section>
  );
}
