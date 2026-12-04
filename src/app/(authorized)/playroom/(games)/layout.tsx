import type { ReactNode } from "react";
import Navbar4Left from "@/components/navbars/Navbar4Left";
import { nav4leftLinks } from "@/utils/stores";
import MembershipContentGate from "@/components/membership/MembershipContentGate";

export default function PlayroomGamesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F5E8FF]">
      <Navbar4Left openedLink={nav4leftLinks.playroom} />
      <main className="relative min-w-0 flex-1 overflow-hidden">
        <MembershipContentGate>{children}</MembershipContentGate>
      </main>
    </div>
  );
}
