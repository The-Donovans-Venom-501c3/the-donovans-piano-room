"use client";

import Contact from "@/app/(authorized)/contact-page/components/Contact";
import ContactUsContentWrapper from "@/components/ContentWrappers/contact-us/contact-us-wrapper2";
import { profileAtom } from "@/utils/stores";
import { useAtomValue } from "jotai";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ContactDashboardPage() {
  const profile = useAtomValue(profileAtom);
  const router = useRouter();
  const isAuthorized = Boolean(profile?.id);

  useEffect(() => {
    if (!profile?.id) {
      router.replace("/login");
    }
  }, [profile?.id, router]);

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#521C75] text-white">
        <p className="text-xl font-bold">Loading contact page...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <ContactUsContentWrapper>
          <Contact />
        </ContactUsContentWrapper>
      </div>
    </div>
  );
}